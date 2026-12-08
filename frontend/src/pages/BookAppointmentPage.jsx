import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { authHeader, getErrorMessage } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { TIME_SLOTS } from '../utils/constants'
import { calculateFee } from '../utils/fee'
import { todayISO } from '../utils/date'

function BookAppointmentPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  // Doctor list for the dropdown (public endpoint, cached on the server)
  const [doctors, setDoctors] = useState([])
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [doctorsError, setDoctorsError] = useState('')

  // Controlled form inputs
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [visitType, setVisitType] = useState('in-person')

  const [message, setMessage] = useState(null) // { type: 'success' | 'error', text }
  const [bookedNo, setBookedNo] = useState('') // appointmentNo returned by the server
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api
      .get('/doctors')
      .then(({ data }) => setDoctors(data.doctors))
      .catch((err) => setDoctorsError(getErrorMessage(err, 'Unable to load doctors.')))
      .finally(() => setLoadingDoctors(false))
  }, [])

  // Derived during render: NOT stored in state, so it is always in sync
  // with the selected doctor and visit type.
  const selectedDoctor = doctors.find((d) => d._id === doctorId)
  const payableFee = selectedDoctor ? calculateFee(selectedDoctor.consultationFee, visitType) : null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)
    setBookedNo('')
    if (!doctorId || !date || !timeSlot) {
      setMessage({ type: 'error', text: 'Please choose a doctor, date and time slot.' })
      return
    }

    setSubmitting(true)
    try {
      // No fee is sent: the server calculates it from the doctor and visit type
      const { data } = await api.post(
        '/appointments',
        { doctorId, date, timeSlot, visitType },
        { headers: authHeader(token) }
      )
      setBookedNo(data.appointment.appointmentNo)
      setTimeSlot('') // that slot is now taken
    } catch (err) {
      if (err.response?.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }
      // Shows the server's message, e.g. 409 "…already booked at 09:00…"
      setMessage({ type: 'error', text: getErrorMessage(err, 'Unable to book the appointment.') })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="container">
      <h1>Book an Appointment</h1>
      <p className="muted">Choose a doctor, date and time. The fee updates as you change your choices.</p>

      <section className="card">
        {loadingDoctors ? (
          <p className="loading">Loading doctors…</p>
        ) : doctorsError ? (
          <p className="alert alert-error">{doctorsError}</p>
        ) : (
          <form onSubmit={handleSubmit} className="form">
            <label className="field">
              <span>Doctor</span>
              <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
                <option value="">Select a doctor</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id} disabled={!d.isAvailable}>
                    {d.name} · {d.specialization} · ₹{d.consultationFee}
                    {!d.isAvailable ? ' (unavailable)' : ''}
                  </option>
                ))}
              </select>
            </label>

            <div className="field-row">
              <label className="field">
                <span>Date</span>
                <input type="date" value={date} min={todayISO()} onChange={(e) => setDate(e.target.value)} required />
              </label>

              <label className="field">
                <span>Time slot</span>
                <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} required>
                  <option value="">Select a slot</option>
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <fieldset className="field">
              <span>Visit type</span>
              <div className="radio-group">
                <label className={visitType === 'in-person' ? 'radio active' : 'radio'}>
                  <input
                    type="radio"
                    name="visitType"
                    value="in-person"
                    checked={visitType === 'in-person'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  In-person
                </label>
                <label className={visitType === 'video' ? 'radio active' : 'radio'}>
                  <input
                    type="radio"
                    name="visitType"
                    value="video"
                    checked={visitType === 'video'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  Video (20% off)
                </label>
              </div>
            </fieldset>

            <div className="fee-box">
              Payable fee: <strong>₹{payableFee ?? '___'}</strong>
              {selectedDoctor && visitType === 'video' && (
                <small> (80% of ₹{selectedDoctor.consultationFee})</small>
              )}
            </div>

            {message && <p className={`alert alert-${message.type}`}>{message.text}</p>}

            {bookedNo && (
              <div className="alert alert-success">
                Appointment booked! Your appointment number is <strong>{bookedNo}</strong>.{' '}
                <Link to="/my-appointments">View my appointments</Link>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Booking…' : 'Book Appointment'}
            </button>
          </form>
        )}
      </section>
    </main>
  )
}

export default BookAppointmentPage
