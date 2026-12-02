import { useContext } from 'react'
import { AuthContext } from '../context/auth-context'

// Usage in any component:  const { user, login, register, logout, loading } = useAuth()
export default function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
