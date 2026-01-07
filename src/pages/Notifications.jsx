import { useState, useEffect, useCallback } from 'react'
import { notificationsService, usersService } from '../utils/firebaseService.js'
import { Link } from 'react-router-dom'
import { FiBell, FiX, FiChevronDown, FiChevronUp } from 'react-icons/fi'

function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [userMap, setUserMap] = useState({})
  const [expandedNotification, setExpandedNotification] = useState(null)

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true)
      const result = await notificationsService.getAll()
      
      if (result.success) {
        // Double filter to ensure no message type notifications (safety measure)
        const filteredNotifications = (result.data || []).filter(n => n.type !== 'message')
        setNotifications(filteredNotifications)
        const unread = filteredNotifications.filter(n => !n.isRead).length
        setUnreadCount(unread)
        setError(null)

        // Fetch user information for notifications with userId
        const userIds = [...new Set(filteredNotifications
          .map(n => n.userId)
          .filter(id => id))]

        if (userIds.length > 0) {
          const userPromises = userIds.map(async (userId) => {
            try {
              const userResult = await usersService.getById(userId)
              return { userId, user: userResult.success ? userResult.data : null }
            } catch (err) {
              console.error(`Error fetching user ${userId}:`, err)
              return { userId, user: null }
            }
          })

          const userResults = await Promise.all(userPromises)
          const newUserMap = {}
          userResults.forEach(({ userId, user }) => {
            if (user) {
              newUserMap[userId] = user
            }
          })
          setUserMap(prev => ({ ...prev, ...newUserMap }))
        }
      } else {
        throw new Error('Failed to fetch notifications')
      }
    } catch (err) {
      console.error('Error fetching notifications:', err)
      setError(err.message || 'Failed to fetch notifications')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchNotifications()

    // Subscribe to real-time updates
    const unsubscribe = notificationsService.subscribeToNotifications(async (result) => {
      if (result.success) {
        // Double filter to ensure no message type notifications (safety measure)
        const filteredNotifications = (result.data || []).filter(n => n.type !== 'message')
        setNotifications(filteredNotifications)
        const unread = filteredNotifications.filter(n => !n.isRead).length
        setUnreadCount(unread)

        // Fetch user information for notifications with userId
        const userIds = [...new Set(filteredNotifications
          .map(n => n.userId)
          .filter(id => id))]

        if (userIds.length > 0) {
          const userPromises = userIds.map(async (userId) => {
            try {
              const userResult = await usersService.getById(userId)
              return { userId, user: userResult.success ? userResult.data : null }
            } catch (err) {
              console.error(`Error fetching user ${userId}:`, err)
              return { userId, user: null }
            }
          })

          const userResults = await Promise.all(userPromises)
          const newUserMap = {}
          userResults.forEach(({ userId, user }) => {
            if (user) {
              newUserMap[userId] = user
            }
          })
          setUserMap(prev => ({ ...prev, ...newUserMap }))
        }
      }
    })

    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [fetchNotifications])

  const handleMarkAsRead = async (notificationId, e) => {
    e?.stopPropagation() // Prevent triggering the click handler
    try {
      await notificationsService.markAsRead(notificationId)
      // Update local state
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
      )
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (err) {
      console.error('Error marking notification as read:', err)
      alert(err.message || 'Failed to mark notification as read')
    }
  }

  const handleNotificationClick = (notification) => {
    if (expandedNotification === notification.id) {
      setExpandedNotification(null)
    } else {
      setExpandedNotification(notification.id)
      // Auto-mark as read when expanded
      if (!notification.isRead) {
        handleMarkAsRead(notification.id)
      }
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsService.markAllAsRead()
      // Update local state
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
      setUnreadCount(0)
    } catch (err) {
      console.error('Error marking all notifications as read:', err)
      alert(err.message || 'Failed to mark all notifications as read')
    }
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A'
    
    try {
      let date
      if (timestamp.toDate) {
        date = timestamp.toDate()
      } else if (timestamp.seconds) {
        date = new Date(timestamp.seconds * 1000)
      } else if (typeof timestamp === 'string' || typeof timestamp === 'number') {
        date = new Date(timestamp)
      } else if (timestamp instanceof Date) {
        date = timestamp
      } else {
        return 'N/A'
      }
      
      const now = new Date()
      const diffMs = now - date
      const diffMins = Math.floor(diffMs / 60000)
      const diffHours = Math.floor(diffMs / 3600000)
      const diffDays = Math.floor(diffMs / 86400000)

      if (diffMins < 1) return 'Just now'
      if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
      if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
      if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
      
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch (error) {
      console.error('Error formatting date:', error)
      return 'N/A'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getTypeIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'order':
        return '🛒'
      case 'user':
        return '👤'
      case 'product':
        return '📦'
      case 'system':
        return '⚙️'
      default:
        return '🔔'
    }
  }

  const getNotificationContent = (notification) => {
    if (notification.message) {
      return notification.message
    }
    if (notification.userId && userMap[notification.userId]) {
      return userMap[notification.userId].displayName || userMap[notification.userId].email || 'Unknown User'
    }
    return notification.title || 'No details available'
  }

  if (loading) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Notifications</h1>
        </div>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 text-sm">Loading notifications...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Notifications</h1>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  const unreadNotifications = notifications.filter(n => !n.isRead)

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Notifications</h1>
          <p className="text-gray-600 text-sm">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm font-medium shadow-sm"
          >
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <FiBell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 text-sm">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => {
            const isExpanded = expandedNotification === notification.id
            return (
              <div
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={`bg-white rounded-lg shadow-sm border-l-4 cursor-pointer transition-all duration-200 ${
                  notification.isRead 
                    ? 'border-gray-200 opacity-75 hover:border-gray-300' 
                    : 'border-yellow-500 hover:border-yellow-600'
                } hover:shadow-md`}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1 min-w-0">
                      <div className="text-2xl flex-shrink-0">
                        {getTypeIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="text-base font-semibold text-gray-900 truncate">
                            {notification.title || 'Notification'}
                          </h3>
                          {!notification.isRead && (
                            <span className="w-2 h-2 bg-yellow-500 rounded-full flex-shrink-0"></span>
                          )}
                          <span className={`px-2 py-0.5 text-xs font-semibold rounded-full border flex-shrink-0 ${getPriorityColor(notification.priority)}`}>
                            {notification.priority || 'medium'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-1 line-clamp-2">
                          {getNotificationContent(notification)}
                        </p>
                        <div className="flex items-center space-x-3 text-xs text-gray-500 mt-1">
                          <span>{formatDate(notification.createdAt)}</span>
                          {notification.userRole && (
                            <span className="px-2 py-0.5 bg-gray-100 rounded">
                              {notification.userRole}
                            </span>
                          )}
                        </div>
                        
                        {/* Expanded Details */}
                        {isExpanded && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <div className="space-y-2 text-sm">
                              {notification.message && (
                                <div>
                                  <p className="font-medium text-gray-700 mb-1">Message:</p>
                                  <p className="text-gray-600">{notification.message}</p>
                                </div>
                              )}
                              {notification.userId && userMap[notification.userId] && (
                                <div>
                                  <p className="font-medium text-gray-700 mb-1">User:</p>
                                  <p className="text-gray-600">
                                    {userMap[notification.userId].displayName || userMap[notification.userId].email || 'Unknown User'}
                                  </p>
                                </div>
                              )}
                              {notification.type === 'order' && notification.orderId && (
                                <div>
                                  <Link
                                    to={`/dashboard/orders`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center text-yellow-600 hover:text-yellow-700 font-medium text-sm"
                                  >
                                    View Order Details →
                                  </Link>
                                </div>
                              )}
                              {notification.data && typeof notification.data === 'object' && (
                                <div>
                                  <p className="font-medium text-gray-700 mb-1">Additional Details:</p>
                                  <pre className="text-xs text-gray-600 bg-gray-50 p-2 rounded overflow-auto">
                                    {JSON.stringify(notification.data, null, 2)}
                                  </pre>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-2 flex-shrink-0">
                      {isExpanded ? (
                        <FiChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <FiChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Notifications

