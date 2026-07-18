import React, { useState, useEffect } from 'react';
import { 
  CloudSun, LogOut, User as UserIcon, Loader2, 
  AlertCircle, ShieldAlert, Thermometer, RefreshCw,
  Sun, Moon, Compass
} from 'lucide-react';
import { 
  User, FavoriteItem, HistoryItem, LocationSearchResult, 
  UnifiedWeatherResponse 
} from './types';
import SearchInput from './components/SearchInput';
import CurrentWeatherCard from './components/CurrentWeatherCard';
import AirQualityCard from './components/AirQualityCard';
import DailyForecastSection from './components/DailyForecastSection';
import HourlyTrendChart from './components/HourlyTrendChart';
import SidebarLists from './components/SidebarLists';
import AuthScreen from './components/AuthScreen';

// Default starting location: Paris, France
const DEFAULT_LOCATION = {
  name: 'Paris',
  latitude: 48.8566,
  longitude: 2.3522,
  country: 'France',
  admin1: 'Île-de-France'
};

export default function App() {
  // Authentication State
  const [token, setToken] = useState<string | null>(localStorage.getItem('weather_token'));
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(!!localStorage.getItem('weather_token'));

  // Weather Navigation State
  const [activeLocation, setActiveLocation] = useState<LocationSearchResult>({
    id: 1,
    name: DEFAULT_LOCATION.name,
    latitude: DEFAULT_LOCATION.latitude,
    longitude: DEFAULT_LOCATION.longitude,
    country: DEFAULT_LOCATION.country,
    admin1: DEFAULT_LOCATION.admin1
  });
  const [isCelsius, setIsCelsius] = useState<boolean>(
    localStorage.getItem('weather_unit') !== 'fahrenheit'
  );

  // App Layout views
  const [isAuthView, setIsAuthView] = useState<boolean>(false);

  // Data storage states
  const [weatherData, setWeatherData] = useState<UnifiedWeatherResponse | null>(null);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Loading & Error states
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Restore authentication state on mount
  useEffect(() => {
    const restoreSession = async () => {
      if (!token) {
        setIsAuthLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          setIsAuthenticated(true);
          
          // Load user preferences
          await Promise.all([
            fetchFavorites(token),
            fetchHistory(token)
          ]);
        } else {
          // Token is invalid/expired
          localStorage.removeItem('weather_token');
          setToken(null);
        }
      } catch (err) {
        console.error('Error verifying auth session:', err);
      } finally {
        setIsAuthLoading(false);
      }
    };

    restoreSession();
  }, [token]);

  // 2. Fetch weather details whenever active location or units change
  useEffect(() => {
    const loadWeather = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const unitQuery = isCelsius ? 'celsius' : 'fahrenheit';
        const res = await fetch(
          `/api/weather?lat=${activeLocation.latitude}&lon=${activeLocation.longitude}&unit=${unitQuery}`
        );

        if (!res.ok) {
          throw new Error('Failed to load weather data for the selected coordinates');
        }

        const data: UnifiedWeatherResponse = await res.json();
        setWeatherData(data);
      } catch (err: any) {
        setError(err.message || 'Unable to connect to the weather network. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    loadWeather();
  }, [activeLocation, isCelsius]);

  // Fetching helper: favorites
  const fetchFavorites = async (authToken: string) => {
    try {
      const res = await fetch('/api/favorites', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setFavorites(data);
      }
    } catch (err) {
      console.error('Error loading favorites:', err);
    }
  };

  // Fetching helper: history
  const fetchHistory = async (authToken: string) => {
    try {
      const res = await fetch('/api/history', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error('Error loading history:', err);
    }
  };

  // Auth success callback
  const handleAuthSuccess = (newToken: string, authenticatedUser: User) => {
    localStorage.setItem('weather_token', newToken);
    setToken(newToken);
    setUser(authenticatedUser);
    setIsAuthenticated(true);
    setIsAuthView(false);
  };

  // Logout callback
  const handleLogout = () => {
    localStorage.removeItem('weather_token');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    setFavorites([]);
    setHistory([]);
    setIsAuthView(false);
  };

  // Toggle unit Celsius vs Fahrenheit
  const handleToggleUnits = () => {
    const nextCelsius = !isCelsius;
    setIsCelsius(nextCelsius);
    localStorage.setItem('weather_unit', nextCelsius ? 'celsius' : 'fahrenheit');
  };

  // Handle Location Selected from Search Input
  const handleLocationSelect = async (loc: LocationSearchResult) => {
    setActiveLocation(loc);
    setIsAuthView(false);

    // Save search to history if logged in
    if (isAuthenticated && token) {
      try {
        const res = await fetch('/api/history', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            query: loc.name,
            lat: loc.latitude,
            lon: loc.longitude,
            country: loc.country,
            admin1: loc.admin1
          })
        });

        if (res.ok) {
          const updatedHistory = await res.json();
          setHistory(updatedHistory);
        }
      } catch (err) {
        console.error('Error saving history item:', err);
      }
    }
  };

  // GPS Location Trigger
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(`/api/reverse-geocode?lat=${latitude}&lon=${longitude}`);
          if (res.ok) {
            const data = await res.json();
            const currentLoc: LocationSearchResult = {
              id: Date.now(),
              name: data.name || 'Current Location',
              latitude,
              longitude,
              admin1: data.admin1,
              country: data.country
            };
            handleLocationSelect(currentLoc);
          } else {
            throw new Error('Reverse geocoding response not ok');
          }
        } catch (err) {
          console.error('Error reverse geocoding location:', err);
          const currentLoc: LocationSearchResult = {
            id: Date.now(),
            name: 'Current Location',
            latitude,
            longitude,
            admin1: `${latitude.toFixed(2)}N`,
            country: `${longitude.toFixed(2)}E`
          };
          handleLocationSelect(currentLoc);
        } finally {
          setIsLoadingLocation(false);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        alert('Could not retrieve your location. Make sure GPS access is allowed.');
        setIsLoadingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Add/Remove favorite
  const handleToggleFavorite = async () => {
    if (!isAuthenticated || !token) return;

    const existingFav = favorites.find(
      (f) => 
        Math.abs(f.lat - activeLocation.latitude) < 0.01 && 
        Math.abs(f.lon - activeLocation.longitude) < 0.01
    );

    try {
      if (existingFav) {
        // Remove Favorite
        const res = await fetch(`/api/favorites/${existingFav.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
          const updatedFavs = await res.json();
          setFavorites(updatedFavs);
        }
      } else {
        // Add Favorite
        const res = await fetch('/api/favorites', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            name: activeLocation.name,
            lat: activeLocation.latitude,
            lon: activeLocation.longitude,
            country: activeLocation.country,
            admin1: activeLocation.admin1
          })
        });

        if (res.ok) {
          const updatedFavs = await res.json();
          setFavorites(updatedFavs);
        }
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  // Sidebar List Actions
  const handleSelectFavorite = (fav: FavoriteItem) => {
    setActiveLocation({
      id: parseInt(fav.id, 16) || Date.now(),
      name: fav.name,
      latitude: fav.lat,
      longitude: fav.lon,
      country: fav.country,
      admin1: fav.admin1
    });
    setIsAuthView(false);
  };

  const handleSelectHistory = (hist: HistoryItem) => {
    setActiveLocation({
      id: parseInt(hist.id, 16) || Date.now(),
      name: hist.query,
      latitude: hist.lat,
      longitude: hist.lon,
      country: hist.country,
      admin1: hist.admin1
    });
    setIsAuthView(false);
  };

  const handleDeleteFavorite = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!token) return;
    try {
      const res = await fetch(`/api/favorites/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const updatedFavs = await res.json();
        setFavorites(updatedFavs);
      }
    } catch (err) {
      console.error('Error deleting favorite:', err);
    }
  };

  const handleDeleteHistory = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!token) return;
    try {
      const res = await fetch(`/api/history/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const updatedHistory = await res.json();
        setHistory(updatedHistory);
      }
    } catch (err) {
      console.error('Error deleting history item:', err);
    }
  };

  const handleClearHistory = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/history/clear', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setHistory([]);
      }
    } catch (err) {
      console.error('Error clearing history:', err);
    }
  };

  // Derived properties
  const isCurrentlyFavorited = favorites.some(
    (f) => 
      Math.abs(f.lat - activeLocation.latitude) < 0.01 && 
      Math.abs(f.lon - activeLocation.longitude) < 0.01
  );

  // Map hourly trend data
  const hourlyTrendPoints = weatherData?.weather.hourly ? 
    weatherData.weather.hourly.time.slice(0, 24).map((time, idx) => ({
      time,
      temp: weatherData.weather.hourly.temperature_2m[idx],
      precipProb: weatherData.weather.hourly.precipitation_probability ? 
        weatherData.weather.hourly.precipitation_probability[idx] : 0,
      weatherCode: weatherData.weather.hourly.weather_code[idx]
    })) : [];

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#0d1117] flex flex-col items-center justify-center text-white">
        <Loader2 size={32} className="animate-spin text-dark-blue mb-4" />
        <p className="text-sm font-semibold text-dark-muted">Synchronizing with Skycast Pro...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0d1117] bg-gradient-to-tr from-[#12161f] via-[#0d1117] to-[#161c28] text-dark-text font-sans flex flex-col items-center justify-center p-6 selection:bg-dark-blue/20">
        <div className="w-full max-w-md text-center mb-8">
          <div className="inline-flex p-3 bg-dark-active border border-dark-border text-dark-blue rounded-2xl mb-4 shadow-xl">
            <CloudSun size={36} className="text-dark-blue" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-2">
            Skycast Pro
          </h1>
          <p className="text-sm text-dark-muted leading-relaxed max-w-sm mx-auto">
            Your premium weather engine. Sign in or create an account to start tracking accurate real-time weather analytics.
          </p>
        </div>
        <AuthScreen onAuthSuccess={handleAuthSuccess} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1117] bg-gradient-to-tr from-[#12161f] via-[#0d1117] to-[#161c28] text-dark-text font-sans selection:bg-dark-blue/20 pb-12 transition-colors duration-300">
      {/* 1. Header Topbar */}
      <header className="sticky top-0 z-40 w-full bg-[#161b22]/80 backdrop-blur-md border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo & Title */}
          <button 
            onClick={() => setIsAuthView(false)}
            className="flex items-center gap-2.5 group hover:opacity-90 active:scale-95 transition-all text-left cursor-pointer"
          >
            <div className="p-2 bg-dark-active border border-dark-border text-dark-blue rounded-xl">
              <CloudSun size={20} className="group-hover:rotate-12 transition-transform duration-300 text-dark-blue" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white">
                Skycast Pro
              </h1>
              <p className="text-[10px] text-dark-blue font-bold uppercase tracking-wider">
                Weather Portal
              </p>
            </div>
          </button>

          {/* User Section / Actions */}
          <div className="flex items-center gap-3">
            {isAuthenticated && user && (
              <div className="flex items-center gap-2.5">
                <div className="hidden sm:flex flex-col items-end text-right">
                  <span className="text-xs font-bold text-white">
                    {user.username}
                  </span>
                  <span className="text-[9px] font-semibold text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Account Synced
                  </span>
                </div>
                <div className="p-2 bg-dark-active border border-dark-border rounded-lg text-dark-blue">
                  <UserIcon size={14} />
                </div>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-2 hover:bg-rose-950/20 text-dark-muted hover:text-rose-400 rounded-lg transition-all active:scale-95 cursor-pointer"
                >
                  <LogOut size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. Main Content Stage */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Core Dashboard Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Content Column (8 Cols on Desktop): Core Weather Details */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Desktop search bar on top of the weather details */}
            <div className="lg:hidden">
              <SearchInput 
                onLocationSelect={handleLocationSelect} 
                onUseCurrentLocation={handleUseCurrentLocation}
                isLoadingLocation={isLoadingLocation}
              />
            </div>

            {isLoading ? (
              // Super smooth skeleton loader
              <div className="space-y-6 animate-pulse">
                <div className="bg-dark-surface border border-dark-border/35 h-72 rounded-xl"></div>
                <div className="bg-dark-surface border border-dark-border/35 h-44 rounded-xl"></div>
                <div className="bg-dark-surface border border-dark-border/35 h-96 rounded-xl"></div>
              </div>
            ) : error ? (
              // Error feedback
              <div className="bg-dark-surface border border-dark-border rounded-xl p-8 text-center space-y-4">
                <AlertCircle className="text-rose-500 mx-auto" size={40} />
                <h3 className="text-base font-bold text-white">Weather Lookup Failed</h3>
                <p className="text-sm text-dark-muted max-w-md mx-auto">
                  {error}
                </p>
                <button 
                  onClick={() => handleLocationSelect(activeLocation)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-dark-active hover:bg-dark-hover text-rose-400 border border-dark-border rounded-lg text-xs font-bold transition-all cursor-pointer"
                >
                  <RefreshCw size={13} /> Retry Lookup
                </button>
              </div>
            ) : weatherData ? (
              // Full Weather Data Display
              <div className="space-y-6 animate-fade-in">
                
                {/* Current Weather Card */}
                <CurrentWeatherCard 
                  current={weatherData.weather.current}
                  daily={weatherData.weather.daily}
                  locationName={activeLocation.name}
                  admin1={activeLocation.admin1}
                  country={activeLocation.country}
                  isFavorite={isCurrentlyFavorited}
                  onToggleFavorite={handleToggleFavorite}
                  isAuthenticated={isAuthenticated}
                  isCelsius={isCelsius}
                  onToggleUnits={handleToggleUnits}
                />

                {/* Hourly Temperature & Rain Chart */}
                <HourlyTrendChart 
                  data={hourlyTrendPoints} 
                  isCelsius={isCelsius}
                />

                {/* 7-Day Forecast & Air Quality Section Split */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <DailyForecastSection 
                    data={weatherData.weather.daily} 
                    isCelsius={isCelsius}
                  />
                  <AirQualityCard data={weatherData.airQuality} />
                </div>

              </div>
            ) : null}
          </div>

          {/* Right Search & Lists Column (4 Cols on Desktop) */}
          <div className="lg:col-span-4 space-y-6 sticky top-22">
            <div className="hidden lg:block">
              <SearchInput 
                onLocationSelect={handleLocationSelect} 
                onUseCurrentLocation={handleUseCurrentLocation}
                isLoadingLocation={isLoadingLocation}
              />
            </div>

            <SidebarLists 
              favorites={favorites}
              history={history}
              isAuthenticated={isAuthenticated}
              onSelectFavorite={handleSelectFavorite}
              onSelectHistory={handleSelectHistory}
              onDeleteFavorite={handleDeleteFavorite}
              onDeleteHistory={handleDeleteHistory}
              onClearHistory={handleClearHistory}
              onOpenAuth={() => {}}
            />
          </div>

        </div>
      </main>
    </div>
  );
}
