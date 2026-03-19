/**
 * API Service - Handles all backend communication
 */

import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

/**
 * Fetch news for a country by ISO 3166-1 alpha-2 code
 * @param {string} countryCode - e.g., 'us', 'gb', 'in'
 * @param {string} countryName - optional, e.g. 'Russia' - improves search for unsupported countries
 * @returns {Promise<{articles: Array}>}
 */
export async function fetchCountryNews(countryCode, countryName) {
  const params = countryName ? { countryName } : {};
  const { data } = await api.get(`/news/${countryCode}`, { params });
  return data;
}

/**
 * Health check for backend
 */
export async function healthCheck() {
  const { data } = await api.get('/health');
  return data;
}

export default api;
