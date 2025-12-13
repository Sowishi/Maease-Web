import { useState, useEffect } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import logoMaease from '../assets/logo-maease.jpg'
import { notificationsService } from '../utils/firebaseService.js'

function Dashboard() {
  const location = useLocation()
  const [unreadCount, setUnreadCount] = useState(0)

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/dashboard/users', label: 'Users', icon: '👥' },
    { path: '/dashboard/products', label: 'Products', icon: '📦' },
    { path: '/dashboard/orders', label: 'Orders', icon: '🛒' },
    { path: '/dashboard/analytics', label: 'Analytics', icon: '📈' },
    { path: '/dashboard/notifications', label: 'Notifications', icon: '🔔' },
    { path: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
  ]

  const isActive = (path) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard'
    }
    return location.pathname.startsWith(path)
  }

  useEffect(() => {
    // Subscribe to unread count updates
    const unsubscribe = notificationsService.subscribeToUnreadCount((result) => {
      if (result.success) {
        setUnreadCount(result.count || 0)
      }
    })

    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [])

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg flex flex-col">
        {/* Logo Section */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <img 
              src={logoMaease} 
              alt="MaEase Logo" 
              className="w-10 h-10 object-contain rounded-lg"
            />
            <div>
              <h1 className="text-xl font-bold text-gray-800">MaEase</h1>
              <p className="text-xs text-gray-500">Admin Dashboard</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive(item.path)
                  ? 'bg-gradient-to-r from-orange-400 to-amber-500 text-white shadow-md'
                  : 'text-gray-700 hover:bg-orange-50 hover:text-orange-600'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3 px-4 py-3 text-gray-600">
            <span className="text-xl">👤</span>
            <div className="flex-1">
              <p className="text-sm font-medium">Admin User</p>
              <p className="text-xs text-gray-500">admin@maease.com</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto flex flex-col">
        {/* Header with Notifications */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-800">
              {location.pathname === '/dashboard' && 'Dashboard'}
              {location.pathname === '/dashboard/users' && 'Users'}
              {location.pathname === '/dashboard/products' && 'Products'}
              {location.pathname === '/dashboard/orders' && 'Orders'}
              {location.pathname === '/dashboard/analytics' && 'Analytics'}
              {location.pathname === '/dashboard/notifications' && 'Notifications'}
              {location.pathname === '/dashboard/settings' && 'Settings'}
            </h2>
          </div>
          <div className="relative">
            <Link
              to="/dashboard/notifications"
              className="relative p-2 text-gray-600 hover:text-orange-600 transition-colors"
              onClick={(e) => {
                if (location.pathname === '/dashboard/notifications') {
                  e.preventDefault()
                }
              }}
            >
              <span className="text-2xl">🔔</span>
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>
        <div className="p-8 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default Dashboard

