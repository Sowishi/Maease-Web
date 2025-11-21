function OrderDetailsModal({ order, onClose }) {
  if (!order) return null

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

  const items = order.items || order.orderSummary?.items || []
  const deliveryAddress = order.deliveryAddress || {}
  const orderSummary = order.orderSummary || {}
  const paymentMethod = order.paymentMethod || {}

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Order Details
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {order.orderNumber || `Order #${order.id?.substring(0, 8)}`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <span className="text-2xl">×</span>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Order Status */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Order Status</h3>
              <p className="text-sm text-gray-500 mt-1">Current status of the order</p>
            </div>
            <span className={`px-4 py-2 text-sm font-semibold rounded-full ${getStatusColor(order.status)}`}>
              {order.status || 'N/A'}
            </span>
          </div>

          {/* Customer Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Customer Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Customer Name</p>
                <p className="text-sm font-medium text-gray-900">{order.customerName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Customer ID</p>
                <p className="text-sm font-medium text-gray-900 font-mono">{order.customerId || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          {deliveryAddress && Object.keys(deliveryAddress).length > 0 && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Delivery Address</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Full Name</p>
                  <p className="text-sm font-medium text-gray-900">{deliveryAddress.fullName || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Phone Number</p>
                  <p className="text-sm font-medium text-gray-900">{deliveryAddress.phoneNumber || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Address Line 1</p>
                  <p className="text-sm font-medium text-gray-900">{deliveryAddress.addressLine1 || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Address Line 2</p>
                  <p className="text-sm font-medium text-gray-900">{deliveryAddress.addressLine2 || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">City</p>
                  <p className="text-sm font-medium text-gray-900">{deliveryAddress.city || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Region</p>
                  <p className="text-sm font-medium text-gray-900">{deliveryAddress.region || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Postal Code</p>
                  <p className="text-sm font-medium text-gray-900">{deliveryAddress.postalCode || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Label</p>
                  <p className="text-sm font-medium text-gray-900">{deliveryAddress.label || 'N/A'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Order Items */}
          {items.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Order Items</h3>
              <div className="space-y-4">
                {items.map((item, index) => (
                  <div key={item.id || index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start space-x-4">
                      {item.product?.image && (
                        <img
                          src={item.product.image}
                          alt={item.product.name || 'Product'}
                          className="w-20 h-20 object-cover rounded-lg"
                          onError={(e) => {
                            e.target.style.display = 'none'
                          }}
                        />
                      )}
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold text-gray-900">{item.product?.name || 'Unknown Product'}</h4>
                        <p className="text-xs text-gray-500 mt-1">{item.product?.description || 'No description'}</p>
                        <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                          <div>
                            <span className="text-gray-500">Quantity: </span>
                            <span className="font-medium">{item.quantity || 0}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Price: </span>
                            <span className="font-medium">₱{item.product?.price?.toLocaleString() || '0'}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Subtotal: </span>
                            <span className="font-medium">₱{((item.quantity || 0) * (item.product?.price || 0)).toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Farmer: </span>
                            <span className="font-medium">{item.product?.farmerName || 'N/A'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Order Summary */}
          <div className="bg-orange-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Order Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">₱{orderSummary.subtotal?.toLocaleString() || '0'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Delivery Fee:</span>
                <span className="font-medium">₱{orderSummary.deliveryFee?.toLocaleString() || '0'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Processing Fee:</span>
                <span className="font-medium">₱{orderSummary.processingFee?.toLocaleString() || '0'}</span>
              </div>
              <div className="border-t border-orange-200 pt-2 mt-2">
                <div className="flex justify-between">
                  <span className="text-base font-semibold text-gray-800">Total Amount:</span>
                  <span className="text-lg font-bold text-orange-600">₱{orderSummary.totalAmount?.toLocaleString() || '0'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          {paymentMethod && Object.keys(paymentMethod).length > 0 && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Payment Method</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Payment Type</p>
                  <p className="text-sm font-medium text-gray-900">{paymentMethod.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Type</p>
                  <p className="text-sm font-medium text-gray-900">{paymentMethod.type || 'N/A'}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm text-gray-500">Description</p>
                  <p className="text-sm font-medium text-gray-900">{paymentMethod.description || 'N/A'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Order Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500">Created At</p>
              <p className="text-sm font-medium text-gray-900">{formatDate(order.createdAt)}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500">Updated At</p>
              <p className="text-sm font-medium text-gray-900">{formatDate(order.updatedAt)}</p>
            </div>
            {order.estimatedDelivery && (
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500">Estimated Delivery</p>
                <p className="text-sm font-medium text-gray-900">{formatDate(order.estimatedDelivery)}</p>
              </div>
            )}
          </div>

          {/* Farmer IDs */}
          {order.farmerIds && order.farmerIds.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Farmer IDs</h3>
              <div className="flex flex-wrap gap-2">
                {order.farmerIds.map((farmerId, index) => (
                  <span key={index} className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-mono">
                    {farmerId}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gradient-to-r from-orange-400 to-amber-500 text-white rounded-lg hover:from-orange-500 hover:to-amber-600 transition-all duration-200 shadow-md"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default OrderDetailsModal

