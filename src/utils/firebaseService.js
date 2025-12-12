// Firebase service utilities to replace Express API
import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  Timestamp 
} from 'firebase/firestore'
import { db } from '../../firebase.js'

// Helper function to convert Firestore timestamps to plain objects
const convertTimestamps = (data) => {
  if (!data || typeof data !== 'object') return data
  
  const converted = { ...data }
  
  // Convert Firestore Timestamp objects
  if (converted.createdAt && converted.createdAt.toDate) {
    converted.createdAt = converted.createdAt
  }
  if (converted.updatedAt && converted.updatedAt.toDate) {
    converted.updatedAt = converted.updatedAt
  }
  
  return converted
}

// Helper function to format Firestore documents
const formatDocument = (docSnapshot) => {
  const data = docSnapshot.data()
  return {
    id: docSnapshot.id,
    ...convertTimestamps(data)
  }
}

// Products Service
export const productsService = {
  // Get all products
  async getAll() {
    try {
      const productsCollection = collection(db, 'products')
      const productsSnapshot = await getDocs(productsCollection)
      const products = productsSnapshot.docs.map(formatDocument)
      
      return {
        success: true,
        data: products,
        count: products.length
      }
    } catch (error) {
      console.error('Error fetching products:', error)
      throw new Error('Failed to fetch products: ' + error.message)
    }
  },

  // Get single product by ID
  async getById(id) {
    try {
      const productRef = doc(db, 'products', id)
      const productSnap = await getDoc(productRef)
      
      if (!productSnap.exists()) {
        throw new Error('Product not found')
      }
      
      return {
        success: true,
        data: formatDocument(productSnap)
      }
    } catch (error) {
      console.error('Error fetching product:', error)
      throw new Error('Failed to fetch product: ' + error.message)
    }
  },

  // Create a new product
  async create(productData) {
    try {
      if (!productData.name || !productData.price || !productData.farmerId) {
        throw new Error('Missing required fields: name, price, and farmerId are required')
      }
      
      const now = Timestamp.now()
      const newProduct = {
        name: productData.name,
        description: productData.description || '',
        category: productData.category || 'General',
        price: Number(productData.price),
        quantity: Number(productData.quantity) || 0,
        unit: productData.unit || 'pcs',
        farmerId: productData.farmerId,
        farmerName: productData.farmerName || '',
        image: productData.image || '',
        isAvailable: productData.isAvailable !== undefined ? productData.isAvailable : true,
        rating: Number(productData.rating) || 0,
        reviews: Number(productData.reviews) || 0,
        createdAt: now,
        updatedAt: now
      }
      
      const productsRef = collection(db, 'products')
      const newProductRef = doc(productsRef)
      
      await setDoc(newProductRef, newProduct)
      
      return {
        success: true,
        data: {
          id: newProductRef.id,
          ...convertTimestamps(newProduct)
        },
        message: 'Product created successfully'
      }
    } catch (error) {
      console.error('Error creating product:', error)
      throw new Error('Failed to create product: ' + error.message)
    }
  },

  // Update a product
  async update(id, productData) {
    try {
      const productRef = doc(db, 'products', id)
      const productSnap = await getDoc(productRef)
      
      if (!productSnap.exists()) {
        throw new Error('Product not found')
      }
      
      const updateData = {
        updatedAt: Timestamp.now()
      }
      
      if (productData.name !== undefined) updateData.name = productData.name
      if (productData.description !== undefined) updateData.description = productData.description
      if (productData.category !== undefined) updateData.category = productData.category
      if (productData.price !== undefined) updateData.price = Number(productData.price)
      if (productData.quantity !== undefined) updateData.quantity = Number(productData.quantity)
      if (productData.unit !== undefined) updateData.unit = productData.unit
      if (productData.farmerId !== undefined) updateData.farmerId = productData.farmerId
      if (productData.farmerName !== undefined) updateData.farmerName = productData.farmerName
      if (productData.image !== undefined) updateData.image = productData.image
      if (productData.isAvailable !== undefined) updateData.isAvailable = productData.isAvailable
      if (productData.rating !== undefined) updateData.rating = Number(productData.rating)
      if (productData.reviews !== undefined) updateData.reviews = Number(productData.reviews)
      
      await updateDoc(productRef, updateData)
      
      const updatedSnap = await getDoc(productRef)
      const updatedData = updatedSnap.data()
      
      return {
        success: true,
        data: {
          id: updatedSnap.id,
          ...convertTimestamps(updatedData)
        },
        message: 'Product updated successfully'
      }
    } catch (error) {
      console.error('Error updating product:', error)
      throw new Error('Failed to update product: ' + error.message)
    }
  },

  // Delete a product
  async delete(id) {
    try {
      const productRef = doc(db, 'products', id)
      const productSnap = await getDoc(productRef)
      
      if (!productSnap.exists()) {
        throw new Error('Product not found')
      }
      
      await deleteDoc(productRef)
      
      return {
        success: true,
        message: 'Product deleted successfully'
      }
    } catch (error) {
      console.error('Error deleting product:', error)
      throw new Error('Failed to delete product: ' + error.message)
    }
  }
}

