import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'

const STORAGE_KEY = 'medislot-auth'

// Restore a previous session so a page refresh does not log the user out.
// Storage can be blocked (private mode), so every access is wrapped in try/catch.
const loadSession = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved?.token && saved?.user) return saved
  } catch {
    /* ignore unreadable storage */
  }
  return { token: null, user: null }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession)

  // Called after a successful login/register with the API response data
  const login = useCallback((token, user) => {
    const next = { token, user }
    setSession(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* session still works in memory */
    }
  }, [])

  const logout = useCallback(() => {
    setSession({ token: null, user: null })
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* nothing to clear */
    }
  }, [])

  const value = useMemo(
    () => ({
      user: session.user,
      token: session.token,
      role: session.user?.role ?? null,
      login,
      logout,
    }),
    [session, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
