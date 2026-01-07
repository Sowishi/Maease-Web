import { useState, useEffect, useCallback } from 'react'
import { notificationsService, usersService } from '../utils/firebaseService.js'
import { Link } from 'react-router-dom'

function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [userMap, setUserMap] = useState({})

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

  const handleMarkAsRead = async (notificationId) => {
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

  if (loading) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Notifications</h1>
        </div>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading notifications...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Notifications</h1>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  const unreadNotifications = notifications.filter(n => !n.isRead)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Notifications</h1>
          <p className="text-gray-600 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium"
          >
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <span className="text-6xl mb-4 block">🔔</span>
          <p className="text-gray-600 text-lg">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${
                notification.isRead 
                  ? 'border-gray-200 opacity-75' 
                  : 'border-orange-500'
              } hover:shadow-lg transition-all`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <div className="text-3xl">
                    {getTypeIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-800">
                        {notification.title || 'Notification'}
                      </h3>
                      {!notification.isRead && (
                        <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                      )}
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getPriorityColor(notification.priority)}`}>
                        {notification.priority || 'medium'}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3">
                      {notification.userId && userMap[notification.userId] 
                        ? userMap[notification.userId].displayName || userMap[notification.userId].email || 'Unknown User'
                        : notification.message || 'No details available'}
                    </p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>{formatDate(notification.createdAt)}</span>
                      {notification.type === 'order' && notification.orderId && (
                        <Link
                          to={`/dashboard/orders`}
                          className="text-orange-600 hover:text-orange-800 font-medium"
                        >
                          View Order →
                        </Link>
                      )}
                      {notification.userRole && (
                        <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                          {notification.userRole}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {!notification.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(notification.id)}
                    className="ml-4 px-3 py-1 text-sm text-orange-600 hover:text-orange-800 hover:bg-orange-50 rounded transition-colors"
                  >
                    Mark as read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Notifications

