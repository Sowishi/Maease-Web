// Firebase service utilities to replace Express API
import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  Timestamp,
  query,
  where,
  orderBy,
  onSnapshot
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
  },

  // Delete order by ID
  async delete(id) {
    try {
      const orderRef = doc(db, 'orders', id)
      const orderSnap = await getDoc(orderRef)
      
      if (!orderSnap.exists()) {
        throw new Error('Order not found')
      }
      
      await deleteDoc(orderRef)
      
      return {
        success: true,
        message: 'Order deleted successfully'
      }
    } catch (error) {
      console.error('Error deleting order:', error)
      throw new Error('Failed to delete order: ' + error.message)
    }
  }
}

// Notifications Service
export const notificationsService = {
  // Helper function to filter out message type notifications
  filterNonMessageNotifications(notifications) {
    return notifications.filter(notification => notification.type !== 'message')
  },

  // Get all notifications (for admin) - excludes message type
  async getAll() {
    try {
      const notificationsCollection = collection(db, 'notifications')
      const notificationsQuery = query(
        notificationsCollection,
        orderBy('createdAt', 'desc')
      )
      const notificationsSnapshot = await getDocs(notificationsQuery)
      const allNotifications = notificationsSnapshot.docs.map(formatDocument)
      
      // Filter out message type notifications
      const notifications = this.filterNonMessageNotifications(allNotifications)
      
      return {
        success: true,
        data: notifications,
        count: notifications.length
      }
    } catch (error) {
      console.error('Error fetching notifications:', error)
      throw new Error('Failed to fetch notifications: ' + error.message)
    }
  },

  // Get unread notifications count (excludes message type)
  async getUnreadCount() {
    try {
      const notificationsCollection = collection(db, 'notifications')
      const unreadQuery = query(
        notificationsCollection,
        where('isRead', '==', false)
      )
      const unreadSnapshot = await getDocs(unreadQuery)
      const allUnread = unreadSnapshot.docs.map(formatDocument)
      
      // Filter out message type notifications
      const unreadNotifications = this.filterNonMessageNotifications(allUnread)
      
      return {
        success: true,
        count: unreadNotifications.length
      }
    } catch (error) {
      console.error('Error fetching unread count:', error)
      throw new Error('Failed to fetch unread count: ' + error.message)
    }
  },

  // Mark notification as read
  async markAsRead(notificationId) {
    try {
      const notificationRef = doc(db, 'notifications', notificationId)
      await updateDoc(notificationRef, {
        isRead: true
      })
      
      return {
        success: true,
        message: 'Notification marked as read'
      }
    } catch (error) {
      console.error('Error marking notification as read:', error)
      throw new Error('Failed to mark notification as read: ' + error.message)
    }
  },

  // Mark all notifications as read (excludes message type)
  async markAllAsRead() {
    try {
      const notificationsCollection = collection(db, 'notifications')
      const unreadQuery = query(
        notificationsCollection,
        where('isRead', '==', false)
      )
      const unreadSnapshot = await getDocs(unreadQuery)
      const allUnread = unreadSnapshot.docs.map(formatDocument)
      
      // Filter out message type notifications
      const unreadNotifications = this.filterNonMessageNotifications(allUnread)
      
      const updatePromises = unreadNotifications.map(notification => {
        const notificationRef = doc(db, 'notifications', notification.id)
        return updateDoc(notificationRef, { isRead: true })
      })
      
      await Promise.all(updatePromises)
      
      return {
        success: true,
        message: 'All notifications marked as read'
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error)
      throw new Error('Failed to mark all notifications as read: ' + error.message)
    }
  },

  // Subscribe to notifications (real-time updates) - excludes message type
  subscribeToNotifications(callback) {
    try {
      const notificationsCollection = collection(db, 'notifications')
      const notificationsQuery = query(
        notificationsCollection,
        orderBy('createdAt', 'desc')
      )
      
      return onSnapshot(notificationsQuery, (snapshot) => {
        const allNotifications = snapshot.docs.map(formatDocument)
        // Filter out message type notifications
        const notifications = this.filterNonMessageNotifications(allNotifications)
        callback({
          success: true,
          data: notifications,
          count: notifications.length
        })
      }, (error) => {
        console.error('Error in notifications subscription:', error)
        callback({
          success: false,
          error: error.message
        })
      })
    } catch (error) {
      console.error('Error setting up notifications subscription:', error)
      throw new Error('Failed to subscribe to notifications: ' + error.message)
    }
  },

  // Subscribe to unread count (real-time updates) - excludes message type
  subscribeToUnreadCount(callback) {
    try {
      const notificationsCollection = collection(db, 'notifications')
      const unreadQuery = query(
        notificationsCollection,
        where('isRead', '==', false)
      )
      
      return onSnapshot(unreadQuery, (snapshot) => {
        const allUnread = snapshot.docs.map(formatDocument)
        // Filter out message type notifications
        const unreadNotifications = this.filterNonMessageNotifications(allUnread)
        callback({
          success: true,
          count: unreadNotifications.length
        })
      }, (error) => {
        console.error('Error in unread count subscription:', error)
        callback({
          success: false,
          error: error.message
        })
      })
    } catch (error) {
      console.error('Error setting up unread count subscription:', error)
      throw new Error('Failed to subscribe to unread count: ' + error.message)
    }
  }
}

