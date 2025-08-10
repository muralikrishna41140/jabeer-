import { defineStore } from 'pinia'
import { authApi } from '../services/api.js'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    // User authentication state
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    
    // Session management
    loginTime: null,
    expiresAt: null,
    
    // Navigation state
    redirectPath: null
  }),

  getters: {
    /**
     * Check if user is currently logged in
     */
    isLoggedIn: (state) => state.isAuthenticated && state.user !== null,
    
    /**
     * Get user display name
     */
    userDisplayName: (state) => {
      if (!state.user) return ''
      return state.user.name || state.user.username || 'User'
    },
    
    /**
     * Check if session is expired
     */
    isSessionExpired: (state) => {
      if (!state.expiresAt) return false
      return Date.now() > state.expiresAt
    },
    
    /**
     * Get formatted login time
     */
    loginTimeFormatted: (state) => {
      if (!state.loginTime) return ''
      return new Date(state.loginTime).toLocaleString()
    }
  },

  actions: {
    /**
     * Initialize auth state from localStorage
     */
    initializeAuth() {
      try {
        const savedAuth = localStorage.getItem('auth')
        if (savedAuth) {
          const authData = JSON.parse(savedAuth)
          
          // Check if session is still valid
          if (authData.expiresAt && Date.now() < authData.expiresAt) {
            this.user = authData.user
            this.token = authData.token
            this.isAuthenticated = true
            this.loginTime = authData.loginTime
            this.expiresAt = authData.expiresAt
            
            console.log('Auth state restored from localStorage')
          } else {
            console.log('Stored session expired, clearing auth state')
            this.clearAuth()
          }
        }
      } catch (error) {
        console.error('Error initializing auth state:', error)
        this.clearAuth()
      }
    },

    /**
     * Login user with username and password
     */
    async login(credentials) {
      this.isLoading = true
      this.error = null
      
      try {
        const response = await authApi.login(credentials.username, credentials.password)
        
        // Set auth state
        this.user = response.user
        this.token = response.token
        this.isAuthenticated = true
        this.loginTime = Date.now()
        this.expiresAt = Date.now() + response.expiresIn
        
        // Persist to localStorage
        this.saveAuthToStorage()
        
        console.log('User logged in successfully:', this.user.username)
        return { success: true }
        
      } catch (error) {
        console.error('Login error:', error)
        this.error = error.message || 'Login failed'
        this.clearAuth()
        
        return { 
          success: false, 
          error: this.error 
        }
      } finally {
        this.isLoading = false
      }
    },

    /**
     * Register new user
     */
    async register(userData) {
      this.isLoading = true
      this.error = null
      
      try {
        const response = await authApi.register(userData)
        
        // Set auth state (auto-login after registration)
        this.user = response.user
        this.token = response.token
        this.isAuthenticated = true
        this.loginTime = Date.now()
        this.expiresAt = Date.now() + response.expiresIn
        
        // Persist to localStorage
        this.saveAuthToStorage()
        
        console.log('User registered and logged in:', this.user.username)
        return { success: true }
        
      } catch (error) {
        console.error('Registration error:', error)
        this.error = error.message || 'Registration failed'
        
        return { 
          success: false, 
          error: this.error 
        }
      } finally {
        this.isLoading = false
      }
    },

    /**
     * Logout user
     */
    async logout() {
      this.isLoading = true
      
      try {
        await authApi.logout()
        console.log('User logged out successfully')
      } catch (error) {
        console.error('Logout error:', error)
        // Continue with logout even if API call fails
      } finally {
        this.clearAuth()
        this.isLoading = false
      }
    },

    /**
     * Clear authentication state
     */
    clearAuth() {
      this.user = null
      this.token = null
      this.isAuthenticated = false
      this.loginTime = null
      this.expiresAt = null
      this.error = null
      this.redirectPath = null
      
      // Clear from localStorage
      localStorage.removeItem('auth')
      
      console.log('Auth state cleared')
    },

    /**
     * Save authentication state to localStorage
     */
    saveAuthToStorage() {
      try {
        const authData = {
          user: this.user,
          token: this.token,
          loginTime: this.loginTime,
          expiresAt: this.expiresAt
        }
        
        localStorage.setItem('auth', JSON.stringify(authData))
      } catch (error) {
        console.error('Error saving auth to localStorage:', error)
      }
    },

    /**
     * Set redirect path for after login
     */
    setRedirectPath(path) {
      this.redirectPath = path
    },

    /**
     * Get and clear redirect path
     */
    getAndClearRedirectPath() {
      const path = this.redirectPath
      this.redirectPath = null
      return path
    },

    /**
     * Clear any error messages
     */
    clearError() {
      this.error = null
    },

    /**
     * Check and handle session expiration
     */
    checkSessionExpiration() {
      if (this.isAuthenticated && this.isSessionExpired) {
        console.log('Session expired, logging out user')
        this.clearAuth()
        return true // Session was expired
      }
      return false // Session is still valid
    },

    /**
     * Refresh session (extend expiration)
     */
    refreshSession() {
      if (this.isAuthenticated && !this.isSessionExpired) {
        this.expiresAt = Date.now() + (24 * 60 * 60 * 1000) // Extend by 24 hours
        this.saveAuthToStorage()
        console.log('Session refreshed')
      }
    },

    /**
     * Update user profile data
     */
    updateUserProfile(userData) {
      if (this.user) {
        this.user = { ...this.user, ...userData }
        this.saveAuthToStorage()
        console.log('User profile updated')
      }
    }
  }
})
