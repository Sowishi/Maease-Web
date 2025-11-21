import express from 'express'
import cors from 'cors'
import { collection, getDocs } from 'firebase/firestore'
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

// Get single product by ID
app.get('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params
    const productsCollection = collection(db, 'products')
    const productsSnapshot = await getDocs(productsCollection)
    const productDoc = productsSnapshot.docs.find(doc => doc.id === id)
    
    if (!productDoc) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      })
    }
    
    const productData = productDoc.data()
    res.json({
      success: true,
      data: {
        id: productDoc.id,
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

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`)
  console.log(`📦 Products API: http://localhost:${PORT}/api/products`)
})

