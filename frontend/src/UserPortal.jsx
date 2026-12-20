
import { useState } from 'react'
import './UserPortal.css'

const API = 'https://21mg4wpha5.execute-api.ap-south-1.amazonaws.com'

export default function UserPortal() {
  const [page, setPage] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function authenticate(event) {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const endpoint = page === 'register' ? 'register' : 'login'

      const response = await fetch(`${API}/api/v1/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          page === 'register'
            ? { name, email, password }
            : { email, password }
        )
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Authentication failed')
      }

      setToken(data.access_token)
      setUser({ name: data.name || name || 'User', email })
      setPage('dashboard')
      setPassword('')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    setUser(null)
    setToken('')
    setEmail('')
    setPassword('')
    setPage('login')
  }

  if (page === 'dashboard' && user) {
    return (
      <div className="user-portal">
        <header className="user-header">
          <div className="user-brand">
            <span>V</span>
            <div>
              <strong>VayuVision</strong>
              <small>USER PORTAL</small>
            </div>
          </div>
          <button className="user-logout" onClick={logout}>Logout</button>
        </header>

        <main className="user-main">
          <div className="user-welcome">
            <span className="user-eyebrow">YOUR ENVIRONMENTAL SPACE</span>
            <h1>Welcome, {user.name}.</h1>
            <p>Make informed outdoor activity decisions with environmental data.</p>
          </div>

          <section className="user-feature-grid">
            {[
              ['◎', 'Ground Comparison', 'Explore configured sports grounds.'],
              ['⌖', 'Nearby Stations', 'Explore available monitoring stations.'],
              ['◈', 'Pollution Readings', 'Review available pollutant observations.'],
              ['◷', 'Data Freshness', 'Check when observations were recorded.'],
              ['✦', 'Reliability Insights', 'Understand monitoring data limitations.'],
              ['↗', 'Activity Planning', 'Use available information to plan outdoor activities.']
            ].map(([icon, title, description]) => (
              <article className="user-feature" key={title}>
                <span>{icon}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </section>

          <section className="user-info-panel">
            <h2>Your account</h2>
            <p>{user.email}</p>
            <div className="user-token-status">Authenticated user session</div>
          </section>

          <p className="user-disclaimer">
            Environmental monitoring readings may not represent exact
            ground-level conditions. Always check observation time and
            local guidance before outdoor activities.
          </p>
        </main>
      </div>
    )
  }

  return (
    <div className="user-auth-page">
      <div className="user-auth-brand">
        <div className="user-auth-logo">V</div>
        <h1>VayuVision</h1>
        <p>Environmental intelligence for informed decisions.</p>

        <div className="user-auth-visual">
          <div className="user-auth-orbit orbit-a" />
          <div className="user-auth-orbit orbit-b" />
          <div className="user-auth-core">VV</div>
        </div>

        <span className="user-auth-footer">AIRVANTA · WINTER HACKS 2026</span>
      </div>

      <div className="user-auth-form-side">
        <form className="user-auth-form" onSubmit={authenticate}>
          <span className="user-eyebrow">WELCOME TO VAYUVISION</span>

          <h2>
            {page === 'register' ? 'Create account' : 'Welcome back'}
          </h2>

          <p>
            {page === 'register'
              ? 'Register to access your environmental dashboard.'
              : 'Login to explore your personal dashboard.'}
          </p>

          {page === 'register' && (
            <label>
              Full name
              <input
                value={name}
                onChange={event => setName(event.target.value)}
                placeholder="Enter your name"
                required
                minLength={2}
                maxLength={80}
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="Minimum 8 characters"
              required
              minLength={8}
              maxLength={128}
            />
          </label>

          {message && <div className="user-auth-error">{message}</div>}

          <button className="user-submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : page === 'register'
                ? 'Create account →'
                : 'Login →'}
          </button>

          <div className="user-switch">
            {page === 'register'
              ? 'Already have an account?'
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setPage(page === 'register' ? 'login' : 'register')
                setMessage('')
              }}
            >
              {page === 'register' ? 'Login' : 'Register'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
