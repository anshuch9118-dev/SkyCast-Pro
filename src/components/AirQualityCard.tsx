import React from 'react';
import { Activity, ShieldAlert, Wind, AlertCircle } from 'lucide-react';
import { AirQualityData } from '../types';
import { getAqiInfo } from '../utils/weatherUtils';

interface AirQualityCardProps {
  data: AirQualityData | null;
}

export default function AirQualityCard({ data }: AirQualityCardProps) {
  if (!data || !data.current) {
    return (
      <div className="bg-dark-surface border border-dark-border rounded-2xl p-5 text-center">
        <p className="text-xs text-dark-muted">Air Quality data unavailable for this coordinate.</p>
      </div>
    );
  }

  const { us_aqi, pm2_5, pm10, nitrogen_dioxide, sulphur_dioxide, ozone } = data.current;
  const aqiInfo = getAqiInfo(Math.round(us_aqi));

  // Gauge bar percentage
  const aqiPercent = Math.min((us_aqi / 300) * 100, 100);

  return (
    <div className="bg-dark-surface border border-dark-border rounded-2xl p-6 flex flex-col justify-between h-full transition-all duration-300">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Activity size={18} className="text-teal-400" />
            Air Quality Index (AQI)
          </h3>
          <span className="text-[10px] font-mono font-bold bg-dark-active text-dark-muted border border-dark-border px-2 py-0.5 rounded-md">
            US AQI
          </span>
        </div>

        {/* AQI gauge and main number */}
        <div className="flex items-center gap-5 mt-2">
          {/* Circular/Linear Gauge */}
          <div className="relative flex items-center justify-center shrink-0">
            <svg width="76" height="76" className="transform -rotate-90">
              {/* Background Circle */}
              <circle
                cx="38"
                cy="38"
                r="32"
                stroke="var(--color-dark-border)"
                strokeWidth="6"
                fill="none"
              />
              {/* Highlight Circle */}
              <circle
                cx="38"
                cy="38"
                r="32"
                stroke="currentColor"
                strokeWidth="6"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 32}`}
                strokeDashoffset={`${2 * Math.PI * 32 * (1 - aqiPercent / 100)}`}
                strokeLinecap="round"
                className={`${aqiInfo.colorClass} transition-all duration-1000 ease-out`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-white">
                {Math.round(us_aqi)}
              </span>
              <span className="text-[9px] text-dark-muted font-bold uppercase">
                AQI
              </span>
            </div>
          </div>

          <div className="flex-1">
            <div className={`text-xs font-bold px-2.5 py-1 inline-block rounded-md border ${aqiInfo.bgColorClass}`}>
              {aqiInfo.label}
            </div>
            <p className="text-[11px] text-dark-muted mt-2 leading-relaxed">
              Air quality is considered {aqiInfo.label.toLowerCase()} for the general population.
            </p>
          </div>
        </div>
      </div>

      {/* Grid of separate pollutants */}
      <div className="grid grid-cols-3 gap-2.5 mt-6 border-t border-dark-border pt-4">
        {/* PM2.5 */}
        <div className="bg-dark-active/30 border border-dark-border/50 p-2 rounded-xl text-center">
          <span className="text-[10px] text-dark-muted block font-medium">PM2.5</span>
          <span className="text-xs font-bold text-dark-text">
            {pm2_5 ? `${pm2_5.toFixed(1)}` : '-'}
          </span>
          <span className="text-[8px] text-dark-muted block">µg/m³</span>
        </div>

        {/* PM10 */}
        <div className="bg-dark-active/30 border border-dark-border/50 p-2 rounded-xl text-center">
          <span className="text-[10px] text-dark-muted block font-medium">PM10</span>
          <span className="text-xs font-bold text-dark-text">
            {pm10 ? `${pm10.toFixed(1)}` : '-'}
          </span>
          <span className="text-[8px] text-dark-muted block">µg/m³</span>
        </div>

        {/* Ozone */}
        <div className="bg-dark-active/30 border border-dark-border/50 p-2 rounded-xl text-center">
          <span className="text-[10px] text-dark-muted block font-medium">Ozone</span>
          <span className="text-xs font-bold text-dark-text">
            {ozone ? `${ozone.toFixed(1)}` : '-'}
          </span>
          <span className="text-[8px] text-dark-muted block">µg/m³</span>
        </div>
      </div>
    </div>
  );
}
