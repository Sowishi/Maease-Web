import { useState, useEffect, useCallback } from 'react'
import { API_ENDPOINTS } from '../config/api.js'
import { Link } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

function DashboardHome() {
  const [dashboardData, setDashboardData] = useState({
    users: [],
    products: [],
    orders: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [stats, setStats] = useState(null)

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true)
      
      const [usersRes, productsRes, ordersRes] = await Promise.all([
        fetch(API_ENDPOINTS.USERS),
        fetch(API_ENDPOINTS.PRODUCTS),
        fetch(API_ENDPOINTS.ORDERS)
      ])

      const usersData = await usersRes.json()
      const productsData = await productsRes.json()
      const ordersData = await ordersRes.json()

      if (usersData.success && productsData.success && ordersData.success) {
        setDashboardData({
          users: usersData.data || [],
          products: productsData.data || [],
          orders: ordersData.data || []
        })
        setError(null)
      } else {
        throw new Error('Failed to fetch dashboard data')
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      setError(err.message || 'Failed to fetch dashboard data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  useEffect(() => {
    if (dashboardData.orders.length > 0 || dashboardData.products.length > 0 || dashboardData.users.length > 0) {
      calculateStats()
    }
  }, [dashboardData])

  const calculateStats = () => {
    const orders = dashboardData.orders
    const products = dashboardData.products
    const users = dashboardData.users

    const totalRevenue = orders.reduce((sum, order) => {
      return sum + (order.orderSummary?.totalAmount || 0)
    }, 0)

    const totalOrders = orders.length
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0
    const totalUsers = users.length
    const totalProducts = products.length
    const availableProducts = products.filter(p => p.isAvailable).length

    // Pending orders
    const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'processing').length

    setStats({
      totalRevenue,
      totalOrders,
      averageOrderValue,
      totalUsers,
      totalProducts,
      availableProducts,
      pendingOrders
    })
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A'
    
    try {
      let date
      if (timestamp.toDate) {
        date = timestamp.toDate()
      }
      else if (timestamp.seconds) {
        date = new Date(timestamp.seconds * 1000)
      }
      else if (typeof timestamp === 'string' || typeof timestamp === 'number') {
        date = new Date(timestamp)
      }
      else if (timestamp instanceof Date) {
        date = timestamp
      }
      else {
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
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      })
    } catch (error) {
      return 'N/A'
    }
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'bg-blue-100 text-blue-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'processing':
        return 'bg-purple-100 text-purple-800'
      case 'delivered':
        return 'bg-green-100 text-green-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // Get recent items
  const recentOrders = [...dashboardData.orders]
    .sort((a, b) => {
      const dateA = a.updatedAt?.toDate ? a.updatedAt.toDate() : new Date(a.updatedAt || 0)
      const dateB = b.updatedAt?.toDate ? b.updatedAt.toDate() : new Date(b.updatedAt || 0)
      return dateB - dateA
    })
    .slice(0, 5)

  const recentUsers = [...dashboardData.users]
    .sort((a, b) => {
      const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0)
      const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0)
      return dateB - dateA
    })
    .slice(0, 5)

  const recentProducts = [...dashboardData.products]
    .sort((a, b) => {
      const dateA = a.updatedAt?.toDate ? a.updatedAt.toDate() : new Date(a.updatedAt || 0)
      const dateB = b.updatedAt?.toDate ? b.updatedAt.toDate() : new Date(b.updatedAt || 0)
      return dateB - dateA
    })
    .slice(0, 5)

  if (loading) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h1>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 18) return 'Good Afternoon'
    return 'Good Evening'
  }

  // Prepare chart data - Revenue over last 7 days
  const prepareChartData = () => {
    const orders = dashboardData.orders || []
    const today = new Date()
    const last7Days = []
    
    // Create array of last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      date.setHours(0, 0, 0, 0)
      
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      last7Days.push({
        date: dateStr,
        revenue: 0,
        orders: 0
      })
    }
    
    // Calculate revenue and orders for each day
    orders.forEach(order => {
      let orderDate
      if (order.createdAt?.toDate) {
        orderDate = order.createdAt.toDate()
      } else if (order.createdAt?.seconds) {
        orderDate = new Date(order.createdAt.seconds * 1000)
      } else if (order.createdAt) {
        orderDate = new Date(order.createdAt)
      } else {
        return
      }
      
      orderDate.setHours(0, 0, 0, 0)
      const daysDiff = Math.floor((today - orderDate) / (1000 * 60 * 60 * 24))
      
      if (daysDiff >= 0 && daysDiff <= 6) {
        const index = 6 - daysDiff
        if (last7Days[index]) {
          last7Days[index].revenue += order.orderSummary?.totalAmount || 0
          last7Days[index].orders += 1
        }
      }
    })
    
    return last7Days
  }

  const chartData = prepareChartData()

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          {getGreeting()}! 👋
        </h1>
        <p className="text-gray-600">
          Welcome back! Here's what's happening with your business today.
        </p>
      </div>

      {/* Key Metrics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Users</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalUsers}</p>
                <Link to="/dashboard/users" className="text-xs text-blue-600 hover:text-blue-800 mt-1 inline-block">
                  View all →
                </Link>
              </div>
              <div className="text-4xl">👥</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Orders</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalOrders}</p>
                <Link to="/dashboard/orders" className="text-xs text-green-600 hover:text-green-800 mt-1 inline-block">
                  View all →
                </Link>
              </div>
              <div className="text-4xl">🛒</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">₱{stats.totalRevenue.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">Avg: ₱{Math.round(stats.averageOrderValue).toLocaleString()}</p>
              </div>
              <div className="text-4xl">💰</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Products</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalProducts}</p>
                <p className="text-xs text-gray-500 mt-1">{stats.availableProducts} available</p>
              </div>
              <div className="text-4xl">📦</div>
            </div>
          </div>
        </div>
      )}

      {/* Revenue Trend Chart */}
      {stats && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Revenue Trend (Last 7 Days)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
                tickFormatter={(value) => `₱${value.toLocaleString()}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}
                formatter={(value, name) => {
                  if (name === 'revenue') {
                    return [`₱${value.toLocaleString()}`, 'Revenue']
                  }
                  return [value, 'Orders']
                }}
              />
              <Legend 
                wrapperStyle={{ paddingTop: '20px' }}
                formatter={(value) => {
                  if (value === 'revenue') return 'Revenue'
                  if (value === 'orders') return 'Orders'
                  return value
                }}
              />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke="#f97316" 
                strokeWidth={3}
                dot={{ fill: '#f97316', r: 5 }}
                activeDot={{ r: 7 }}
                name="revenue"
                animationDuration={1500}
                animationBegin={0}
              />
              <Line 
                type="monotone" 
                dataKey="orders" 
                stroke="#3b82f6" 
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: '#3b82f6', r: 4 }}
                activeDot={{ r: 6 }}
                name="orders"
                animationDuration={1500}
                animationBegin={200}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent Orders */}
      {stats && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Recent Orders</h2>
            <Link to="/dashboard/orders" className="text-sm text-orange-600 hover:text-orange-800">
              View all →
            </Link>
          </div>
          {recentOrders.length > 0 ? (
            <div className="space-y-3">
              {recentOrders.slice(0, 5).map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-lg">🛒</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{order.orderNumber || `#${order.id?.substring(0, 8)}`}</p>
                      <p className="text-sm text-gray-500">{order.customerName || 'Unknown Customer'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">₱{order.orderSummary?.totalAmount?.toLocaleString() || '0'}</p>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                      {order.status || 'N/A'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No recent orders</p>
          )}
        </div>
      )}
    </div>
  )
}

export default DashboardHome

