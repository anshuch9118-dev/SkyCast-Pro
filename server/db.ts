import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

export interface HistoryItem {
  id: string;
  userId: string;
  query: string;
  lat: number;
  lon: number;
  country?: string;
  admin1?: string;
  timestamp: string;
}

export interface FavoriteItem {
  id: string;
  userId: string;
  name: string;
  lat: number;
  lon: number;
  country?: string;
  admin1?: string;
  createdAt: string;
}

interface DatabaseSchema {
  users: User[];
  history: HistoryItem[];
  favorites: FavoriteItem[];
}

// Ensure database file and directory exist
function initDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initialData: DatabaseSchema = {
      users: [],
      history: [],
      favorites: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

// Read database contents
function readDb(): DatabaseSchema {
  initDb();
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading DB, resetting database', err);
    return { users: [], history: [], favorites: [] };
  }
}

// Write database contents
function writeDb(data: DatabaseSchema) {
  initDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Helper: hash password
export function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

// Helper: generate random token / salt
export function generateRandomString(length: number = 16): string {
  return crypto.randomBytes(length).toString('hex');
}

// DB Operations
export const db = {
  // User operations
  createUser(username: string, passwordPlain: string): User {
    const database = readDb();
    const existingUser = database.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (existingUser) {
      throw new Error('Username already exists');
    }

    const salt = generateRandomString(16);
    const passwordHash = hashPassword(passwordPlain, salt);
    const newUser: User = {
      id: generateRandomString(8),
      username,
      passwordHash,
      salt,
      createdAt: new Date().toISOString()
    };

    database.users.push(newUser);
    writeDb(database);
    return newUser;
  },

  getUserByUsername(username: string): User | undefined {
    const database = readDb();
    return database.users.find(u => u.username.toLowerCase() === username.toLowerCase());
  },

  getUserById(id: string): User | undefined {
    const database = readDb();
    return database.users.find(u => u.id === id);
  },

  // History operations
  getUserHistory(userId: string): HistoryItem[] {
    const database = readDb();
    return database.history
      .filter(h => h.userId === userId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  addHistoryItem(userId: string, query: string, lat: number, lon: number, country?: string, admin1?: string): HistoryItem {
    const database = readDb();
    
    // Check if the exact search query already exists for this user in history and remove duplicates
    // to keep it clean and tidy
    database.history = database.history.filter(
      h => !(h.userId === userId && h.query.toLowerCase() === query.toLowerCase())
    );

    const newItem: HistoryItem = {
      id: generateRandomString(8),
      userId,
      query,
      lat,
      lon,
      country,
      admin1,
      timestamp: new Date().toISOString()
    };

    database.history.push(newItem);
    
    // Limit history items to last 30 items per user
    const userItems = database.history.filter(h => h.userId === userId);
    if (userItems.length > 30) {
      const excessCount = userItems.length - 30;
      // Find oldest items of this user
      const oldestItemsIds = userItems
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
        .slice(0, excessCount)
        .map(h => h.id);
      
      database.history = database.history.filter(h => !oldestItemsIds.includes(h.id));
    }

    writeDb(database);
    return newItem;
  },

  clearUserHistory(userId: string): void {
    const database = readDb();
    database.history = database.history.filter(h => h.userId !== userId);
    writeDb(database);
  },

  deleteHistoryItem(userId: string, itemId: string): void {
    const database = readDb();
    database.history = database.history.filter(h => !(h.id === itemId && h.userId === userId));
    writeDb(database);
  },

  // Favorites operations
  getUserFavorites(userId: string): FavoriteItem[] {
    const database = readDb();
    return database.favorites.filter(f => f.userId === userId);
  },

  addFavorite(userId: string, name: string, lat: number, lon: number, country?: string, admin1?: string): FavoriteItem {
    const database = readDb();
    
    // Check if already is favorite
    const exists = database.favorites.find(
      f => f.userId === userId && 
           Math.abs(f.lat - lat) < 0.01 && 
           Math.abs(f.lon - lon) < 0.01
    );
    if (exists) {
      return exists;
    }

    const newItem: FavoriteItem = {
      id: generateRandomString(8),
      userId,
      name,
      lat,
      lon,
      country,
      admin1,
      createdAt: new Date().toISOString()
    };

    database.favorites.push(newItem);
    writeDb(database);
    return newItem;
  },

  removeFavorite(userId: string, favoriteId: string): void {
    const database = readDb();
    database.favorites = database.favorites.filter(f => !(f.id === favoriteId && f.userId === userId));
    writeDb(database);
  },

  removeFavoriteByCoords(userId: string, lat: number, lon: number): void {
    const database = readDb();
    database.favorites = database.favorites.filter(
      f => !(f.userId === userId && Math.abs(f.lat - lat) < 0.01 && Math.abs(f.lon - lon) < 0.01)
    );
    writeDb(database);
  }
};
