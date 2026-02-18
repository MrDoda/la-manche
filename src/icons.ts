import L from 'leaflet'

/**
 * Creates a swimmer marker icon as an SVG.
 * Each swimmer gets a different color and number.
 */
function createSwimmerSvg(color: string, label: string): string {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">
      <defs>
        <filter id="shadow-${label}" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="${color}" flood-opacity="0.55"/>
        </filter>
      </defs>
      <!-- Outer glow ring -->
      <circle cx="24" cy="24" r="20" fill="none" stroke="${color}" stroke-width="2" opacity="0.3"/>
      <!-- Main circle -->
      <circle cx="24" cy="24" r="15" fill="${color}" filter="url(#shadow-${label})" opacity="0.9"/>
      <!-- Inner highlight -->
      <circle cx="24" cy="19" r="8" fill="rgba(255,255,255,0.15)"/>
      <!-- Swimmer icon (simplified person swimming) -->
      <text x="24" y="28" text-anchor="middle" font-size="14" font-weight="bold" fill="white" font-family="Inter, system-ui, sans-serif">${label}</text>
    </svg>
  `
}

export function createSwimmerIcon(color: string, label: string): L.DivIcon {
  return L.divIcon({
    html: createSwimmerSvg(color, label),
    className: 'swimmer-marker',
    iconSize: [48, 48],
    iconAnchor: [24, 24],
  })
}
