import { createContext } from 'react'

// Holds the logged-in user for the whole app. Filled in by AuthProvider, read with useAuth().
export const AuthContext = createContext(null)
