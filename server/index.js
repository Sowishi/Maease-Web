import express from 'express'
import cors from 'cors'
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, getDoc, Timestamp } from 'firebase/firestore'
import { db } from '../firebase.js'

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' })
})

// Helper function to convert Firestore timestamps to ISO strings
const convertTimestamps = (data) => {
  if (!data || typeof data !== 'object') return data
  
  const converted = { ...data }
  
  // Convert Firestore Timestamp objects
  if (converted.createdAt && converted.createdAt.toDate) {
    converted.createdAt = converted.createdAt.toDate().toISOString()
  }
  if (converted.updatedAt && converted.updatedAt.toDate) {
    converted.updatedAt = converted.updatedAt.toDate().toISOString()
  }
  
  return converted
}

// Get all orders
app.get('/api/orders', async (req, res) => {
  try {
    const ordersCollection = collection(db, 'orders')
    const ordersSnapshot = await getDocs(ordersCollection)
    const orders = ordersSnapshot.docs.map(doc => {
      const data = doc.data()
      return {
        id: doc.id,
        ...convertTimestamps(data)
      }
    })
    
    res.json({
      success: true,
      data: orders,
      count: orders.length
    })
  } catch (error) {
    console.error('Error fetching orders:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch orders',
      message: error.message
    })
  }
})

// Get all users
app.get('/api/users', async (req, res) => {
  try {
    const usersCollection = collection(db, 'users')
    const usersSnapshot = await getDocs(usersCollection)
    const users = usersSnapshot.docs.map(doc => {
      const data = doc.data()
      return {
        id: doc.id,
        ...convertTimestamps(data)
      }
    })
    
    res.json({
      success: true,
      data: users,
      count: users.length
    })
  } catch (error) {
    console.error('Error fetching users:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch users',
      message: error.message
    })
  }
})

// Create a new user
app.post('/api/users', async (req, res) => {
  try {
    const userData = req.body
    const now = Timestamp.now()
    
    // Validate required fields
    if (!userData.displayName || !userData.email) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: displayName and email are required'
      })
    }
    
    // Create user document with timestamps
    const newUser = {
      displayName: userData.displayName,
      email: userData.email,
      phoneNumber: userData.phoneNumber || '',
      role: userData.role || 'farmer',
      createdAt: now,
      updatedAt: now
    }
    
    // Generate a new document reference
    const usersRef = collection(db, 'users')
    const newUserRef = doc(usersRef)
    
    await setDoc(newUserRef, newUser)
    
    res.status(201).json({
      success: true,
      data: {
        id: newUserRef.id,
        ...convertTimestamps(newUser)
      },
      message: 'User created successfully'
    })
  } catch (error) {
    console.error('Error creating user:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to create user',
      message: error.message
    })
  }
})

// Update a user
app.post('/api/users/update/:id', async (req, res) => {
  try {
    const { id } = req.params
    const userData = req.body
    
    const userRef = doc(db, 'users', id)
    const userSnap = await getDoc(userRef)
    
    if (!userSnap.exists()) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      })
    }
    
    // Prepare update data
    const updateData = {
      updatedAt: Timestamp.now()
    }
    
    // Only update fields that are provided
    if (userData.displayName !== undefined) updateData.displayName = userData.displayName
    if (userData.email !== undefined) updateData.email = userData.email
    if (userData.phoneNumber !== undefined) updateData.phoneNumber = userData.phoneNumber
    if (userData.role !== undefined) updateData.role = userData.role
    
    await updateDoc(userRef, updateData)
    
    // Fetch updated user
    const updatedSnap = await getDoc(userRef)
    const updatedData = updatedSnap.data()
    
    res.json({
      success: true,
      data: {
        id: updatedSnap.id,
        ...convertTimestamps(updatedData)
      },
      message: 'User updated successfully'
    })
  } catch (error) {
    console.error('Error updating user:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to update user',
      message: error.message
    })
  }
})

// Delete a user
app.post('/api/users/delete/:id', async (req, res) => {
  try {
    const { id } = req.params
    const userRef = doc(db, 'users', id)
    const userSnap = await getDoc(userRef)
    
    if (!userSnap.exists()) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      })
    }
    
    await deleteDoc(userRef)
    
    res.json({
      success: true,
      message: 'User deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting user:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to delete user',
      message: error.message
    })
  }
})

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    const productsCollection = collection(db, 'products')
    const productsSnapshot = await getDocs(productsCollection)
    const products = productsSnapshot.docs.map(doc => {
      const data = doc.data()
      return {
        id: doc.id,
        ...convertTimestamps(data)
      }
    })
    
    res.json({
      success: true,
      data: products,
      count: products.length
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch products',
      message: error.message
    })
  }
})

// Update a product - must be before /api/products/:id to avoid route conflicts
app.post('/api/products/update/:id', async (req, res) => {
  try {
    const { id } = req.params
    const productData = req.body
    
    const productRef = doc(db, 'products', id)
    const productSnap = await getDoc(productRef)
    
    if (!productSnap.exists()) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      })
    }
    
    // Prepare update data
    const updateData = {
      updatedAt: Timestamp.now()
    }
    
    // Only update fields that are provided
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
    
    // Fetch updated product
    const updatedSnap = await getDoc(productRef)
    const updatedData = updatedSnap.data()
    
    res.json({
      success: true,
      data: {
        id: updatedSnap.id,
        ...convertTimestamps(updatedData)
      },
      message: 'Product updated successfully'
    })
  } catch (error) {
    console.error('Error updating product:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to update product',
      message: error.message
    })
  }
})

// Delete a product - must be before /api/products/:id to avoid route conflicts
app.post('/api/products/delete/:id', async (req, res) => {
  try {
    const { id } = req.params
    console.log('Delete request received for product ID:', id)
    
    const productRef = doc(db, 'products', id)
    const productSnap = await getDoc(productRef)
    
    if (!productSnap.exists()) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      })
    }
    
    await deleteDoc(productRef)
    
    res.json({
      success: true,
      message: 'Product deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting product:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to delete product',
      message: error.message
    })
  }
})

// Get single product by ID - must be after specific routes
app.get('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params
    const productRef = doc(db, 'products', id)
    const productSnap = await getDoc(productRef)
    
    if (!productSnap.exists()) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      })
    }
    
    const productData = productSnap.data()
    res.json({
      success: true,
      data: {
        id: productSnap.id,
        ...convertTimestamps(productData)
      }
    })
  } catch (error) {
    console.error('Error fetching product:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch product',
      message: error.message
    })
  }
})

// Create a new product
app.post('/api/products', async (req, res) => {
  try {
    const productData = req.body
    const now = Timestamp.now()
    
    // Validate required fields
    if (!productData.name || !productData.price || !productData.farmerId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: name, price, and farmerId are required'
      })
    }
    
    // Create product document with timestamps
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
    
    // Generate a new document reference
    const productsRef = collection(db, 'products')
    const newProductRef = doc(productsRef)
    
    await setDoc(newProductRef, newProduct)
    
    res.status(201).json({
      success: true,
      data: {
        id: newProductRef.id,
        ...convertTimestamps(newProduct)
      },
      message: 'Product created successfully'
    })
  } catch (error) {
    console.error('Error creating product:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to create product',
      message: error.message
    })
  }
})


// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`)
  console.log(`📦 Products API: http://localhost:${PORT}/api/products`)
})

