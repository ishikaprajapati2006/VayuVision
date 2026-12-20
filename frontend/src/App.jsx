
import { useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup
} from 'react-leaflet'

import 'leaflet/dist/leaflet.css'
import './App.css'

const API = 'https://21mg4wpha5.execute-api.ap-south-1.amazonaws.com'

const navigation = [
  { name: 'Overview', icon: '◫', group: 'MAIN' },
  { name: 'Ground Management', icon: '◎', group: 'MAIN' },
  { name: 'Station Management', icon: '⌖', group: 'MAIN' },
  { name: 'Map Intelligence', icon: '🌍', group: 'MAIN' },
  { name: 'Data Quality', icon: '◈', group: 'MONITORING' },
  { name: 'System Health', icon: '⌁', group: 'MONITORING' }
]

function getArray(data, keys) {
  if (Array.isArray(data)) return data

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key]
  }

  return []
}

function AdminApp() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('vayu-theme') !== 'light'
  )

  const [activeTab, setActiveTab] = useState('Overview')
  const [stations, setStations] = useState([])
  const [grounds, setGrounds] = useState([])
  const [apiStatus, setApiStatus] = useState('Connecting')
  const [loading, setLoading] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(null)

  const [recommendations, setRecommendations] = useState([])
  const [recommendationLoading, setRecommendationLoading] = useState(false)
  const [recommendationError, setRecommendationError] = useState('')

  async function loadData() {
    setLoading(true)

    try {
      const [stationRes, groundRes, healthRes] = await Promise.all([
        fetch(`${API}/api/v1/stations?limit=100&offset=0`),
        fetch(`${API}/api/v1/grounds`),
        fetch(`${API}/health`)
      ])

      if (!stationRes.ok || !groundRes.ok || !healthRes.ok) {
        throw new Error('One or more backend endpoints failed')
      }

      const [stationData, groundData] = await Promise.all([
        stationRes.json(),
        groundRes.json()
      ])

      setStations(getArray(stationData, ['stations', 'items', 'data']))
      setGrounds(getArray(groundData, ['grounds', 'items', 'data']))

      setApiStatus('Connected')
      setLastUpdated(new Date())
    } catch (error) {
      console.error('VayuVision API error:', error)
      setApiStatus('Disconnected')
    } finally {
      setLoading(false)
    }
  }

  async function loadRecommendations() {
    setRecommendationLoading(true)
    setRecommendationError('')
    setRecommendations([])

    try {
      if (!grounds.length) {
        setRecommendationError('No ground records are currently available.')
        return
      }

      const results = await Promise.all(
        grounds.map(async (ground) => {
          const id = ground.id || ground.ground_id

          if (!id) return null

          try {
            const response = await fetch(
              `${API}/api/v1/grounds/${encodeURIComponent(id)}/nearest-station`
            )

            if (!response.ok) return null

            const data = await response.json()
            const nearest = data.nearest_station

            if (!nearest) return null

            const distance = Number(
              nearest.distance_km ?? nearest.distance
            )

            return {
              ground,
              station: nearest,
              distance,
              stationsConsidered: data.stations_considered,
              recordsScanned: data.source_records_scanned,
              note: data.important_note
            }
          } catch (error) {
            console.error('Ground lookup failed:', error)
            return null
          }
        })
      )

      const validResults = results.filter(Boolean)

      setRecommendations(
        validResults.sort((a, b) => {
          const aDistance = Number.isFinite(a.distance)
            ? a.distance
            : Infinity

          const bDistance = Number.isFinite(b.distance)
            ? b.distance
            : Infinity

          return aDistance - bDistance
        })
      )

      if (!validResults.length) {
        setRecommendationError(
          'Nearest-station information is unavailable for these grounds.'
        )
      }
    } catch (error) {
      console.error('Recommendation error:', error)
      setRecommendationError('Unable to analyze ground information.')
    } finally {
      setRecommendationLoading(false)
    }
  }

  useEffect(() => {
    localStorage.setItem('vayu-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    loadData()
  }, [])

  const pageDescriptions = {
    Overview: 'Platform performance and environmental monitoring at a glance.',
    'Ground Management': 'Review and monitor configured cricket grounds.',
    'Station Management': 'Monitor connected air-quality monitoring stations.',
    'Map Intelligence': 'Explore environmental monitoring infrastructure geographically.',
    'Data Quality': 'Review freshness, availability and reliability indicators.',
    'System Health': 'Monitor backend connectivity and platform operations.'
  }

  function renderOverview() {
    return (
      <>
        <section className="admin-banner">
          <div className="admin-banner-content">
            <span className="hero-tag">
              AIRVANTA · ADMINISTRATION
            </span>

            <h2>
              Environmental intelligence.
              <br />
              Under your control.
            </h2>

            <p>
              Monitor infrastructure, manage ground information and oversee
              the quality of environmental data.
            </p>

            <button
              className="hero-button"
              onClick={() => setActiveTab('Ground Management')}
            >
              Manage grounds <span>→</span>
            </button>
          </div>

          <div className="hero-visual">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit-core">VV</div>
            <span className="orbit-point point-one" />
            <span className="orbit-point point-two" />
            <span className="orbit-point point-three" />
          </div>
        </section>

        <section className="panel recommendation-panel">
          <div className="panel-heading">
            <div>
              <span className="hero-tag">
                VAYUVISION INTELLIGENCE
              </span>

              <h2>Smart Ground Insights</h2>

              <p>
                Explore nearest air-quality monitoring stations
                for configured cricket grounds.
              </p>
            </div>

            <button
              className="text-button"
              onClick={loadRecommendations}
              disabled={recommendationLoading || grounds.length === 0}
            >
              {recommendationLoading ? 'Analyzing...' : 'Analyze grounds →'}
            </button>
          </div>

          {recommendationLoading && (
            <div className="empty-state">
              Retrieving nearest monitoring station information...
            </div>
          )}

          {!recommendationLoading && recommendationError && (
            <div className="empty-state">
              {recommendationError}
            </div>
          )}

          {!recommendationLoading && recommendations.length > 0 && (
            <div className="recommendation-list">
              {recommendations.map((item, index) => (
                <div
                  className="recommendation-row"
                  key={item.ground.id || item.ground.ground_id || index}
                >
                  <div className="recommendation-ground">
                    <span className="recommendation-rank">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <div>
                      <strong>
                        {item.ground.name ||
                          item.ground.ground_name ||
                          `Ground ${index + 1}`}
                      </strong>

                      <p>
                        {item.ground.city ||
                          item.ground.location ||
                          'Location unavailable'}
                      </p>

                      <small>
                        Station: {item.station.station ||
                          item.station.name ||
                          'Station information available'}
                      </small>
                    </div>
                  </div>

                  <div className="recommendation-distance">
                    <strong>
                      {Number.isFinite(item.distance)
                        ? `${item.distance.toFixed(2)} km`
                        : 'N/A'}
                    </strong>

                    <small>Nearest station distance</small>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="admin-note">
            Results are ordered by monitoring-station distance,
            not by air cleanliness or outdoor safety. Check
            pollutant readings and observation freshness separately.
          </div>
        </section>

        <div className="admin-section-heading">
          <div>
            <h2>Platform overview</h2>
            <p>Current information retrieved from the backend</p>
          </div>

          <button
            className="text-button"
            onClick={loadData}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : '↻ Refresh data'}
          </button>
        </div>

        <section className="stats-grid">
          <StatCard
            icon="⌖"
            label="Monitoring stations"
            value={stations.length}
            detail="Stations returned by API"
            color="cyan"
          />

          <StatCard
            icon="◎"
            label="Configured grounds"
            value={grounds.length}
            detail="Ground records returned by API"
            color="purple"
          />

          <StatCard
            icon="⌁"
            label="Backend status"
            value={apiStatus}
            detail="API health endpoint"
            color="green"
          />

          <StatCard
            icon="◈"
            label="Admin workspace"
            value="Active"
            detail="Local administration interface"
            color="orange"
          />
        </section>

        <section className="admin-panels">
          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Ground management</h2>
                <p>Configured locations</p>
              </div>

              <button
                className="text-button"
                onClick={() => setActiveTab('Ground Management')}
              >
                View all →
              </button>
            </div>

            <GroundList grounds={grounds.slice(0, 5)} />
          </div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>System health</h2>
                <p>Backend connectivity overview</p>
              </div>

              <span className="reliability-symbol">◈</span>
            </div>

            <div className="health-row">
              <span>Backend API</span>
              <Status status={apiStatus} />
            </div>

            <div className="health-row">
              <span>Station endpoint</span>
              <strong>{stations.length ? 'Data received' : 'No records'}</strong>
            </div>

            <div className="health-row">
              <span>Ground endpoint</span>
              <strong>{grounds.length ? 'Data received' : 'No records'}</strong>
            </div>

            <div className="admin-note">
              Data availability does not establish actual ground-level air quality.
            </div>
          </div>
        </section>
      </>
    )
  }

  function renderGrounds() {
    return (
      <div className="panel admin-table-panel">
        <div className="panel-heading">
          <div>
            <h2>Registered grounds</h2>
            <p>{grounds.length} ground records retrieved from backend</p>
          </div>

          <button className="text-button" onClick={loadData}>
            ↻ Refresh
          </button>
        </div>

        {grounds.length === 0 ? (
          <div className="empty-state">
            No ground records available from the API.
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Ground</th>
                  <th>Location</th>
                  <th>Coordinates</th>
                  <th>Record status</th>
                </tr>
              </thead>

              <tbody>
                {grounds.map((ground, index) => (
                  <tr key={ground.id || index}>
                    <td>
                      {ground.name || ground.ground_name || `Ground ${index + 1}`}
                    </td>
                    <td>{ground.city || ground.location || '—'}</td>
                    <td>
                      {ground.latitude ?? '—'}, {ground.longitude ?? '—'}
                    </td>
                    <td>
                      <span className="table-status">Retrieved</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }

  function renderStations() {
    return (
      <div className="panel admin-table-panel">
        <div className="panel-heading">
          <div>
            <h2>Monitoring stations</h2>
            <p>Station records retrieved from backend (first 100)</p>
          </div>

          <button className="text-button" onClick={loadData}>
            ↻ Refresh
          </button>
        </div>

        {stations.length === 0 ? (
          <div className="empty-state">
            No station records available from the API.
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Station</th>
                  <th>City</th>
                  <th>Last update</th>
                  <th>Coordinates</th>
                </tr>
              </thead>

              <tbody>
                {stations.map((station, index) => (
                  <tr key={station.id || index}>
                    <td>
                      {station.station || station.name || `Station ${index + 1}`}
                    </td>
                    <td>{station.city || '—'}</td>
                    <td>
                      {station.last_update ||
                        station.observed_at ||
                        station.observation_times?.[0] ||
                        '—'}
                    </td>
                    <td>
                      {station.latitude ?? '—'}, {station.longitude ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }

  function renderDataQuality() {
    return (
      <div className="admin-panels">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Data quality dimensions</h2>
              <p>Factors used in reliability assessment</p>
            </div>
          </div>

          {[
            ['01', 'Station proximity', 'Distance between ground and monitoring station'],
            ['02', 'Data freshness', 'Age of the latest available observation'],
            ['03', 'Data availability', 'Missing or unavailable observations']
          ].map(([number, title, description]) => (
            <div className="reliability-item" key={number}>
              <span className="reliability-number">{number}</span>
              <div>
                <strong>{title}</strong>
                <p>{description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Data interpretation</h2>
              <p>Important monitoring limitations</p>
            </div>
          </div>

          <div className="admin-note">
            Reliability scores indicate confidence in monitoring data,
            not whether a cricket ground is safe.
          </div>

          <div className="admin-note">
            Pollutant concentrations must not be presented as AQI
            without the appropriate official calculation method.
          </div>
        </div>
      </div>
    )
  }

  function renderSystemHealth() {
    return (
      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>System health</h2>
            <p>Current backend status</p>
          </div>

          <button
            className="text-button"
            onClick={loadData}
            disabled={loading}
          >
            {loading ? 'Checking...' : 'Run health check ↻'}
          </button>
        </div>

        <div className="health-row">
          <span>Backend health</span>
          <Status status={apiStatus} />
        </div>

        <div className="health-row">
          <span>Monitoring station records</span>
          <strong>{stations.length}</strong>
        </div>

        <div className="health-row">
          <span>Ground records</span>
          <strong>{grounds.length}</strong>
        </div>

        <div className="health-row">
          <span>Last successful refresh</span>
          <strong>
            {lastUpdated ? lastUpdated.toLocaleTimeString() : 'Not available'}
          </strong>
        </div>

        <div className="admin-note">
          Authentication, user administration and server logs require
          additional backend support.
        </div>
      </div>
    )
  }

  return (
    <div className={`app ${darkMode ? 'dark' : 'light'}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">V</div>
          <div>
            <h2>VayuVision</h2>
            <span>ADMIN CONTROL CENTER</span>
          </div>
        </div>

        {['MAIN', 'MONITORING'].map(group => (
          <div key={group}>
            <div className="workspace-label">{group}</div>

            <nav className="navigation">
              {navigation
                .filter(item => item.group === group)
                .map(item => (
                  <button
                    key={item.name}
                    className={
                      activeTab === item.name ? 'nav-item active' : 'nav-item'
                    }
                    onClick={() => setActiveTab(item.name)}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {item.name}
                  </button>
                ))}
            </nav>
          </div>
        ))}

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">✦</div>
            <strong>VayuVision Intelligence</strong>
            <p>
              Environmental monitoring with data reliability insights.
            </p>
          </div>

          <div className="team-label">
            AIRVANTA · WINTER HACKS 2026
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Admin</span>
            <span>/</span>
            <strong>{activeTab}</strong>
          </div>

          <div className="top-actions">
            <div className={`connection ${apiStatus.toLowerCase()}`}>
              <span className="status-dot" />
              API {apiStatus}
            </div>

            <button
              className="theme-toggle"
              onClick={() => setDarkMode(value => !value)}
            >
              {darkMode ? '☀ Light mode' : '☾ Dark mode'}
            </button>
          </div>
        </header>

        <div className="dashboard">
          <section className="welcome-section">
            <div>
              <div className="eyebrow">
                VAYUVISION · ADMINISTRATION
              </div>
              <h1>
                Admin <span>Control Center.</span>
              </h1>
              <p>{pageDescriptions[activeTab]}</p>
            </div>

            <div className="date-card">
              <span className="date-symbol">◷</span>
              <div>
                <strong>PLATFORM STATUS</strong>
                <small>{apiStatus}</small>
              </div>
            </div>
          </section>

          {activeTab === 'Overview' && renderOverview()}
          {activeTab === 'Ground Management' && renderGrounds()}
          {activeTab === 'Station Management' && renderStations()}

          {activeTab === 'Map Intelligence' && (
            <MapDashboard stations={stations} grounds={grounds} />
          )}

          {activeTab === 'Data Quality' && renderDataQuality()}
          {activeTab === 'System Health' && renderSystemHealth()}

          <footer className="footer">
            <span>VayuVision · Admin Control Center</span>
            <span>Built by Team AirVanta</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

function MapDashboard({ stations, grounds }) {
  const [view, setView] = useState('world')

  const validStations = stations.filter(station =>
    Number.isFinite(Number(station.latitude)) &&
    Number.isFinite(Number(station.longitude)) &&
    station.latitude !== null &&
    station.longitude !== null
  )

  const validGrounds = grounds.filter(ground =>
    Number.isFinite(Number(ground.latitude)) &&
    Number.isFinite(Number(ground.longitude)) &&
    ground.latitude !== null &&
    ground.longitude !== null
  )

  const bhopalGrounds = validGrounds.filter(
    ground => ground.city?.toLowerCase() === 'bhopal'
  )

  return (
    <div className="map-dashboard">
      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>Geospatial Intelligence</h2>
            <p>Environmental monitoring infrastructure map</p>
          </div>

          <div className="map-controls">
            <button
              className="text-button"
              onClick={() => setView('world')}
            >
              World Overview
            </button>

            <button
              className="text-button"
              onClick={() => setView('city')}
            >
              Bhopal City
            </button>
          </div>
        </div>

        <div className="map-legend">
          <span>🟢 Monitoring station</span>
          <span>🟣 Cricket ground</span>
        </div>

        <div className="map-container">
          <MapContainer
            key={view}
            center={view === 'world' ? [20, 78] : [23.225154, 77.456911]}
            zoom={view === 'world' ? 5 : 12}
            scrollWheelZoom={true}
            style={{
              height: '100%',
              minHeight: '280px',
              width: '100%'
            }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            {view === 'world' && validStations.map((station, index) => (
              <CircleMarker
                key={`station-${index}`}
                center={[
                  Number(station.latitude),
                  Number(station.longitude)
                ]}
                radius={8}
                pathOptions={{
                  color: '#22d3ee',
                  fillColor: '#22d3ee',
                  fillOpacity: 0.9
                }}
              >
                <Popup>
                  <strong>{station.station || station.name}</strong>
                  <br />
                  {station.city}, {station.state}
                  <br />
                  Monitoring station
                </Popup>
              </CircleMarker>
            ))}

            {(view === 'world' ? validGrounds : bhopalGrounds).map(
              (ground, index) => (
                <CircleMarker
                  key={`ground-${index}`}
                  center={[
                    Number(ground.latitude),
                    Number(ground.longitude)
                  ]}
                  radius={10}
                  pathOptions={{
                    color: '#c084fc',
                    fillColor: '#a855f7',
                    fillOpacity: 0.9
                  }}
                >
                  <Popup>
                    <strong>{ground.name || ground.ground_name}</strong>
                    <br />
                    {ground.city}, {ground.state}
                    <br />
                    <strong>Coordinate status:</strong>
                    <br />
                    {ground.coordinate_status || 'Not specified'}
                    <br />
                    <strong>Station connection:</strong>
                    <br />
                    No valid nearby station found.
                  </Popup>
                </CircleMarker>
              )
            )}
          </MapContainer>
        </div>

        <div className="admin-note">
          Ground coordinates are provisional. No station-to-ground
          connection is displayed without a valid match.
          Pollutant readings are not official AQI scores.
        </div>

        <div className="map-summary">
          <div>
            <strong>{validStations.length}</strong>
            <span>Station records</span>
          </div>

          <div>
            <strong>{validGrounds.length}</strong>
            <span>Ground records</span>
          </div>

          <div>
            <strong>{bhopalGrounds.length}</strong>
            <span>Bhopal grounds</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, detail, color }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${color}`}>{icon}</span>
      </div>

      <h3>{value}</h3>
      <p>{detail}</p>
    </div>
  )
}

function GroundList({ grounds }) {
  if (!grounds.length) {
    return (
      <div className="empty-state">
        No ground records returned by the API.
      </div>
    )
  }

  return grounds.map((ground, index) => (
    <div className="ground-row" key={ground.id || index}>
      <div className="ground-avatar">🏏</div>

      <div className="ground-info">
        <strong>
          {ground.name || ground.ground_name || `Ground ${index + 1}`}
        </strong>

        <span>
          {ground.city || ground.location || 'Location not provided'}
        </span>
      </div>

      <span className="ground-arrow">→</span>
    </div>
  ))
}

function Status({ status }) {
  return (
    <span
      className={`table-status ${
        status === 'Connected' ? 'online' : 'offline'
      }`}
    >
      {status}
    </span>
  )
}

// Direct dashboard access for demo.
// OTP login portal is intentionally not rendered here.
function App() {
  return <AdminApp />
}

export default App
