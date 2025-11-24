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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check if we're in the browser environment
        if (typeof window === 'undefined') {
          setIsLoading(false)
          return
        }

        const token = localStorage.getItem('token')
        if (!token) {
          setIsLoading(false)
          return
        }

        // Verify token with backend and get real user data
        const result = await authApi.verifyToken()
        if (result.user) {
          setUser(result.user)
        } else {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token')
          }
          setUser(null)
        }
      } catch (error) {
        console.error('Token verification failed:', error)
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token')
        }
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.login({ email, password })
      const { access_token, user: userData } = response
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', access_token)
      }
      setUser(userData)
    } catch (error) {
      throw error
    }
  }

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
    }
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