import { useAuth } from '../hooks/useAuth'

// Doctor tools. Only a heading and a placeholder are required for now.
function DoctorPanel() {
  const { user } = useAuth()

  return (
    <main className="container">
      <h1>Doctor Panel</h1>
      <p className="muted">Signed in as {user?.name}</p>

      <section className="card placeholder">
        <h2>Appointment status updates</h2>
        <p>
          Move patients through the visit: booked → checked-in → in-consultation → completed.
        </p>
        <p className="muted">Status update tools will appear here.</p>
      </section>
    </main>
  )
}

export default DoctorPanel
