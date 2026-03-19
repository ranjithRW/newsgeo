/**
 * GeoNews Density Map - Main App
 */

import { useEffect } from 'react';
import { useStore } from './store/useStore';
import MapView from './components/MapView';
import NewsPopup from './components/NewsPopup';
import SearchBar from './components/SearchBar';

function App() {
  const { darkMode, toggleDarkMode } = useStore();

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-600/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
              🌍 GeoNews Density Map
            </h1>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {/* Search */}
              <SearchBar />

              {/* Dark mode toggle */}
              <button
                onClick={toggleDarkMode}
                className="p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                aria-label="Toggle dark mode"
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Legend */}
        <div className="mb-4 flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-lg border border-white/20 dark:border-slate-600/30">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Density:</span>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded bg-red-500" />
            <span className="text-sm text-slate-600 dark:text-slate-400">High</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded bg-yellow-500" />
            <span className="text-sm text-slate-600 dark:text-slate-400">Medium</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded bg-green-500" />
            <span className="text-sm text-slate-600 dark:text-slate-400">Low</span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-500 ml-2">
            Hover or click a country for news
          </span>
        </div>

        {/* Map */}
        <div className="h-[calc(100vh-220px)] min-h-[400px]">
          <MapView />
        </div>
      </main>

      {/* News popup */}
      <NewsPopup />
    </div>
  );
}

export default App;
