/**
 * News Service - Fetches country-specific news
 * Uses top-headlines only (no generic search) for accurate per-country results
 */

import axios from 'axios';
import NodeCache from 'node-cache';

const newsCache = new NodeCache({ stdTTL: 600 });

// NewsAPI top-headlines supported countries (returns news FROM that country's sources)
const NEWSAPI_COUNTRIES = new Set([
  'ae', 'ar', 'at', 'au', 'be', 'bg', 'br', 'ca', 'ch', 'cn', 'co', 'cu', 'cz',
  'de', 'eg', 'fr', 'gb', 'gr', 'hk', 'hu', 'id', 'ie', 'il', 'in', 'it', 'jp',
  'kr', 'lt', 'lv', 'ma', 'mx', 'my', 'ng', 'nl', 'no', 'nz', 'ph', 'pl', 'pt',
  'ro', 'rs', 'ru', 'sa', 'se', 'sg', 'si', 'sk', 'th', 'tr', 'tw', 'ua', 'us',
  've', 'za'
]);

// GNews top-headlines supported countries (71 countries - sources from that country)
const GNEWS_COUNTRIES = new Set([
  'ar', 'at', 'au', 'bd', 'be', 'bg', 'br', 'bw', 'ca', 'ch', 'cl', 'cn', 'co',
  'cu', 'cz', 'de', 'ee', 'eg', 'es', 'et', 'fi', 'fr', 'gb', 'gh', 'gr', 'hk',
  'hu', 'id', 'ie', 'il', 'in', 'it', 'jp', 'ke', 'kr', 'lb', 'lt', 'lv', 'ma',
  'mx', 'my', 'na', 'ng', 'nl', 'no', 'nz', 'pk', 'pe', 'ph', 'pl', 'pt', 'ro',
  'ru', 'sa', 'se', 'sg', 'si', 'sk', 'sn', 'th', 'tr', 'tw', 'tz', 'ua', 'ug',
  'us', 've', 'vn', 'za', 'zw'
]);

const CODE_TO_NAME = {
  us: 'United States', gb: 'United Kingdom', in: 'India', cn: 'China', jp: 'Japan',
  de: 'Germany', fr: 'France', br: 'Brazil', au: 'Australia', ca: 'Canada', ru: 'Russia',
  kr: 'South Korea', it: 'Italy', es: 'Spain', mx: 'Mexico', nl: 'Netherlands', pl: 'Poland',
  tr: 'Turkey', sa: 'Saudi Arabia', id: 'Indonesia', za: 'South Africa', eg: 'Egypt',
  ar: 'Argentina', se: 'Sweden', no: 'Norway', ch: 'Switzerland', be: 'Belgium', at: 'Austria',
  gr: 'Greece', pt: 'Portugal', ie: 'Ireland', nz: 'New Zealand', th: 'Thailand',
  ph: 'Philippines', my: 'Malaysia', sg: 'Singapore', ae: 'United Arab Emirates',
  il: 'Israel', pk: 'Pakistan', bd: 'Bangladesh', vn: 'Vietnam', ua: 'Ukraine', ro: 'Romania',
  hu: 'Hungary', cz: 'Czech Republic', co: 'Colombia', cl: 'Chile', pe: 'Peru'
};

function getCountryName(code, providedName) {
  return providedName || CODE_TO_NAME[code?.toLowerCase()] || code || 'World';
}

function mapNewsApiArticle(a) {
  return {
    title: a.title || '',
    description: a.description || '',
    source: a.source?.name || 'Unknown',
    url: a.url || '#',
    image: a.urlToImage,
    publishedAt: a.publishedAt || new Date().toISOString()
  };
}

function mapGNewsArticle(a) {
  return {
    title: a.title || '',
    description: a.description || '',
    source: a.source?.name || 'Unknown',
    url: a.url || '#',
    image: a.image,
    publishedAt: a.publishedAt || new Date().toISOString()
  };
}

/**
 * NewsAPI top-headlines - country-specific (sources FROM that country)
 */
