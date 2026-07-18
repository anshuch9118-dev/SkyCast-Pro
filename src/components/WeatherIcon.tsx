import React from 'react';
import * as Icons from 'lucide-react';

interface WeatherIconProps {
  name: string;
  className?: string;
  size?: number;
}

export default function WeatherIcon({ name, className = '', size = 24 }: WeatherIconProps) {
  // Safe lookup for dynamic icon rendering
  const IconComponent = (Icons as any)[name];

  if (!IconComponent) {
    return <Icons.Cloud className={className} size={size} />;
  }

  return <IconComponent className={className} size={size} />;
}
