import { useEffect, useState } from 'react'
import axios from 'axios'

// Phase 1 placeholder: confirms the React app can reach the Express API.
// Routing, pages and auth are added in later phases.
function App() {
  const [status, setStatus] = useState('Checking API…')
  const [ok, setOk] = useState(null)

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/health`)
      .then((res) => {
        setStatus(res.data.message)
        setOk(true)
      })
      .catch(() => {
        setStatus('Cannot reach the API. Is the backend running?')
        setOk(false)
      })
  }, [])

  return (
    <main className="container">
      <h1>MediSlot</h1>
      <p>Multi-speciality clinic appointment booking</p>
      <p className={ok === null ? 'pill' : ok ? 'pill pill-ok' : 'pill pill-err'}>{status}</p>
    </main>
  )
}

export default App
