import React from 'react';
import { Heart, History, Trash2, ShieldAlert, LogIn, Star } from 'lucide-react';
import { FavoriteItem, HistoryItem } from '../types';

interface SidebarListsProps {
  favorites: FavoriteItem[];
  history: HistoryItem[];
  isAuthenticated: boolean;
  onSelectFavorite: (fav: FavoriteItem) => void;
  onSelectHistory: (hist: HistoryItem) => void;
  onDeleteFavorite: (id: string, e: React.MouseEvent) => void;
  onDeleteHistory: (id: string, e: React.MouseEvent) => void;
  onClearHistory: () => void;
  onOpenAuth: () => void;
}

export default function SidebarLists({
  favorites,
  history,
  isAuthenticated,
  onSelectFavorite,
  onSelectHistory,
  onDeleteFavorite,
  onDeleteHistory,
  onClearHistory,
  onOpenAuth
}: SidebarListsProps) {

  const formatTimeAgo = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      const diffMs = Date.now() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Auth Callout if Guest */}
      {!isAuthenticated && (
        <div className="bg-dark-active/40 border border-dark-border rounded-2xl p-5 text-center">
          <ShieldAlert className="text-dark-blue mx-auto mb-2" size={24} />
          <h4 className="text-sm font-bold text-white">Sync Across Devices</h4>
          <p className="text-xs text-dark-muted mt-1.5 leading-relaxed">
            Create a secure weather account to save your favorite cities, track history, and customize default measurements.
          </p>
          <button
            onClick={onOpenAuth}
            className="mt-4 w-full py-2 px-4 bg-dark-accent hover:bg-dark-accent/90 text-white text-xs font-bold rounded-lg transition-all active:scale-95 cursor-pointer"
          >
            Log In / Sign Up
          </button>
        </div>
      )}

      {/* Favorite Cities Panel */}
      <div className="bg-dark-surface border border-dark-border rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4 border-b border-dark-border pb-2.5">
          <Heart size={16} className="text-rose-500 fill-rose-500" />
          <h3 className="text-sm font-bold text-white">
            Favorite Cities
          </h3>
          {favorites.length > 0 && (
            <span className="ml-auto text-[10px] font-bold bg-dark-active text-dark-muted border border-dark-border px-2 py-0.5 rounded-md">
              {favorites.length}
            </span>
          )}
        </div>

        {favorites.length > 0 ? (
          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin">
            {favorites.map((fav) => (
              <div
                key={fav.id}
                onClick={() => onSelectFavorite(fav)}
                className="group flex items-center justify-between p-2.5 rounded-lg border border-dark-border/40 hover:bg-dark-active/50 hover:border-dark-border cursor-pointer transition-all duration-200"
              >
                <div className="flex flex-col truncate pr-2">
                  <span className="text-xs font-bold text-white truncate">
                    {fav.name}
                  </span>
                  <span className="text-[10px] text-dark-muted truncate">
                    {[fav.admin1, fav.country].filter(Boolean).join(', ')}
                  </span>
                </div>

                <button
                  onClick={(e) => onDeleteFavorite(fav.id, e)}
                  title="Remove from favorites"
                  className="p-1.5 text-dark-muted hover:text-rose-400 hover:bg-rose-950/20 rounded-md opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-dark-muted">
            <Star size={20} className="mx-auto mb-1.5 text-dark-muted" />
            <p className="text-[11px]">No favorite cities saved yet.</p>
            {isAuthenticated && (
              <p className="text-[9px] mt-0.5 opacity-80">Click the heart icon on any city to favorite.</p>
            )}
          </div>
        )}
      </div>

      {/* Search History Panel */}
      <div className="bg-dark-surface border border-dark-border rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4 border-b border-dark-border pb-2.5">
          <div className="flex items-center gap-2">
            <History size={16} className="text-dark-blue" />
            <h3 className="text-sm font-bold text-white">
              Recent Searches
            </h3>
          </div>
          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              className="text-[10px] font-bold text-dark-muted hover:text-rose-400 transition-colors cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>

        {history.length > 0 ? (
          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
            {history.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectHistory(item)}
                className="group flex items-center justify-between p-2.5 rounded-lg border border-dark-border/40 hover:bg-dark-active/50 hover:border-dark-border cursor-pointer transition-all duration-200"
              >
                <div className="flex flex-col truncate pr-2">
                  <span className="text-xs font-bold text-white truncate">
                    {item.query}
                  </span>
                  <span className="text-[9px] text-dark-muted">
                    {item.admin1 ? `${item.admin1}, ` : ''}{item.country || ''} • {formatTimeAgo(item.timestamp)}
                  </span>
                </div>

                <button
                  onClick={(e) => onDeleteHistory(item.id, e)}
                  title="Delete from history"
                  className="p-1.5 text-dark-muted hover:text-rose-400 hover:bg-rose-950/20 rounded-md opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-dark-muted">
            <History size={20} className="mx-auto mb-1.5 text-dark-muted" />
            <p className="text-[11px]">No search history yet.</p>
            {!isAuthenticated && (
              <p className="text-[9px] mt-0.5 opacity-80">Log in to record your search history.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
