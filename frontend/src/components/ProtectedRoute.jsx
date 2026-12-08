import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

// Guards private routes: users without a token are redirected to the login page (/).
// Works as a wrapper (<ProtectedRoute><Page /></ProtectedRoute>) or as a layout route (<Outlet />).
function ProtectedRoute({ children }) {
  const { token } = useAuth()

  if (!token) {
    return <Navigate to="/" replace />
  }

  return children ?? <Outlet />
}

export default ProtectedRoute
