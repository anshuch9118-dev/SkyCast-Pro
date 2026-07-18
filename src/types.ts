export interface User {
  id: string;
  username: string;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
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

export interface LocationSearchResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string; // State/Province
  country_code?: string;
}

// Open-Meteo Current Weather Response
export interface CurrentWeather {
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  weather_code: number;
  cloud_cover: number;
  pressure_msl: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
}

// Open-Meteo Hourly Response
export interface HourlyWeather {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m: number[];
  apparent_temperature: number[];
  precipitation_probability: number[];
  weather_code: number[];
  wind_speed_10m: number[];
}

// Open-Meteo Daily Response
export interface DailyWeather {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  apparent_temperature_max: number[];
  apparent_temperature_min: number[];
  sunrise: string[];
  sunset: string[];
  uv_index_max: number[];
  precipitation_sum: number[];
  wind_speed_10m_max: number[];
}

export interface WeatherData {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current: CurrentWeather;
  hourly: HourlyWeather;
  daily: DailyWeather;
}

export interface AirQualityData {
  latitude: number;
  longitude: number;
  current: {
    pm2_5: number;
    pm10: number;
    nitrogen_dioxide: number;
    sulphur_dioxide: number;
    ozone: number;
    us_aqi: number;
  };
}

export interface UnifiedWeatherResponse {
  weather: WeatherData;
  airQuality: AirQualityData | null;
}

export interface WeatherInfo {
  label: string;
  iconName: string;
  bgGradient: string; // Tailwind class
  textColor: string;
  cardBg: string;
}
