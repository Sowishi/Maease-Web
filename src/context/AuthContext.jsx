import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in from localStorage
    const authStatus = localStorage.getItem('isAuthenticated')
    if (authStatus === 'true') {
      setIsAuthenticated(true)
    }
    setIsLoading(false)
  }, [])

  const login = (email, password) => {
    // Get stored password or use default
    const storedPassword = localStorage.getItem('adminPassword') || 'admin123'
    
    if (email === 'admin@maease.com' && password === storedPassword) {
      setIsAuthenticated(true)
      localStorage.setItem('isAuthenticated', 'true')
      return { success: true }
    } else {
      return { success: false, error: 'Invalid email or password' }
    }
  }

  const logout = () => {
    setIsAuthenticated(false)
    localStorage.removeItem('isAuthenticated')
  }

  const changePassword = (currentPassword, newPassword) => {
    const storedPassword = localStorage.getItem('adminPassword') || 'admin123'
    
    if (currentPassword !== storedPassword) {
      return { success: false, error: 'Current password is incorrect' }
    }
    
    if (newPassword.length < 6) {
      return { success: false, error: 'New password must be at least 6 characters' }
    }
    
    localStorage.setItem('adminPassword', newPassword)
    return { success: true }
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, login, logout, changePassword }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

