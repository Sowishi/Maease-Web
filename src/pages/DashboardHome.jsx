import { useState, useEffect, useCallback } from 'react'
import { usersService, productsService, ordersService } from '../utils/firebaseService.js'
import { Link } from 'react-router-dom'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { 
  FiUsers, 
  FiShoppingCart, 
  FiDollarSign, 
  FiPackage, 
  FiFilter,
  FiCalendar,
  FiX,
  FiTrendingUp,
  FiArrowRight,
  FiClock
} from 'react-icons/fi'

function DashboardHome() {
  const [dashboardData, setDashboardData] = useState({
    users: [],
    products: [],
    orders: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [stats, setStats] = useState(null)
  const [filterType, setFilterType] = useState('none') // 'none', 'single', 'range'
  const [singleDate, setSingleDate] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true)
      
      const [usersResult, productsResult, ordersResult] = await Promise.all([
        usersService.getAll(),
        productsService.getAll(),
        ordersService.getAll()
      ])

      if (usersResult.success && productsResult.success && ordersResult.success) {
        setDashboardData({
          users: usersResult.data || [],
          products: productsResult.data || [],
          orders: ordersResult.data || []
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
  }, [dashboardData, filterType, singleDate, startDate, endDate])

  // Helper function to convert timestamp to Date
  const getDateFromTimestamp = (timestamp) => {
    if (!timestamp) return null
    if (timestamp.toDate) return timestamp.toDate()
    if (timestamp.seconds) return new Date(timestamp.seconds * 1000)
    if (typeof timestamp === 'string' || typeof timestamp === 'number') return new Date(timestamp)
    if (timestamp instanceof Date) return timestamp
    return null
  }

  // Filter orders based on date filter
  const getFilteredOrders = () => {
    let orders = dashboardData.orders

    if (filterType === 'none') {
      return orders
    }

    if (filterType === 'single' && singleDate) {
      const filterDate = new Date(singleDate)
      filterDate.setHours(0, 0, 0, 0)
      const nextDay = new Date(filterDate)
      nextDay.setDate(nextDay.getDate() + 1)

      return orders.filter(order => {
        const orderDate = getDateFromTimestamp(order.createdAt)
        if (!orderDate) return false
        orderDate.setHours(0, 0, 0, 0)
        return orderDate >= filterDate && orderDate < nextDay
      })
    }

    if (filterType === 'range') {
      if (!startDate && !endDate) return orders
      
      const start = startDate ? new Date(startDate) : null
      const end = endDate ? new Date(endDate) : null
      
      if (start) start.setHours(0, 0, 0, 0)
      if (end) {
        end.setHours(23, 59, 59, 999)
      }

      return orders.filter(order => {
        const orderDate = getDateFromTimestamp(order.createdAt)
        if (!orderDate) return false
        
        if (start && end) {
          return orderDate >= start && orderDate <= end
        } else if (start) {
          return orderDate >= start
        } else if (end) {
          return orderDate <= end
        }
        return true
      })
    }

    return orders
  }

  // Filter users based on date filter
  const getFilteredUsers = () => {
    let users = dashboardData.users

    if (filterType === 'none') {
      return users
    }

    if (filterType === 'single' && singleDate) {
      const filterDate = new Date(singleDate)
      filterDate.setHours(0, 0, 0, 0)
      const nextDay = new Date(filterDate)
      nextDay.setDate(nextDay.getDate() + 1)

      return users.filter(user => {
        const userDate = getDateFromTimestamp(user.createdAt)
        if (!userDate) return false
        userDate.setHours(0, 0, 0, 0)
        return userDate >= filterDate && userDate < nextDay
      })
    }

    if (filterType === 'range') {
      if (!startDate && !endDate) return users
      
      const start = startDate ? new Date(startDate) : null
      const end = endDate ? new Date(endDate) : null
      
      if (start) start.setHours(0, 0, 0, 0)
      if (end) {
        end.setHours(23, 59, 59, 999)
      }

      return users.filter(user => {
        const userDate = getDateFromTimestamp(user.createdAt)
        if (!userDate) return false
        
        if (start && end) {
          return userDate >= start && userDate <= end
        } else if (start) {
          return userDate >= start
        } else if (end) {
          return userDate <= end
        }
        return true
      })
    }

    return users
  }

  const calculateStats = () => {
    const orders = getFilteredOrders()
    const products = dashboardData.products
    const users = getFilteredUsers()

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

    // Order status distribution
    const statusCounts = {}
    orders.forEach(order => {
      const status = order.status?.toLowerCase() || 'unknown'
      statusCounts[status] = (statusCounts[status] || 0) + 1
    })

    // Payment method distribution
    const paymentMethodCounts = {}
    orders.forEach(order => {
      const method = order.paymentMethod?.name || 'Unknown'
      paymentMethodCounts[method] = (paymentMethodCounts[method] || 0) + 1
    })

    setStats({
      totalRevenue,
      totalOrders,
      averageOrderValue,
      totalUsers,
      totalProducts,
      availableProducts,
      pendingOrders,
      statusCounts,
      paymentMethodCounts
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

  // Get recent items (from filtered orders)
  const recentOrders = [...getFilteredOrders()]
    .sort((a, b) => {
      const dateA = a.updatedAt?.toDate ? a.updatedAt.toDate() : new Date(a.updatedAt || 0)
      const dateB = b.updatedAt?.toDate ? b.updatedAt.toDate() : new Date(b.updatedAt || 0)
      return dateB - dateA
    })
    .slice(0, 5)

  const recentUsers = [...getFilteredUsers()]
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
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 text-sm">Loading dashboard data...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600 text-sm">{error}</p>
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

  // Prepare chart data - Revenue over last 7 days (from filtered orders)
  const prepareChartData = () => {
    const orders = getFilteredOrders() || []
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

  const handleClearFilter = () => {
    setFilterType('none')
    setSingleDate('')
    setStartDate('')
    setEndDate('')
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">
              {getGreeting()}
            </h1>
            <p className="text-gray-600 text-sm">
              Welcome back! Here's what's happening with your business today.
            </p>
          </div>
          <div className="hidden md:flex items-center space-x-2 text-sm text-gray-500">
            <FiClock className="w-4 h-4" />
            <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>
      </div>

      {/* Date Filter Section */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <FiFilter className="w-5 h-5 text-yellow-600" />
          <h2 className="text-lg font-semibold text-gray-900">Filter by Date</h2>
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter Type</label>
            <select
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value)
                if (e.target.value === 'none') {
                  handleClearFilter()
                }
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
            >
              <option value="none">No Filter</option>
              <option value="single">Single Date</option>
              <option value="range">Date Range</option>
            </select>
          </div>

          {filterType === 'single' && (
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-1">
                <FiCalendar className="w-4 h-4" />
                <span>Select Date</span>
              </label>
              <input
                type="date"
                value={singleDate}
                onChange={(e) => setSingleDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-colors"
              />
            </div>
          )}

          {filterType === 'range' && (
            <>
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-1">
                  <FiCalendar className="w-4 h-4" />
                  <span>Start Date</span>
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  max={endDate || undefined}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-colors"
                />
              </div>
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-1">
                  <FiCalendar className="w-4 h-4" />
                  <span>End Date</span>
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate || undefined}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-colors"
                />
              </div>
            </>
          )}

          {filterType !== 'none' && (
            <div>
              <button
                onClick={handleClearFilter}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2 text-sm font-medium"
              >
                <FiX className="w-4 h-4" />
                <span>Clear</span>
              </button>
            </div>
          )}
        </div>
        {filterType !== 'none' && (
          <div className="mt-4 text-sm text-gray-600">
            Showing {getFilteredOrders().length} order(s) and {getFilteredUsers().length} user(s) 
            {filterType === 'single' && singleDate && ` for ${new Date(singleDate).toLocaleDateString()}`}
            {filterType === 'range' && (startDate || endDate) && 
              ` from ${startDate ? new Date(startDate).toLocaleDateString() : 'beginning'} to ${endDate ? new Date(endDate).toLocaleDateString() : 'today'}`}
          </div>
        )}
      </div>

      {/* Key Metrics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all duration-200 group">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-1">Total Users</p>
                <p className="text-3xl font-bold text-gray-900 mb-2">{stats.totalUsers}</p>
                <Link 
                  to="/dashboard/users" 
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium inline-flex items-center space-x-1 group-hover:underline"
                >
                  <span>View all</span>
                  <FiArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                <FiUsers className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all duration-200 group">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-1">Total Orders</p>
                <p className="text-3xl font-bold text-gray-900 mb-2">{stats.totalOrders}</p>
                <Link 
                  to="/dashboard/orders" 
                  className="text-xs text-green-600 hover:text-green-700 font-medium inline-flex items-center space-x-1 group-hover:underline"
                >
                  <span>View all</span>
                  <FiArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="p-3 bg-green-50 rounded-lg group-hover:bg-green-100 transition-colors">
                <FiShoppingCart className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all duration-200 group border-l-4 border-l-yellow-500">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-1">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900 mb-1">₱{stats.totalRevenue.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1 flex items-center space-x-1">
                  <FiTrendingUp className="w-3 h-3" />
                  <span>Avg: ₱{Math.round(stats.averageOrderValue).toLocaleString()}</span>
                </p>
              </div>
              <div className="p-3 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg group-hover:from-yellow-100 group-hover:to-yellow-200 transition-colors">
                <FiDollarSign className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all duration-200 group border-l-4 border-l-yellow-400">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-1">Corn Inventory</p>
                <p className="text-3xl font-bold text-gray-900 mb-1">{stats.totalProducts}</p>
                <p className="text-xs text-gray-500 mt-1">{stats.availableProducts} sacks available</p>
              </div>
              <div className="p-3 bg-gradient-to-br from-yellow-50 to-amber-50 rounded-lg group-hover:from-yellow-100 group-hover:to-amber-100 transition-colors">
                <FiPackage className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue & Orders Bar Chart */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <div className="flex items-center space-x-2 mb-6">
              <FiTrendingUp className="w-5 h-5 text-yellow-600" />
              <h2 className="text-xl font-semibold text-gray-900">Revenue & Orders (Last 7 Days)</h2>
            </div>
            {chartData.some(d => d.revenue > 0 || d.orders > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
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
                  <Bar 
                    dataKey="revenue" 
                    fill="#eab308"
                    name="revenue"
                    radius={[8, 8, 0, 0]}
                  />
                  <Bar 
                    dataKey="orders" 
                    fill="#3b82f6"
                    name="orders"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px]">
                <p className="text-gray-500">No data available for the selected period</p>
              </div>
            )}
          </div>

          {/* Order Status Pie Chart */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <div className="flex items-center space-x-2 mb-6">
              <FiShoppingCart className="w-5 h-5 text-yellow-600" />
              <h2 className="text-xl font-semibold text-gray-900">Order Status Distribution</h2>
            </div>
            {stats.statusCounts && Object.keys(stats.statusCounts).length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={Object.entries(stats.statusCounts).map(([name, value]) => ({ 
                      name: name.charAt(0).toUpperCase() + name.slice(1), 
                      value 
                    }))}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {Object.entries(stats.statusCounts).map(([status], index) => {
                      const statusColors = {
                        'confirmed': '#3b82f6',
                        'pending': '#eab308',
                        'processing': '#a855f7',
                        'shipped': '#6366f1',
                        'delivered': '#10b981',
                        'cancelled': '#ef4444',
                        'unknown': '#6b7280'
                      }
                      const color = statusColors[status.toLowerCase()] || '#6b7280'
                      return <Cell key={`cell-${index}`} fill={color} />
                    })}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => `${value} order${value !== 1 ? 's' : ''}`}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px]">
                <p className="text-gray-500">No order status data available</p>
              </div>
            )}
          </div>
        </div>
      )}

     

      {/* Recent Orders */}
      {stats && (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <FiShoppingCart className="w-5 h-5 text-yellow-600" />
              <h2 className="text-xl font-semibold text-gray-900">Recent Orders</h2>
            </div>
            <Link 
              to="/dashboard/orders" 
              className="text-sm text-yellow-600 hover:text-yellow-700 font-medium inline-flex items-center space-x-1 transition-colors"
            >
              <span>View all</span>
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {recentOrders.length > 0 ? (
            <div className="space-y-3">
              {recentOrders.slice(0, 5).map((order) => (
                <div 
                  key={order.id} 
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 border border-transparent hover:border-gray-200 transition-all duration-200"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-yellow-100 to-yellow-50 rounded-lg flex items-center justify-center border border-yellow-200">
                      <FiShoppingCart className="w-5 h-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{order.orderNumber || `#${order.id?.substring(0, 8)}`}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{order.customerName || 'Unknown Customer'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900 mb-1">₱{order.orderSummary?.totalAmount?.toLocaleString() || '0'}</p>
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                      {order.status || 'N/A'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FiShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No recent orders</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default DashboardHome

