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
    const now = new Date()
    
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
          month: '2-digit',
          day: '2-digit'
        })
      } catch (error) {
        return 'N/A'
      }
    }

    const formatFullDate = (timestamp) => {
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
          month: '2-digit',
          day: '2-digit'
        })
      } catch (error) {
        return 'N/A'
      }
    }

    // Calculate totals
    const subtotal = orderSummary.subtotal || 0
    const discount = 0 // No discount applied
    const subtotalLessDiscount = subtotal - discount
    const shippingHandling = (orderSummary.deliveryFee || 0) + (orderSummary.processingFee || 0)
    const taxRate = 0.086 // 8.60%
    const salesTax = (subtotalLessDiscount * taxRate)
    const total = subtotalLessDiscount + shippingHandling 

    // Generate PO number and dates
    const orderDate = formatDateForPrint(order.createdAt)
    const poNumber = `PO-${order.id?.substring(0, 8).toUpperCase() || Date.now().toString().slice(-8)}`
    const deliveryDate = order.estimatedDelivery 
      ? formatFullDate(order.estimatedDelivery)
      : new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        })

    // Items table rows
    const itemsRows = items.length > 0
      ? items.map((item, index) => {
          const itemNumber = item.product?.id?.substring(0, 8) || `${index + 1}-${Date.now()}`
          const description = item.product?.name || 'Unknown Item'
          const quantity = item.quantity || 0
          const unitPrice = item.product?.price || item.price || 0
          const totalPrice = quantity * unitPrice
          
          return `
            <tr style="background-color: ${index % 2 === 0 ? '#ffffff' : '#f9fafb'};">
              <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${itemNumber}</td>
              <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${description}</td>
              <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${quantity}</td>
              <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">₱${unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">₱${totalPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            </tr>
          `
        }).join('')
      : '<tr><td colspan="5" style="padding: 12px; text-align: center; color: #6b7280;">No items available</td></tr>'

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Purchase Order - ${poNumber}</title>
          <style>
            @media print {
              body { margin: 0; padding: 0; }
              .no-print { display: none; }
            }
            * {
              box-sizing: border-box;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              margin: 0;
              padding: 20px 40px;
              color: #111827;
              background: #fff;
              font-size: 14px;
            }
            .yellow-bar {
              width: 100%;
              height: 4px;
              background-color: #eab308;
              margin-bottom: 20px;
            }
            .header-section {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 20px;
              padding-bottom: 15px;
              border-bottom: 1px solid #e5e7eb;
            }
            .company-info {
              flex: 1;
            }
            .company-name {
              font-size: 28px;
              font-weight: 700;
              color: #111827;
              margin-bottom: 8px;
            }
            .company-address {
              font-size: 13px;
              color: #374151;
              line-height: 1.6;
              margin-bottom: 4px;
            }
            .po-info {
              text-align: right;
              flex: 1;
            }
            .po-title {
              font-size: 28px;
              font-weight: 700;
              color: #111827;
              margin-bottom: 15px;
            }
            .po-detail {
              font-size: 13px;
              color: #374151;
              margin-bottom: 6px;
            }
            .po-label {
              font-weight: 600;
              display: inline-block;
              min-width: 100px;
            }
            .order-info {
              display: flex;
              gap: 40px;
              margin: 20px 0;
              padding: 15px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .order-detail {
              font-size: 13px;
              color: #374151;
            }
            .order-label {
              font-weight: 600;
              display: inline-block;
              min-width: 100px;
            }
            .vendor-ship-section {
              display: flex;
              gap: 40px;
              margin: 20px 0;
              padding: 15px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .vendor-info, .ship-info {
              flex: 1;
            }
            .section-title {
              font-weight: 700;
              font-size: 14px;
              color: #111827;
              margin-bottom: 10px;
            }
            .info-field {
              font-size: 13px;
              color: #6b7280;
              margin-bottom: 6px;
              line-height: 1.6;
            }
            .info-label {
              font-weight: 600;
              color: #374151;
            }
            .items-table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .items-table thead {
              background-color: #f3f4f6;
            }
            .items-table th {
              padding: 12px;
              text-align: left;
              font-weight: 700;
              font-size: 13px;
              color: #111827;
              border-bottom: 2px solid #e5e7eb;
            }
            .items-table th:nth-child(3),
            .items-table th:nth-child(4),
            .items-table th:nth-child(5) {
              text-align: right;
            }
            .items-table th:nth-child(3) {
              text-align: center;
            }
            .items-table td {
              padding: 12px;
              border-bottom: 1px solid #e5e7eb;
            }
            .notes-totals {
              display: flex;
              gap: 40px;
              margin: 20px 0;
              padding: 15px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .notes-section {
              flex: 1;
            }
            .notes-box {
              border: 1px solid #d1d5db;
              padding: 15px;
              min-height: 150px;
              background-color: #ffffff;
            }
            .notes-line {
              font-size: 13px;
              color: #6b7280;
              margin-bottom: 8px;
            }
            .totals-section {
              flex: 1;
              background-color: #f9fafb;
              padding: 20px;
              border: 1px solid #e5e7eb;
            }
            .total-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 10px;
              font-size: 13px;
              color: #374151;
            }
            .total-label {
              font-weight: 600;
            }
            .total-value {
              text-align: right;
            }
            .total-final {
              font-size: 20px;
              font-weight: 700;
              color: #2563eb;
              margin-top: 10px;
              padding-top: 10px;
              border-top: 2px solid #e5e7eb;
            }
            .total-final .total-value {
              color: #2563eb;
            }
            .approval-section {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #e5e7eb;
            }
            .approval-title {
              font-weight: 700;
              font-size: 14px;
              color: #111827;
              margin-bottom: 10px;
            }
            .approval-lines {
              display: flex;
              justify-content: space-between;
              margin-top: 60px;
              padding-top: 10px;
              border-top: 1px solid #e5e7eb;
            }
            .signature-line {
              font-size: 13px;
              color: #374151;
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
              z-index: 1000;
            }
            .print-button:hover {
              background: #ca8a04;
            }
          </style>
        </head>
        <body>
          <button class="print-button no-print" onclick="window.print()">Print / Save as PDF</button>
          
          <div class="yellow-bar"></div>

          <div class="header-section">
            <div class="company-info">
              <div class="company-name">MaEase</div>
              <div class="company-address"> Claveria, Misamis Oriental</div>
              <div class="company-address">(123) 456-7890</div>
            </div>
            <div class="po-info">
              <div class="po-title">Purchase Order</div>
              <div class="po-detail"><span class="po-label">Date:</span>${orderDate}</div>
              <div class="po-detail"><span class="po-label">P.O. number:</span>${poNumber}</div>
              <div class="po-detail"><span class="po-label">Customer ID:</span>#${order.customerId?.substring(0, 8) || order.id?.substring(0, 8) || 'N/A'}</div>
            </div>
          </div>

          <div class="order-info">
            <div class="order-detail"><span class="order-label">Delivery Date:</span>${deliveryDate}</div>
            <div class="order-detail"><span class="order-label">Ship Via:</span>Standard Shipping</div>
            <div class="order-detail"><span class="order-label">Terms:</span>Net 30 Days</div>
          </div>

          <div class="vendor-ship-section">
            <div class="vendor-info">
              <div class="section-title">Vendor</div>
              <div class="info-field"><span class="info-label">Company name: MaEase Inc.</span></div>
              <div class="info-field"><span class="info-label">Street address: Claveria, Misamis Oriental</span></div>
              <div class="info-field"><span class="info-label">City, State, Zip: 9004</span></div>
              <div class="info-field"><span class="info-label">Phone:</span> (123) 456-7890</div>
              <div class="info-field"><span class="info-label">Email:</span> maease@gmail.com</div>
            </div>
            <div class="ship-info">
              <div class="section-title">Ship to</div>
              <div class="info-field"><span class="info-label">Name:</span> ${deliveryAddress.fullName || order.customerName || ''}</div>
              <div class="info-field"><span class="info-label">Company name:</span> ${order.customerName || ''}</div>
              <div class="info-field"><span class="info-label">Street address:</span> ${deliveryAddress.addressLine1 || ''} ${deliveryAddress.addressLine2 || ''}</div>
              <div class="info-field"><span class="info-label">City, State, Zip:</span> ${deliveryAddress.city || ''}, ${deliveryAddress.region || ''} ${deliveryAddress.postalCode || ''}</div>
              <div class="info-field"><span class="info-label">Phone:</span> ${deliveryAddress.phoneNumber || '(N/A)'}</div>
            </div>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>Item #</th>
                <th>Description</th>
                <th>Qty</th>
                <th>Unit price</th>
                <th>Total price</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>

          <div class="notes-totals">
            <div class="notes-section">
              <div class="section-title">Notes</div>
              <div class="notes-box">
                <div class="notes-line">Order Status: ${order.status || 'N/A'}</div>
                <div class="notes-line">Payment Method: ${order.paymentMethod?.name || 'N/A'}</div>
                <div class="notes-line">Note 3</div>
              </div>
            </div>
            <div class="totals-section">
              <div class="total-row">
                <span class="total-label">Subtotal:</span>
                <span class="total-value">₱${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div class="total-row">
                <span class="total-label">Discount (%):</span>
                <span class="total-value">0.00%</span>
              </div>
              <div class="total-row">
                <span class="total-label">Subtotal Less Discount:</span>
                <span class="total-value">₱${subtotalLessDiscount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div class="total-row">
                <span class="total-label">Shipping & handling:</span>
                <span class="total-value">₱${shippingHandling.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              
              <div class="total-row total-final">
                <span class="total-label">Total:</span>
                <span class="total-value">₱${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          <div class="approval-section">
            <div class="approval-title">Approved By:</div>
            <div class="approval-lines">
              <div class="signature-line">Authorized Signature</div>
              <div class="signature-line">Date</div>
            </div>
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 500);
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

