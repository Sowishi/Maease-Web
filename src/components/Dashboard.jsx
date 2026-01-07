import { useState, useEffect } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import logoMaease from '../assets/logo-maease.jpg'
import { notificationsService } from '../utils/firebaseService.js'
import {
  FiLayout,
  FiUsers,
  FiPackage,
  FiShoppingCart,
  FiBarChart2,
  FiBell,
  FiSettings,
  FiUser,
  FiTruck,
  FiMessageSquare
} from 'react-icons/fi'

function Dashboard() {
  const location = useLocation()
  const [unreadCount, setUnreadCount] = useState(0)

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: FiLayout },
    { path: '/dashboard/users', label: 'Users', icon: FiUsers },
    { path: '/dashboard/products', label: 'Inventory', icon: FiPackage },
    { path: '/dashboard/orders', label: 'Orders', icon: FiShoppingCart },
    { path: '/dashboard/analytics', label: 'Summary', icon: FiBarChart2 },
    { path: '/dashboard/delivery-fees', label: 'Delivery Fees', icon: FiTruck },
    { path: '/dashboard/orderFeedback', label: 'Customer Feedback', icon: FiMessageSquare },
    { path: '/dashboard/notifications', label: 'Notifications', icon: FiBell },
    { path: '/dashboard/settings', label: 'Settings', icon: FiSettings },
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
      <aside className="w-64 bg-white shadow-xl border-r border-gray-200 flex flex-col">
        {/* Logo Section */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-yellow-50 via-orange-50 to-amber-50">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white rounded-lg shadow-sm border border-yellow-200">
              <img 
                src={logoMaease} 
                alt="MaEase Logo" 
                className="w-8 h-8 object-contain"
              />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">MaEase</h1>
              <p className="text-xs text-gray-600 font-medium">Admin Dashboard</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const IconComponent = item.icon
            const active = isActive(item.path)
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                  active
                    ? 'bg-gradient-to-r from-yellow-500 via-orange-500 to-amber-500 text-white shadow-lg shadow-yellow-200'
                    : 'text-gray-700 hover:bg-yellow-50 hover:text-yellow-600'
                }`}
              >
                <IconComponent 
                  className={`w-5 h-5 transition-transform duration-200 ${
                    active ? 'text-white' : 'text-gray-500 group-hover:text-yellow-600'
                  }`}
                />
                <span className={`font-medium text-sm ${
                  active ? 'text-white' : 'text-gray-700 group-hover:text-yellow-600'
                }`}>
                  {item.label}
                </span>
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-3 px-4 py-3 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-2 bg-gradient-to-br from-yellow-100 via-orange-100 to-amber-100 rounded-lg">
              <FiUser className="w-5 h-5 text-yellow-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">Admin User</p>
              <p className="text-xs text-gray-500 truncate">admin@maease.com</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto flex flex-col bg-gray-50">
        {/* Header with Notifications */}
        <header className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-amber-500 border-b border-yellow-600 px-8 py-4 flex items-center justify-between sticky top-0 z-10 shadow-lg">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-white">
              {location.pathname === '/dashboard' && 'Dashboard'}
              {location.pathname === '/dashboard/users' && 'Users'}
              {location.pathname === '/dashboard/products' && 'Inventory'}
              {location.pathname === '/dashboard/orders' && 'Orders'}
              {location.pathname === '/dashboard/analytics' && 'Summary'}
              {location.pathname === '/dashboard/delivery-fees' && 'Delivery Fees'}
              {location.pathname === '/dashboard/orderFeedback' && 'Customer Feedback'}
              {location.pathname === '/dashboard/notifications' && 'Notifications'}
              {location.pathname === '/dashboard/settings' && 'Settings'}
            </h2>
          </div>
          <div className="relative">
            <Link
              to="/dashboard/notifications"
              className="relative p-3 text-white hover:text-yellow-100 hover:bg-yellow-600 rounded-lg transition-all duration-200 flex items-center justify-center"
              onClick={(e) => {
                if (location.pathname === '/dashboard/notifications') {
                  e.preventDefault()
                }
              }}
            >
              <FiBell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-lg border-2 border-yellow-500">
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

