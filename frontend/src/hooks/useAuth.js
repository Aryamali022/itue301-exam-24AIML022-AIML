import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

// Read the global auth state from any component: const { user, token, role, login, logout } = useAuth()
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
