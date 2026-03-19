/**
 * NewsPopup - Glassmorphism popup showing news for selected country
 */

import { useStore } from '../store/useStore';

export default function NewsPopup() {
  const { selectedCountry, pinnedCountry, countryNews, setPinnedCountry, darkMode } = useStore();
  const displayCountry = pinnedCountry || selectedCountry;

  if (!displayCountry) return null;

  const { countryCode, countryName } = displayCountry;
  const newsData = countryNews[countryCode];

  const articles = newsData?.articles || [];
  const loading = newsData?.loading;
  const error = newsData?.error;

  return (
    <div
      className={`
        fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:w-96 max-h-[70vh]
        bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl
        rounded-2xl shadow-glass dark:shadow-glass-dark
        border border-white/20 dark:border-slate-600/30
        animate-slide-up overflow-hidden
        z-[1000]
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200/50 dark:border-slate-600/50">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 truncate">
          📰 {countryName || countryCode}
        </h3>
        <button
          onClick={() => setPinnedCountry(displayCountry)}
          className={`
            px-3 py-1 rounded-lg text-sm font-medium transition-all
            ${pinnedCountry?.countryCode === countryCode
              ? 'bg-blue-500 text-white'
              : 'bg-slate-200/80 dark:bg-slate-600/80 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-500'
            }
          `}
        >
          {pinnedCountry?.countryCode === countryCode ? 'Pinned' : 'Pin'}
        </button>
      </div>

      {/* Content */}
      <div className="p-4 overflow-y-auto scrollbar-hide max-h-[55vh]">
        {loading && (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-500 dark:text-slate-400 text-sm">Loading news...</p>
          </div>
        )}

        {error && (
          <div className="py-8 text-center text-red-500 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {!loading && !error && articles.length === 0 && (
          <p className="py-8 text-center text-slate-500 dark:text-slate-400 text-sm">
            No news available
          </p>
        )}

        {!loading && articles.length > 0 && (
          <div className="space-y-4">
            {articles.map((article, i) => (
              <a
                key={i}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block group"
              >
                <article className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-600/50 transition-colors">
                  {article.image && (
                    <img
                      src={article.image}
                      alt=""
                      className="w-full h-32 object-cover rounded-lg mb-2"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  )}
                  <h4 className="font-medium text-slate-800 dark:text-slate-100 text-sm line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    {article.title}
                  </h4>
                  {article.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {article.description}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                    {article.source}
                  </p>
                </article>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