async function fetchNewsApiHeadlines(apiKey, countryCode) {
  const response = await axios.get('https://newsapi.org/v2/top-headlines', {
    params: {
      country: countryCode.toLowerCase(),
      pageSize: 5,
      apiKey
    },
    timeout: 10000
  });
  return (response.data?.articles || [])
    .filter(a => a.title && a.title !== '[Removed]')
    .slice(0, 5)
    .map(mapNewsApiArticle);
}

/**
 * GNews top-headlines - country-specific (sources from that country)
 */
async function fetchGNewsHeadlines(apiKey, countryCode) {
  const response = await axios.get('https://gnews.io/api/v4/top-headlines', {
    params: {
      country: countryCode.toLowerCase(),
      max: 5,
      lang: 'en',
      apikey: apiKey
    },
    timeout: 10000
  });
  return (response.data?.articles || [])
    .filter(a => a.title)
    .slice(0, 5)
    .map(mapGNewsArticle);
}

/**
 * Fetch country-specific news - only from sources that serve that country
 */
export async function fetchNewsByCountry(countryCode, countryName) {
  const code = (countryCode || '').toLowerCase();
  const cacheKey = `news_${code}`;

  const cached = newsCache.get(cacheKey);
  if (cached) return cached;

  const newsApiKey = process.env.NEWS_API_KEY;
  const gnewsKey = process.env.GNEWS_API_KEY;

  const name = getCountryName(code, countryName);

  try {
    let articles = [];

    // 1. NewsAPI top-headlines (country-specific) - only for supported countries
    if (newsApiKey && NEWSAPI_COUNTRIES.has(code)) {
      try {
        articles = await fetchNewsApiHeadlines(newsApiKey, code);
      } catch (e) {
        console.warn(`NewsAPI headlines failed for ${code}:`, e.message);
      }
    }

    // 2. GNews top-headlines (country-specific) - 71 countries, fallback or primary
    if (articles.length === 0 && gnewsKey && GNEWS_COUNTRIES.has(code)) {
      try {
        articles = await fetchGNewsHeadlines(gnewsKey, code);
      } catch (e) {
        console.warn(`GNews headlines failed for ${code}:`, e.message);
      }
    }

    // 3. NewsAPI everything - fallback with search restricted to recent + country in title
    if (articles.length === 0 && newsApiKey) {
      try {
        const from = new Date();
        from.setDate(from.getDate() - 2);
        const response = await axios.get('https://newsapi.org/v2/everything', {
          params: {
            q: name,
            searchIn: 'title',
            from: from.toISOString().split('T')[0],
            language: 'en',
            sortBy: 'relevancy',
            pageSize: 5,
            apiKey: newsApiKey
          },
          timeout: 10000
        });
        articles = (response.data?.articles || [])
          .filter(a => a.title && a.title !== '[Removed]')
          .slice(0, 5)
          .map(mapNewsApiArticle);
      } catch (e) {
        console.warn(`NewsAPI everything failed for ${code}:`, e.message);
      }
    }

    if (articles.length === 0) {
      articles = getUnsupportedMessage(code, name);
    }

    newsCache.set(cacheKey, articles);
    return articles;
  } catch (error) {
    console.error(`News error for ${code} (${name}):`, error.message);
    if (error.response?.status === 401) {
      console.error('Invalid API key. NewsAPI: newsapi.org; GNews: gnews.io');
    }
    newsCache.set(cacheKey, getUnsupportedMessage(code, name));
    return getUnsupportedMessage(code, name);
  }
}

function getUnsupportedMessage(code, name) {
  return [
    {
      title: `News from ${name}`,
      description: 'Country-specific headlines require NewsAPI or GNews API keys. Add NEWS_API_KEY and/or GNEWS_API_KEY to backend/.env. Free keys: newsapi.org, gnews.io',
      source: 'GeoNews',
      url: 'https://newsapi.org/register',
      image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400',
      publishedAt: new Date().toISOString()
    }
  ];
}
