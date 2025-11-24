import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Fallback storage for when localStorage is not available
let memoryStorage: { [key: string]: string } = {}

// Safe token retrieval function
const getToken = (): string | null => {
  if (typeof window === 'undefined') return null
  
  try {
    const token = localStorage.getItem('token')
    if (token) return token
  } catch (error) {
    console.warn('localStorage access failed, checking memory storage:', error)
  }
  
  // Fallback to memory storage
  return memoryStorage['token'] || null
}

// Add auth token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    try {
      const token = getToken()
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
        console.log('Token added to request')
      } else {
        console.log('No token available for request')
      }
    } catch (error) {
      console.warn('Failed to add token to request:', error)
    }
  }
  return config
})

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log('API response error:', error.response?.status, error.response?.data)
    
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      console.log('401 error, clearing token and redirecting')
      // Token is invalid, clear it
      try {
        localStorage.removeItem('token')
        delete memoryStorage['token']
      } catch (e) {
        console.warn('Failed to clear invalid token:', e)
      }
      // Optionally redirect to login
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// Types
export interface User {
  id: string
  email: string
  isAdmin: boolean
  createdAt: string
  updatedAt: string
}

export interface Appointment {
  id: string
  name: string
  email: string
  preferredDateTime: string
  notes?: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  user: {
    id: string
    email: string
  }
  createdAt: string
  updatedAt: string
}

export interface CalendarEvent {
  eventId: string
  htmlLink: string
  status: string
}

export interface CalendarConnectionStatus {
  message: string
  connected: boolean
  adminEmail: string
}

export interface AvailableSlot {
  startTime: string
  endTime: string
}

// Auth API
export const authApi = {
  login: async (credentials: { email: string; password: string }) => {
    const response = await api.post('/auth/login', credentials)
    return response.data
  },

  getGoogleAuthUrl: async () => {
    const response = await api.get('/auth/google/url')
    return response.data
  },

  handleGoogleCallback: async (code: string) => {
    const response = await api.post('/auth/google/callback', { code })
    return response.data
  },

  getCalendarStatus: async (): Promise<CalendarConnectionStatus> => {
    const response = await api.get('/auth/calendar/status')
    return response.data
  },

  disconnectCalendar: async () => {
    const response = await api.post('/auth/calendar/disconnect')
    return response.data
  },

  verifyToken: async () => {
    if (typeof window === 'undefined') {
      return { error: 'Not in browser environment' }
    }
    
    try {
      const token = getToken()
      console.log('Verifying token:', token ? 'token exists' : 'no token')
      
      if (!token) {
        return { error: 'No token provided' }
      }
      
      const response = await api.get('/auth/verify')
      console.log('Token verification response:', response.data)
      return response.data
    } catch (error) {
      console.error('Token verification error:', error)
      throw error
    }
  },
}

// Users API
export const usersApi = {
  createUser: async (userData: {
    email: string
    password: string
    isAdmin?: boolean
  }) => {
    const response = await api.post('/users', userData)
    return response.data
  },

  getUsers: async (): Promise<User[]> => {
    const response = await api.get('/users')
    return response.data
  },

  getUserById: async (id: string): Promise<User> => {
    const response = await api.get(`/users/${id}`)
    return response.data
  },
}

// Appointments API
export const appointmentsApi = {
  createAppointment: async (appointmentData: {
    name: string
    email: string
    preferredDateTime: string
    notes?: string
    userId: string
  }) => {
    const response = await api.post('/appointments', appointmentData)
    return response.data
  },

  getDashboardStats: async () => {
    const response = await api.get('/appointments/stats/dashboard')
    return response.data
  },

  getAppointments: async (): Promise<Appointment[]> => {
    const response = await api.get('/appointments')
    return response.data
  },

  getAppointmentsByUser: async (userId: string): Promise<Appointment[]> => {
    const response = await api.get(`/appointments/user/${userId}`)
    return response.data
  },

  getAppointmentById: async (id: string): Promise<Appointment> => {
    const response = await api.get(`/appointments/${id}`)
    return response.data
  },

  updateAppointment: async (id: string, updates: {
    name?: string
    email?: string
    preferredDateTime?: string
    notes?: string
  }) => {
    const response = await api.put(`/appointments/${id}`, updates)
    return response.data
  },

  updateAppointmentStatus: async (id: string, status: string) => {
    const response = await api.patch(`/appointments/${id}/status`, { status })
    return response.data
  },

  cancelAppointment: async (id: string) => {
    const response = await api.patch(`/appointments/${id}/cancel`)
    return response.data
  },

  deleteAppointment: async (id: string) => {
    await api.delete(`/appointments/${id}`)
  },
}

// Calendar API
export const calendarApi = {
  createEvent: async (eventData: {
    summary: string
    description?: string
    startTime: string
    endTime: string
    attendees?: string[]
  }): Promise<CalendarEvent> => {
    const response = await api.post('/calendar/events', eventData)
    return response.data
  },

  updateEvent: async (eventId: string, eventData: {
    summary?: string
    description?: string
    startTime?: string
    endTime?: string
    attendees?: string[]
  }): Promise<CalendarEvent> => {
    const response = await api.put(`/calendar/events/${eventId}`, eventData)
    return response.data
  },

  deleteEvent: async (eventId: string) => {
    const response = await api.delete(`/calendar/events/${eventId}`)
    return response.data
  },

  getAvailableSlots: async (date: string, duration?: number): Promise<AvailableSlot[]> => {
    const params = new URLSearchParams({ date })
    if (duration) params.append('duration', duration.toString())
    
    const response = await api.get(`/calendar/available-slots?${params}`)
    return response.data
  },
}

export default api