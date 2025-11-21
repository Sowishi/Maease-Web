import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Settings() {
  const { changePassword, logout } = useAuth()
  const navigate = useNavigate()
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [passwordError, setPasswordError] = useState(null)
  const [passwordSuccess, setPasswordSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handlePasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }))
    setPasswordError(null)
    setPasswordSuccess(false)
  }

  const handlePasswordSubmit = (e) => {
    e.preventDefault()
    setPasswordError(null)
    setPasswordSuccess(false)

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match')
      return
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters long')
      return
    }

    setIsLoading(true)
    const result = changePassword(passwordData.currentPassword, passwordData.newPassword)
    
    setTimeout(() => {
      setIsLoading(false)
      if (result.success) {
        setPasswordSuccess(true)
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        })
        setTimeout(() => {
          setPasswordSuccess(false)
        }, 2000)
      } else {
        setPasswordError(result.error)
      }
    }, 500)
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Settings</h1>
      <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Change Password</h2>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {passwordError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{passwordError}</p>
            </div>
          )}
          {passwordSuccess && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-green-600 text-sm">Password changed successfully!</p>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
            <input
              type="password"
              name="currentPassword"
              value={passwordData.currentPassword}
              onChange={handlePasswordChange}
              required
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-orange-400 focus:ring-4 focus:ring-orange-100 transition-all duration-200 outline-none"
              placeholder="Enter current password"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
            <input
              type="password"
              name="newPassword"
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
              required
              minLength={6}
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-orange-400 focus:ring-4 focus:ring-orange-100 transition-all duration-200 outline-none"
              placeholder="Enter new password (min 6 characters)"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={passwordData.confirmPassword}
              onChange={handlePasswordChange}
              required
              minLength={6}
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-orange-400 focus:ring-4 focus:ring-orange-100 transition-all duration-200 outline-none"
              placeholder="Confirm new password"
            />
          </div>
          <div className="flex items-center space-x-4">
            <button
              type="submit"
              disabled={isLoading}
              className="bg-gradient-to-r from-orange-400 to-amber-500 text-white px-6 py-2 rounded-lg hover:from-orange-500 hover:to-amber-600 transition-all duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Changing...' : 'Change Password'}
            </button>
          </div>
        </form>
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mt-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Account</h2>
        <button
          onClick={() => {
            if (window.confirm('Are you sure you want to logout?')) {
              logout()
              navigate('/login')
            }
          }}
          className="w-full bg-red-100 text-red-600 px-6 py-3 rounded-lg hover:bg-red-200 transition-colors text-left font-medium"
        >
          Logout
        </button>
      </div>
    </div>
  )
}

export default Settings

