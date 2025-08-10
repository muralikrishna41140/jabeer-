import { defineStore } from 'pinia'
import { apiUtils } from '../services/api.js'

export const useCartStore = defineStore('cart', {
  state: () => ({
    // Cart items
    items: [],
    
    // Loading states
    isLoading: false,
    isUpdating: false,
    
    // Error states
    error: null,
    
    // Checkout state
    isCheckingOut: false,
    checkoutError: null,
    
    // Cart metadata
    lastUpdated: null,
    
    // Wishlist
    wishlist: []
  }),

  getters: {
    /**
     * Get total number of items in cart
     */
    totalItems: (state) => {
      return state.items.reduce((total, item) => total + item.quantity, 0)
    },

    /**
     * Get total price of all items in cart
     */
    totalPrice: (state) => {
      return state.items.reduce((total, item) => {
        const price = item.product.discountedPrice || item.product.price
        return total + (price * item.quantity)
      }, 0)
    },

    /**
     * Get formatted total price
     */
    formattedTotalPrice: (state) => {
      return apiUtils.formatPrice(state.totalPrice)
    },

    /**
     * Get total savings (discount amount)
     */
    totalSavings: (state) => {
      return state.items.reduce((total, item) => {
        if (item.product.discountPercentage > 0) {
          const originalPrice = item.product.price
          const discountedPrice = item.product.discountedPrice
          const savings = (originalPrice - discountedPrice) * item.quantity
          return total + savings
        }
        return total
      }, 0)
    },

    /**
     * Get formatted total savings
     */
    formattedTotalSavings: (state) => {
      return apiUtils.formatPrice(state.totalSavings)
    },

    /**
     * Check if cart is empty
     */
    isEmpty: (state) => state.items.length === 0,

    /**
     * Check if cart has items
     */
    hasItems: (state) => state.items.length > 0,

    /**
     * Get cart item by product ID
     */
    getCartItem: (state) => (productId) => {
      return state.items.find(item => item.product.id === productId)
    },

    /**
     * Check if product is in cart
     */
    isInCart: (state) => (productId) => {
      return state.items.some(item => item.product.id === productId)
    },

    /**
     * Get quantity of specific product in cart
     */
    getProductQuantity: (state) => (productId) => {
      const item = state.items.find(item => item.product.id === productId)
      return item ? item.quantity : 0
    },

    /**
     * Get cart summary for checkout
     */
    cartSummary: (state) => ({
      items: state.items.map(item => ({
        id: item.product.id,
        title: item.product.title,
        price: item.product.price,
        discountedPrice: item.product.discountedPrice,
        quantity: item.quantity,
        total: (item.product.discountedPrice || item.product.price) * item.quantity
      })),
      totalItems: state.totalItems,
      totalPrice: state.totalPrice,
      totalSavings: state.totalSavings,
      formattedTotalPrice: state.formattedTotalPrice
    }),

    /**
     * Get wishlist item count
     */
    wishlistCount: (state) => state.wishlist.length,

    /**
     * Check if product is in wishlist
     */
    isInWishlist: (state) => (productId) => {
      return state.wishlist.some(item => item.id === productId)
    }
  },

  actions: {
    /**
     * Initialize cart from localStorage
     */
    initializeCart() {
      try {
        const savedCart = localStorage.getItem('cart')
        const savedWishlist = localStorage.getItem('wishlist')
        
        if (savedCart) {
          const cartData = JSON.parse(savedCart)
          this.items = cartData.items || []
          this.lastUpdated = cartData.lastUpdated || null
          console.log(`Cart restored with ${this.items.length} items`)
        }
        
        if (savedWishlist) {
          this.wishlist = JSON.parse(savedWishlist) || []
          console.log(`Wishlist restored with ${this.wishlist.length} items`)
        }
      } catch (error) {
        console.error('Error initializing cart:', error)
        this.clearCart()
      }
    },

    /**
     * Add product to cart
     */
    addToCart(product, quantity = 1) {
      if (!product || quantity <= 0) {
        this.error = 'Invalid product or quantity'
        return false
      }

      // Check stock availability
      if (product.stock < quantity) {
        this.error = `Only ${product.stock} items available in stock`
        return false
      }

      const existingItem = this.items.find(item => item.product.id === product.id)
      
      if (existingItem) {
        // Update quantity of existing item
        const newQuantity = existingItem.quantity + quantity
        
        if (newQuantity > product.stock) {
          this.error = `Cannot add more items. Maximum stock: ${product.stock}`
          return false
        }
        
        existingItem.quantity = newQuantity
        existingItem.updatedAt = Date.now()
      } else {
        // Add new item to cart
        this.items.push({
          id: `cart_${product.id}_${Date.now()}`,
          product: { ...product },
          quantity,
          addedAt: Date.now(),
          updatedAt: Date.now()
        })
      }
      
      this.lastUpdated = Date.now()
      this.saveCartToStorage()
      this.clearError()
      
      console.log(`Added ${quantity} x "${product.title}" to cart`)
      return true
    },

    /**
     * Remove product from cart
     */
    removeFromCart(productId) {
      const initialLength = this.items.length
      this.items = this.items.filter(item => item.product.id !== productId)
      
      if (this.items.length < initialLength) {
        this.lastUpdated = Date.now()
        this.saveCartToStorage()
        console.log(`Removed product ${productId} from cart`)
        return true
      }
      
      return false
    },

    /**
     * Update quantity of item in cart
     */
    updateQuantity(productId, quantity) {
      if (quantity <= 0) {
        return this.removeFromCart(productId)
      }

      const item = this.items.find(item => item.product.id === productId)
      
      if (!item) {
        this.error = 'Item not found in cart'
        return false
      }

      // Check stock availability
      if (quantity > item.product.stock) {
        this.error = `Only ${item.product.stock} items available in stock`
        return false
      }

      item.quantity = quantity
      item.updatedAt = Date.now()
      this.lastUpdated = Date.now()
      
      this.saveCartToStorage()
      this.clearError()
      
      console.log(`Updated quantity of "${item.product.title}" to ${quantity}`)
      return true
    },

    /**
     * Increase quantity of item by 1
     */
    incrementQuantity(productId) {
      const item = this.items.find(item => item.product.id === productId)
      if (item) {
        return this.updateQuantity(productId, item.quantity + 1)
      }
      return false
    },

    /**
     * Decrease quantity of item by 1
     */
    decrementQuantity(productId) {
      const item = this.items.find(item => item.product.id === productId)
      if (item) {
        return this.updateQuantity(productId, item.quantity - 1)
      }
      return false
    },

    /**
     * Clear entire cart
     */
    clearCart() {
      this.items = []
      this.lastUpdated = Date.now()
      this.error = null
      this.saveCartToStorage()
      console.log('Cart cleared')
    },

    /**
     * Save cart to localStorage
     */
    saveCartToStorage() {
      try {
        const cartData = {
          items: this.items,
          lastUpdated: this.lastUpdated
        }
        localStorage.setItem('cart', JSON.stringify(cartData))
      } catch (error) {
        console.error('Error saving cart to localStorage:', error)
      }
    },

    /**
     * Mock checkout process
     */
    async checkout(shippingInfo, paymentInfo) {
      if (this.isEmpty) {
        this.checkoutError = 'Cart is empty'
        return { success: false, error: this.checkoutError }
      }

      this.isCheckingOut = true
      this.checkoutError = null

      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 2000))

        // Mock checkout validation
        if (!shippingInfo?.address || !paymentInfo?.cardNumber) {
          throw new Error('Missing required checkout information')
        }

        // Create mock order
        const order = {
          id: `ORDER_${Date.now()}`,
          items: [...this.items],
          totalPrice: this.totalPrice,
          totalSavings: this.totalSavings,
          shippingInfo: { ...shippingInfo },
          paymentInfo: { 
            cardNumber: `****-****-****-${paymentInfo.cardNumber.slice(-4)}`,
            cardHolder: paymentInfo.cardHolder
          },
          status: 'confirmed',
          orderDate: new Date().toISOString(),
          estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        }

        // Clear cart after successful checkout
        this.clearCart()

        console.log('Checkout successful:', order)
        
        return { 
          success: true, 
          order 
        }

      } catch (error) {
        console.error('Checkout error:', error)
        this.checkoutError = error.message || 'Checkout failed'
        
        return { 
          success: false, 
          error: this.checkoutError 
        }
      } finally {
        this.isCheckingOut = false
      }
    },

    /**
     * Add product to wishlist
     */
    addToWishlist(product) {
      if (!product) return false

      if (!this.isInWishlist(product.id)) {
        this.wishlist.push({
          ...product,
          addedAt: Date.now()
        })
        this.saveWishlistToStorage()
        console.log(`Added "${product.title}" to wishlist`)
        return true
      }
      
      return false
    },

    /**
     * Remove product from wishlist
     */
    removeFromWishlist(productId) {
      const initialLength = this.wishlist.length
      this.wishlist = this.wishlist.filter(item => item.id !== productId)
      
      if (this.wishlist.length < initialLength) {
        this.saveWishlistToStorage()
        console.log(`Removed product ${productId} from wishlist`)
        return true
      }
      
      return false
    },

    /**
     * Toggle product in wishlist
     */
    toggleWishlist(product) {
      if (this.isInWishlist(product.id)) {
        return this.removeFromWishlist(product.id)
      } else {
        return this.addToWishlist(product)
      }
    },

    /**
     * Clear wishlist
     */
    clearWishlist() {
      this.wishlist = []
      this.saveWishlistToStorage()
      console.log('Wishlist cleared')
    },

    /**
     * Save wishlist to localStorage
     */
    saveWishlistToStorage() {
      try {
        localStorage.setItem('wishlist', JSON.stringify(this.wishlist))
      } catch (error) {
        console.error('Error saving wishlist to localStorage:', error)
      }
    },

    /**
     * Move item from wishlist to cart
     */
    moveToCartFromWishlist(productId) {
      const product = this.wishlist.find(item => item.id === productId)
      if (product) {
        const success = this.addToCart(product, 1)
        if (success) {
          this.removeFromWishlist(productId)
          return true
        }
      }
      return false
    },

    /**
     * Clear error states
     */
    clearError() {
      this.error = null
      this.checkoutError = null
    },

    /**
     * Validate cart items (check stock, prices, etc.)
     */
    async validateCart() {
      // This would typically validate against current product data
      // For now, we'll just check if all items have valid quantities
      const invalidItems = this.items.filter(item => 
        !item.product || 
        item.quantity <= 0 || 
        item.quantity > item.product.stock
      )

      if (invalidItems.length > 0) {
        console.warn('Invalid items found in cart:', invalidItems)
        // Remove invalid items
        this.items = this.items.filter(item => !invalidItems.includes(item))
        this.saveCartToStorage()
      }

      return invalidItems.length === 0
    }
  }
})
