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

// Fallback storage for when localStorage is not available
let memoryStorage: { [key: string]: string } = {}

// Check if localStorage is available and working
const isStorageAvailable = (): boolean => {
  if (typeof window === 'undefined') return false
  
  try {
    const testKey = '__storage_test__'
    localStorage.setItem(testKey, 'test')
    localStorage.getItem(testKey)
    localStorage.removeItem(testKey)
    return true
  } catch (error) {
    console.warn('localStorage not available:', error)
    return false
  }
}

// Helper function to safely access storage with fallbacks
const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') return null
  
  try {
    if (isStorageAvailable()) {
      const token = localStorage.getItem('token')
      console.log('Retrieved token from localStorage:', token ? 'exists' : 'null')
      return token
    } else {
      // Fallback to memory storage
      console.log('Using memory storage fallback for token retrieval')
      return memoryStorage['token'] || null
    }
  } catch (error) {
    console.warn('Failed to access storage:', error)
    return memoryStorage['token'] || null
  }
}

const setStoredToken = (token: string): void => {
  if (typeof window === 'undefined') return
  
  console.log('Attempting to store token...')
  
  try {
    if (isStorageAvailable()) {
      localStorage.setItem('token', token)
      console.log('Token stored in localStorage successfully')
    } else {
      console.log('localStorage not available, using memory storage')
    }
    // Always store in memory as backup
    memoryStorage['token'] = token
    console.log('Token stored in memory storage')
  } catch (error) {
    console.warn('Failed to set storage, using memory only:', error)
    memoryStorage['token'] = token
  }
}

const removeStoredToken = (): void => {
  if (typeof window === 'undefined') return
  
  try {
    if (isStorageAvailable()) {
      localStorage.removeItem('token')
      console.log('Token removed from localStorage')
    }
    // Always clear from memory
    delete memoryStorage['token']
    console.log('Token removed from memory storage')
  } catch (error) {
    console.warn('Failed to remove from localStorage:', error)
    delete memoryStorage['token']
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [storageReady, setStorageReady] = useState(false)

  // Set mounted state and check storage availability
  useEffect(() => {
    setMounted(true)
    // Small delay to ensure DOM is fully loaded
    const timer = setTimeout(() => {
      setStorageReady(true)
      console.log('Storage readiness check:', isStorageAvailable())
    }, 100)
    
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!mounted || !storageReady) return

    const checkAuth = async () => {
      try {
        console.log('Checking authentication...')
        const token = getStoredToken()
        console.log('Token check result:', token ? 'token found' : 'no token')
        
        if (!token) {
          console.log('No token found, setting loading to false')
          setIsLoading(false)
          return
        }

        console.log('Verifying token with backend...')
        // Verify token with backend and get real user data
        const result = await authApi.verifyToken()
        console.log('Token verification result:', result)
        
        if (result.user) {
          console.log('Token valid, setting user:', result.user)
          setUser(result.user)
        } else {
          console.log('Token invalid, removing and clearing user')
          removeStoredToken()
          setUser(null)
        }
      } catch (error) {
        console.error('Token verification failed:', error)
        removeStoredToken()
        setUser(null)
      } finally {
        setIsLoading(false)
        console.log('Auth check completed')
      }
    }

    checkAuth()
  }, [mounted, storageReady])

  const login = async (email: string, password: string) => {
    try {
      console.log('Starting login process...')
      console.log('API URL:', process.env.NEXT_PUBLIC_API_URL)
      
      const response = await authApi.login({ email, password })
      console.log('Login response received:', response)
      
      const { access_token, user: userData } = response
      
      if (!access_token) {
        throw new Error('No access token received from server')
      }
      
      console.log('Setting token in storage...')
      setStoredToken(access_token)
      
      // Verify token was stored
      const storedToken = getStoredToken()
      console.log('Token verification after storage:', storedToken ? 'stored successfully' : 'storage failed')
      
      console.log('Updating user state...')
      setUser(userData)
      console.log('Login completed successfully', userData)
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