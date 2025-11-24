'use client'
import React, { createContext, useContext, useEffect, useState } from 'react'
import { authApi } from './api'

interface User {
  id: string
  email: string
  isAdmin: boolean
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Helper function to safely access localStorage
const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') return null
  try {
    return localStorage.getItem('token')
  } catch (error) {
    console.warn('Failed to access localStorage:', error)
    return null
  }
}

const setStoredToken = (token: string): void => {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem('token', token)
  } catch (error) {
    console.warn('Failed to set localStorage:', error)
  }
}

const removeStoredToken = (): void => {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem('token')
  } catch (error) {
    console.warn('Failed to remove from localStorage:', error)
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  // Set mounted state to handle SSR
  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    const checkAuth = async () => {
      try {
        const token = getStoredToken()
        if (!token) {
          setIsLoading(false)
          return
        }

        // Verify token with backend and get real user data
        const result = await authApi.verifyToken()
        if (result.user) {
          setUser(result.user)
        } else {
          removeStoredToken()
          setUser(null)
        }
      } catch (error) {
        console.error('Token verification failed:', error)
        removeStoredToken()
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [mounted])

  const login = async (email: string, password: string) => {
    try {
      console.log('Starting login process...')
      const response = await authApi.login({ email, password })
      console.log('Login response received:', response)
      const { access_token, user: userData } = response
      
      console.log('Setting token in localStorage...')
      setStoredToken(access_token)
      console.log('Token set, updating user state...')
      setUser(userData)
      console.log('Login completed successfully')
    } catch (error) {
      console.error('Login failed:', error)
      throw error
    }
  }

  const logout = () => {
    removeStoredToken()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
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