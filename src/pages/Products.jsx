import { useState, useEffect } from 'react'
import { API_ENDPOINTS } from '../config/api.js'

function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const response = await fetch(API_ENDPOINTS.PRODUCTS)
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const result = await response.json()
        
        if (result.success) {
          setProducts(result.data || [])
          setError(null)
        } else {
          throw new Error(result.error || 'Failed to fetch products')
        }
      } catch (err) {
        console.error('Error fetching products:', err)
        setError(err.message || 'Failed to fetch products. Please make sure the server is running.')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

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

  if (loading) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Products</h1>
          <button className="bg-gradient-to-r from-orange-400 to-amber-500 text-white px-6 py-2 rounded-lg hover:from-orange-500 hover:to-amber-600 transition-all duration-200 shadow-md">
            + Add Product
          </button>
        </div>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading products...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Products</h1>
          <button className="bg-gradient-to-r from-orange-400 to-amber-500 text-white px-6 py-2 rounded-lg hover:from-orange-500 hover:to-amber-600 transition-all duration-200 shadow-md">
            + Add Product
          </button>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Products ({products.length})</h1>
        <button className="bg-gradient-to-r from-orange-400 to-amber-500 text-white px-6 py-2 rounded-lg hover:from-orange-500 hover:to-amber-600 transition-all duration-200 shadow-md">
          + Add Product
        </button>
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <span className="text-6xl mb-4 block">📦</span>
          <p className="text-gray-600 text-lg">No products found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              <div className="h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
                {product.image ? (
                  <img 
                    src={product.image} 
                    alt={product.name || 'Product'} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.nextSibling.style.display = 'flex'
                    }}
                  />
                ) : null}
                <div className={`w-full h-full flex items-center justify-center ${product.image ? 'hidden' : ''}`}>
                  <span className="text-6xl">🌽</span>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-800 mb-1">{product.name || 'Unnamed Product'}</h3>
                    <p className="text-sm text-gray-500 mb-2">by {product.farmerName || 'Unknown Farmer'}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    product.isAvailable 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {product.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description || 'No description'}</p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Category:</span>
                    <span className="font-medium text-gray-800">{product.category || 'General'}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Price:</span>
                    <span className="font-bold text-orange-600 text-lg">₱{product.price?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Quantity:</span>
                    <span className="font-medium text-gray-800">{product.quantity || 0} {product.unit || 'pcs'}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Rating:</span>
                    <span className="font-medium text-gray-800">
                      ⭐ {product.rating || 0} ({product.reviews || 0} reviews)
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-xs text-gray-500">
                    <p>Updated: {formatDate(product.updatedAt)}</p>
                  </div>
                  <div className="space-x-2">
                    <button className="px-4 py-2 bg-orange-100 text-orange-600 rounded-lg hover:bg-orange-200 transition-colors text-sm">
                      Edit
                    </button>
                    <button className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors text-sm">
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Products

