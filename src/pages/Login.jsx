import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import logoMaease from '../assets/logo-maease.jpg'

function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    
    // Validate credentials
    const result = login(formData.email, formData.password)
    
    setTimeout(() => {
      setIsLoading(false)
      if (result.success) {
        navigate('/dashboard')
      } else {
        setError(result.error || 'Invalid email or password')
      }
    }, 500)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-100 via-orange-100 to-amber-100 flex items-center justify-center p-4">
      {/* Floating corn elements */}
      <div className="absolute top-10 left-10 animate-bounce">
        <div className="text-4xl">🌽</div>
      </div>
      <div className="absolute top-20 right-20 animate-pulse">
        <div className="text-3xl">🌽</div>
      </div>
      <div className="absolute bottom-20 left-20 animate-bounce" style={{ animationDelay: '1s' }}>
        <div className="text-3xl">🌽</div>
      </div>
      <div className="absolute bottom-10 right-10 animate-pulse" style={{ animationDelay: '0.5s' }}>
        <div className="text-4xl">🌽</div>
      </div>

      {/* Main login card */}
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md transform hover:scale-105 transition-transform duration-300 relative">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mb-4 flex justify-center">
            <img 
              src={logoMaease} 
              alt="MaEase Logo" 
              className="w-24 h-24 object-contain rounded-full shadow-lg border-4 border-orange-200 hover:border-orange-400 transition-colors duration-300"
            />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            MaEase Admin
          </h1>
          <p className="text-orange-600 font-medium">
            Login to your account.
          </p>
          <div className="flex justify-center space-x-2 mt-3">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border-2 border-orange-200 rounded-xl focus:border-orange-400 focus:ring-4 focus:ring-orange-100 transition-all duration-300 outline-none"
                placeholder="admin@maease.com"
              />
              <div className="absolute right-3 top-3 text-orange-400">📧</div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border-2 border-orange-200 rounded-xl focus:border-orange-400 focus:ring-4 focus:ring-orange-100 transition-all duration-300 outline-none"
                placeholder="••••••••"
              />
              <div className="absolute right-3 top-3 text-orange-400">🔒</div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 text-orange-500 rounded focus:ring-orange-400" />
              <span className="text-sm text-gray-600">Remember me</span>
            </label>
            <a href="#" className="text-sm text-orange-500 hover:text-orange-600 font-medium transition-colors">
              Forgot password?
            </a>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-orange-400 to-amber-500 text-white font-bold py-3 px-6 rounded-xl hover:from-orange-500 hover:to-amber-600 transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Logging in...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <span>Login to Admin</span>
              </div>
            )}
          </button>
        </form>

        {/* Decorative elements */}
        <div className="absolute -top-4 -left-4 w-8 h-8 bg-yellow-300 rounded-full opacity-60"></div>
        <div className="absolute -bottom-4 -right-4 w-6 h-6 bg-orange-300 rounded-full opacity-60"></div>
      </div>

      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, #f59e0b 2px, transparent 2px)`,
          backgroundSize: '50px 50px'
        }}></div>
      </div>
    </div>
  )
}

export default Login

