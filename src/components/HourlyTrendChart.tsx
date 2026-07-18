import React, { useState, useRef } from 'react';

interface HourlyPoint {
  time: string;
  temp: number;
  precipProb: number;
  weatherCode: number;
}

interface HourlyTrendChartProps {
  data: HourlyPoint[];
  isCelsius: boolean;
}

export default function HourlyTrendChart({ data, isCelsius }: HourlyTrendChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  if (data.length === 0) return null;

  // Sizing parameters
  const chartHeight = 160;
  const itemWidth = 70; // width per hourly point
  const paddingY = 25;
  const chartWidth = data.length * itemWidth;

  // Find min and max temperature for scaling
  const temps = data.map(d => d.temp);
  const maxTemp = Math.max(...temps);
  const minTemp = Math.min(...temps);
  const tempRange = maxTemp - minTemp === 0 ? 1 : maxTemp - minTemp;

  // Scale functions
  const getX = (index: number) => index * itemWidth + itemWidth / 2;
  const getY = (temp: number) => {
    const ratio = (temp - minTemp) / tempRange;
    // Invert because SVG y-axis points down
    return chartHeight - paddingY - ratio * (chartHeight - paddingY * 2);
  };

  // Generate SVG path for line and area
  const points = data.map((d, idx) => ({
    x: getX(idx),
    y: getY(d.temp)
  }));

  // Build SVG path
  let linePath = '';
  let areaPath = '';

  if (points.length > 0) {
    // Generate curved line (catmull-rom or quadratic approximations) or a beautiful sharp spline
    linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      // Draw bezier curves for beautiful smoothing
      const prev = points[i - 1];
      const curr = points[i];
      const cpX1 = prev.x + itemWidth / 2;
      const cpY1 = prev.y;
      const cpX2 = curr.x - itemWidth / 2;
      const cpY2 = curr.y;
      linePath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${curr.x} ${curr.y}`;
    }

    // Area starts at the bottom-left, goes up to the line, and closes at bottom-right
    areaPath = `${linePath} L ${points[points.length - 1].x} ${chartHeight - 10} L ${points[0].x} ${chartHeight - 10} Z`;
  }

  // Format hour labels
  const formatHour = (timeStr: string) => {
    try {
      const date = new Date(timeStr);
      let hours = date.getHours();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      return `${hours} ${ampm}`;
    } catch {
      return '';
    }
  };

  return (
    <div className="w-full bg-dark-surface border border-dark-border rounded-2xl p-6 shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-dark-blue"></span>
          Hourly Forecast & Precipitation
        </h3>
        <span className="text-xs text-dark-muted">
          Scroll horizontally to view 24 hours
        </span>
      </div>

      <div 
        ref={containerRef}
        className="w-full overflow-x-auto scrollbar-thin pb-2"
      >
        <div 
          style={{ width: `${chartWidth}px` }}
          className="relative select-none"
        >
          {/* Main Chart SVG */}
          <svg 
            width={chartWidth} 
            height={chartHeight} 
            className="overflow-visible"
          >
            <defs>
              {/* Line Gradient */}
              <linearGradient id="tempLineGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#58a6ff" />
                <stop offset="50%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#238636" />
              </linearGradient>

              {/* Fill Area Gradient */}
              <linearGradient id="tempAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#58a6ff" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#0d1117" stopOpacity="0.0" />
              </linearGradient>

              {/* Rain Bar Gradient */}
              <linearGradient id="rainBarGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#58a6ff" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#161b22" stopOpacity="0.1" />
              </linearGradient>
            </defs>

            {/* Grid & Background lines */}
            {points.map((pt, idx) => (
              <g key={`grid-${idx}`}>
                <line
                  x1={pt.x}
                  y1={10}
                  x2={pt.x}
                  y2={chartHeight - 15}
                  stroke="var(--color-dark-border)"
                  strokeWidth="1"
                  strokeDasharray="4,4"
                />
              </g>
            ))}

            {/* Precipitation probability bar overlays (at the bottom) */}
            {data.map((d, idx) => {
              const x = getX(idx) - 15;
              const barHeight = (d.precipProb / 100) * 50; // max 50px high
              const y = chartHeight - 15 - barHeight;

              return d.precipProb > 0 ? (
                <rect
                  key={`rain-${idx}`}
                  x={x}
                  y={y}
                  width={30}
                  height={barHeight}
                  rx={3}
                  fill="url(#rainBarGradient)"
                />
              ) : null;
            })}

            {/* Temperature Line Area Fill */}
            {areaPath && (
              <path
                d={areaPath}
                fill="url(#tempAreaGradient)"
              />
            )}

            {/* Temperature Line */}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="url(#tempLineGradient)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}

            {/* Interactive hover guides */}
            {hoveredIdx !== null && (
              <g>
                <line
                  x1={points[hoveredIdx].x}
                  y1={0}
                  x2={points[hoveredIdx].x}
                  y2={chartHeight}
                  stroke="var(--color-dark-blue)"
                  strokeWidth="1.5"
                />
                <circle
                  cx={points[hoveredIdx].x}
                  cy={points[hoveredIdx].y}
                  r="6"
                  fill="var(--color-dark-bg)"
                  stroke="var(--color-dark-blue)"
                  strokeWidth="2.5"
                />
              </g>
            )}

            {/* Always visible data points */}
            {points.map((pt, idx) => (
              <g key={`nodes-${idx}`}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="3.5"
                  fill="var(--color-dark-surface)"
                  stroke="var(--color-dark-blue)"
                  strokeWidth="2"
                  className="cursor-pointer hover:scale-150 transition-transform duration-100"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
                
                {/* Temperature Value text above nodes */}
                <text
                  x={pt.x}
                  y={pt.y - 10}
                  textAnchor="middle"
                  className="text-[10px] font-semibold text-white fill-current"
                >
                  {Math.round(data[idx].temp)}°
                </text>

                {/* Rain probability text below node */}
                {data[idx].precipProb > 0 && (
                  <text
                    x={pt.x}
                    y={chartHeight - 20}
                    textAnchor="middle"
                    className="text-[9px] font-bold text-dark-blue fill-current"
                  >
                    {data[idx].precipProb}%
                  </text>
                )}
              </g>
            ))}
          </svg>

          {/* Time and Icon Headers below chart */}
          <div className="flex border-t border-dark-border pt-2 mt-1">
            {data.map((d, idx) => (
              <div 
                key={`footer-${idx}`} 
                style={{ width: `${itemWidth}px` }}
                className="flex flex-col items-center justify-center text-center px-1"
              >
                <span className="text-[10px] font-semibold text-dark-muted">
                  {formatHour(d.time)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hovered details tooltip display (if hovered) */}
      <div className="mt-2 min-h-6 flex justify-center">
        {hoveredIdx !== null ? (
          <div className="bg-dark-active border border-dark-border rounded-md px-3 py-1 flex items-center gap-4 text-xs animate-fade-in text-dark-text">
            <span>
              Hour: <strong className="text-white">{formatHour(data[hoveredIdx].time)}</strong>
            </span>
            <span>
              Temp: <strong className="text-white">{Math.round(data[hoveredIdx].temp)}°{isCelsius ? 'C' : 'F'}</strong>
            </span>
            {data[hoveredIdx].precipProb > 0 && (
              <span>
                Rain Prob: <strong className="text-dark-blue">{data[hoveredIdx].precipProb}%</strong>
              </span>
            )}
          </div>
        ) : (
          <span className="text-[11px] text-dark-muted">
            Hover over any temperature point to see precise metrics.
          </span>
        )}
      </div>
    </div>
  );
}
