
import { useState } from 'react'
import './UserPortal.css'

const API = 'https://21mg4wpha5.execute-api.ap-south-1.amazonaws.com'

export default function UserPortal() {
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  async function requestOTP(event) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    setError(false)

    try {
      const response = await fetch(`${API}/api/v1/auth/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to send OTP')
      }

      setOtpSent(true)
      setMessage('OTP sent successfully. Check your registered email.')
    } catch (err) {
      setError(true)
      setMessage(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function verifyOTP(event) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    setError(false)

    try {
      const response = await fetch(`${API}/api/v1/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: otp.trim()
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'OTP verification failed')
      }

      if (data.access_token) {
        sessionStorage.setItem('vayu_admin_token', data.access_token)
      }

      window.location.reload()
    } catch (err) {
      setError(true)
      setMessage(err.message)
    } finally {
      setLoading(false)
    }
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

        <span className="user-auth-footer">
          AIRVANTA · WINTER HACKS 2026
        </span>
      </div>

      <div className="user-auth-form-side">
        <form
          className="user-auth-form"
          onSubmit={otpSent ? verifyOTP : requestOTP}
        >
          <span className="user-eyebrow">SECURE ADMIN ACCESS</span>

          <h2>{otpSent ? 'Verify your identity' : 'Welcome back'}</h2>

          <p>
            {otpSent
              ? 'Enter the verification code sent to your registered email.'
              : 'Sign in to your VayuVision administration dashboard.'}
          </p>

          <label>
            Admin email address
            <input
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="Enter admin email"
              required
              disabled={otpSent}
            />
          </label>

          {otpSent && (
            <label>
              One-time password
              <input
                type="text"
                inputMode="numeric"
                value={otp}
                onChange={event =>
                  setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
                }
                placeholder="Enter 6-digit OTP"
                required
                minLength={6}
                maxLength={6}
              />
            </label>
          )}

          {message && (
            <div className={error ? 'user-auth-error' : 'user-token-status'}>
              {message}
            </div>
          )}

          <button className="user-submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : otpSent
                ? 'Verify OTP →'
                : 'Send OTP →'}
          </button>

          {otpSent && (
            <div className="user-switch">
              Wrong email?
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false)
                  setOtp('')
                  setMessage('')
                  setError(false)
                }}
              >
                Change email
              </button>
            </div>
          )}

          <p className="user-disclaimer">
            Authorized administrator access only. OTP expires in 5 minutes.
          </p>
        </form>
      </div>
    </div>
  )
}
