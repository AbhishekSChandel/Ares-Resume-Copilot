import React, { createContext, useContext, useEffect, useState } from 'react'
import type { User } from '../types'

interface AuthContextType {
  user: User | null
  loading: boolean
  signIn: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Authentication is disabled for now - returns a mock user
// TODO: Re-enable Firebase authentication when ready
const MOCK_USER: User = {
  uid: 'mock-user-id',
  email: 'user@example.com',
  displayName: 'Demo User',
  photoURL: null,
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(MOCK_USER)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Authentication disabled - immediately set mock user
    setUser(MOCK_USER)
    setLoading(false)
  }, [])

  const signIn = async () => {
    // Authentication disabled - no-op
    console.log('Authentication is currently disabled')
  }

  const logout = async () => {
    // Authentication disabled - no-op
    console.log('Authentication is currently disabled')
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

