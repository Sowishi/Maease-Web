// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export const API_ENDPOINTS = {
  ORDERS: `${API_BASE_URL}/api/orders`,
  USERS: `${API_BASE_URL}/api/users`,
  UPDATE_USER: (id) => `${API_BASE_URL}/api/users/update/${id}`,
  DELETE_USER: (id) => `${API_BASE_URL}/api/users/delete/${id}`,
  PRODUCTS: `${API_BASE_URL}/api/products`,
  PRODUCT_BY_ID: (id) => `${API_BASE_URL}/api/products/${id}`,
  UPDATE_PRODUCT: (id) => `${API_BASE_URL}/api/products/update/${id}`,
  DELETE_PRODUCT: (id) => `${API_BASE_URL}/api/products/delete/${id}`,
  HEALTH: `${API_BASE_URL}/api/health`
}

