import { defineStore } from 'pinia'
import { productApi, apiUtils } from '../services/api.js'

export const useProductsStore = defineStore('products', {
  state: () => ({
    // Products data
    products: [],
    featuredProducts: [],
    currentProduct: null,
    categories: [],
    
    // Loading states
    isLoading: false,
    isFeaturedLoading: false,
    isProductLoading: false,
    isCategoriesLoading: false,
    
    // Error states
    error: null,
    productError: null,
    
    // Pagination
    pagination: {
      currentPage: 1,
      itemsPerPage: 12,
      totalItems: 0,
      totalPages: 0
    },
    
    // Filters and search
    filters: {
      category: '',
      priceRange: {
        min: 0,
        max: 10000
      },
      rating: 0,
      searchQuery: '',
      sortBy: 'name', // name, price, rating, newest
      sortOrder: 'asc' // asc, desc
    },
    
    // Cache for performance
    cache: {
      products: new Map(),
      categories: null,
      lastFetch: null
    }
  }),

  getters: {
    /**
     * Get filtered and sorted products
     */
    filteredProducts: (state) => {
      let filtered = [...state.products]
      
      // Apply category filter
      if (state.filters.category) {
        filtered = filtered.filter(product => 
          product.category.toLowerCase() === state.filters.category.toLowerCase()
        )
      }
      
      // Apply price range filter
      filtered = filtered.filter(product => {
        const price = product.discountedPrice || product.price
        return price >= state.filters.priceRange.min && price <= state.filters.priceRange.max
      })
      
      // Apply rating filter
      if (state.filters.rating > 0) {
        filtered = filtered.filter(product => product.rating >= state.filters.rating)
      }
      
      // Apply search query
      if (state.filters.searchQuery) {
        const query = state.filters.searchQuery.toLowerCase()
        filtered = filtered.filter(product =>
          product.title.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query) ||
          product.brand.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query)
        )
      }
      
      // Apply sorting
      filtered.sort((a, b) => {
        let aValue, bValue
        
        switch (state.filters.sortBy) {
          case 'price':
            aValue = a.discountedPrice || a.price
            bValue = b.discountedPrice || b.price
            break
          case 'rating':
            aValue = a.rating
            bValue = b.rating
            break
          case 'newest':
            aValue = a.id
            bValue = b.id
            break
          default: // name
            aValue = a.title.toLowerCase()
            bValue = b.title.toLowerCase()
        }
        
        if (state.filters.sortOrder === 'desc') {
          return aValue < bValue ? 1 : aValue > bValue ? -1 : 0
        } else {
          return aValue > bValue ? 1 : aValue < bValue ? -1 : 0
        }
      })
      
      return filtered
    },

    /**
     * Get paginated products for current page
     */
    paginatedProducts: (state) => {
      const filtered = state.filteredProducts
      const startIndex = (state.pagination.currentPage - 1) * state.pagination.itemsPerPage
      const endIndex = startIndex + state.pagination.itemsPerPage
      
      return filtered.slice(startIndex, endIndex)
    },

    /**
     * Get products by category
     */
    getProductsByCategory: (state) => (categoryName) => {
      return state.products.filter(product => 
        product.category.toLowerCase() === categoryName.toLowerCase()
      )
    },

    /**
     * Get product by ID
     */
    getProductById: (state) => (id) => {
      return state.products.find(product => product.id === parseInt(id))
    },

    /**
     * Get related products based on category
     */
    getRelatedProducts: (state) => (product, limit = 4) => {
      if (!product) return []
      
      return state.products
        .filter(p => p.id !== product.id && p.category === product.category)
        .slice(0, limit)
    },

    /**
     * Check if products are available
     */
    hasProducts: (state) => state.products.length > 0,

    /**
     * Get unique categories from products
     */
    availableCategories: (state) => {
      const categories = [...new Set(state.products.map(p => p.category))]
      return categories.sort()
    },

    /**
     * Get price range from all products
     */
    priceRange: (state) => {
      if (state.products.length === 0) return { min: 0, max: 1000 }
      
      const prices = state.products.map(p => p.discountedPrice || p.price)
      return {
        min: Math.floor(Math.min(...prices)),
        max: Math.ceil(Math.max(...prices))
      }
    },

    /**
     * Get search suggestions based on current query
     */
    searchSuggestions: (state) => {
      if (!state.filters.searchQuery || state.filters.searchQuery.length < 2) return []
      
      const query = state.filters.searchQuery.toLowerCase()
      const suggestions = new Set()
      
      state.products.forEach(product => {
        if (product.title.toLowerCase().includes(query)) {
          suggestions.add(product.title)
        }
        if (product.brand.toLowerCase().includes(query)) {
          suggestions.add(product.brand)
        }
        if (product.category.toLowerCase().includes(query)) {
          suggestions.add(product.category)
        }
      })
      
      return Array.from(suggestions).slice(0, 5)
    }
  },

  actions: {
    /**
     * Initialize store data
     */
    async initialize() {
      try {
        console.log('Initializing products store...')
        
        // Only initialize if not already done
        if (this.products.length === 0) {
          await this.fetchProducts()
        }
        
        if (this.featuredProducts.length === 0) {
          await this.fetchFeaturedProducts()
        }
        
        if (this.categories.length === 0) {
          await this.fetchCategories()
        }
        
        console.log('Products store initialized successfully')
      } catch (error) {
        console.error('Error initializing products store:', error)
        throw error
      }
    },

    /**
     * Fetch all products with pagination
     */
    async fetchProducts({ page = 1, limit = 30, refresh = false } = {}) {
      // Check cache first
      const cacheKey = `products_${page}_${limit}`
      if (!refresh && this.cache.products.has(cacheKey)) {
        const cached = this.cache.products.get(cacheKey)
        this.products = cached.products
        this.pagination = cached.pagination
        return
      }

      this.isLoading = true
      this.error = null
      
      try {
        const skip = (page - 1) * limit
        const response = await productApi.getAllProducts({ limit, skip })
        
        // Transform products for consistency
        const transformedProducts = response.products
          .map(product => apiUtils.transformProduct(product))
          .filter(product => product !== null)
        
        this.products = transformedProducts
        
        // Update pagination
        this.pagination = {
          currentPage: page,
          itemsPerPage: limit,
          totalItems: response.total,
          totalPages: Math.ceil(response.total / limit)
        }
        
        // Cache the result
        this.cache.products.set(cacheKey, {
          products: this.products,
          pagination: this.pagination
        })
        
        console.log(`Fetched ${transformedProducts.length} products`)
        
      } catch (error) {
        console.error('Error fetching products:', error)
        this.error = error.message
      } finally {
        this.isLoading = false
      }
    },

    /**
     * Fetch featured products for homepage
     */
    async fetchFeaturedProducts() {
      if (this.featuredProducts.length > 0) return
      
      this.isFeaturedLoading = true
      
      try {
        const response = await productApi.getFeaturedProducts()
        
        this.featuredProducts = response.products
          .map(product => apiUtils.transformProduct(product))
          .filter(product => product !== null)
        
        console.log(`Fetched ${this.featuredProducts.length} featured products`)
        
      } catch (error) {
        console.error('Error fetching featured products:', error)
      } finally {
        this.isFeaturedLoading = false
      }
    },

    /**
     * Fetch single product by ID
     */
    async fetchProductById(id) {
      // Check if product already exists in store
      const existingProduct = this.getProductById(id)
      if (existingProduct) {
        this.currentProduct = existingProduct
        return existingProduct
      }

      this.isProductLoading = true
      this.productError = null
      
      try {
        const response = await productApi.getProductById(id)
        const transformedProduct = apiUtils.transformProduct(response)
        
        if (transformedProduct) {
          this.currentProduct = transformedProduct
          
          // Add to products array if not already there
          const existingIndex = this.products.findIndex(p => p.id === transformedProduct.id)
          if (existingIndex === -1) {
            this.products.push(transformedProduct)
          }
          
          return transformedProduct
        } else {
          throw new Error('Invalid product data received')
        }
        
      } catch (error) {
        console.error('Error fetching product:', error)
        this.productError = error.message
        this.currentProduct = null
        return null
      } finally {
        this.isProductLoading = false
      }
    },

    /**
     * Search products
     */
    async searchProducts(query, { page = 1, limit = 30 } = {}) {
      if (!query.trim()) {
        await this.fetchProducts({ page, limit })
        return
      }

      this.isLoading = true
      this.error = null
      
      try {
        const skip = (page - 1) * limit
        const response = await productApi.searchProducts(query, { limit, skip })
        
        const transformedProducts = response.products
          .map(product => apiUtils.transformProduct(product))
          .filter(product => product !== null)
        
        this.products = transformedProducts
        
        // Update pagination
        this.pagination = {
          currentPage: page,
          itemsPerPage: limit,
          totalItems: response.total,
          totalPages: Math.ceil(response.total / limit)
        }
        
        console.log(`Found ${transformedProducts.length} products for query: "${query}"`)
        
      } catch (error) {
        console.error('Error searching products:', error)
        this.error = error.message
      } finally {
        this.isLoading = false
      }
    },

    /**
     * Fetch products by category
     */
    async fetchProductsByCategory(category, { page = 1, limit = 30 } = {}) {
      this.isLoading = true
      this.error = null
      
      try {
        const skip = (page - 1) * limit
        const response = await productApi.getProductsByCategory(category, { limit, skip })
        
        const transformedProducts = response.products
          .map(product => apiUtils.transformProduct(product))
          .filter(product => product !== null)
        
        this.products = transformedProducts
        
        // Update pagination
        this.pagination = {
          currentPage: page,
          itemsPerPage: limit,
          totalItems: response.total,
          totalPages: Math.ceil(response.total / limit)
        }
        
        console.log(`Fetched ${transformedProducts.length} products for category: "${category}"`)
        
      } catch (error) {
        console.error('Error fetching products by category:', error)
        this.error = error.message
      } finally {
        this.isLoading = false
      }
    },

    /**
     * Fetch categories
     */
    async fetchCategories() {
      if (this.categories.length > 0) return
      
      this.isCategoriesLoading = true
      
      try {
        const categories = await productApi.getCategories()
        this.categories = categories.sort()
        
        console.log(`Fetched ${categories.length} categories`)
        
      } catch (error) {
        console.error('Error fetching categories:', error)
      } finally {
        this.isCategoriesLoading = false
      }
    },

    /**
     * Update filters
     */
    updateFilters(newFilters) {
      this.filters = { ...this.filters, ...newFilters }
      this.pagination.currentPage = 1 // Reset to first page when filters change
    },

    /**
     * Update search query with debounce
     */
    updateSearchQuery(query) {
      this.filters.searchQuery = query
      this.pagination.currentPage = 1
    },

    /**
     * Set current page
     */
    setCurrentPage(page) {
      this.pagination.currentPage = page
    },

    /**
     * Reset filters to default
     */
    resetFilters() {
      this.filters = {
        category: '',
        priceRange: { min: 0, max: 10000 },
        rating: 0,
        searchQuery: '',
        sortBy: 'name',
        sortOrder: 'asc'
      }
      this.pagination.currentPage = 1
    },

    /**
     * Clear error states
     */
    clearErrors() {
      this.error = null
      this.productError = null
    },

    /**
     * Clear cache
     */
    clearCache() {
      this.cache.products.clear()
      this.cache.categories = null
      this.cache.lastFetch = null
    },

    /**
     * Refresh all data
     */
    async refreshData() {
      this.clearCache()
      await this.initialize()
      await this.fetchProducts({ refresh: true })
    }
  }
})
