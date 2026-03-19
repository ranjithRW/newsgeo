/**
 * CountryLayer - Renders GeoJSON countries with density-based coloring
 */

import { useCallback } from 'react';
import { GeoJSON } from 'react-leaflet';

// Deterministic density based on country code (mock - consistent per country)
function getDensityForCountry(iso2) {
  if (!iso2) return 'low';
  const code = (iso2 || '').toLowerCase();
  let hash = 0;
  for (let i = 0; i < code.length; i++) hash = ((hash << 5) - hash) + code.charCodeAt(i);
  const n = Math.abs(hash) % 100;
  if (n < 33) return 'high';
  if (n < 66) return 'medium';
  return 'low';
}

const DENSITY_COLORS = {
  high: { fill: '#ef4444', stroke: '#b91c1c' },
  medium: { fill: '#eab308', stroke: '#a16207' },
  low: { fill: '#22c55e', stroke: '#15803d' }
};

const DENSITY_COLORS_HOVER = {
  high: { fill: '#f87171', stroke: '#dc2626' },
  medium: { fill: '#facc15', stroke: '#ca8a04' },
  low: { fill: '#4ade80', stroke: '#16a34a' }
};

const isValidCountryCode = (iso2) => iso2 && iso2.length === 2 && iso2 !== '-99';

export default function CountryLayer({ data, onCountryHover, onCountryClick, hoveredCountry }) {
  const style = useCallback((feature) => {
    const iso2 = feature?.properties?.ISO_A2 || feature?.properties?.iso_a2 || feature?.properties?.cca2;
    const valid = isValidCountryCode(iso2);
    const density = valid ? getDensityForCountry(iso2) : 'low';
    const isHovered = valid && (hoveredCountry || '').toLowerCase() === (iso2 || '').toLowerCase();
    const colors = isHovered ? DENSITY_COLORS_HOVER[density] : DENSITY_COLORS[density];

    return {
      fillColor: colors.fill,
      fillOpacity: isHovered ? 0.8 : 0.6,
      color: colors.stroke,
      weight: isHovered ? 2.5 : 1,
      opacity: 1
    };
  }, [hoveredCountry]);

  const onEachFeature = useCallback((feature, layer) => {
    const iso2 = feature?.properties?.ISO_A2 || feature?.properties?.iso_a2 || feature?.properties?.cca2;
    const name = feature?.properties?.ADMIN || feature?.properties?.name || feature?.properties?.name_long || iso2;
    const valid = isValidCountryCode(iso2);

    layer.on({
      mouseover: () => onCountryHover?.(valid ? iso2 : null, valid ? name : null),
      mouseout: () => onCountryHover?.(null),
      click: () => valid && onCountryClick?.(iso2, name)
    });
  }, [onCountryHover, onCountryClick]);

  if (!data) return null;

  return (
    <GeoJSON
      data={data}
      style={style}
      onEachFeature={onEachFeature}
    />
  );
}

export { getDensityForCountry, DENSITY_COLORS };
