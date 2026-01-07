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

  const handlePrintOrder = (order) => {
    const printWindow = window.open('', '_blank')
    const items = order.items || order.orderSummary?.items || []
    const deliveryAddress = order.deliveryAddress || {}
    const orderSummary = order.orderSummary || {}
    const paymentMethod = order.paymentMethod || {}

    const formatDateForPrint = (timestamp) => {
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
        
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      } catch (error) {
        return 'N/A'
      }
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Order ${order.orderNumber || order.id}</title>
          <style>
            @media print {
              body { margin: 0; padding: 20px; }
              .no-print { display: none; }
            }
            body {
              font-family: Arial, sans-serif;
              max-width: 800px;
              margin: 0 auto;
              padding: 20px;
              color: #333;
            }
            .header {
              text-align: center;
              border-bottom: 3px solid #f97316;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .header h1 {
              color: #f97316;
              margin: 0;
              font-size: 28px;
            }
            .header p {
              margin: 5px 0;
              color: #666;
            }
            .section {
              margin-bottom: 25px;
              padding: 15px;
              background-color: #f9fafb;
              border-radius: 8px;
            }
            .section h2 {
              color: #1f2937;
              margin-top: 0;
              margin-bottom: 15px;
              font-size: 18px;
              border-bottom: 2px solid #e5e7eb;
              padding-bottom: 8px;
            }
            .info-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
            }
            .info-item {
              margin-bottom: 10px;
            }
            .info-label {
              font-size: 12px;
              color: #6b7280;
              text-transform: uppercase;
              margin-bottom: 4px;
            }
            .info-value {
              font-size: 14px;
              font-weight: 600;
              color: #111827;
            }
            .items-table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
            }
            .items-table th,
            .items-table td {
              padding: 12px;
              text-align: left;
              border-bottom: 1px solid #e5e7eb;
            }
            .items-table th {
              background-color: #f3f4f6;
              font-weight: 600;
              color: #374151;
            }
            .items-table tr:last-child td {
              border-bottom: none;
            }
            .summary {
              background-color: #fff7ed;
              border: 2px solid #f97316;
              padding: 20px;
              border-radius: 8px;
            }
            .summary-row {
              display: flex;
              justify-content: space-between;
              padding: 8px 0;
              font-size: 14px;
            }
            .summary-total {
              border-top: 2px solid #f97316;
              margin-top: 10px;
              padding-top: 10px;
              font-size: 18px;
              font-weight: bold;
              color: #f97316;
            }
            .status-badge {
              display: inline-block;
              padding: 6px 12px;
              border-radius: 20px;
              font-size: 12px;
              font-weight: 600;
              text-transform: uppercase;
            }
            .status-confirmed { background-color: #dbeafe; color: #1e40af; }
            .status-pending { background-color: #fef3c7; color: #92400e; }
            .status-processing { background-color: #f3e8ff; color: #6b21a8; }
            .status-shipped { background-color: #e0e7ff; color: #3730a3; }
            .status-delivered { background-color: #d1fae5; color: #065f46; }
            .status-cancelled { background-color: #fee2e2; color: #991b1b; }
            .print-button {
              text-align: center;
              margin-top: 30px;
            }
            .print-button button {
              background-color: #f97316;
              color: white;
              border: none;
              padding: 12px 30px;
              font-size: 16px;
              border-radius: 6px;
              cursor: pointer;
            }
            .print-button button:hover {
              background-color: #ea580c;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>MaEase Order Receipt</h1>
            <p>Order Number: ${order.orderNumber || `#${order.id?.substring(0, 8)}`}</p>
            <p>Date: ${formatDateForPrint(order.createdAt)}</p>
          </div>

          <div class="section">
            <h2>Order Status</h2>
            <span class="status-badge status-${(order.status || 'pending').toLowerCase()}">${order.status || 'N/A'}</span>
          </div>

          <div class="section">
            <h2>Customer Information</h2>
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">Customer Name</div>
                <div class="info-value">${order.customerName || 'N/A'}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Customer ID</div>
                <div class="info-value">${order.customerId || 'N/A'}</div>
              </div>
            </div>
          </div>

          ${Object.keys(deliveryAddress).length > 0 ? `
          <div class="section">
            <h2>Delivery Address</h2>
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">Full Name</div>
                <div class="info-value">${deliveryAddress.fullName || 'N/A'}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Phone Number</div>
                <div class="info-value">${deliveryAddress.phoneNumber || 'N/A'}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Address Line 1</div>
                <div class="info-value">${deliveryAddress.addressLine1 || 'N/A'}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Address Line 2</div>
                <div class="info-value">${deliveryAddress.addressLine2 || 'N/A'}</div>
              </div>
              <div class="info-item">
                <div class="info-label">City</div>
                <div class="info-value">${deliveryAddress.city || 'N/A'}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Region</div>
                <div class="info-value">${deliveryAddress.region || 'N/A'}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Postal Code</div>
                <div class="info-value">${deliveryAddress.postalCode || 'N/A'}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Label</div>
                <div class="info-value">${deliveryAddress.label || 'N/A'}</div>
              </div>
            </div>
          </div>
          ` : ''}

          ${items.length > 0 ? `
          <div class="section">
            <h2>Order Items</h2>
            <table class="items-table">
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                ${items.map(item => `
                  <tr>
                    <td>${item.product?.name || 'Unknown Product'}</td>
                    <td>${item.quantity || 0}</td>
                    <td>₱${(item.product?.price || 0).toLocaleString()}</td>
                    <td>₱${((item.quantity || 0) * (item.product?.price || 0)).toLocaleString()}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ` : ''}

          <div class="section summary">
            <h2>Order Summary</h2>
            <div class="summary-row">
              <span>Subtotal:</span>
              <span>₱${orderSummary.subtotal?.toLocaleString() || '0'}</span>
            </div>
            <div class="summary-row">
              <span>Delivery Fee:</span>
              <span>₱${orderSummary.deliveryFee?.toLocaleString() || '0'}</span>
            </div>
            <div class="summary-row">
              <span>Processing Fee:</span>
              <span>₱${orderSummary.processingFee?.toLocaleString() || '0'}</span>
            </div>
            <div class="summary-row summary-total">
              <span>Total Amount:</span>
              <span>₱${orderSummary.totalAmount?.toLocaleString() || '0'}</span>
            </div>
          </div>

          ${Object.keys(paymentMethod).length > 0 ? `
          <div class="section">
            <h2>Payment Method</h2>
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">Payment Type</div>
                <div class="info-value">${paymentMethod.name || 'N/A'}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Type</div>
                <div class="info-value">${paymentMethod.type || 'N/A'}</div>
              </div>
              <div class="info-item" style="grid-column: 1 / -1;">
                <div class="info-label">Description</div>
                <div class="info-value">${paymentMethod.description || 'N/A'}</div>
              </div>
            </div>
          </div>
          ` : ''}

          <div class="section">
            <h2>Order Dates</h2>
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">Created At</div>
                <div class="info-value">${formatDateForPrint(order.createdAt)}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Updated At</div>
                <div class="info-value">${formatDateForPrint(order.updatedAt)}</div>
              </div>
              ${order.estimatedDelivery ? `
              <div class="info-item">
                <div class="info-label">Estimated Delivery</div>
                <div class="info-value">${formatDateForPrint(order.estimatedDelivery)}</div>
              </div>
              ` : ''}
            </div>
          </div>

          <div class="print-button no-print">
            <button onclick="window.print()">Print Receipt</button>
          </div>

          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `

    printWindow.document.write(printContent)
    printWindow.document.close()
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
                          onClick={() => handlePrintOrder(order)}
                          className="text-blue-600 hover:text-blue-900 flex items-center gap-1"
                          title="Print Order Receipt"
                        >
                          <span>🖨️</span>
                          <span>Print</span>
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

