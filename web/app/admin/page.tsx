'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, Settings, Users, Clock, AlertCircle, CheckCircle, LinkIcon, Unlink } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

export default function AdminPage() {
  const router = useRouter()
  const [isConnecting, setIsConnecting] = useState(false)
  const [isDisconnecting, setIsDisconnecting] = useState(false)

  const handleConnectCalendar = async () => {
    setIsConnecting(true)
    try {
      // Mock function for now
      toast.success('Calendar connection feature coming soon')
    } catch (error: any) {
      toast.error('Failed to connect calendar')
    } finally {
      setIsConnecting(false)
    }
  }

  const handleDisconnectCalendar = async () => {
    setIsDisconnecting(true)
    try {
      // Mock function for now
      toast.success('Calendar disconnected')
    } catch (error: any) {
      toast.error('Failed to disconnect calendar')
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
            <button
              onClick={() => {
                router.push('/login')
              }}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Dashboard Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="shrink-0">
                <Clock className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Appointments
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    0
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="shrink-0">
                <AlertCircle className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Pending
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    0
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="shrink-0">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Confirmed
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    0
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="shrink-0">
                <Users className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Users
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    0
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
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <AlertCircle className="h-8 w-8 text-yellow-600 mr-3" />
                <div>
                  <h3 className="text-lg font-medium text-yellow-900">
                    Calendar Not Connected
                  </h3>
                  <p className="text-sm text-yellow-700">
                    Connect your Google Calendar to enable automatic appointment sync
                  </p>
                  <p className="text-xs text-yellow-600 mt-1">
                    Feature coming soon
                  </p>
                </div>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleConnectCalendar}
                  disabled={isConnecting}
                  className="inline-flex items-center px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <LinkIcon className="h-4 w-4 mr-2" />
                  {isConnecting ? 'Connecting...' : 'Connect Google Calendar'}
                </button>
              </div>
            </div>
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
                <button className="w-full text-left p-4 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                  <div className="text-left">
                    <div className="flex items-center mb-2">
                      <Calendar className="h-5 w-5 text-blue-600 mr-2" />
                      <span className="font-medium">Manage Appointments</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      View, confirm, and manage all appointments
                    </p>
                  </div>
                </button>
              </Link>

              <Link href="/admin/users">
                <button className="w-full text-left p-4 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                  <div className="text-left">
                    <div className="flex items-center mb-2">
                      <Users className="h-5 w-5 text-purple-600 mr-2" />
                      <span className="font-medium">Manage Users</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      View and manage user accounts
                    </p>
                  </div>
                </button>
              </Link>

              <Link href="/admin/calendar">
                <button className="w-full text-left p-4 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                  <div className="text-left">
                    <div className="flex items-center mb-2">
                      <Settings className="h-5 w-5 text-gray-600 mr-2" />
                      <span className="font-medium">Calendar Settings</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Configure calendar integration and availability
                    </p>
                  </div>
                </button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
