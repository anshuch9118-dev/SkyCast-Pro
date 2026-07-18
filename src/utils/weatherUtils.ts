import { WeatherInfo } from '../types';

export function getWeatherInfo(code: number, isDay: boolean = true): WeatherInfo {
  // WMO Weather Interpretation Codes (WW)
  switch (code) {
    case 0:
      return {
        label: isDay ? 'Clear Sky' : 'Clear Night',
        iconName: isDay ? 'Sun' : 'Moon',
        bgGradient: isDay 
          ? 'from-sky-400 via-amber-200/50 to-blue-500' 
          : 'from-slate-900 via-indigo-950 to-slate-900',
        textColor: isDay ? 'text-blue-950' : 'text-blue-50',
        cardBg: isDay ? 'bg-amber-50/40 border-amber-200/50' : 'bg-slate-900/60 border-indigo-950/40'
      };
    case 1:
    case 2:
      return {
        label: isDay ? 'Mainly Clear' : 'Partly Cloudy',
        iconName: isDay ? 'CloudSun' : 'CloudMoon',
        bgGradient: isDay 
          ? 'from-blue-400 via-slate-100 to-sky-500' 
          : 'from-slate-950 via-slate-900 to-indigo-950',
        textColor: isDay ? 'text-slate-900' : 'text-slate-100',
        cardBg: isDay ? 'bg-white/60 border-slate-200/50' : 'bg-slate-900/60 border-slate-800'
      };
    case 3:
      return {
        label: 'Overcast',
        iconName: 'Cloud',
        bgGradient: 'from-slate-300 via-zinc-200 to-slate-400',
        textColor: 'text-slate-900',
        cardBg: 'bg-slate-100/75 border-slate-300/40'
      };
    case 45:
    case 48:
      return {
        label: 'Foggy',
        iconName: 'CloudFog',
        bgGradient: 'from-zinc-400 via-slate-300 to-zinc-500',
        textColor: 'text-zinc-950',
        cardBg: 'bg-zinc-100/75 border-zinc-300/40'
      };
    case 51:
    case 53:
    case 55:
      return {
        label: 'Drizzle',
        iconName: 'CloudDrizzle',
        bgGradient: 'from-sky-200 via-blue-300 to-slate-400',
        textColor: 'text-blue-950',
        cardBg: 'bg-sky-50/60 border-sky-200/50'
      };
    case 56:
    case 57:
      return {
        label: 'Freezing Drizzle',
        iconName: 'CloudSnow',
        bgGradient: 'from-cyan-100 via-blue-200 to-zinc-400',
        textColor: 'text-blue-900',
        cardBg: 'bg-cyan-50/60 border-cyan-200/50'
      };
    case 61:
    case 63:
    case 65:
      return {
        label: 'Rainy',
        iconName: 'CloudRain',
        bgGradient: 'from-blue-500 via-slate-400 to-blue-700',
        textColor: 'text-slate-900',
        cardBg: 'bg-blue-50/50 border-blue-200/50'
      };
    case 66:
    case 67:
      return {
        label: 'Freezing Rain',
        iconName: 'CloudSnow',
        bgGradient: 'from-cyan-200 via-blue-300 to-slate-500',
        textColor: 'text-sky-950',
        cardBg: 'bg-cyan-50/50 border-cyan-200/50'
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        label: 'Snowy',
        iconName: 'Snowflake',
        bgGradient: 'from-blue-50 via-indigo-100 to-blue-200',
        textColor: 'text-indigo-950',
        cardBg: 'bg-white/80 border-indigo-100/60'
      };
    case 80:
    case 81:
    case 82:
      return {
        label: 'Heavy Showers',
        iconName: 'CloudRain',
        bgGradient: 'from-blue-600 via-indigo-400 to-slate-600',
        textColor: 'text-white',
        cardBg: 'bg-indigo-950/20 border-indigo-200/25'
      };
    case 85:
    case 86:
      return {
        label: 'Snow Showers',
        iconName: 'CloudSnow',
        bgGradient: 'from-slate-100 via-indigo-200 to-blue-200',
        textColor: 'text-indigo-900',
        cardBg: 'bg-indigo-50/50 border-indigo-200/50'
      };
    case 95:
    case 96:
    case 99:
      return {
        label: 'Thunderstorm',
        iconName: 'CloudLightning',
        bgGradient: 'from-slate-800 via-indigo-950 to-slate-900',
        textColor: 'text-indigo-100',
        cardBg: 'bg-slate-950/50 border-indigo-950/50'
      };
    default:
      return {
        label: 'Unknown',
        iconName: 'Cloud',
        bgGradient: 'from-slate-300 via-zinc-200 to-slate-400',
        textColor: 'text-slate-900',
        cardBg: 'bg-slate-100/70 border-slate-300/40'
      };
  }
}

export function formatDayOfWeek(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  
  if (date.toDateString() === today.toDateString()) {
    return 'Today';
  }
  
  return date.toLocaleDateString('en-US', { weekday: 'long' });
}

export function formatShortDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export interface AqiInfo {
  value: number;
  label: string;
  colorClass: string;
  bgColorClass: string;
}

export function getAqiInfo(aqi: number): AqiInfo {
  if (aqi <= 50) {
    return {
      value: aqi,
      label: 'Good',
      colorClass: 'text-emerald-600 dark:text-emerald-400',
      bgColorClass: 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/40'
    };
  } else if (aqi <= 100) {
    return {
      value: aqi,
      label: 'Moderate',
      colorClass: 'text-amber-600 dark:text-amber-400',
      bgColorClass: 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40'
    };
  } else if (aqi <= 150) {
    return {
      value: aqi,
      label: 'Unhealthy for Sensitive Groups',
      colorClass: 'text-orange-600 dark:text-orange-400',
      bgColorClass: 'bg-orange-50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-900/40'
    };
  } else if (aqi <= 200) {
    return {
      value: aqi,
      label: 'Unhealthy',
      colorClass: 'text-rose-600 dark:text-rose-400',
      bgColorClass: 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40'
    };
  } else {
    return {
      value: aqi,
      label: 'Very Unhealthy',
      colorClass: 'text-purple-600 dark:text-purple-400',
      bgColorClass: 'bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900/40'
    };
  }
}

export function formatWindDirection(deg: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(deg / 22.5) % 16;
  return directions[index];
}
