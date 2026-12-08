import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import api, { getErrorMessage } from '../api/client'
import { useAuth } from '../hooks/useAuth'

const homeFor = (role) => (role === 'doctor' ? '/doctor' : '/book')

function LoginPage() {
  const { token, role, login } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Already logged in: go straight to the right home page
  if (token) return <Navigate to={homeFor(role)} replace />

  const isRegister = mode === 'register'

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register')
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { data } = isRegister
        ? await api.post('/auth/register', form)
        : await api.post('/auth/login', { email: form.email, password: form.password })

      login(data.token, data.user)
      navigate(homeFor(data.user.role), { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to reach the server. Is the backend running?'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="card auth-card">
        <h1>{isRegister ? 'Create your account' : 'Welcome to MediSlot'}</h1>
        <p className="muted">
          {isRegister ? 'Register as a patient to book appointments.' : 'Log in to book and track your appointments.'}
        </p>

        <form onSubmit={handleSubmit} className="form">
          {isRegister && (
            <label className="field">
              <span>Full name</span>
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>
          )}

          <label className="field">
            <span>Email</span>
            <input type="email" name="email" value={form.email} onChange={handleChange} required autoComplete="email" />
          </label>

          {isRegister && (
            <label className="field">
              <span>Phone (10 digits)</span>
              <input name="phone" value={form.phone} onChange={handleChange} pattern="\d{10}" inputMode="numeric" required />
            </label>
          )}

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              minLength={6}
              required
              autoComplete={isRegister ? 'new-password' : 'current-password'}
            />
          </label>

          {error && <p className="alert alert-error">{error}</p>}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Please wait…' : isRegister ? 'Register' : 'Login'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Already have an account?' : 'New patient?'}{' '}
          <button type="button" className="link-btn" onClick={switchMode}>
            {isRegister ? 'Log in' : 'Create an account'}
          </button>
        </p>
      </section>
    </main>
  )
}

export default LoginPage
