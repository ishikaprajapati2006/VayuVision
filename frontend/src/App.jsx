
import { useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup
} from 'react-leaflet'

import 'leaflet/dist/leaflet.css'
import './App.css'

const API = 'http://127.0.0.1:8000'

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

function App() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('vayu-theme') !== 'light'
  )

  const [activeTab, setActiveTab] = useState('Overview')
  const [stations, setStations] = useState([])
  const [grounds, setGrounds] = useState([])
  const [apiStatus, setApiStatus] = useState('Connecting')
  const [loading, setLoading] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(null)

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
              Environmental intelligence.<br />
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
              <strong>
                {stations.length ? 'Data received' : 'No records'}
              </strong>
            </div>

            <div className="health-row">
              <span>Ground endpoint</span>
              <strong>
                {grounds.length ? 'Data received' : 'No records'}
              </strong>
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
                    <td>{ground.name || ground.ground_name || `Ground ${index + 1}`}</td>
                    <td>{ground.city || ground.location || '—'}</td>
                    <td>{ground.latitude ?? '—'}, {ground.longitude ?? '—'}</td>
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
                    <td>{station.station || station.name || `Station ${index + 1}`}</td>
                    <td>{station.city || '—'}</td>
                    <td>
                      {station.last_update ||
                        station.observed_at ||
                        station.observation_times?.[0] ||
                        '—'}
                    </td>
                    <td>{station.latitude ?? '—'}, {station.longitude ?? '—'}</td>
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
            <p>Current local backend status</p>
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
          This page currently monitors the local API. Authentication,
          user administration and server logs require additional backend support.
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
                      activeTab === item.name
                        ? 'nav-item active'
                        : 'nav-item'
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
            center={
              view === 'world'
                ? [20, 78]
                : [23.225154, 77.456911]
            }
            zoom={view === 'world' ? 5 : 12}
            scrollWheelZoom={true}
            style={{ height: '100%', minHeight: '280px', width: '100%' }}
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
                    <strong>{ground.name}</strong>
                    <br />
                    {ground.city}, {ground.state}
                    <br />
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

export default App

/* ==========================================
   VAYUVISION - MOBILE RESPONSIVE REDESIGN
   ========================================== */

@media (max-width: 760px) {

  html,
  body,
  #root {
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
  }

  .app {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-height: 100vh;
  }

  /* Bottom navigation */
  .sidebar {
    position: fixed;
    z-index: 1000;
    left: 0;
    right: 0;
    bottom: 0;
    top: auto;

    width: 100% !important;
    min-width: 0 !important;
    height: 66px;
    min-height: 66px;

    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-around;

    padding: 4px 5px;
    background: #111925;
    border-top: 1px solid rgba(255,255,255,0.12);
    border-right: none;
  }

  .sidebar .brand,
  .sidebar .sidebar-bottom,
  .sidebar .workspace-label {
    display: none !important;
  }

  .sidebar > div:not(.brand):not(.sidebar-bottom) {
    display: contents;
  }

  .sidebar .navigation {
    display: contents;
  }

  .sidebar .nav-item {
    flex: 1;
    min-width: 0;
    height: 54px;
    padding: 5px 1px;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;

    font-size: 9px !important;
    line-height: 1.1;
    text-align: center;
    border-radius: 9px;
  }

  .sidebar .nav-icon {
    font-size: 19px;
    line-height: 1.2;
  }

  .sidebar .nav-item.active {
    background: rgba(34, 211, 238, 0.13);
    color: #22d3ee;
  }

  /* Main content */
  .main-content {
    width: 100%;
    min-width: 0;
    margin: 0;
    padding: 0;
    padding-bottom: 75px;
  }

  /* Header */
  .topbar {
    width: 100%;
    min-height: 65px;
    height: auto;
    padding: 12px 14px;

    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .breadcrumb {
    max-width: 100%;
    min-width: 0;
    font-size: 12px;
    flex-wrap: wrap;
  }

  .top-actions {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }

  .connection {
    font-size: 11px;
  }

  .theme-toggle {
    font-size: 11px;
    padding: 9px 12px;
    white-space: nowrap;
  }

  /* Dashboard */
  .dashboard {
    width: 100%;
    max-width: 100%;
    padding: 22px 14px;
    margin: 0;
  }

  .welcome-section {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 18px;
  }

  .welcome-section h1 {
    font-size: clamp(26px, 7vw, 36px);
    line-height: 1.2;
    overflow-wrap: anywhere;
  }

  .welcome-section p {
    font-size: 14px;
  }

  .date-card {
    width: 100%;
    max-width: none;
  }

  /* Hero banner */
  .admin-banner {
    width: 100%;
    min-height: auto;
    padding: 28px 20px;
    display: flex;
    flex-direction: column;
  }

  .admin-banner-content {
    width: 100%;
    max-width: 100%;
  }

  .admin-banner h2 {
    font-size: clamp(25px, 7vw, 34px);
    line-height: 1.35;
  }

  .admin-banner p {
    font-size: 13px;
    line-height: 1.7;
  }

  .hero-visual {
    display: none;
  }

  .hero-button {
    max-width: 100%;
    justify-content: center;
  }

  /* Cards */
  .stats-grid {
    width: 100%;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .stat-card {
    min-width: 0;
    padding: 15px;
  }

  .stat-card h3 {
    font-size: 22px;
    overflow-wrap: anywhere;
  }

  .admin-panels {
    width: 100%;
    grid-template-columns: minmax(0, 1fr);
    gap: 15px;
  }

  .panel {
    width: 100%;
    min-width: 0;
    padding: 16px;
  }

  .panel-heading {
    flex-wrap: wrap;
    gap: 12px;
  }

  .admin-section-heading {
    flex-wrap: wrap;
    gap: 12px;
  }

  /* Map */
  .map-container {
    width: 100%;
    height: 320px;
    min-height: 280px;
    overflow: hidden;
  }

  .map-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .map-summary {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }

  /* Tables */
  .admin-table-wrap {
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .admin-table {
    min-width: 520px;
  }

  /* Footer */
  .footer {
    flex-wrap: wrap;
    gap: 8px;
    padding-bottom: 10px;
  }
}

@media (max-width: 400px) {
  .stats-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .map-summary {
    grid-template-columns: 1fr;
  }

  .sidebar .nav-item {
    font-size: 8px !important;
  }

  .sidebar .nav-icon {
    font-size: 17px;
  }

  .dashboard {
    padding-left: 11px;
    padding-right: 11px;
  }
}
