import React from 'react';
import { Calendar, Droplets } from 'lucide-react';
import { DailyWeather } from '../types';
import { getWeatherInfo, formatDayOfWeek, formatShortDate } from '../utils/weatherUtils';
import WeatherIcon from './WeatherIcon';

interface DailyForecastSectionProps {
  data: DailyWeather;
  isCelsius: boolean;
}

export default function DailyForecastSection({ data, isCelsius }: DailyForecastSectionProps) {
  if (!data || !data.time || data.time.length === 0) return null;

  // Find weekly extremes for the range bar
  const allMaxs = data.temperature_2m_max;
  const allMins = data.temperature_2m_min;
  const weeklyMin = Math.min(...allMins);
  const weeklyMax = Math.max(...allMaxs);
  const weeklyRange = weeklyMax - weeklyMin === 0 ? 1 : weeklyMax - weeklyMin;

  return (
    <div className="bg-dark-surface border border-dark-border rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-5 border-b border-dark-border pb-3">
        <Calendar size={18} className="text-dark-blue" />
        <h3 className="text-sm font-bold text-white">
          7-Day Forecast & Temperature Spans
        </h3>
      </div>

      <div className="space-y-4">
        {data.time.map((timeStr, idx) => {
          const maxTemp = data.temperature_2m_max[idx];
          const minTemp = data.temperature_2m_min[idx];
          const weatherCode = data.weather_code[idx];
          const precipSum = data.precipitation_sum ? data.precipitation_sum[idx] : 0;
          
          const weatherInfo = getWeatherInfo(weatherCode, true);
          const dayLabel = formatDayOfWeek(timeStr);
          const dateLabel = formatShortDate(timeStr);

          // Calculate range pill percentages
          const leftPercent = ((minTemp - weeklyMin) / weeklyRange) * 100;
          const widthPercent = ((maxTemp - minTemp) / weeklyRange) * 100;

          return (
            <div 
              key={timeStr}
              className="grid grid-cols-12 items-center gap-2 text-sm text-dark-text py-1"
            >
              {/* Day & Date */}
              <div className="col-span-4 flex flex-col justify-center">
                <span className="font-semibold text-white truncate">
                  {dayLabel}
                </span>
                <span className="text-[10px] text-dark-muted">
                  {dateLabel}
                </span>
              </div>

              {/* Weather Icon and description / Rain prob */}
              <div className="col-span-3 flex items-center gap-2.5">
                <div className="shrink-0 p-1.5 rounded-lg bg-dark-active border border-dark-border/40">
                  <WeatherIcon 
                    name={weatherInfo.iconName} 
                    className="text-dark-blue"
                    size={18}
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-medium text-dark-muted truncate">
                    {weatherInfo.label}
                  </span>
                  {precipSum > 0 && (
                    <span className="text-[9px] text-dark-blue font-bold flex items-center gap-0.5">
                      <Droplets size={9} />
                      {precipSum.toFixed(1)} mm
                    </span>
                  )}
                </div>
              </div>

              {/* Min Temp */}
              <div className="col-span-1 text-right pr-1 font-medium text-dark-muted">
                {Math.round(minTemp)}°
              </div>

              {/* Temperature Span Bar */}
              <div className="col-span-3 relative h-1.5 bg-dark-active rounded-full overflow-hidden">
                <div
                  style={{
                    left: `${leftPercent}%`,
                    width: `${Math.max(widthPercent, 5)}%`, // minimum width of 5% so it's visible
                  }}
                  className="absolute top-0 bottom-0 bg-gradient-to-r from-dark-blue/80 to-emerald-500/80 rounded-full"
                ></div>
              </div>

              {/* Max Temp */}
              <div className="col-span-1 text-right font-semibold text-white">
                {Math.round(maxTemp)}°
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
