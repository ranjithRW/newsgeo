/**
 * SearchBar - Country search with dropdown
 */

import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { fetchCountryNews } from '../services/api';
import { COUNTRIES } from '../data/countries';

export default function SearchBar() {
  const { searchQuery, setSearchQuery, setFlyToCountry, setPinnedCountry, setCountryNews, getCachedNews } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return COUNTRIES.slice(0, 5);
    const q = searchQuery.toLowerCase();
    return COUNTRIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [searchQuery]);

  const selectCountry = async (country) => {
    setFlyToCountry({ lat: country.lat, lng: country.lng, zoom: 5 });
    setPinnedCountry({ countryCode: country.code, countryName: country.name });
    setSearchQuery('');
    setIsOpen(false);
    setFocusedIndex(-1);

    // Fetch news if not cached
    const cached = getCachedNews(country.code);
    if (!cached?.articles?.length) {
      setCountryNews(country.code, { loading: true, articles: [], error: null });
      try {
        const { articles } = await fetchCountryNews(country.code, country.name);
        setCountryNews(country.code, { loading: false, articles, error: null });
      } catch (err) {
        setCountryNews(country.code, { loading: false, articles: [], error: err?.message || 'Failed to load news' });
      }
    }
  };

  return (
    <div className="relative flex-1 sm:w-64 max-w-sm">
      <input
        type="text"
        placeholder="Search country..."
        value={searchQuery}
        onChange={(e) => {
          setSearchQuery(e.target.value);
          setIsOpen(true);
          setFocusedIndex(-1);
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setTimeout(() => setIsOpen(false), 200)}
        onKeyDown={(e) => {
          if (!isOpen || filtered.length === 0) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setFocusedIndex((i) => Math.min(i + 1, filtered.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setFocusedIndex((i) => Math.max(i - 1, 0));
          } else if (e.key === 'Enter' && focusedIndex >= 0 && filtered[focusedIndex]) {
            e.preventDefault();
            selectCountry(filtered[focusedIndex]);
          }
        }}
        className="w-full px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-700/80 border border-slate-200 dark:border-slate-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-800 dark:text-slate-100 placeholder-slate-500"
      />
      {isOpen && filtered.length > 0 && (
        <ul className="absolute top-full left-0 right-0 mt-1 py-2 rounded-xl bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border border-slate-200 dark:border-slate-600 shadow-lg z-50 max-h-60 overflow-y-auto">
          {filtered.map((c, i) => (
            <li key={c.code}>
              <button
                type="button"
                onMouseDown={() => selectCountry(c)}
                className={`w-full px-4 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors ${
                  i === focusedIndex ? 'bg-slate-100 dark:bg-slate-700' : ''
                }`}
              >
                <span className="font-medium text-slate-800 dark:text-slate-100">{c.name}</span>
                <span className="text-xs text-slate-500 ml-2">{c.code.toUpperCase()}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
