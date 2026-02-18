import { useState } from 'react'
import type { Track } from './tracks'
import { polylineLength } from './tracks'
import { usePWA } from './hooks/usePWA'

interface ControlPanelProps {
  tracks: Track[]
  distances: Record<string, number>
  onDistanceChange: (trackId: string, meters: number) => void
  isOpen: boolean
  onClose: () => void
  loading: boolean
}

export default function ControlPanel({ tracks, distances, onDistanceChange, isOpen, onClose, loading }: ControlPanelProps) {
  const [menuOpen, setMenuOpen] = useState<Record<string, boolean>>({})
  const [customValue, setCustomValue] = useState<Record<string, string>>({})
  const [confirmReset, setConfirmReset] = useState<string | null>(null)
  
  const isPWA = usePWA()

  const toggleMenu = (id: string) => {
    setMenuOpen((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  if (!isOpen) return null

  return (
    <>
      {/* Invisible backdrop to catch clicks outside the panel */}
      <div className="panel-backdrop" onClick={onClose} />
      <div className="control-panel">
      <div className="panel-header">
        <h2 className="panel-title">🏊 Swim Tracker</h2>
        <button className="panel-close" onClick={onClose}>✕</button>
      </div>

      {tracks.map((track) => {
        const total = polylineLength(track.waypoints)
        const current = distances[track.id] || 0
        const pct = Math.min((current / total) * 100, 100)

        return (
          <div key={track.id} className="swimmer-card" style={{ '--accent': track.completedColor } as React.CSSProperties}>
            <div className="swimmer-header">
              <span className="swimmer-dot" style={{ background: track.completedColor }} />
              <span className="swimmer-name">{track.name}</span>
              
              {/* Only show menu in PWA mode */}
              {isPWA && (
                <button className="hamburger-btn" onClick={() => toggleMenu(track.id)}>
                  ⋮
                </button>
              )}
            </div>

            {/* Hamburger dropdown */}
            {menuOpen[track.id] && (
              <div className="hamburger-menu">
                <div className="menu-section">
                  <label className="menu-label">Add meters</label>
                  <div className="menu-input-row">
                    <input
                      type="number"
                      className="menu-input"
                      min={0}
                      step={1}
                      placeholder="e.g. 500"
                      value={customValue[track.id] ?? ''}
                      onChange={(e) => setCustomValue((prev) => ({ ...prev, [track.id]: e.target.value }))}
                    />
                    <button
                      className="menu-apply-btn"
                      onClick={() => {
                        const delta = Math.max(0, Number(customValue[track.id] || 0))
                        const next = Math.min(current + delta, total)
                        onDistanceChange(track.id, next)
                        setCustomValue((prev) => ({ ...prev, [track.id]: '' }))
                        setMenuOpen((prev) => ({ ...prev, [track.id]: false }))
                      }}
                    >
                      Add
                    </button>
                  </div>
                </div>
                <div className="menu-divider" />
                <button
                  className="reset-btn"
                  onClick={() => setConfirmReset(track.id)}
                >
                  ↺ Reset progress
                </button>
              </div>
            )}

            {/* Progress bar */}
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct}%`, background: track.completedColor }} />
            </div>
            <div className="progress-labels">
              <span>{(current / 1000).toFixed(2)} km</span>
              <span>{pct.toFixed(1)}%</span>
              <span>{(total / 1000).toFixed(2)} km</span>
            </div>

            {/* Meters display */}
            <div className="input-group">
              <label>Meters swum</label>
              {loading ? (
                <div className="loading-text">Loading...</div>
              ) : (
                <input
                  type="number"
                  value={current}
                  readOnly
                  className="readonly"
                />
              )}
            </div>

            {/* Quick buttons - only show in PWA mode */}
            {isPWA && (
              <div className="quick-buttons">
                {[250, 500, 1000, 5000].map((delta) => (
                  <button
                    key={delta}
                    onClick={() => {
                      const next = Math.min(current + delta, total)
                      onDistanceChange(track.id, next)
                    }}
                  >
                    +{delta >= 1000 ? `${delta / 1000}km` : `${delta}m`}
                  </button>
                ))}
              </div>
            )}
          </div>
        )
      })}

      {/* Reset confirmation modal */}
      {confirmReset && (
        <div className="modal-overlay" onClick={() => setConfirmReset(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <p className="modal-text">
              Are you sure you want to reset <strong>{tracks.find((t) => t.id === confirmReset)?.name}</strong>'s progress to 0?
            </p>
            <div className="modal-actions">
              <button className="modal-cancel" onClick={() => setConfirmReset(null)}>
                Cancel
              </button>
              <button
                className="modal-confirm"
                onClick={() => {
                  onDistanceChange(confirmReset, 0)
                  setMenuOpen((prev) => ({ ...prev, [confirmReset]: false }))
                  setConfirmReset(null)
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  )
}

