import { useState, useEffect, useCallback } from 'react'
import { ordersService } from '../utils/firebaseService.js'
import OrderDetailsModal from '../components/OrderDetailsModal.jsx'

function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [filterType, setFilterType] = useState('none') // 'none', 'single', 'range'
  const [singleDate, setSingleDate] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true)
      const result = await ordersService.getAll()
      
      if (result.success) {
        setOrders(result.data || [])
        setError(null)
      } else {
        throw new Error('Failed to fetch orders')
      }
    } catch (err) {
      console.error('Error fetching orders:', err)
      setError(err.message || 'Failed to fetch orders')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A'
    
    try {
      let date
      // Handle Firestore timestamp (if it has toDate method)
      if (timestamp.toDate) {
        date = timestamp.toDate()
      }
      // Handle timestamp object with seconds/nanoseconds
      else if (timestamp.seconds) {
        date = new Date(timestamp.seconds * 1000)
      }
      // Handle ISO string or number
      else if (typeof timestamp === 'string' || typeof timestamp === 'number') {
        date = new Date(timestamp)
      }
      // If already a Date object
      else if (timestamp instanceof Date) {
        date = timestamp
      }
      else {
        return 'N/A'
      }
      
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

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'bg-blue-100 text-blue-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'processing':
        return 'bg-purple-100 text-purple-800'
      case 'shipped':
        return 'bg-indigo-100 text-indigo-800'
      case 'delivered':
        return 'bg-green-100 text-green-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getItemsCount = (items) => {
    if (!items || !Array.isArray(items)) return 0
    return items.reduce((total, item) => total + (item.quantity || 0), 0)
  }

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
    let filteredOrders = orders

    if (filterType === 'none') {
      return filteredOrders
    }

    if (filterType === 'single' && singleDate) {
      const filterDate = new Date(singleDate)
      filterDate.setHours(0, 0, 0, 0)
      const nextDay = new Date(filterDate)
      nextDay.setDate(nextDay.getDate() + 1)

      return filteredOrders.filter(order => {
        const orderDate = getDateFromTimestamp(order.createdAt)
        if (!orderDate) return false
        orderDate.setHours(0, 0, 0, 0)
        return orderDate >= filterDate && orderDate < nextDay
      })
    }

    if (filterType === 'range') {
      if (!startDate && !endDate) return filteredOrders
      
      const start = startDate ? new Date(startDate) : null
      const end = endDate ? new Date(endDate) : null
      
      if (start) start.setHours(0, 0, 0, 0)
      if (end) {
        end.setHours(23, 59, 59, 999)
      }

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

  const handleClearFilter = () => {
    setFilterType('none')
    setSingleDate('')
    setStartDate('')
    setEndDate('')
  }

  const filteredOrders = getFilteredOrders()

  const handleDeleteOrder = async (orderId, orderNumber) => {
    if (!window.confirm(`Are you sure you want to delete order ${orderNumber || `#${orderId?.substring(0, 8)}`}? This action cannot be undone.`)) {
      return
    }

    try {
      const result = await ordersService.delete(orderId)
      
      if (result.success) {
        // Refresh the orders list
        fetchOrders()
      }
    } catch (err) {
      console.error('Error deleting order:', err)
      alert('Failed to delete order: ' + err.message)
    }
  }

  if (loading) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Orders</h1>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading orders...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Orders</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}

      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        Orders ({filteredOrders.length}{filterType !== 'none' ? ` of ${orders.length}` : ''})
      </h1>

      {/* Date Filter Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Filter by Date</h2>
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
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="none">No Filter</option>
              <option value="single">Single Date</option>
              <option value="range">Date Range</option>
            </select>
          </div>

          {filterType === 'single' && (
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
              <input
                type="date"
                value={singleDate}
                onChange={(e) => setSingleDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>
          )}

          {filterType === 'range' && (
            <>
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  max={endDate || undefined}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate || undefined}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
            </>
          )}

          {filterType !== 'none' && (
            <div>
              <button
                onClick={handleClearFilter}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Clear Filter
              </button>
            </div>
          )}
        </div>
        {filterType !== 'none' && (
          <div className="mt-4 text-sm text-gray-600">
            Showing {filteredOrders.length} order(s)
            {filterType === 'single' && singleDate && ` for ${new Date(singleDate).toLocaleDateString()}`}
            {filterType === 'range' && (startDate || endDate) && 
              ` from ${startDate ? new Date(startDate).toLocaleDateString() : 'beginning'} to ${endDate ? new Date(endDate).toLocaleDateString() : 'today'}`}
          </div>
        )}
      </div>
      
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <span className="text-6xl mb-4 block">🛒</span>
          <p className="text-gray-600 text-lg">No orders found</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order Number</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Method</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {order.orderNumber || `#${order.id?.substring(0, 8)}`}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{order.customerName || 'N/A'}</div>
                      {order.deliveryAddress?.city && (
                        <div className="text-xs text-gray-500">{order.deliveryAddress.city}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {getItemsCount(order.items || order.orderSummary?.items)} item(s)
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">
                        ₱{order.orderSummary?.totalAmount?.toLocaleString() || '0'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">
                        {order.paymentMethod?.name || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                        {order.status || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{formatDate(order.createdAt)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="text-orange-600 hover:text-orange-900"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(order.id, order.orderNumber)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default Orders

