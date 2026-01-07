import { useState, useEffect, useCallback } from 'react'
import { usersService, productsService, ordersService } from '../utils/firebaseService.js'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { FiDollarSign, FiShoppingCart, FiUsers, FiTrendingUp, FiPackage, FiBriefcase, FiDownload, FiFileText, FiCalendar, FiFilter, FiX } from 'react-icons/fi'

function Analytics() {
  const [analytics, setAnalytics] = useState({
    users: [],
    products: [],
    orders: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [stats, setStats] = useState(null)
  const [filterType, setFilterType] = useState('none') // 'none', 'single', 'range'
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true)
      
      const [usersResult, productsResult, ordersResult] = await Promise.all([
        usersService.getAll(),
        productsService.getAll(),
        ordersService.getAll()
      ])

      if (usersResult.success && productsResult.success && ordersResult.success) {
        setAnalytics({
          users: usersResult.data || [],
          products: productsResult.data || [],
          orders: ordersResult.data || []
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
  }, [analytics, filterType, startDate, endDate])

  // Helper function to convert timestamp to Date
  const getDateFromTimestamp = (timestamp) => {
    if (!timestamp) return null
    if (timestamp.toDate) return timestamp.toDate()
    if (timestamp.seconds) return new Date(timestamp.seconds * 1000)
    if (typeof timestamp === 'string' || typeof timestamp === 'number') return new Date(timestamp)
    if (timestamp instanceof Date) return timestamp
    return null
  }

  // Filter orders based on date range
  const getFilteredOrders = () => {
    let filteredOrders = analytics.orders

    if (filterType === 'none') {
      return filteredOrders
    }

    if (filterType === 'range') {
      if (!startDate && !endDate) return filteredOrders
      
      const start = startDate ? new Date(startDate) : null
      if (start) start.setHours(0, 0, 0, 0)
      
      const end = endDate ? new Date(endDate) : null
      if (end) end.setHours(23, 59, 59, 999)

      return filteredOrders.filter(order => {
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

    return filteredOrders
  }

  const calculateStats = () => {
    const filteredOrders = getFilteredOrders()
    const orders = filteredOrders
    const products = analytics.products
    const users = analytics.users

    // Order Statistics
    const totalRevenue = orders.reduce((sum, order) => {
      return sum + (order.orderSummary?.totalAmount || 0)
    }, 0)

    const totalOrders = orders.length

    // Order Status Breakdown
    const statusCounts = {}
    orders.forEach(order => {
      const status = order.status || 'unknown'
      statusCounts[status] = (statusCounts[status] || 0) + 1
    })

    // Available Corn Sacks (filter products that are corn-related and available)
    const availableCornSacks = products.filter(p => {
      const name = (p.name || '').toLowerCase()
      const category = (p.category || '').toLowerCase()
      return p.isAvailable && (name.includes('corn') || category.includes('corn'))
    }).reduce((sum, p) => sum + (p.quantity || 0), 0)

    // Total Product Value
    const totalProductValue = products.reduce((sum, p) => sum + ((p.price || 0) * (p.quantity || 0)), 0)

    // User Statistics
    const totalUsers = users.length

    // Top Buyers (Companies) - Group orders by customer and calculate total spent
    const buyerStats = {}
    orders.forEach(order => {
      const customerName = order.customerName || 'Unknown Customer'
      const orderAmount = order.orderSummary?.totalAmount || 0
      
      if (!buyerStats[customerName]) {
        buyerStats[customerName] = {
          name: customerName,
          totalSpent: 0,
          orderCount: 0
        }
      }
      
      buyerStats[customerName].totalSpent += orderAmount
      buyerStats[customerName].orderCount += 1
    })

    const topBuyers = Object.values(buyerStats)
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5)

    // Total Items Sold
    const totalItemsSold = orders.reduce((sum, order) => {
      const items = order.items || order.orderSummary?.items || []
      return sum + items.reduce((itemSum, item) => itemSum + (item.quantity || 0), 0)
    }, 0)

    setStats({
      totalRevenue,
      totalOrders,
      totalItemsSold,
      statusCounts,
      availableCornSacks,
      totalProductValue,
      totalUsers,
      topBuyers
    })
  }

  if (loading) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Summary</h1>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 text-sm">Loading summary data...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Summary</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  const handleClearFilter = () => {
    setFilterType('none')
    setStartDate('')
    setEndDate('')
  }

  const generateReport = () => {
    const reportWindow = window.open('', '_blank')
    const now = new Date()
    const reportDate = now.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })

    // Get filtered data for report
    const filteredOrders = getFilteredOrders()
    
    // Calculate stats from filtered data
    const reportTotalRevenue = filteredOrders.reduce((sum, order) => {
      return sum + (order.orderSummary?.totalAmount || 0)
    }, 0)
    const reportTotalOrders = filteredOrders.length
    
    const reportStatusCounts = {}
    filteredOrders.forEach(order => {
      const status = order.status || 'unknown'
      reportStatusCounts[status] = (reportStatusCounts[status] || 0) + 1
    })

    const reportBuyerStats = {}
    filteredOrders.forEach(order => {
      const customerName = order.customerName || 'Unknown Customer'
      const orderAmount = order.orderSummary?.totalAmount || 0
      
      if (!reportBuyerStats[customerName]) {
        reportBuyerStats[customerName] = {
          name: customerName,
          totalSpent: 0,
          orderCount: 0
        }
      }
      
      reportBuyerStats[customerName].totalSpent += orderAmount
      reportBuyerStats[customerName].orderCount += 1
    })

    const reportTopBuyers = Object.values(reportBuyerStats)
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5)

    const reportTotalItemsSold = filteredOrders.reduce((sum, order) => {
      const items = order.items || order.orderSummary?.items || []
      return sum + items.reduce((itemSum, item) => itemSum + (item.quantity || 0), 0)
    }, 0)

    // Date range text for report
    let dateRangeText = 'All Time'
    if (filterType === 'range') {
      if (startDate && endDate) {
        const startDateStr = new Date(startDate).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric'
        })
        const endDateStr = new Date(endDate).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric'
        })
        dateRangeText = `${startDateStr} - ${endDateStr}`
      } else if (startDate) {
        dateRangeText = `From ${new Date(startDate).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric'
        })}`
      } else if (endDate) {
        dateRangeText = `Until ${new Date(endDate).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric'
        })}`
      }
    }

    const statusDistribution = Object.entries(reportStatusCounts)
      .map(([status, count]) => {
        const percentage = reportTotalOrders > 0 
          ? ((count / reportTotalOrders) * 100).toFixed(1) 
          : '0.0'
        return `<tr>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${status.charAt(0).toUpperCase() + status.slice(1)}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${count}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${percentage}%</td>
        </tr>`
      }).join('')

    const topBuyersTable = reportTopBuyers && reportTopBuyers.length > 0
      ? reportTopBuyers.map((buyer, index) => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${index + 1}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${buyer.name}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">₱${buyer.totalSpent.toLocaleString()}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${buyer.orderCount}</td>
        </tr>
      `).join('')
      : '<tr><td colspan="4" style="padding: 8px; text-align: center; color: #6b7280;">No buyer data available</td></tr>'

    const reportHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>System Summary Report - ${reportDate}</title>
        <style>
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            margin: 0;
            padding: 20px;
            color: #111827;
            background: #fff;
          }
          .header {
            text-align: center;
            border-bottom: 3px solid #eab308;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .header h1 {
            color: #eab308;
            margin: 0;
            font-size: 28px;
          }
          .header p {
            margin: 5px 0;
            color: #6b7280;
          }
          .section {
            margin-bottom: 30px;
            page-break-inside: avoid;
          }
          .section-title {
            color: #111827;
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 15px;
            padding-bottom: 8px;
            border-bottom: 2px solid #e5e7eb;
          }
          .metrics-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
            margin-bottom: 20px;
          }
          .metric-card {
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            border-left: 4px solid #eab308;
            padding: 15px;
            border-radius: 8px;
          }
          .metric-label {
            font-size: 12px;
            color: #6b7280;
            text-transform: uppercase;
            font-weight: 600;
            margin-bottom: 5px;
          }
          .metric-value {
            font-size: 24px;
            font-weight: 700;
            color: #111827;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }
          th {
            background-color: #f3f4f6;
            padding: 12px;
            text-align: left;
            font-weight: 600;
            color: #374151;
            border-bottom: 2px solid #e5e7eb;
          }
          td {
            padding: 8px 12px;
            border-bottom: 1px solid #e5e7eb;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 12px;
          }
          .print-button {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 24px;
            background: #eab308;
            color: white;
            border: none;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .print-button:hover {
            background: #ca8a04;
          }
        </style>
      </head>
      <body>
        <button class="print-button no-print" onclick="window.print()">Print / Save as PDF</button>
        
        <div class="header">
          <h1>System Summary Report</h1>
          <p>Generated on ${reportDate}</p>
          <p style="margin-top: 10px; font-weight: 600; color: #374151;">Date Range: ${dateRangeText}</p>
        </div>

        <div class="section">
          <h2 class="section-title">Key Metrics</h2>
          <div class="metrics-grid">
            <div class="metric-card">
              <div class="metric-label">Total Revenue</div>
              <div class="metric-value">₱${reportTotalRevenue.toLocaleString()}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Total Orders</div>
              <div class="metric-value">${reportTotalOrders}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Total Users</div>
              <div class="metric-value">${stats.totalUsers}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Items Sold</div>
              <div class="metric-value">${reportTotalItemsSold}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Available Corn Sacks</div>
              <div class="metric-value">${stats.availableCornSacks}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Inventory Value</div>
              <div class="metric-value">₱${stats.totalProductValue.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title">Order Status Distribution</h2>
          ${Object.keys(reportStatusCounts).length > 0 ? `
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th style="text-align: center;">Count</th>
                <th style="text-align: center;">Percentage</th>
              </tr>
            </thead>
            <tbody>
              ${statusDistribution}
            </tbody>
          </table>
          ` : '<p style="text-align: center; color: #6b7280; padding: 20px;">No order data available for selected date range</p>'}
        </div>

        <div class="section">
          <h2 class="section-title">Top Buyers (Companies)</h2>
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Company Name</th>
                <th style="text-align: right;">Total Spent</th>
                <th style="text-align: center;">Orders</th>
              </tr>
            </thead>
            <tbody>
              ${topBuyersTable}
            </tbody>
          </table>
        </div>

        <div class="footer">
          <p>This report was generated automatically by MaEase Admin Dashboard</p>
          <p>Report Date: ${reportDate}</p>
        </div>
      </body>
      </html>
    `

    reportWindow.document.write(reportHTML)
    reportWindow.document.close()
    
    // Auto-trigger print dialog after a short delay
    setTimeout(() => {
      reportWindow.print()
    }, 500)
  }

  if (!stats) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Summary</h1>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <FiTrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 text-sm">No data available</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">System Summary</h1>
          <p className="text-gray-600 text-sm">Overview of system data and key metrics</p>
        </div>
        <button
          onClick={generateReport}
          className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-yellow-500 via-orange-500 to-amber-500 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 font-medium"
        >
          <FiFileText className="w-5 h-5" />
          <span>Generate Report</span>
          <FiDownload className="w-4 h-4" />
        </button>
      </div>

      {/* Date Filter Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-gray-200">
        <div className="flex items-center space-x-2 mb-4">
          <FiFilter className="w-5 h-5 text-yellow-600" />
          <h2 className="text-lg font-semibold text-gray-800">Report Date Range</h2>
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
              <option value="none">All Time</option>
              <option value="range">Date Range</option>
            </select>
          </div>

          {filterType === 'range' && (
            <>
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  max={endDate || undefined}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                />
              </div>
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate || undefined}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                />
              </div>
              <div>
                <button
                  onClick={handleClearFilter}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  <FiX className="w-4 h-4" />
                  <span>Clear</span>
                </button>
              </div>
            </>
          )}
        </div>
        {filterType !== 'none' && (
          <div className="mt-4 text-sm text-gray-600 flex items-center space-x-2">
            <FiCalendar className="w-4 h-4" />
            <span>
              {startDate && endDate 
                ? `Showing data from ${new Date(startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} to ${new Date(endDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`
                : startDate 
                ? `Showing data from ${new Date(startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} onwards`
                : endDate
                ? `Showing data until ${new Date(endDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`
                : 'Select date range'}
            </span>
          </div>
        )}
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 border-l-4 border-l-yellow-500">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-1">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900 mb-2">₱{stats.totalRevenue.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg">
              <FiDollarSign className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 border-l-4 border-l-green-500">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-1">Total Orders</p>
              <p className="text-3xl font-bold text-gray-900 mb-2">{stats.totalOrders}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <FiShoppingCart className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 border-l-4 border-l-blue-500">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-1">Total Users</p>
              <p className="text-3xl font-bold text-gray-900 mb-2">{stats.totalUsers}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <FiUsers className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 border-l-4 border-l-purple-500">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-1">Items Sold</p>
              <p className="text-3xl font-bold text-gray-900 mb-2">{stats.totalItemsSold}</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <FiTrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 border-l-4 border-l-yellow-400">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-1">Available Corn Sacks</p>
              <p className="text-3xl font-bold text-gray-900 mb-2">{stats.availableCornSacks}</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-yellow-50 to-amber-50 rounded-lg">
              <FiPackage className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 border-l-4 border-l-indigo-500">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-1">Inventory Value</p>
              <p className="text-3xl font-bold text-gray-900 mb-2">₱{stats.totalProductValue.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-indigo-50 rounded-lg">
              <FiPackage className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Order Status Pie Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-6">
            <FiShoppingCart className="w-5 h-5 text-yellow-600" />
            <h2 className="text-xl font-semibold text-gray-900">Order Status Distribution</h2>
          </div>
          {Object.keys(stats.statusCounts).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={Object.entries(stats.statusCounts).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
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
                <Tooltip formatter={(value) => `${value} order${value !== 1 ? 's' : ''}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <p className="text-gray-500 text-sm">No order data available</p>
            </div>
          )}
        </div>

        {/* Top Buyers (Companies) Bar Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-6">
            <FiBriefcase className="w-5 h-5 text-yellow-600" />
            <h2 className="text-xl font-semibold text-gray-900">Top Buyers (Companies)</h2>
          </div>
          {stats.topBuyers && stats.topBuyers.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.topBuyers.map(b => ({ name: b.name.length > 20 ? b.name.substring(0, 20) + '...' : b.name, totalSpent: b.totalSpent, orderCount: b.orderCount }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="name" 
                  angle={-45} 
                  textAnchor="end" 
                  height={100}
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
                    if (name === 'totalSpent') {
                      return [`₱${value.toLocaleString()}`, 'Total Spent']
                    }
                    return [value, 'Orders']
                  }}
                />
                <Legend />
                <Bar 
                  dataKey="totalSpent" 
                  fill="#eab308"
                  radius={[8, 8, 0, 0]}
                  name="Total Spent"
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <p className="text-gray-500 text-sm">No buyer data available</p>
            </div>
          )}
        </div>
      </div>

    </div>
  )
}

export default Analytics

