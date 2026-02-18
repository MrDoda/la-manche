import React, { useState, useCallback, useMemo, useEffect } from 'react'
import { MapContainer, TileLayer, Polyline, Marker, useMapEvents } from 'react-leaflet'
import type { LatLng } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './App.css'

import { tracks, interpolateAlongTrack } from './tracks'
import { createSwimmerIcon } from './icons'
import ControlPanel from './ControlPanel'
import InstallPrompt from './InstallPrompt'
import { fetchDistances, saveDistances } from './firebase'

// La Manche — centered between the two crossing routes
const MAP_CENTER: [number, number] = [51.00, 1.47]
const DEFAULT_ZOOM = 10

function CoordinateTracker({ onMove }: { onMove: (latlng: LatLng) => void }) {
  useMapEvents({
    mousemove(e) {
      onMove(e.latlng)
    },
  })
  return null
}

function App() {
  const [coords, setCoords] = useState<LatLng | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [distances, setDistances] = useState<Record<string, number>>({
    'swimmer-1': 0,
    'swimmer-2': 0,
  })

  // Load distances from server on mount
  useEffect(() => {
    fetchDistances()
      .then((data) => {
        setDistances(data)
      })
      .catch((err) => {
        console.error('Failed to load distances:', err)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const handleMouseMove = useCallback((latlng: LatLng) => {
    setCoords(latlng)
  }, [])

  const handleDistanceChange = useCallback((trackId: string, meters: number) => {
    setDistances((prev) => {
      const updated = { ...prev, [trackId]: meters }
      // Save to server (fire and forget, optimistic update)
      saveDistances({ [trackId]: meters }).catch((err) => {
        console.error('Failed to save distances:', err)
      })
      return updated
    })
  }, [])

  // Pre-compute interpolation data for each track
  const trackData = useMemo(() => {
    return tracks.map((track) => {
      const meters = distances[track.id] || 0
      const { position, completedSegment, remainingSegment } = interpolateAlongTrack(track.waypoints, meters)
      return { track, meters, position, completedSegment, remainingSegment }
    })
  }, [distances])

  // Icons (memoized)
  const icons = useMemo(() => ({
    'swimmer-1': createSwimmerIcon('#f4a2bd', 'A'),
    'swimmer-2': createSwimmerIcon('#93c5fd', 'D'),
  }), [])

  // Checkpoint logic
  // Checkpoint logic
  const [lastSeenDistance, setLastSeenDistance] = useState<Record<string, number>>({})
  const [activeCheckpoint, setActiveCheckpoint] = useState<{ title: string; message: string } | null>(null)
  const [initialLoadDone, setInitialLoadDone] = useState(false)

  // Initialize lastSeenDistance when distances are loaded
  useEffect(() => {
    if (!loading && !initialLoadDone) {
      setLastSeenDistance(distances)
      setInitialLoadDone(true)
    }
  }, [loading, initialLoadDone, distances])

  // Watch for threshold crossings
  useEffect(() => {
    if (loading || !initialLoadDone) return

    import('./checkpoints').then(({ CHECKPOINTS }) => {
      let updated = false
      const nextLastSeen = { ...lastSeenDistance }

      Object.entries(distances).forEach(([id, currentMeters]) => {
        const prevMeters = lastSeenDistance[id] ?? currentMeters // Default to current if missing
        
        // Find if we crossed any checkpoint
        // STRICTLY check: prev < threshold <= current
        const crossed = CHECKPOINTS.find(cp => 
          prevMeters < cp.distance && currentMeters >= cp.distance
        )

        if (crossed) {
          setActiveCheckpoint({
            title: crossed.title,
            message: crossed.message
          })
        }

        if (currentMeters !== prevMeters) {
            nextLastSeen[id] = currentMeters
            updated = true
        }
      })
      
      // Update tracker only if changed
      if (updated) {
        setLastSeenDistance(nextLastSeen)
      }
    })
  }, [distances, loading, initialLoadDone, lastSeenDistance])

  // Import overlay lazily
  const CheckpointOverlay = useMemo(() => {
    return React.lazy(() => import('./components/CheckpointOverlay'))
  }, [])

  return (
    <div className="app">
      {/* Title overlay */}
      <div className="title-overlay">
        <span className="title-dot" />
        <div>
          <h1>La Manche</h1>
          <span className="subtitle">Channel Swim Tracker</span>
        </div>
      </div>

      {/* Control panel */}
      <ControlPanel
        tracks={tracks}
        distances={distances}
        onDistanceChange={handleDistanceChange}
        isOpen={panelOpen}
        onClose={() => setPanelOpen(false)}
        loading={loading}
      />

      {/* Map */}
      <MapContainer
        center={MAP_CENTER}
        zoom={DEFAULT_ZOOM}
        className="map-container"
        zoomControl={true}
        attributionControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <CoordinateTracker onMove={handleMouseMove} />

        {/* Render tracks */}
        {trackData.map(({ track, position, completedSegment, remainingSegment }) => (
          <span key={track.id}>
            {/* Remaining (dim) track */}
            <Polyline
              positions={remainingSegment}
              pathOptions={{
                color: track.color,
                weight: 4,
                dashArray: '8 6',
                lineCap: 'round',
              }}
            />
            {/* Completed (bright) track */}
            {completedSegment.length > 1 && (
              <Polyline
                positions={completedSegment}
                pathOptions={{
                  color: track.completedColor,
                  weight: 5,
                  lineCap: 'round',
                }}
              />
            )}
            {/* Completed glow effect */}
            {completedSegment.length > 1 && (
              <Polyline
                positions={completedSegment}
                pathOptions={{
                  color: track.completedColor,
                  weight: 12,
                  opacity: 0.2,
                  lineCap: 'round',
                }}
              />
            )}
            {/* Swimmer marker — click to open panel */}
            <Marker
              position={position}
              icon={icons[track.id as keyof typeof icons]}
              eventHandlers={{
                click: () => setPanelOpen(true),
              }}
            />
          </span>
        ))}
      </MapContainer>

      {/* Coordinates badge */}
      {coords && (
        <div className="coordinates-badge">
          {coords.lat.toFixed(4)}° N &nbsp;·&nbsp; {Math.abs(coords.lng).toFixed(4)}° {coords.lng >= 0 ? 'E' : 'W'}
        </div>
      )}

      {/* PWA install button */}
      <InstallPrompt />

      {/* Checkpoint Overlay */}
      {activeCheckpoint && (
        <React.Suspense fallback={null}>
          <CheckpointOverlay 
            title={activeCheckpoint.title}
            message={activeCheckpoint.message}
            onClose={() => setActiveCheckpoint(null)}
          />
        </React.Suspense>
      )}
    </div>
  )
}

export default App
