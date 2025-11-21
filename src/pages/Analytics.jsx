import { useState, useEffect, useCallback } from 'react'
import { API_ENDPOINTS } from '../config/api.js'

function Analytics() {
  const [analytics, setAnalytics] = useState({
    users: [],
    products: [],
    orders: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [stats, setStats] = useState(null)

  const fetchAllData = useCallback(async () => {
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
        setAnalytics({
          users: usersData.data || [],
          products: productsData.data || [],
          orders: ordersData.data || []
        })
        setError(null)
      } else {
        throw new Error('Failed to fetch analytics data')
      }
    } catch (err) {
      console.error('Error fetching analytics:', err)
      setError(err.message || 'Failed to fetch analytics data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAllData()
  }, [fetchAllData])

  useEffect(() => {
    if (analytics.orders.length > 0 || analytics.products.length > 0 || analytics.users.length > 0) {
      calculateStats()
    }
  }, [analytics])

  const calculateStats = () => {
    const orders = analytics.orders
    const products = analytics.products
    const users = analytics.users

    // Order Statistics
    const totalRevenue = orders.reduce((sum, order) => {
      return sum + (order.orderSummary?.totalAmount || 0)
    }, 0)

    const totalOrders = orders.length
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

    // Order Status Breakdown
    const statusCounts = {}
    orders.forEach(order => {
      const status = order.status || 'unknown'
      statusCounts[status] = (statusCounts[status] || 0) + 1
    })

    // Product Statistics
    const totalProducts = products.length
    const availableProducts = products.filter(p => p.isAvailable).length
    const totalProductValue = products.reduce((sum, p) => sum + ((p.price || 0) * (p.quantity || 0)), 0)

    // User Statistics
    const totalUsers = users.length
    const roleCounts = {}
    users.forEach(user => {
      const role = user.role || 'unknown'
      roleCounts[role] = (roleCounts[role] || 0) + 1
    })

    // Top Products by Revenue (from orders)
    const productRevenue = {}
    orders.forEach(order => {
      const items = order.items || order.orderSummary?.items || []
      items.forEach(item => {
        const productId = item.product?.id
        const quantity = item.quantity || 0
        const price = item.product?.price || 0
        if (productId) {
          productRevenue[productId] = (productRevenue[productId] || 0) + (quantity * price)
        }
      })
    })

    const topProducts = Object.entries(productRevenue)
      .map(([productId, revenue]) => {
        const product = products.find(p => p.id === productId)
        return {
          id: productId,
          name: product?.name || 'Unknown Product',
          revenue: revenue,
          image: product?.image
        }
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    // Total Items Sold
    const totalItemsSold = orders.reduce((sum, order) => {
      const items = order.items || order.orderSummary?.items || []
      return sum + items.reduce((itemSum, item) => itemSum + (item.quantity || 0), 0)
    }, 0)

    // Payment Method Breakdown
    const paymentMethodCounts = {}
    orders.forEach(order => {
      const method = order.paymentMethod?.name || 'Unknown'
      paymentMethodCounts[method] = (paymentMethodCounts[method] || 0) + 1
    })

    setStats({
      totalRevenue,
      totalOrders,
      averageOrderValue,
      totalItemsSold,
      statusCounts,
      totalProducts,
      availableProducts,
      totalProductValue,
      totalUsers,
      roleCounts,
      topProducts,
      paymentMethodCounts
    })
  }

  if (loading) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Analytics</h1>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading analytics...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Analytics</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Analytics</h1>
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <span className="text-6xl mb-4 block">📊</span>
          <p className="text-gray-600 text-lg">No data available</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Analytics Dashboard</h1>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">₱{stats.totalRevenue.toLocaleString()}</p>
            </div>
            <div className="text-4xl">💰</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Orders</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalOrders}</p>
            </div>
            <div className="text-4xl">🛒</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Average Order Value</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">₱{Math.round(stats.averageOrderValue).toLocaleString()}</p>
            </div>
            <div className="text-4xl">📊</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Users</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalUsers}</p>
            </div>
            <div className="text-4xl">👥</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Products</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalProducts}</p>
            </div>
            <div className="text-4xl">📦</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-teal-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Available Products</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{stats.availableProducts}</p>
            </div>
            <div className="text-4xl">✅</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-pink-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Items Sold</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalItemsSold}</p>
            </div>
            <div className="text-4xl">📈</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-indigo-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Inventory Value</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">₱{stats.totalProductValue.toLocaleString()}</p>
            </div>
            <div className="text-4xl">🏪</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Order Status Breakdown */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Order Status Breakdown</h2>
          <div className="space-y-3">
            {Object.entries(stats.statusCounts).map(([status, count]) => {
              const percentage = (count / stats.totalOrders) * 100
              const getStatusColor = (s) => {
                switch (s?.toLowerCase()) {
                  case 'confirmed': return 'bg-blue-500'
                  case 'pending': return 'bg-yellow-500'
                  case 'processing': return 'bg-purple-500'
                  case 'shipped': return 'bg-indigo-500'
                  case 'delivered': return 'bg-green-500'
                  case 'cancelled': return 'bg-red-500'
                  default: return 'bg-gray-500'
                }
              }
              return (
                <div key={status}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700 capitalize">{status}</span>
                    <span className="text-sm text-gray-600">{count} ({percentage.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getStatusColor(status)}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* User Role Breakdown */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">User Role Distribution</h2>
          <div className="space-y-3">
            {Object.entries(stats.roleCounts).map(([role, count]) => {
              const percentage = (count / stats.totalUsers) * 100
              const getRoleColor = (r) => {
                switch (r?.toLowerCase()) {
                  case 'farmer': return 'bg-green-500'
                  case 'admin': return 'bg-blue-500'
                  case 'user': return 'bg-gray-500'
                  default: return 'bg-yellow-500'
                }
              }
              return (
                <div key={role}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700 capitalize">{role}</span>
                    <span className="text-sm text-gray-600">{count} ({percentage.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getRoleColor(role)}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top Products by Revenue */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Top Products by Revenue</h2>
          {stats.topProducts.length > 0 ? (
            <div className="space-y-4">
              {stats.topProducts.map((product, index) => (
                <div key={product.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <span className="text-2xl">🌽</span>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{product.name}</p>
                      <p className="text-xs text-gray-500">#{index + 1} Best Seller</p>
                    </div>
                  </div>
                  <span className="text-lg font-bold text-orange-600">₱{product.revenue.toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No product sales data available</p>
          )}
        </div>

        {/* Payment Method Breakdown */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment Methods</h2>
          <div className="space-y-3">
            {Object.entries(stats.paymentMethodCounts).map(([method, count]) => {
              const percentage = (count / stats.totalOrders) * 100
              return (
                <div key={method} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{method}</p>
                    <p className="text-xs text-gray-500">{count} orders</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{percentage.toFixed(1)}%</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analytics

