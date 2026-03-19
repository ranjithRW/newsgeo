/**
 * MapView - Main Leaflet map with country layer and news integration
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import { MapContainer, TileLayer, useMap, ZoomControl } from 'react-leaflet';
import { useStore } from '../store/useStore';
import { fetchCountryNews } from '../services/api';
import CountryLayer from './CountryLayer';

// Debounce helper
function useDebounce(callback, delay) {
  const timeoutRef = useRef(null);
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  return useCallback((...args) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => callbackRef.current(...args), delay);
  }, [delay]);
}

// GeoJSON URL - Natural Earth simplified countries
const GEOJSON_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson';

// Fly to country when search selects one
function MapFlyTo() {
  const map = useMap();
  const flyToCountry = useStore((s) => s.flyToCountry);
  useEffect(() => {
    if (flyToCountry?.lat != null && flyToCountry?.lng != null) {
      map.flyTo([flyToCountry.lat, flyToCountry.lng], flyToCountry.zoom ?? 5);
    }
  }, [flyToCountry, map]);
  return null;
}

function MapController({ onCountryHover, onCountryClick }) {
  const [hoveredCountry, setHoveredCountry] = useState(null);
  const [geoJson, setGeoJson] = useState(null);

  // Load GeoJSON on mount
  useEffect(() => {
    fetch(GEOJSON_URL)
      .then((r) => r.json())
      .then(setGeoJson)
      .catch((err) => console.error('Failed to load GeoJSON:', err));
  }, []);

  const handleHover = useCallback((iso2, name) => {
    setHoveredCountry(iso2);
    onCountryHover?.(iso2, name);
  }, [onCountryHover]);

  return (
    <>
      <CountryLayer
        data={geoJson}
        hoveredCountry={hoveredCountry}
        onCountryHover={handleHover}
        onCountryClick={onCountryClick}
      />
    </>
  );
}

export default function MapView() {
  const {
    setSelectedCountry,
    setCountryNews,
    getCachedNews,
    setPinnedCountry,
    darkMode
  } = useStore();

  const fetchNews = useCallback(async (countryCode, countryName) => {
    const cached = getCachedNews(countryCode);
    if (cached?.articles?.length) {
      setSelectedCountry({ countryCode, countryName });
      return;
    }

    setCountryNews(countryCode, { loading: true, articles: [], error: null });
    setSelectedCountry({ countryCode, countryName });

    try {
      const { articles } = await fetchCountryNews(countryCode, countryName);
      setCountryNews(countryCode, { loading: false, articles, error: null });
    } catch (err) {
      setCountryNews(countryCode, {
        loading: false,
        articles: [],
        error: err?.message || 'Failed to load news'
      });
    }
  }, [setSelectedCountry, setCountryNews, getCachedNews]);

  const debouncedFetch = useDebounce(fetchNews, 300);

  const handleCountryHover = useCallback((iso2, name) => {
    if (!iso2) {
      setSelectedCountry(null);
      return;
    }
    debouncedFetch(iso2, name);
  }, [debouncedFetch, setSelectedCountry]);

  const handleCountryClick = useCallback((iso2, name) => {
    setPinnedCountry({ countryCode: iso2, countryName: name });
    fetchNews(iso2, name);
  }, [fetchNews, setPinnedCountry]);

  const tileUrl = darkMode
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  return (
    <div className="w-full h-full min-h-[400px] rounded-2xl overflow-hidden shadow-glass dark:shadow-glass-dark relative z-0">
      <MapContainer
        center={[20, 0]}
        zoom={2}
        className="w-full h-full"
        zoomControl={false}
      >
        <ZoomControl position="bottomright" />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={tileUrl}
        />
        <MapFlyTo />
        <MapController
          onCountryHover={handleCountryHover}
          onCountryClick={handleCountryClick}
        />
      </MapContainer>
    </div>
  );
}
