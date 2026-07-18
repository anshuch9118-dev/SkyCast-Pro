import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { db, hashPassword } from './server/db.js';

// Setup Token Secrets for Stateful-less Session Tokens
const SESSION_SECRET = crypto.randomBytes(32);
const IV_LENGTH = 16;

function createToken(userId: string): string {
  const expires = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const payload = JSON.stringify({ userId, expires });
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', SESSION_SECRET, iv);
  let encrypted = cipher.update(payload, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

function verifyToken(token: string): string | null {
  try {
    const parts = token.split(':');
    if (parts.length !== 2) return null;
    const iv = Buffer.from(parts[0], 'hex');
    const encryptedText = parts[1];
    const decipher = crypto.createDecipheriv('aes-256-cbc', SESSION_SECRET, iv);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    const payload = JSON.parse(decrypted);
    if (payload.expires < Date.now()) {
      return null;
    }
    return payload.userId;
  } catch (e) {
    return null;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // CORS Headers for Development convenience if needed
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // Auth Middleware
  const authMiddleware = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized. Please log in.' });
    }
    const token = authHeader.split(' ')[1];
    const userId = verifyToken(token);
    if (!userId) {
      return res.status(401).json({ error: 'Session expired or invalid token.' });
    }
    const user = db.getUserById(userId);
    if (!user) {
      return res.status(401).json({ error: 'User not found.' });
    }
    req.userId = userId;
    req.user = user;
    next();
  };

  // Auth Endpoints
  app.post('/api/auth/signup', (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
      }
      if (username.length < 3 || password.length < 6) {
        return res.status(400).json({ error: 'Username must be at least 3 chars and password at least 6 chars' });
      }

      // Check if user exists
      const existing = db.getUserByUsername(username);
      if (existing) {
        return res.status(400).json({ error: 'Username already exists' });
      }

      const user = db.createUser(username, password);
      const token = createToken(user.id);

      res.status(201).json({
        token,
        user: { id: user.id, username: user.username }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error registering user' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
      }

      const user = db.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const hash = hashPassword(password, user.salt);
      if (hash !== user.passwordHash) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const token = createToken(user.id);
      res.json({
        token,
        user: { id: user.id, username: user.username }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error logging in' });
    }
  });

  app.get('/api/auth/me', authMiddleware, (req: any, res) => {
    res.json({
      user: { id: req.user.id, username: req.user.username }
    });
  });

  // Weather proxy endpoint to avoid API key issues / CORS
  app.get('/api/weather', async (req, res) => {
    try {
      const { lat, lon, unit } = req.query;
      if (!lat || !lon) {
        return res.status(400).json({ error: 'Latitude and Longitude are required' });
      }

      const latNum = parseFloat(lat as string);
      const lonNum = parseFloat(lon as string);
      const isFahrenheit = unit === 'fahrenheit';

      const unitParams = isFahrenheit 
        ? '&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch' 
        : '';

      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latNum}&longitude=${lonNum}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,wind_speed_10m_max&timezone=auto${unitParams}`;
      const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latNum}&longitude=${lonNum}&current=pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi`;

      const [weatherResponse, aqResponse] = await Promise.all([
        fetch(weatherUrl),
        fetch(aqUrl)
      ]);

      if (!weatherResponse.ok) {
        throw new Error('Failed to fetch weather data from open-meteo');
      }

      const weatherData = await weatherResponse.json();
      
      let aqData = null;
      if (aqResponse.ok) {
        aqData = await aqResponse.json();
      }

      res.json({
        weather: weatherData,
        airQuality: aqData
      });
    } catch (error: any) {
      console.error('Weather fetch error:', error);
      res.status(500).json({ error: error.message || 'Error fetching weather data' });
    }
  });

  // Geocoding Proxy Endpoint
  app.get('/api/geocode', async (req, res) => {
    try {
      const { q } = req.query;
      if (!q) {
        return res.status(400).json({ error: 'Search query is required' });
      }

      const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q as string)}&count=10&language=en&format=json`;
      const response = await fetch(geocodeUrl);
      if (!response.ok) {
        throw new Error('Failed to fetch geocoding data');
      }

      const data = await response.json();
      res.json(data.results || []);
    } catch (error: any) {
      console.error('Geocode search error:', error);
      res.status(500).json({ error: error.message || 'Error searching location' });
    }
  });

  // Reverse Geocoding Proxy Endpoint
  app.get('/api/reverse-geocode', async (req, res) => {
    try {
      const { lat, lon } = req.query;
      if (!lat || !lon) {
        return res.status(400).json({ error: 'Latitude and Longitude are required' });
      }

      const reverseUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en`;
      const response = await fetch(reverseUrl, {
        headers: {
          'User-Agent': 'SkycastProWeatherPortal/1.0'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch reverse geocoding data');
      }

      const data = await response.json();
      const address = data.address || {};
      const cityName = address.city || address.town || address.village || address.suburb || address.hamlet || address.municipality || 'Current Location';
      const admin1 = address.state || address.county || '';
      const country = address.country || '';

      res.json({
        name: cityName,
        admin1,
        country
      });
    } catch (error: any) {
      console.error('Reverse geocode error:', error);
      res.status(500).json({ error: error.message || 'Error reverse geocoding' });
    }
  });

  // User Search History Endpoints
  app.get('/api/history', authMiddleware, (req: any, res) => {
    try {
      const history = db.getUserHistory(req.userId);
      res.json(history);
    } catch (error: any) {
      res.status(500).json({ error: 'Error retrieving search history' });
    }
  });

  app.post('/api/history', authMiddleware, (req: any, res) => {
    try {
      const { query, lat, lon, country, admin1 } = req.body;
      if (!query || lat === undefined || lon === undefined) {
        return res.status(400).json({ error: 'Query, latitude, and longitude are required' });
      }

      db.addHistoryItem(req.userId, query, lat, lon, country, admin1);
      const updatedHistory = db.getUserHistory(req.userId);
      res.status(201).json(updatedHistory);
    } catch (error: any) {
      res.status(500).json({ error: 'Error adding to history' });
    }
  });

  app.delete('/api/history/:id', authMiddleware, (req: any, res) => {
    try {
      db.deleteHistoryItem(req.userId, req.params.id);
      const updatedHistory = db.getUserHistory(req.userId);
      res.json(updatedHistory);
    } catch (error: any) {
      res.status(500).json({ error: 'Error deleting history item' });
    }
  });

  app.post('/api/history/clear', authMiddleware, (req: any, res) => {
    try {
      db.clearUserHistory(req.userId);
      res.json([]);
    } catch (error: any) {
      res.status(500).json({ error: 'Error clearing history' });
    }
  });

  // User Favorites Endpoints
  app.get('/api/favorites', authMiddleware, (req: any, res) => {
    try {
      const favorites = db.getUserFavorites(req.userId);
      res.json(favorites);
    } catch (error: any) {
      res.status(500).json({ error: 'Error retrieving favorites' });
    }
  });

  app.post('/api/favorites', authMiddleware, (req: any, res) => {
    try {
      const { name, lat, lon, country, admin1 } = req.body;
      if (!name || lat === undefined || lon === undefined) {
        return res.status(400).json({ error: 'Name, latitude, and longitude are required' });
      }

      db.addFavorite(req.userId, name, lat, lon, country, admin1);
      const updatedFavorites = db.getUserFavorites(req.userId);
      res.status(201).json(updatedFavorites);
    } catch (error: any) {
      res.status(500).json({ error: 'Error saving favorite' });
    }
  });

  app.delete('/api/favorites/:id', authMiddleware, (req: any, res) => {
    try {
      db.removeFavorite(req.userId, req.params.id);
      const updatedFavorites = db.getUserFavorites(req.userId);
      res.json(updatedFavorites);
    } catch (error: any) {
      res.status(500).json({ error: 'Error removing favorite' });
    }
  });

  // Vite Integration & Static Files serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Serve index.html for any SPA route in production
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Weather Server running on port ${PORT}`);
  });
}

startServer();
