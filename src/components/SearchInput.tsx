import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, Loader2 } from 'lucide-react';
import { LocationSearchResult } from '../types';

interface SearchInputProps {
  onLocationSelect: (loc: LocationSearchResult) => void;
  onUseCurrentLocation: () => void;
  isLoadingLocation: boolean;
}

export default function SearchInput({ onLocationSelect, onUseCurrentLocation, isLoadingLocation }: SearchInputProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounced search logic
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data);
        }
      } catch (err) {
        console.error('Error fetching geocoding results', err);
      } finally {
        setIsLoading(false);
      }
    }, 450); // 450ms debounce

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  // Click outside to close results dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (loc: LocationSearchResult) => {
    onLocationSelect(loc);
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full z-30">
      <div className="relative flex items-center">
        {/* Search Input Icon */}
        <span className="absolute left-3 text-slate-400">
          {isLoading ? (
            <Loader2 size={18} className="animate-spin text-sky-500" />
          ) : (
            <Search size={18} />
          )}
        </span>

        {/* Input field */}
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search city (e.g., London, Tokyo...)"
          className="w-full text-sm pl-10 pr-24 py-3 bg-dark-surface border border-dark-border rounded-xl focus:outline-none focus:ring-1 focus:ring-dark-blue/30 focus:border-dark-blue transition-all text-white placeholder-dark-muted font-medium"
        />

        {/* Clear/GPS actions */}
        <div className="absolute right-2 flex items-center gap-1.5">
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setResults([]);
              }}
              className="p-1 hover:bg-dark-active rounded-md text-dark-muted hover:text-white transition-colors cursor-pointer"
            >
              <X size={15} />
            </button>
          )}

          <button
            onClick={onUseCurrentLocation}
            disabled={isLoadingLocation}
            title="Use current location"
            className="flex items-center gap-1 py-1.5 px-2.5 bg-dark-active hover:bg-dark-hover border border-dark-border active:scale-[0.97] rounded-lg text-dark-blue transition-all text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            {isLoadingLocation ? (
              <Loader2 size={13} className="animate-spin text-dark-blue" />
            ) : (
              <MapPin size={13} />
            )}
            <span className="hidden sm:inline">GPS</span>
          </button>
        </div>
      </div>

      {/* Geocoding Search Results Dropdown */}
      {isOpen && (results.length > 0 || query.trim().length >= 2) && (
        <div className="absolute left-0 right-0 mt-2 bg-dark-surface border border-dark-border rounded-xl shadow-2xl overflow-hidden animate-fade-in divide-y divide-dark-border z-50">
          {results.length > 0 ? (
            results.map((loc) => (
              <button
                key={loc.id}
                onClick={() => handleSelect(loc)}
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-dark-active transition-colors cursor-pointer"
              >
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-white">
                    {loc.name}
                  </span>
                  <span className="text-xs text-dark-muted">
                    {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                  </span>
                </div>
                {loc.country_code && (
                  <img
                    src={`https://open-meteo.com/images/country-flags/${loc.country_code.toLowerCase()}.svg`}
                    alt={loc.country}
                    referrerPolicy="no-referrer"
                    className="w-5 h-3.5 object-cover rounded shadow-sm opacity-90 border border-dark-border"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}
              </button>
            ))
          ) : (
            !isLoading && (
              <div className="px-4 py-4 text-center text-xs text-dark-muted">
                No cities found matching "{query}"
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
