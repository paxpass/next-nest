'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { authApi, appointmentsApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Calendar, Settings, Users, Clock, AlertCircle, CheckCircle, LinkIcon, Unlink } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

export default function AdminPage() {
  const router = useRouter()
  const [isConnecting, setIsConnecting] = useState(false)
  const [isDisconnecting, setIsDisconnecting] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Check authentication on component mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) {
          router.push('/login')
          return
        }
        
        // Verify token with your auth API
        const response = await authApi.verifyToken()
        if (response.isAdmin) {
          setIsAuthenticated(true)
        } else {
          toast.error('Access denied. Admin privileges required.')
          router.push('/')
        }
      } catch (error) {
        console.error('Auth verification failed:', error)
        localStorage.removeItem('token') // Clear invalid token
        router.push('/login')
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [router])

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Verifying access...</span>
      </div>
    )
  }

  // Don't render anything if not authenticated (will redirect)
  if (!isAuthenticated) {
    return null
  }

  // Query calendar connection status
  const { data: calendarStatus, isLoading: calendarLoading, refetch } = useQuery({
    queryKey: ['calendar-status'],
    queryFn: authApi.getCalendarStatus,
    enabled: isAuthenticated,
  })

  // Query dashboard statistics
  const { data: dashboardStats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: appointmentsApi.getDashboardStats,
    enabled: isAuthenticated,
  })

  const handleConnectCalendar = async () => {
    setIsConnecting(true)
    try {
      const { authUrl } = await authApi.getGoogleAuthUrl()
      window.location.href = authUrl
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to get Google auth URL')
      setIsConnecting(false)
    }
  }

  const handleDisconnectCalendar = async () => {
    setIsDisconnecting(true)
    try {
      await authApi.disconnectCalendar()
      toast.success('Calendar disconnected successfully')
      refetch()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to disconnect calendar')
    } finally {
      setIsDisconnecting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="mt-1 text-sm text-gray-600">
                Manage appointments, users, and calendar integration
              </p>
            </div>
            <Button
              onClick={() => {
                localStorage.removeItem('token')
                router.push('/login')
              }}
              variant="outline"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Dashboard Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Appointments
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {statsLoading ? '...' : dashboardStats?.totalAppointments || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertCircle className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Pending
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {statsLoading ? '...' : dashboardStats?.pendingCount || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Confirmed
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {statsLoading ? '...' : dashboardStats?.confirmedCount || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Users
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {statsLoading ? '...' : dashboardStats?.totalUsers || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Calendar Integration Section */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Calendar Integration</h2>
            <p className="text-sm text-gray-600 mt-1">
              Connect your Google Calendar to automatically sync appointments
            </p>
          </div>
          <div className="p-6">
            {calendarLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Checking calendar status...</span>
              </div>
            ) : calendarStatus ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {calendarStatus.connected ? (
                    <>
                      <CheckCircle className="h-8 w-8 text-green-600 mr-3" />
                      <div>
                        <h3 className="text-lg font-medium text-green-900">
                          Calendar Connected
                        </h3>
                        <p className="text-sm text-green-700">
                          Connected to: {calendarStatus.adminEmail}
                        </p>
                        <p className="text-xs text-green-600 mt-1">
                          Appointments will automatically sync to Google Calendar
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-8 w-8 text-yellow-600 mr-3" />
                      <div>
                        <h3 className="text-lg font-medium text-yellow-900">
                          Calendar Not Connected
                        </h3>
                        <p className="text-sm text-yellow-700">
                          Connect your Google Calendar to enable automatic appointment sync
                        </p>
                        <p className="text-xs text-yellow-600 mt-1">
                          Admin email: {calendarStatus.adminEmail}
                        </p>
                      </div>
                    </>
                  )}
                </div>
                <div className="flex space-x-3">
                  {calendarStatus.connected ? (
                    <Button
                      variant="outline"
                      onClick={handleDisconnectCalendar}
                      disabled={isDisconnecting}
                    >
                      <Unlink className="h-4 w-4 mr-2" />
                      {isDisconnecting ? 'Disconnecting...' : 'Disconnect'}
                    </Button>
                  ) : (
                    <Button
                      onClick={handleConnectCalendar}
                      disabled={isConnecting}
                    >
                      <LinkIcon className="h-4 w-4 mr-2" />
                      {isConnecting ? 'Connecting...' : 'Connect Google Calendar'}
                    </Button>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href="/admin/appointments">
                <Button variant="outline" className="w-full justify-start h-auto p-4">
                  <div className="text-left">
                    <div className="flex items-center mb-2">
                      <Calendar className="h-5 w-5 text-blue-600 mr-2" />
                      <span className="font-medium">Manage Appointments</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      View, confirm, and manage all appointments
                    </p>
                  </div>
                </Button>
              </Link>

              <Link href="/admin/users">
                <Button variant="outline" className="w-full justify-start h-auto p-4">
                  <div className="text-left">
                    <div className="flex items-center mb-2">
                      <Users className="h-5 w-5 text-purple-600 mr-2" />
                      <span className="font-medium">Manage Users</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      View and manage user accounts
                    </p>
                  </div>
                </Button>
              </Link>

              <Link href="/admin/calendar">
                <Button variant="outline" className="w-full justify-start h-auto p-4">
                  <div className="text-left">
                    <div className="flex items-center mb-2">
                      <Settings className="h-5 w-5 text-gray-600 mr-2" />
                      <span className="font-medium">Calendar Settings</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Configure calendar integration and availability
                    </p>
                  </div>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}