import { useEffect, useMemo, useState } from 'react'
import { clearToken, getCurrentUser, getToken, loginUser, registerUser, saveToken } from '../services/api'
import { AuthContext } from './auth-context'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // If a token is saved, we start in "loading" until the server confirms who the user is
  const [loading, setLoading] = useState(Boolean(getToken()))

  // When the website opens, restore the session from the saved token
  useEffect(() => {
    if (!getToken()) return
    let ignore = false

    getCurrentUser()
      .then((currentUser) => {
        if (!ignore) setUser(currentUser)
      })
      .catch((error) => {
        // Only forget the token if the server says it is no longer valid.
        // If the backend is just switched off, keep the token for next time.
        if (error.status === 401) clearToken()
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      async login(email, password) {
        const data = await loginUser({ email, password })
        saveToken(data.token)
        setUser(data.user)
        return data.user
      },
      async register(details) {
        const data = await registerUser(details)
        saveToken(data.token)
        setUser(data.user)
        return data.user
      },
      logout() {
        clearToken()
        setUser(null)
      },
    }),
    [user, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
