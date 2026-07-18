import React from 'react';
import { 
  Heart, Sun, Wind, Droplets, ArrowUp, ArrowDown, 
  Compass, Shield, Eye, SunDim, CloudSun 
} from 'lucide-react';
import { CurrentWeather, DailyWeather } from '../types';
import { getWeatherInfo, formatWindDirection } from '../utils/weatherUtils';
import WeatherIcon from './WeatherIcon';

interface CurrentWeatherCardProps {
  current: CurrentWeather;
  daily: DailyWeather;
  locationName: string;
  admin1?: string;
  country?: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  isAuthenticated: boolean;
  isCelsius: boolean;
  onToggleUnits: () => void;
}

export default function CurrentWeatherCard({
  current,
  daily,
  locationName,
  admin1,
  country,
  isFavorite,
  onToggleFavorite,
  isAuthenticated,
  isCelsius,
  onToggleUnits
}: CurrentWeatherCardProps) {
  const weatherInfo = getWeatherInfo(current.weather_code, current.is_day === 1);
  const todayMax = daily.temperature_2m_max[0];
  const todayMin = daily.temperature_2m_min[0];
  const todaySunrise = daily.sunrise ? daily.sunrise[0] : '';
  const todaySunset = daily.sunset ? daily.sunset[0] : '';
  const todayUv = daily.uv_index_max ? daily.uv_index_max[0] : 0;

  // Format sunrise/sunset to friendly local times
  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  // UV description
  const getUvLevel = (uv: number) => {
    if (uv <= 2) return 'Low';
    if (uv <= 5) return 'Moderate';
    if (uv <= 7) return 'High';
    if (uv <= 10) return 'Very High';
    return 'Extreme';
  };

  return (
    <div className="relative overflow-hidden rounded-2xl p-8 transition-all duration-300 bg-dark-surface/40 border border-dark-border text-dark-text shadow-xl">
      {/* Absolute subtle background glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-dark-blue/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

      {/* Header Info */}
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-dark-blue bg-dark-active/60 border border-dark-border px-2.5 py-0.5 rounded-md">
              Current Conditions
            </span>
            <button
              onClick={onToggleUnits}
              className="text-[11px] font-bold uppercase text-dark-text bg-dark-active border border-dark-border hover:bg-dark-hover px-2.5 py-0.5 rounded-md transition-colors active:scale-95 cursor-pointer"
            >
              Switch to °{isCelsius ? 'F' : 'C'}
            </button>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-white mt-3 flex items-center gap-2">
            {locationName}
          </h2>
          {(admin1 || country) && (
            <p className="text-xs font-semibold text-dark-muted">
              {[admin1, country].filter(Boolean).join(', ')}
            </p>
          )}
        </div>

        {/* Favorite Icon */}
        {isAuthenticated && (
          <button
            onClick={onToggleFavorite}
            className={`p-2.5 rounded-lg border transition-all active:scale-95 cursor-pointer ${
              isFavorite 
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-400 shadow-md shadow-rose-500/5' 
                : 'bg-dark-active border-dark-border hover:bg-dark-hover text-dark-muted hover:text-white'
            }`}
          >
            <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      {/* Temperature & Icon Row */}
      <div className="flex items-center justify-between my-8">
        <div>
          <div className="flex items-start">
            <span className="text-[82px] font-extralight tracking-tighter leading-none text-white">
              {Math.round(current.temperature_2m)}
            </span>
            <span className="text-3xl font-light text-dark-blue mt-1">°</span>
          </div>
          <div className="flex items-center gap-2.5 mt-2">
            <span className="font-semibold text-xs text-dark-blue bg-dark-active border border-dark-border px-2.5 py-1 rounded-md">
              {weatherInfo.label}
            </span>
            <span className="text-xs font-semibold text-dark-muted flex items-center gap-1">
              <ArrowUp size={12} className="text-emerald-500" /> {Math.round(todayMax)}°
              <ArrowDown size={12} className="text-rose-400" /> {Math.round(todayMin)}°
            </span>
          </div>
        </div>

        {/* Grand Weather Icon */}
        <div className="relative p-5 bg-dark-active/30 rounded-2xl border border-dark-border backdrop-blur-md shadow-lg animate-bounce-slow">
          <WeatherIcon 
            name={weatherInfo.iconName} 
            size={72} 
            className="text-dark-blue drop-shadow-[0_4px_12px_rgba(88,166,255,0.25)]"
          />
        </div>
      </div>

      {/* Grid of Weather Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-dark-active/25 border border-dark-border backdrop-blur-md p-4 rounded-xl">
        {/* Feels Like */}
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-dark-active border border-dark-border text-dark-blue shrink-0">
            <CloudSun size={15} />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase font-bold text-dark-muted tracking-wider">Feels Like</span>
            <span className="text-sm font-semibold text-white">{Math.round(current.apparent_temperature)}°</span>
          </div>
        </div>

        {/* Humidity */}
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-dark-active border border-dark-border text-dark-blue shrink-0">
            <Droplets size={15} />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase font-bold text-dark-muted tracking-wider">Humidity</span>
            <span className="text-sm font-semibold text-white">{current.relative_humidity_2m}%</span>
          </div>
        </div>

        {/* Wind Speed */}
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-dark-active border border-dark-border text-dark-blue shrink-0">
            <Wind size={15} />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase font-bold text-dark-muted tracking-wider">Wind</span>
            <span className="text-sm font-semibold text-white truncate">
              {current.wind_speed_10m} {isCelsius ? 'km/h' : 'mph'}
            </span>
          </div>
        </div>

        {/* UV Index */}
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-dark-active border border-dark-border text-dark-blue shrink-0">
            <SunDim size={15} />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase font-bold text-dark-muted tracking-wider">UV Index</span>
            <span className="text-sm font-semibold text-white truncate">
              {todayUv.toFixed(1)} <span className="text-[10px] font-bold text-dark-blue">({getUvLevel(todayUv)})</span>
            </span>
          </div>
        </div>
      </div>

      {/* Extra Row: Sunrise / Sunset & Barometric Pressure */}
      <div className="flex flex-wrap justify-between items-center mt-5 pt-4 border-t border-dark-border text-xs font-semibold text-dark-muted gap-3">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <Sun size={13} className="text-amber-500" /> Rise: <strong className="text-dark-text">{formatTime(todaySunrise)}</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <SunDim size={13} className="text-orange-400" /> Set: <strong className="text-dark-text">{formatTime(todaySunset)}</strong>
          </span>
        </div>
        <div>
          <span>Pressure: <strong className="text-dark-text">{Math.round(current.pressure_msl)} hPa</strong></span>
        </div>
      </div>
    </div>
  );
}
