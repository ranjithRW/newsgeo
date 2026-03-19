/**
 * Zustand Store - Global state for GeoNews Density Map
 */

import { create } from 'zustand';

export const useStore = create((set, get) => ({
  // Theme
  darkMode: false,
  toggleDarkMode: () => set(state => ({ darkMode: !state.darkMode })),

  // Selected country & news
  selectedCountry: null,
  countryNews: {}, // { countryCode: { articles, loading, error } }
  pinnedCountry: null,

  setSelectedCountry: (country) => set({ selectedCountry: country }),
  setPinnedCountry: (country) => set(state => ({
    pinnedCountry: country === state.pinnedCountry ? null : country
  })),

  // Cache news in store to avoid refetch on hover
  setCountryNews: (countryCode, data) => set(state => ({
    countryNews: {
      ...state.countryNews,
      [countryCode]: data
    }
  })),

  getCachedNews: (countryCode) => {
    return get().countryNews[countryCode];
  },

  // Search
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  // Fly to country (for search)
  flyToCountry: null,
  setFlyToCountry: (country) => set({ flyToCountry: country }),

  // GeoJSON data (lazy loaded)
  countriesGeoJson: null,
  setCountriesGeoJson: (geoJson) => set({ countriesGeoJson: geoJson })
}));