// Delivery Fees Service
export const deliveryFeesService = {
  // Get delivery fees (single document)
  async get() {
    try {
      const deliveryFeesRef = doc(db, 'settings', 'deliveryFees')
      const deliveryFeesSnap = await getDoc(deliveryFeesRef)
      
      if (deliveryFeesSnap.exists()) {
        return {
          success: true,
          data: deliveryFeesSnap.data()
        }
      } else {
        // Return default values if document doesn't exist
        const defaultFees = {
          luzon: 50,
          visayas: 80,
          mindanao: 100
        }
        // Create the document with default values
        await setDoc(deliveryFeesRef, {
          ...defaultFees,
          updatedAt: Timestamp.now()
        })
        return {
          success: true,
          data: defaultFees
        }
      }
    } catch (error) {
      console.error('Error fetching delivery fees:', error)
      throw new Error('Failed to fetch delivery fees: ' + error.message)
    }
  },

  // Update delivery fees
  async update(feesData) {
    try {
      if (!feesData.luzon || !feesData.visayas || !feesData.mindanao) {
        throw new Error('All delivery fees are required')
      }

      const deliveryFeesRef = doc(db, 'settings', 'deliveryFees')
      const updatedData = {
        luzon: Number(feesData.luzon),
        visayas: Number(feesData.visayas),
        mindanao: Number(feesData.mindanao),
        updatedAt: Timestamp.now()
      }

      await setDoc(deliveryFeesRef, updatedData, { merge: true })
      
      return {
        success: true,
        data: updatedData,
        message: 'Delivery fees updated successfully'
      }
    } catch (error) {
      console.error('Error updating delivery fees:', error)
      throw new Error('Failed to update delivery fees: ' + error.message)
    }
  }
}

// Order Feedback Service
export const orderFeedbackService = {
  // Get all order feedback
  async getAll() {
    try {
      const feedbackCollection = collection(db, 'orderFeedback')
      const feedbackQuery = query(
        feedbackCollection,
        orderBy('createdAt', 'desc')
      )
      const feedbackSnapshot = await getDocs(feedbackQuery)
      const feedback = feedbackSnapshot.docs.map(formatDocument)
      
      return {
        success: true,
        data: feedback,
        count: feedback.length
      }
    } catch (error) {
      console.error('Error fetching order feedback:', error)
      throw new Error('Failed to fetch order feedback: ' + error.message)
    }
  },

  // Get single feedback by ID
  async getById(id) {
    try {
      const feedbackRef = doc(db, 'orderFeedback', id)
      const feedbackSnap = await getDoc(feedbackRef)
      
      if (!feedbackSnap.exists()) {
        throw new Error('Feedback not found')
      }
      
      return {
        success: true,
        data: formatDocument(feedbackSnap)
      }
    } catch (error) {
      console.error('Error fetching feedback:', error)
      throw new Error('Failed to fetch feedback: ' + error.message)
    }
  },

  // Delete feedback by ID
  async delete(id) {
    try {
      const feedbackRef = doc(db, 'orderFeedback', id)
      const feedbackSnap = await getDoc(feedbackRef)
      
      if (!feedbackSnap.exists()) {
        throw new Error('Feedback not found')
      }
      
      await deleteDoc(feedbackRef)
      
      return {
        success: true,
        message: 'Feedback deleted successfully'
      }
    } catch (error) {
      console.error('Error deleting feedback:', error)
      throw new Error('Failed to delete feedback: ' + error.message)
    }
  }
}

