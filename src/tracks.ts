/**
 * Two realistic swimming tracks across the Strait of Dover (~34-35km each).
 * Route 1: Shakespeare Beach (Dover) → Cap Gris-Nez
 * Route 2: St Margaret's Bay → Sangatte
 *
 * Each route is an array of [lat, lng] waypoints.
 */

export type LatLngTuple = [number, number]

export interface Track {
  id: string
  name: string
  color: string
  completedColor: string
  waypoints: LatLngTuple[]
}

// Route 1 — Classic Channel crossing: Shakespeare Beach → Cap Gris-Nez
// Distance: ~35 km
const route1Waypoints: LatLngTuple[] = [
  [51.1170, 1.2950],   // Shakespeare Beach, Dover
  [51.0920, 1.3250],
  [51.0650, 1.3550],
  [51.0350, 1.3850],
  [51.0020, 1.4180],
  [50.9700, 1.4500],
  [50.9380, 1.4820],
  [50.9080, 1.5150],
  [50.8800, 1.5480],
  [50.8580, 1.5830],   // Cap Gris-Nez
]

// Route 2 — Alternative crossing: St Margaret's Bay → Wissant / Sangatte area
// Distance: ~35 km
const route2Waypoints: LatLngTuple[] = [
  [51.1480, 1.3680],   // St Margaret's Bay (Adjusted seaward)
  [51.1280, 1.3900],
  [51.1010, 1.4200],
  [51.0700, 1.4530],
  [51.0380, 1.4850],
  [51.0060, 1.5170],
  [50.9740, 1.5480],
  [50.9420, 1.5780],
  [50.9130, 1.6100],
  [50.8800, 1.6450],   // Sangatte area (Extended landward)
]

export const tracks: Track[] = [
  {
    id: 'swimmer-1',
    name: 'Anežka',
    color: 'rgba(244, 162, 189, 0.35)',      // pastel pink dim
    completedColor: '#f4a2bd',               // pastel pink bright
    waypoints: route1Waypoints,
  },
  {
    id: 'swimmer-2',
    name: 'Donnie',
    color: 'rgba(147, 197, 253, 0.35)',       // pastel blue dim
    completedColor: '#93c5fd',               // pastel blue bright
    waypoints: route2Waypoints,
  },
]

// ─── Geometry helpers ────────────────────────────────────────────

const R = 6_371_000 // Earth radius in meters

function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}

/** Haversine distance between two [lat,lng] points, in meters */
export function haversine(a: LatLngTuple, b: LatLngTuple): number {
  const dLat = toRad(b[0] - a[0])
  const dLng = toRad(b[1] - a[1])
  const sinLat = Math.sin(dLat / 2)
  const sinLng = Math.sin(dLng / 2)
  const h = sinLat * sinLat + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * sinLng * sinLng
  return 2 * R * Math.asin(Math.sqrt(h))
}

/** Total length of a polyline in meters */
export function polylineLength(pts: LatLngTuple[]): number {
  let d = 0
  for (let i = 1; i < pts.length; i++) {
    d += haversine(pts[i - 1], pts[i])
  }
  return d
}

/** Linear interpolation between two points */
function lerp(a: LatLngTuple, b: LatLngTuple, t: number): LatLngTuple {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

/**
 * Given a polyline and a distance (meters), return:
 * - position: the [lat,lng] at that distance along the track
 * - completedSegment: the sub-polyline from start to that position
 * - remainingSegment: the sub-polyline from that position to end
 */
export function interpolateAlongTrack(
  waypoints: LatLngTuple[],
  meters: number,
): {
  position: LatLngTuple
  completedSegment: LatLngTuple[]
  remainingSegment: LatLngTuple[]
} {
  if (meters <= 0) {
    return {
      position: waypoints[0],
      completedSegment: [waypoints[0]],
      remainingSegment: [...waypoints],
    }
  }

  let accumulated = 0
  for (let i = 1; i < waypoints.length; i++) {
    const segLen = haversine(waypoints[i - 1], waypoints[i])
    if (accumulated + segLen >= meters) {
      const t = (meters - accumulated) / segLen
      const pos = lerp(waypoints[i - 1], waypoints[i], t)
      return {
        position: pos,
        completedSegment: [...waypoints.slice(0, i), pos],
        remainingSegment: [pos, ...waypoints.slice(i)],
      }
    }
    accumulated += segLen
  }

  // Past the end → clamp to the last point
  const last = waypoints[waypoints.length - 1]
  return {
    position: last,
    completedSegment: [...waypoints],
    remainingSegment: [last],
  }
}
