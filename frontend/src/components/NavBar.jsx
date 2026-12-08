import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

// Links shown for each role. <Link> changes the route without a full page reload.
const LINKS = {
  patient: [
    { to: '/book', label: 'Book Appointment' },
    { to: '/my-appointments', label: 'My Appointments' },
  ],
  doctor: [{ to: '/doctor', label: 'Doctor Panel' }],
  admin: [],
}

function NavBar() {
  const { user, role, logout } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  const links = user ? LINKS[role] || [] : [{ to: '/', label: 'Login' }]

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={user ? (role === 'doctor' ? '/doctor' : '/book') : '/'} className="brand">
          <span className="brand-mark">+</span> MediSlot
        </Link>

        <nav className="nav-links">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={pathname === link.to ? 'nav-link active' : 'nav-link'}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {user && (
          <div className="nav-user">
            <span className="nav-name">
              {user.name} <small>({role})</small>
            </span>
            <button type="button" className="btn btn-ghost" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  )
}

export default NavBar
