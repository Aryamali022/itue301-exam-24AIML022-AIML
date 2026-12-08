import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { authHeader, getErrorMessage } from '../api/client'
import AppointmentCard from '../components/AppointmentCard'
import { useAuth } from '../hooks/useAuth'
import { STATUSES, VISIT_TYPES } from '../utils/constants'

const LOAD_ERROR = 'Unable to load your appointments. Please try again.'

function MyAppointmentsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  // The three required states
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Client-side filters (no new API request when they change)
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')

  const [notice, setNotice] = useState(null) // result of a cancel: { type, text }

  // Expired/invalid token: clear the session and go back to login
  const handleUnauthorised = () => {
    logout()
    navigate('/', { replace: true })
  }

  useEffect(() => {
    let ignore = false // skip state updates if the page unmounts mid-request

    const load = async () => {
      try {
        const { data } = await api.get('/appointments/my', { headers: authHeader(token) })
        if (!ignore) setAppointments(data.appointments)
      } catch (err) {
        if (ignore) return
        if (err.response?.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }
        setError(LOAD_ERROR)
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [token, logout, navigate])

  // Both filters combine on the already-fetched array
  const visible = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (typeFilter === 'All' || a.visitType === typeFilter)
  )

  // Called by AppointmentCard with the appointmentNo of the card
  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo)
    if (!target) return
    if (!window.confirm(`Cancel appointment ${appointmentNo}?`)) return

    setNotice(null)
    try {
      const { data } = await api.patch(`/appointments/${target._id}/cancel`, null, {
        headers: authHeader(token),
      })
      // Replace just that appointment with the server's version: no full re-fetch
      setAppointments((prev) => prev.map((a) => (a._id === data.appointment._id ? data.appointment : a)))
      setNotice({ type: 'success', text: `Appointment ${appointmentNo} cancelled.` })
    } catch (err) {
      if (err.response?.status === 401) return handleUnauthorised()
      setNotice({ type: 'error', text: getErrorMessage(err, 'Unable to cancel the appointment.') })
    }
  }

  return (
    <main className="container">
      <div className="page-head">
        <div>
          <h1>My Appointments</h1>
          <p className="muted">Track your bookings and cancel any that are still booked.</p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + New booking
        </Link>
      </div>

      <div className="filters">
        <label className="field">
          <span>Status</span>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Visit type</span>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="All">All</option>
            {VISIT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        {!loading && !error && (
          <p className="filter-count">
            Showing {visible.length} of {appointments.length}
          </p>
        )}
      </div>

      {notice && <p className={`alert alert-${notice.type} spaced`}>{notice.text}</p>}

      {loading ? (
        <div className="loading-box">
          <span className="spinner" aria-hidden="true" />
          Loading your appointments…
        </div>
      ) : error ? (
        <p className="alert alert-error">{error}</p>
      ) : appointments.length === 0 ? (
        <div className="card empty">
          <p>You have no appointments yet.</p>
          <Link to="/book" className="btn btn-primary">
            Book your first appointment
          </Link>
        </div>
      ) : visible.length === 0 ? (
        <div className="card empty">
          <p>No appointments match these filters.</p>
        </div>
      ) : (
        <div className="appt-grid">
          {visible.map((a) => (
            <AppointmentCard
              key={a._id}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorId?.name ?? 'Doctor'}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </main>
  )
}

export default MyAppointmentsPage
