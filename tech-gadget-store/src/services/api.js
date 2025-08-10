// API configuration
const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'https://dummyjson.com',
  ENDPOINTS: {
    PRODUCTS: '/products',
    CATEGORIES: '/products/categories',
    SEARCH: '/products/search',
    PRODUCT_BY_ID: '/products'
  }
}

// Generic API error class
class ApiError extends Error {
  constructor(message, status, statusText) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.statusText = statusText
  }
}

// Generic fetch wrapper with error handling
async function apiRequest(url, options = {}) {
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  }

  try {
    console.log(`API Request: ${url}`)
    const response = await fetch(url, defaultOptions)
    
    if (!response.ok) {
      throw new ApiError(
        `HTTP Error: ${response.status} ${response.statusText}`,
        response.status,
        response.statusText
      )
    }

    const data = await response.json()
    console.log(`API Response for ${url}:`, data)
    return data
  } catch (error) {
    console.error(`API Error for ${url}:`, error)
    
    if (error instanceof ApiError) {
      throw error
    }
    
    // Network or other errors
    throw new ApiError(
      error.message || 'Network error occurred',
      0,
      'Network Error'
    )
  }
}

// Product API functions
export const productApi = {
  /**
   * Fetch all products with optional pagination
   * @param {Object} params - Query parameters
   * @param {number} params.limit - Number of products to fetch
   * @param {number} params.skip - Number of products to skip
   * @returns {Promise<Object>} Products data with pagination info
   */
  async getAllProducts({ limit = 30, skip = 0 } = {}) {
    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}?limit=${limit}&skip=${skip}`
    return await apiRequest(url)
  },

  /**
   * Fetch products by category
   * @param {string} category - Category name
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Products data
   */
  async getProductsByCategory(category, { limit = 30, skip = 0 } = {}) {
    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}/category/${category}?limit=${limit}&skip=${skip}`
    return await apiRequest(url)
  },

  /**
   * Search products by query
   * @param {string} query - Search query
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Search results
   */
  async searchProducts(query, { limit = 30, skip = 0 } = {}) {
    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SEARCH}?q=${encodeURIComponent(query)}&limit=${limit}&skip=${skip}`
    return await apiRequest(url)
  },

  /**
   * Fetch single product by ID
   * @param {number|string} id - Product ID
   * @returns {Promise<Object>} Product data
   */
  async getProductById(id) {
    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCT_BY_ID}/${id}`
    return await apiRequest(url)
  },

  /**
   * Fetch all categories
   * @returns {Promise<Array>} Array of category names
   */
  async getCategories() {
    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATEGORIES}`
    return await apiRequest(url)
  },

  /**
   * Fetch featured products (first 8 products for demo)
   * @returns {Promise<Object>} Featured products data
   */
  async getFeaturedProducts() {
    return await this.getAllProducts({ limit: 8, skip: 0 })
  }
}

// Mock authentication API (for demo purposes)
export const authApi = {
  /**
   * Mock login function
   * @param {string} username - Username
   * @param {string} password - Password
   * @returns {Promise<Object>} User data
   */
  async login(username, password) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Mock validation
    const validCredentials = [
      { username: 'demo', password: 'demo123', name: 'Demo User', email: 'demo@example.com' },
      { username: 'admin', password: 'admin123', name: 'Admin User', email: 'admin@example.com' },
      { username: 'user', password: 'user123', name: 'Regular User', email: 'user@example.com' }
    ]
    
    const user = validCredentials.find(
      cred => cred.username === username && cred.password === password
    )
    
    if (!user) {
      throw new ApiError('Invalid username or password', 401, 'Unauthorized')
    }
    
    // Return user data with mock token
    return {
      user: {
        id: Date.now(),
        username: user.username,
        name: user.name,
        email: user.email
      },
      token: `mock-jwt-token-${Date.now()}`,
      expiresIn: 24 * 60 * 60 * 1000 // 24 hours
    }
  },

  /**
   * Mock register function
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} User data
   */
  async register(userData) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Mock validation
    if (!userData.username || !userData.password || !userData.email) {
      throw new ApiError('All fields are required', 400, 'Bad Request')
    }
    
    if (userData.password.length < 6) {
      throw new ApiError('Password must be at least 6 characters', 400, 'Bad Request')
    }
    
    // Return mock user data
    return {
      user: {
        id: Date.now(),
        username: userData.username,
        name: userData.name || userData.username,
        email: userData.email
      },
      token: `mock-jwt-token-${Date.now()}`,
      expiresIn: 24 * 60 * 60 * 1000 // 24 hours
    }
  },

  /**
   * Mock logout function
   * @returns {Promise<void>}
   */
  async logout() {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    return { success: true }
  }
}

// Utility functions
export const apiUtils = {
  /**
   * Format price for display
   * @param {number} price - Price value
   * @param {string} currency - Currency code
   * @returns {string} Formatted price
   */
  formatPrice(price, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price)
  },

  /**
   * Calculate discounted price
   * @param {number} price - Original price
   * @param {number} discountPercentage - Discount percentage
   * @returns {number} Discounted price
   */
  calculateDiscountedPrice(price, discountPercentage) {
    return price - (price * discountPercentage / 100)
  },

  /**
   * Generate product image URL with fallback
   * @param {string} imageUrl - Original image URL
   * @param {string} fallback - Fallback image URL
   * @returns {string} Image URL
   */
  getProductImageUrl(imageUrl, fallback = 'https://via.placeholder.com/300x300/f3f4f6/6b7280?text=Product') {
    // Return the original URL if it exists and looks like a valid URL
    if (imageUrl && (imageUrl.startsWith('http') || imageUrl.startsWith('/'))) {
      return imageUrl
    }
    // Return fallback if no valid image URL
    return fallback
  },

  /**
   * Debounce function for search
   * @param {Function} func - Function to debounce
   * @param {number} delay - Delay in milliseconds
   * @returns {Function} Debounced function
   */
  debounce(func, delay) {
    let timeoutId
    return function (...args) {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => func.apply(this, args), delay)
    }
  },

  /**
   * Validate product data
   * @param {Object} product - Product object
   * @returns {boolean} Is valid product
   */
  isValidProduct(product) {
    return (
      product &&
      product.id &&
      product.title &&
      product.price &&
      typeof product.price === 'number' &&
      product.price > 0
    )
  },

  /**
   * Transform product data for consistency
   * @param {Object} product - Raw product data
   * @returns {Object} Transformed product data
   */
  transformProduct(product) {
    if (!this.isValidProduct(product)) {
      console.warn('Invalid product data:', product)
      return null
    }

    return {
      id: product.id,
      title: product.title,
      description: product.description || '',
      price: Number(product.price),
      discountPercentage: Number(product.discountPercentage) || 0,
      rating: Number(product.rating) || 0,
      stock: Number(product.stock) || 0,
      brand: product.brand || '',
      category: product.category || '',
      thumbnail: this.getProductImageUrl(product.thumbnail),
      images: Array.isArray(product.images) 
        ? product.images.map(img => this.getProductImageUrl(img))
        : [this.getProductImageUrl(product.thumbnail)],
      // Computed properties
      discountedPrice: this.calculateDiscountedPrice(product.price, product.discountPercentage || 0),
      isInStock: (product.stock || 0) > 0,
      formattedPrice: this.formatPrice(product.price),
      formattedDiscountedPrice: this.formatPrice(
        this.calculateDiscountedPrice(product.price, product.discountPercentage || 0)
      )
    }
  }
}

export default {
  productApi,
  authApi,
  apiUtils,
  ApiError
}
