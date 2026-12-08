import { formatDate } from '../utils/date'

// Colour for each status pill
const STATUS_COLORS = {
  booked: { bg: '#dbeafe', fg: '#1e40af' }, // blue
  'checked-in': { bg: '#ccfbf1', fg: '#0f766e' }, // teal
  'in-consultation': { bg: '#ffedd5', fg: '#c2410c' }, // orange
  completed: { bg: '#dcfce7', fg: '#15803d' }, // green
  cancelled: { bg: '#e5e7eb', fg: '#4b5563' }, // grey
}

// Presentational card: receives data and an onCancel callback, never calls the API itself.
function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  const color = STATUS_COLORS[status] || STATUS_COLORS.cancelled

  return (
    <article className="appt-card">
      <div className="appt-card-head">
        <span className="appt-no">{appointmentNo}</span>
        <div className="appt-tags">
          {visitType === 'video' && <span className="tag-video">VIDEO</span>}
          <span className="status-pill" style={{ background: color.bg, color: color.fg }}>
            {status}
          </span>
        </div>
      </div>

      <h3 className="appt-doctor">{doctorName}</h3>

      <dl className="appt-details">
        <div>
          <dt>Date</dt>
          <dd>{formatDate(date)}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{timeSlot}</dd>
        </div>
        <div>
          <dt>Visit</dt>
          <dd>{visitType}</dd>
        </div>
        <div>
          <dt>Fee</dt>
          <dd>₹{fee}</dd>
        </div>
      </dl>

      {status === 'booked' && (
        <button type="button" className="btn btn-danger" onClick={() => onCancel(appointmentNo)}>
          Cancel
        </button>
      )}
    </article>
  )
}

export default AppointmentCard