// Users Service
export const usersService = {
  // Get all users
  async getAll() {
    try {
      const usersCollection = collection(db, 'users')
      const usersSnapshot = await getDocs(usersCollection)
      const users = usersSnapshot.docs.map(formatDocument)
      
      return {
        success: true,
        data: users,
        count: users.length
      }
    } catch (error) {
      console.error('Error fetching users:', error)
      throw new Error('Failed to fetch users: ' + error.message)
    }
  },

  // Get single user by ID
  async getById(id) {
    try {
      const userRef = doc(db, 'users', id)
      const userSnap = await getDoc(userRef)
      
      if (!userSnap.exists()) {
        throw new Error('User not found')
      }
      
      return {
        success: true,
        data: formatDocument(userSnap)
      }
    } catch (error) {
      console.error('Error fetching user:', error)
      throw new Error('Failed to fetch user: ' + error.message)
    }
  },

  // Create a new user
  async create(userData) {
    try {
      if (!userData.displayName || !userData.email) {
        throw new Error('Missing required fields: displayName and email are required')
      }
      
      const now = Timestamp.now()
      const newUser = {
        displayName: userData.displayName,
        email: userData.email,
        phoneNumber: userData.phoneNumber || '',
        role: userData.role || 'farmer',
        createdAt: now,
        updatedAt: now
      }
      
      const usersRef = collection(db, 'users')
      const newUserRef = doc(usersRef)
      
      await setDoc(newUserRef, newUser)
      
      return {
        success: true,
        data: {
          id: newUserRef.id,
          ...convertTimestamps(newUser)
        },
        message: 'User created successfully'
      }
    } catch (error) {
      console.error('Error creating user:', error)
      throw new Error('Failed to create user: ' + error.message)
    }
  },

  // Update a user
  async update(id, userData) {
    try {
      const userRef = doc(db, 'users', id)
      const userSnap = await getDoc(userRef)
      
      if (!userSnap.exists()) {
        throw new Error('User not found')
      }
      
      const updateData = {
        updatedAt: Timestamp.now()
      }
      
      if (userData.displayName !== undefined) updateData.displayName = userData.displayName
      if (userData.email !== undefined) updateData.email = userData.email
      if (userData.phoneNumber !== undefined) updateData.phoneNumber = userData.phoneNumber
      if (userData.role !== undefined) updateData.role = userData.role
      
      await updateDoc(userRef, updateData)
      
      const updatedSnap = await getDoc(userRef)
      const updatedData = updatedSnap.data()
      
      return {
        success: true,
        data: {
          id: updatedSnap.id,
          ...convertTimestamps(updatedData)
        },
        message: 'User updated successfully'
      }
    } catch (error) {
      console.error('Error updating user:', error)
      throw new Error('Failed to update user: ' + error.message)
    }
  },

  // Delete a user
  async delete(id) {
    try {
      const userRef = doc(db, 'users', id)
      const userSnap = await getDoc(userRef)
      
      if (!userSnap.exists()) {
        throw new Error('User not found')
      }
      
      await deleteDoc(userRef)
      
      return {
        success: true,
        message: 'User deleted successfully'
      }
    } catch (error) {
      console.error('Error deleting user:', error)
      throw new Error('Failed to delete user: ' + error.message)
    }
  }
}

// Orders Service
export const ordersService = {
  // Get all orders
  async getAll() {
    try {
      const ordersCollection = collection(db, 'orders')
      const ordersSnapshot = await getDocs(ordersCollection)
      const orders = ordersSnapshot.docs.map(formatDocument)
      
      return {
        success: true,
        data: orders,
        count: orders.length
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      throw new Error('Failed to fetch orders: ' + error.message)
    }
  },

  // Get single order by ID
  async getById(id) {
    try {
      const orderRef = doc(db, 'orders', id)
      const orderSnap = await getDoc(orderRef)
      
      if (!orderSnap.exists()) {
        throw new Error('Order not found')
      }
      
      return {
        success: true,
        data: formatDocument(orderSnap)
      }
    } catch (error) {
      console.error('Error fetching order:', error)
      throw new Error('Failed to fetch order: ' + error.message)
    }
  }
}

