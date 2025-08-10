import { defineStore } from 'pinia'

export const useUIStore = defineStore('ui', {
  state: () => ({
    // Theme
    isDarkMode: false,
    
    // Mobile menu
    isMobileMenuOpen: false,
    
    // Modal states
    modals: {
      login: false,
      register: false,
      productQuickView: false,
      cart: false,
      filters: false
    },
    
    // Loading states
    globalLoading: false,
    pageTransition: false,
    
    // Notifications
    notifications: [],
    
    // Scroll position for maintaining state
    scrollPositions: {},
    
    // Current modal/drawer content
    currentModalContent: null,
    
    // Responsive breakpoints
    screenSize: 'desktop', // mobile, tablet, desktop
    
    // Search state
    isSearchFocused: false,
    searchSuggestions: []
  }),

  getters: {
    /**
     * Get current theme class
     */
    themeClass: (state) => state.isDarkMode ? 'dark' : 'light',
    
    /**
     * Check if any modal is open
     */
    isAnyModalOpen: (state) => Object.values(state.modals).some(isOpen => isOpen),
    
    /**
     * Get active notifications
     */
    activeNotifications: (state) => state.notifications.filter(n => !n.dismissed),
    
    /**
     * Check if mobile view
     */
    isMobile: (state) => state.screenSize === 'mobile',
    
    /**
     * Check if tablet view
     */
    isTablet: (state) => state.screenSize === 'tablet',
    
    /**
     * Check if desktop view
     */
    isDesktop: (state) => state.screenSize === 'desktop'
  },

  actions: {
    /**
     * Initialize UI store
     */
    initializeUI() {
      // Load theme preference
      const savedTheme = localStorage.getItem('theme')
      if (savedTheme) {
        this.isDarkMode = savedTheme === 'dark'
      } else {
        // Check system preference
        this.isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches
      }
      
      this.applyTheme()
      this.updateScreenSize()
      
      // Listen for screen size changes
      window.addEventListener('resize', this.updateScreenSize)
      
      console.log('UI store initialized')
    },

    /**
     * Toggle dark mode
     */
    toggleDarkMode() {
      this.isDarkMode = !this.isDarkMode
      this.applyTheme()
      localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light')
      
      this.showNotification({
        type: 'info',
        message: `Switched to ${this.isDarkMode ? 'dark' : 'light'} mode`,
        duration: 2000
      })
    },

    /**
     * Apply theme to document
     */
    applyTheme() {
      document.documentElement.setAttribute('data-theme', this.isDarkMode ? 'dark' : 'light')
    },

    /**
     * Update screen size based on window width
     */
    updateScreenSize() {
      const width = window.innerWidth
      
      if (width < 768) {
        this.screenSize = 'mobile'
      } else if (width < 1024) {
        this.screenSize = 'tablet'
      } else {
        this.screenSize = 'desktop'
      }
      
      // Close mobile menu on desktop
      if (this.screenSize === 'desktop') {
        this.isMobileMenuOpen = false
      }
    },

    /**
     * Toggle mobile menu
     */
    toggleMobileMenu() {
      this.isMobileMenuOpen = !this.isMobileMenuOpen
      
      // Prevent body scroll when menu is open
      if (this.isMobileMenuOpen) {
        document.body.style.overflow = 'hidden'
      } else {
        document.body.style.overflow = ''
      }
    },

    /**
     * Close mobile menu
     */
    closeMobileMenu() {
      this.isMobileMenuOpen = false
      document.body.style.overflow = ''
    },

    /**
     * Open modal
     */
    openModal(modalName, content = null) {
      // Close all other modals first
      this.closeAllModals()
      
      if (this.modals.hasOwnProperty(modalName)) {
        this.modals[modalName] = true
        this.currentModalContent = content
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden'
        
        console.log(`Opened modal: ${modalName}`)
      }
    },

    /**
     * Close specific modal
     */
    closeModal(modalName) {
      if (this.modals.hasOwnProperty(modalName)) {
        this.modals[modalName] = false
        
        // If no modals are open, restore body scroll
        if (!this.isAnyModalOpen) {
          document.body.style.overflow = ''
          this.currentModalContent = null
        }
        
        console.log(`Closed modal: ${modalName}`)
      }
    },

    /**
     * Close all modals
     */
    closeAllModals() {
      Object.keys(this.modals).forEach(modal => {
        this.modals[modal] = false
      })
      
      document.body.style.overflow = ''
      this.currentModalContent = null
    },

    /**
     * Show notification
     */
    showNotification({ type = 'info', message, title = '', duration = 5000, actions = [] }) {
      const notification = {
        id: Date.now() + Math.random(),
        type, // info, success, warning, error
        title,
        message,
        duration,
        actions,
        createdAt: Date.now(),
        dismissed: false
      }
      
      this.notifications.push(notification)
      
      // Auto dismiss after duration
      if (duration > 0) {
        setTimeout(() => {
          this.dismissNotification(notification.id)
        }, duration)
      }
      
      return notification.id
    },

    /**
     * Dismiss notification
     */
    dismissNotification(id) {
      const notification = this.notifications.find(n => n.id === id)
      if (notification) {
        notification.dismissed = true
        
        // Remove from array after animation time
        setTimeout(() => {
          this.notifications = this.notifications.filter(n => n.id !== id)
        }, 300)
      }
    },

    /**
     * Clear all notifications
     */
    clearAllNotifications() {
      this.notifications.forEach(n => n.dismissed = true)
      
      setTimeout(() => {
        this.notifications = []
      }, 300)
    },

    /**
     * Set global loading state
     */
    setGlobalLoading(loading) {
      this.globalLoading = loading
    },

    /**
     * Set page transition state
     */
    setPageTransition(transitioning) {
      this.pageTransition = transitioning
    },

    /**
     * Save scroll position for a route
     */
    saveScrollPosition(routeName, position) {
      this.scrollPositions[routeName] = position
    },

    /**
     * Get saved scroll position for a route
     */
    getScrollPosition(routeName) {
      return this.scrollPositions[routeName] || 0
    },

    /**
     * Set search focus state
     */
    setSearchFocus(focused) {
      this.isSearchFocused = focused
    },

    /**
     * Update search suggestions
     */
    updateSearchSuggestions(suggestions) {
      this.searchSuggestions = suggestions
    },

    /**
     * Clear search suggestions
     */
    clearSearchSuggestions() {
      this.searchSuggestions = []
    },

    /**
     * Handle keyboard shortcuts
     */
    handleKeyboardShortcut(event) {
      // Escape key - close modals/menus
      if (event.key === 'Escape') {
        if (this.isMobileMenuOpen) {
          this.closeMobileMenu()
        } else if (this.isAnyModalOpen) {
          this.closeAllModals()
        }
      }
      
      // Ctrl/Cmd + K - focus search
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault()
        this.setSearchFocus(true)
        
        // Focus search input if it exists
        const searchInput = document.querySelector('.search-input')
        if (searchInput) {
          searchInput.focus()
        }
      }
      
      // Ctrl/Cmd + D - toggle dark mode
      if ((event.ctrlKey || event.metaKey) && event.key === 'd') {
        event.preventDefault()
        this.toggleDarkMode()
      }
    },

    /**
     * Cleanup function
     */
    cleanup() {
      window.removeEventListener('resize', this.updateScreenSize)
      document.body.style.overflow = ''
    }
  }
})
