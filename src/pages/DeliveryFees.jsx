import { useState, useEffect, useCallback } from 'react'
import { deliveryFeesService } from '../utils/firebaseService.js'
import { FiTruck, FiEdit2, FiSave, FiX } from 'react-icons/fi'

function DeliveryFees() {
  const [deliveryFees, setDeliveryFees] = useState({
    luzon: 50,
    visayas: 80,
    mindanao: 100
  })
  const [editingFees, setEditingFees] = useState({
    luzon: 50,
    visayas: 80,
    mindanao: 100
  })
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const fetchDeliveryFees = useCallback(async () => {
    try {
      setLoading(true)
      const result = await deliveryFeesService.get()
      
      if (result.success) {
        const fees = result.data || {
          luzon: 50,
          visayas: 80,
          mindanao: 100
        }
        setDeliveryFees(fees)
        setEditingFees(fees)
        setError(null)
      } else {
        throw new Error('Failed to fetch delivery fees')
      }
    } catch (err) {
      console.error('Error fetching delivery fees:', err)
      setError(err.message || 'Failed to fetch delivery fees')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDeliveryFees()
  }, [fetchDeliveryFees])

  const handleEdit = () => {
    setEditingFees({ ...deliveryFees })
    setIsEditing(true)
    setError(null)
    setSuccess(false)
  }

  const handleCancel = () => {
    setEditingFees({ ...deliveryFees })
    setIsEditing(false)
    setError(null)
    setSuccess(false)
  }

  const handleChange = (region, value) => {
    const numValue = parseFloat(value) || 0
    if (numValue < 0) return
    
    setEditingFees(prev => ({
      ...prev,
      [region]: numValue
    }))
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      setError(null)
      setSuccess(false)

      // Validate that all fees are positive numbers
      if (editingFees.luzon < 0 || editingFees.visayas < 0 || editingFees.mindanao < 0) {
        setError('Delivery fees must be positive numbers')
        return
      }

      const result = await deliveryFeesService.update(editingFees)
      
      if (result.success) {
        setDeliveryFees({ ...editingFees })
        setIsEditing(false)
        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
      } else {
        throw new Error('Failed to update delivery fees')
      }
    } catch (err) {
      console.error('Error saving delivery fees:', err)
      setError(err.message || 'Failed to save delivery fees')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Delivery Fees</h1>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 text-sm">Loading delivery fees...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error && !isEditing) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Delivery Fees</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600 text-sm">{error}</p>
          <button
            onClick={fetchDeliveryFees}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  const regions = [
    { key: 'luzon', label: 'Luzon', description: 'Northern and Central Philippines' },
    { key: 'visayas', label: 'Visayas', description: 'Central Philippines Islands' },
    { key: 'mindanao', label: 'Mindanao', description: 'Southern Philippines' }
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Delivery Fees</h1>
        <p className="text-gray-600 text-sm">Manage delivery fees for different regions in the Philippines</p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-600 text-sm">Delivery fees updated successfully!</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <FiTruck className="w-6 h-6 text-yellow-600" />
            <h2 className="text-xl font-semibold text-gray-900">Regional Delivery Fees</h2>
          </div>
          {!isEditing ? (
            <button
              onClick={handleEdit}
              className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors flex items-center space-x-2 shadow-sm"
            >
              <FiEdit2 className="w-4 h-4" />
              <span>Edit Fees</span>
            </button>
          ) : (
            <div className="flex items-center space-x-2">
              <button
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center space-x-2"
              >
                <FiX className="w-4 h-4" />
                <span>Cancel</span>
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors flex items-center space-x-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiSave className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {regions.map((region) => (
            <div
              key={region.key}
              className="border-2 border-gray-200 rounded-lg p-6 hover:border-yellow-300 transition-colors"
            >
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{region.label}</h3>
                <p className="text-xs text-gray-500">{region.description}</p>
              </div>
              
              {isEditing ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Fee (₱)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">₱</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editingFees[region.key]}
                      onChange={(e) => handleChange(region.key, e.target.value)}
                      className="w-full pl-8 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all outline-none text-lg font-semibold"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Delivery Fee</p>
                  <p className="text-3xl font-bold text-yellow-600">
                    ₱{deliveryFees[region.key]?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {!isEditing && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> These delivery fees will be applied to all orders based on the delivery region. 
                Click "Edit Fees" to update the rates.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DeliveryFees

