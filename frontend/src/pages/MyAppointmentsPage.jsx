// Lists the logged-in patient's appointments.
// Fetching from GET /api/v1/appointments/my, filters and cancel are added in the next phase.
function MyAppointmentsPage() {
  return (
    <main className="container">
      <h1>My Appointments</h1>
      <p className="muted">Your bookings will appear here.</p>
    </main>
  )
}

export default MyAppointmentsPage
