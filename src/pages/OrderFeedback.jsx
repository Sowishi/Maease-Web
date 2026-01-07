import { useState, useEffect, useCallback } from 'react'
import { orderFeedbackService, ordersService } from '../utils/firebaseService.js'
import { FiMessageSquare, FiStar, FiUser, FiShoppingCart, FiX, FiChevronDown, FiChevronUp, FiFilter, FiCalendar } from 'react-icons/fi'

function OrderFeedback() {
  const [feedback, setFeedback] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [expandedFeedback, setExpandedFeedback] = useState(null)
  const [orderMap, setOrderMap] = useState({})
  const [filterType, setFilterType] = useState('none') // 'none', 'single', 'range'
  const [singleDate, setSingleDate] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [filterCondition, setFilterCondition] = useState('all') // 'all', 'poor', 'fair', 'good', 'excellent'
  const [filterRating, setFilterRating] = useState('all') // 'all', '1', '2', '3', '4', '5'

  const fetchFeedback = useCallback(async () => {
    try {
      setLoading(true)
      const result = await orderFeedbackService.getAll()
      
      if (result.success) {
        setFeedback(result.data || [])
        setError(null)

        // Fetch order information for feedback with orderId
        const orderIds = [...new Set(result.data
          .map(f => f.orderId)
          .filter(id => id))]

        if (orderIds.length > 0) {
          const orderPromises = orderIds.map(async (orderId) => {
            try {
              const orderResult = await ordersService.getById(orderId)
              return { orderId, order: orderResult.success ? orderResult.data : null }
            } catch (err) {
              console.error(`Error fetching order ${orderId}:`, err)
              return { orderId, order: null }
            }
          })

          const orderResults = await Promise.all(orderPromises)
          const newOrderMap = {}
          orderResults.forEach(({ orderId, order }) => {
            if (order) {
              newOrderMap[orderId] = order
            }
          })
          setOrderMap(newOrderMap)
        }
      } else {
        throw new Error('Failed to fetch feedback')
      }
    } catch (err) {
      console.error('Error fetching feedback:', err)
      setError(err.message || 'Failed to fetch feedback')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchFeedback()
  }, [fetchFeedback])

  const handleDelete = async (feedbackId, e) => {
    e?.stopPropagation()
    if (!window.confirm('Are you sure you want to delete this feedback? This action cannot be undone.')) {
      return
    }

    try {
      const result = await orderFeedbackService.delete(feedbackId)
      
      if (result.success) {
        setFeedback(prev => prev.filter(f => f.id !== feedbackId))
      }
    } catch (err) {
      console.error('Error deleting feedback:', err)
      alert('Failed to delete feedback: ' + err.message)
    }
  }

  const handleFeedbackClick = (feedbackId) => {
    if (expandedFeedback === feedbackId) {
      setExpandedFeedback(null)
    } else {
      setExpandedFeedback(feedbackId)
    }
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

  const formatDate = (timestamp) => {
    const date = getDateFromTimestamp(timestamp)
    if (!date) return 'N/A'
    
    try {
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

  // Filter feedback based on filters
  const getFilteredFeedback = () => {
    let filteredFeedback = feedback

    // Date filtering
    if (filterType === 'single' && singleDate) {
      const filterDate = new Date(singleDate)
      filterDate.setHours(0, 0, 0, 0)
      const nextDay = new Date(filterDate)
      nextDay.setDate(nextDay.getDate() + 1)

      filteredFeedback = filteredFeedback.filter(item => {
        const itemDate = getDateFromTimestamp(item.createdAt)
        if (!itemDate) return false
        itemDate.setHours(0, 0, 0, 0)
        return itemDate >= filterDate && itemDate < nextDay
      })
    }

    if (filterType === 'range') {
      if (startDate || endDate) {
        const start = startDate ? new Date(startDate) : null
        const end = endDate ? new Date(endDate) : null
        
        if (start) start.setHours(0, 0, 0, 0)
        if (end) end.setHours(23, 59, 59, 999)

        filteredFeedback = filteredFeedback.filter(item => {
          const itemDate = getDateFromTimestamp(item.createdAt)
          if (!itemDate) return false
          
          if (start && end) {
            return itemDate >= start && itemDate <= end
          } else if (start) {
            return itemDate >= start
          } else if (end) {
            return itemDate <= end
          }
          return true
        })
      }
    }

    // Condition filtering
    if (filterCondition !== 'all') {
      filteredFeedback = filteredFeedback.filter(item => 
        item.condition?.toLowerCase() === filterCondition.toLowerCase()
      )
    }

    // Rating filtering
    if (filterRating !== 'all') {
      const ratingNum = parseInt(filterRating)
      filteredFeedback = filteredFeedback.filter(item => 
        Math.floor(item.rating || 0) === ratingNum
      )
    }

    return filteredFeedback
  }

  const handleClearFilter = () => {
    setFilterType('none')
    setSingleDate('')
    setStartDate('')
    setEndDate('')
    setFilterCondition('all')
    setFilterRating('all')
  }

  const filteredFeedback = getFilteredFeedback()

  const getConditionColor = (condition) => {
    switch (condition?.toLowerCase()) {
      case 'poor':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'fair':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'good':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'excellent':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getRatingStars = (rating) => {
    const stars = []
    const fullStars = Math.floor(rating || 0)
    const hasHalfStar = (rating || 0) % 1 !== 0
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<FiStar key={i} className="w-4 h-4 text-yellow-500 fill-current" />)
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<FiStar key={i} className="w-4 h-4 text-yellow-500 fill-current opacity-50" />)
      } else {
        stars.push(<FiStar key={i} className="w-4 h-4 text-gray-300" />)
      }
    }
    return stars
  }

  if (loading) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Customer Feedback</h1>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 text-sm">Loading feedback...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Customer Feedback</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600 text-sm">{error}</p>
          <button
            onClick={fetchFeedback}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Customer Feedback</h1>
        <p className="text-gray-600 text-sm">View and manage customer feedback on orders</p>
      </div>

      {/* Filter Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex items-center space-x-2 mb-4">
          <FiFilter className="w-5 h-5 text-yellow-600" />
          <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Date Filter Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date Filter
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
            >
              <option value="none">No Date Filter</option>
              <option value="single">Single Date</option>
              <option value="range">Date Range</option>
            </select>
          </div>

          {/* Single Date */}
          {filterType === 'single' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Date
              </label>
              <input
                type="date"
                value={singleDate}
                onChange={(e) => setSingleDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
              />
            </div>
          )}

          {/* Date Range */}
          {filterType === 'range' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
                />
              </div>
            </>
          )}

          {/* Condition Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Condition
            </label>
            <select
              value={filterCondition}
              onChange={(e) => setFilterCondition(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
            >
              <option value="all">All Conditions</option>
              <option value="poor">Poor</option>
              <option value="fair">Fair</option>
              <option value="good">Good</option>
              <option value="excellent">Excellent</option>
            </select>
          </div>

          {/* Rating Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rating
            </label>
            <select
              value={filterRating}
              onChange={(e) => setFilterRating(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>

        {/* Filter Summary and Clear Button */}
        {(filterType !== 'none' || filterCondition !== 'all' || filterRating !== 'all') && (
          <div className="mt-4 flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              Showing <span className="font-semibold text-gray-900">{filteredFeedback.length}</span> of{' '}
              <span className="font-semibold text-gray-900">{feedback.length}</span> feedback entries
            </div>
            <button
              onClick={handleClearFilter}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              <FiX className="w-4 h-4" />
              <span>Clear Filters</span>
            </button>
          </div>
        )}
      </div>

      {feedback.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <FiMessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 text-sm">No feedback available</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredFeedback.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <FiFilter className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 text-sm">No feedback matches the selected filters</p>
              <button
                onClick={handleClearFilter}
                className="mt-4 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm font-medium"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            filteredFeedback.map((item) => {
            const isExpanded = expandedFeedback === item.id
            return (
              <div
                key={item.id}
                onClick={() => handleFeedbackClick(item.id)}
                className="bg-white rounded-lg shadow-sm border-l-4 cursor-pointer transition-all duration-200 hover:shadow-md border-l-yellow-500"
              >
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1 min-w-0">
                      <div className="p-2 bg-yellow-50 rounded-lg flex-shrink-0">
                        <FiMessageSquare className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="text-base font-semibold text-gray-900 truncate">
                            {item.customerName || 'Unknown Customer'}
                          </h3>
                          <span className={`px-2 py-0.5 text-xs font-semibold rounded-full border flex-shrink-0 ${getConditionColor(item.condition)}`}>
                            {item.condition || 'N/A'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 mb-1">
                          <div className="flex items-center space-x-1">
                            {getRatingStars(item.rating)}
                          </div>
                          <span className="text-xs text-gray-500">({item.rating || 0}/5)</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {item.comment || 'No comment provided'}
                        </p>
                        <div className="flex items-center space-x-3 text-xs text-gray-500">
                          <span>{formatDate(item.createdAt)}</span>
                          {item.orderId && (
                            <span className="flex items-center space-x-1">
                              <FiShoppingCart className="w-3 h-3" />
                              <span>Order: {item.orderId.substring(0, 8)}...</span>
                            </span>
                          )}
                        </div>

                        {/* Expanded Details */}
                        {isExpanded && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <div className="space-y-3 text-sm">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                  <p className="font-medium text-gray-700 mb-1">Customer Name:</p>
                                  <p className="text-gray-600">{item.customerName || 'N/A'}</p>
                                </div>
                                <div>
                                  <p className="font-medium text-gray-700 mb-1">Customer ID:</p>
                                  <p className="text-gray-600 font-mono text-xs">{item.customerId || 'N/A'}</p>
                                </div>
                                <div>
                                  <p className="font-medium text-gray-700 mb-1">Farmer ID:</p>
                                  <p className="text-gray-600 font-mono text-xs">{item.farmerId || 'N/A'}</p>
                                </div>
                                <div>
                                  <p className="font-medium text-gray-700 mb-1">Order ID:</p>
                                  <p className="text-gray-600 font-mono text-xs">{item.orderId || 'N/A'}</p>
                                </div>
                              </div>
                              
                              <div>
                                <p className="font-medium text-gray-700 mb-1">Comment:</p>
                                <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">{item.comment || 'No comment provided'}</p>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                  <p className="font-medium text-gray-700 mb-1">Rating:</p>
                                  <div className="flex items-center space-x-2">
                                    {getRatingStars(item.rating)}
                                    <span className="text-gray-600">({item.rating || 0}/5)</span>
                                  </div>
                                </div>
                                <div>
                                  <p className="font-medium text-gray-700 mb-1">Condition:</p>
                                  <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full border ${getConditionColor(item.condition)}`}>
                                    {item.condition || 'N/A'}
                                  </span>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                  <p className="font-medium text-gray-700 mb-1">Created At:</p>
                                  <p className="text-gray-600">{formatDate(item.createdAt)}</p>
                                </div>
                                <div>
                                  <p className="font-medium text-gray-700 mb-1">Updated At:</p>
                                  <p className="text-gray-600">{formatDate(item.updatedAt)}</p>
                                </div>
                              </div>

                              {item.orderId && orderMap[item.orderId] && (
                                <div>
                                  <p className="font-medium text-gray-700 mb-1">Order Details:</p>
                                  <div className="bg-gray-50 p-3 rounded-lg">
                                    <p className="text-xs text-gray-600">
                                      Order Number: {orderMap[item.orderId].orderNumber || item.orderId}
                                    </p>
                                    <p className="text-xs text-gray-600">
                                      Total: ₱{orderMap[item.orderId].orderSummary?.totalAmount?.toLocaleString() || '0'}
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-2 flex-shrink-0">
                      <button
                        onClick={(e) => handleDelete(item.id, e)}
                        className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete feedback"
                      >
                        <FiX className="w-4 h-4" />
                      </button>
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
            })
          )}
        </div>
      )}
    </div>
  )
}

export default OrderFeedback

