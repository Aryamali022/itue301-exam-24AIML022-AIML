import { createContext } from 'react'

// Global auth state: { user, token, role, login(), logout() }
// The value is provided by <AuthProvider> and read with the useAuth() hook.
export const AuthContext = createContext(null)
