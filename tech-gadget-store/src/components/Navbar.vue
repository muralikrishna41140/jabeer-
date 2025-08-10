<template>
  <nav class="navbar">
    <div class="container">
      <div class="navbar-content">
        <!-- Logo -->
        <router-link to="/" class="navbar-brand">
          <span class="brand-icon">⚡</span>
          <span class="brand-text">TechStore</span>
        </router-link>

        <!-- Desktop Navigation -->
        <div class="navbar-nav desktop-nav">
          <router-link v-if="!authStore.isLoggedIn" to="/" class="nav-link">Home</router-link>
          <router-link to="/products" class="nav-link">Products</router-link>
          <div class="nav-dropdown" @mouseenter="showCategories = true" @mouseleave="showCategories = false">
            <span class="nav-link">Categories</span>
            <div v-if="showCategories" class="dropdown-menu">
              <router-link 
                v-for="category in categories" 
                :key="category"
                :to="`/products?category=${category}`"
                class="dropdown-item"
              >
                {{ formatCategory(category) }}
              </router-link>
            </div>
          </div>
        </div>

        <!-- Search Bar -->
        <div class="navbar-search">
          <div class="search-container">
            <input
              v-model="searchQuery"
              @input="handleSearchInput"
              @focus="uiStore.setSearchFocus(true)"
              @blur="handleSearchBlur"
              type="text"
              placeholder="Search products..."
              class="search-input"
            >
            <button class="search-button" @click="performSearch">
              <svg class="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m21 21-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
            </button>
            
            <!-- Search Suggestions -->
            <div v-if="showSuggestions && searchSuggestions.length > 0" class="search-suggestions">
              <div 
                v-for="suggestion in searchSuggestions" 
                :key="suggestion"
                @click="selectSuggestion(suggestion)"
                class="suggestion-item"
              >
                {{ suggestion }}
              </div>
            </div>
          </div>
        </div>

        <!-- Right Side Actions -->
        <div class="navbar-actions">
          <!-- Dark Mode Toggle -->
          <button @click="uiStore.toggleDarkMode()" class="action-button" title="Toggle Dark Mode">
            <svg v-if="uiStore.isDarkMode" class="action-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
            </svg>
            <svg v-else class="action-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
            </svg>
          </button>

          <!-- Wishlist -->
          <button v-if="shouldShowCart" @click="showComingSoon('Wishlist')" class="action-button">
            <svg class="action-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
            </svg>
            <span v-if="cartStore.wishlistCount > 0" class="badge">{{ cartStore.wishlistCount }}</span>
          </button>

          <!-- Cart -->
          <button v-if="shouldShowCart" @click="openCartModal" class="action-button cart-button">
            <svg class="action-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13v8a2 2 0 002 2h6a2 2 0 002-2v-8m-8 0V9a2 2 0 012-2h4a2 2 0 012 2v4.01"></path>
            </svg>
            <span v-if="cartStore.totalItems > 0" class="badge">{{ cartStore.totalItems }}</span>
          </button>

          <!-- User Menu -->
          <div v-if="authStore.isLoggedIn" class="user-menu" @click="toggleUserMenu">
            <div class="user-avatar">
              {{ authStore.userDisplayName.charAt(0).toUpperCase() }}
            </div>
            <div v-if="showUserMenu" class="user-dropdown">
              <div class="user-info">
                <div class="user-name">{{ authStore.userDisplayName }}</div>
                <div class="user-email">{{ authStore.user.email }}</div>
              </div>
              <hr>
              <button @click="showComingSoon('Profile')" class="dropdown-item">Profile</button>
              <button @click="showComingSoon('Orders')" class="dropdown-item">Orders</button>
              <hr>
              <button @click="handleLogout" class="dropdown-item logout-btn">Logout</button>
            </div>
          </div>

          <!-- Auth Buttons -->
          <div v-else class="auth-buttons">
            <router-link to="/login" class="btn btn-outline btn-sm">
              Sign In
            </router-link>
            <router-link to="/signup" class="btn btn-primary btn-sm">
              Sign Up
            </router-link>
          </div>

          <!-- Mobile Menu Toggle -->
          <button @click="uiStore.toggleMobileMenu()" class="mobile-menu-toggle">
            <svg class="menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Menu -->
    <div v-if="uiStore.isMobileMenuOpen" class="mobile-menu">
      <div class="mobile-menu-content">
        <div class="mobile-nav">
          <router-link v-if="!authStore.isLoggedIn" to="/" class="mobile-nav-link" @click="uiStore.closeMobileMenu()">Home</router-link>
          <router-link to="/products" class="mobile-nav-link" @click="uiStore.closeMobileMenu()">Products</router-link>
          
          <div class="mobile-categories">
            <div class="mobile-section-title">Categories</div>
            <router-link 
              v-for="category in categories" 
              :key="category"
              :to="`/products?category=${category}`"
              class="mobile-nav-link category-link"
              @click="uiStore.closeMobileMenu()"
            >
              {{ formatCategory(category) }}
            </router-link>
          </div>
        </div>

        <div v-if="authStore.isLoggedIn" class="mobile-user-section">
          <div class="mobile-user-info">
            <div class="mobile-user-name">{{ authStore.userDisplayName }}</div>
            <div class="mobile-user-email">{{ authStore.user.email }}</div>
          </div>
          <div class="mobile-user-actions">
            <button @click="showComingSoon('Profile'); uiStore.closeMobileMenu()" class="mobile-nav-link">Profile</button>
            <button @click="showComingSoon('Orders'); uiStore.closeMobileMenu()" class="mobile-nav-link">Orders</button>
            <button @click="handleLogout" class="mobile-nav-link logout-btn">Logout</button>
          </div>
        </div>

        <div v-else class="mobile-auth-section">
          <router-link to="/login" class="btn btn-outline w-full" @click="uiStore.closeMobileMenu()">
            Sign In
          </router-link>
          <router-link to="/signup" class="btn btn-primary w-full" @click="uiStore.closeMobileMenu()">
            Sign Up
          </router-link>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { useCartStore } from '../stores/cart.js'
import { useProductsStore } from '../stores/products.js'
import { useUIStore } from '../stores/ui.js'
import { apiUtils } from '../services/api.js'

// Stores
const authStore = useAuthStore()
const cartStore = useCartStore()
const productsStore = useProductsStore()
const uiStore = useUIStore()
const router = useRouter()
const route = useRoute()

// Reactive data
const searchQuery = ref('')
const showCategories = ref(false)
const showUserMenu = ref(false)
const showSuggestions = ref(false)
const searchTimeout = ref(null)

// Computed properties
const categories = computed(() => productsStore.categories)
const searchSuggestions = computed(() => productsStore.searchSuggestions)
const isHomePage = computed(() => route.name === 'Home')
const shouldShowCart = computed(() => !isHomePage.value || authStore.isLoggedIn)

// Methods
const formatCategory = (category) => {
  return category.split('-').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const handleSearchInput = () => {
  clearTimeout(searchTimeout.value)
  
  searchTimeout.value = setTimeout(() => {
    if (searchQuery.value.length >= 2) {
      showSuggestions.value = true
      // In a real app, you might fetch suggestions from the API
      // For now, we'll use the store's search suggestions
    } else {
      showSuggestions.value = false
    }
  }, 300)
}

const handleSearchBlur = () => {
  // Delay hiding suggestions to allow click events
  setTimeout(() => {
    showSuggestions.value = false
    uiStore.setSearchFocus(false)
  }, 150)
}

const performSearch = () => {
  if (searchQuery.value.trim()) {
    router.push(`/products?search=${encodeURIComponent(searchQuery.value.trim())}`)
    showSuggestions.value = false
    uiStore.setSearchFocus(false)
  }
}

const selectSuggestion = (suggestion) => {
  searchQuery.value = suggestion
  performSearch()
}

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
}

const openLoginModal = () => {
  router.push('/login')
  uiStore.closeMobileMenu()
}

const openCartModal = () => {
  router.push('/cart')
  uiStore.closeMobileMenu()
}

const handleLogout = async () => {
  await authStore.logout()
  showUserMenu.value = false
  uiStore.closeMobileMenu()
  
  uiStore.showNotification({
    type: 'success',
    message: 'Logged out successfully'
  })
  
  // Redirect to home if on protected route
  if (router.currentRoute.value.meta.requiresAuth) {
    router.push('/')
  }
}

// Show coming soon notification for unimplemented features
const showComingSoon = (feature) => {
  uiStore.showNotification({
    type: 'info',
    title: 'Coming Soon',
    message: `${feature} feature will be available soon!`
  })
}

// Close dropdowns when clicking outside
const handleClickOutside = (event) => {
  if (!event.target.closest('.user-menu')) {
    showUserMenu.value = false
  }
  if (!event.target.closest('.nav-dropdown')) {
    showCategories.value = false
  }
  if (!event.target.closest('.search-container')) {
    showSuggestions.value = false
  }
}

// Handle keyboard shortcuts
const handleKeydown = (event) => {
  // Enter key in search
  if (event.key === 'Enter' && uiStore.isSearchFocused) {
    performSearch()
  }
  
  // Pass to UI store for global shortcuts
  uiStore.handleKeyboardShortcut(event)
}

// Lifecycle
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeydown)
  
  // Fetch categories if not already loaded
  if (categories.value.length === 0) {
    productsStore.fetchCategories()
  }
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKeydown)
  clearTimeout(searchTimeout.value)
})
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: var(--bg-primary);
  border-bottom: 1px solid var(--border-light);
  backdrop-filter: blur(10px);
  box-shadow: var(--shadow-sm);
}

.navbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-md) 0;
  gap: var(--spacing-lg);
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--primary-color);
  text-decoration: none;
}

.brand-icon {
  font-size: var(--text-2xl);
}

.desktop-nav {
  display: none;
  align-items: center;
  gap: var(--spacing-lg);
}

.nav-link {
  color: var(--text-secondary);
  font-weight: var(--font-medium);
  transition: color var(--transition-fast);
  cursor: pointer;
}

.nav-link:hover,
.nav-link.router-link-active {
  color: var(--primary-color);
}

.nav-dropdown {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  min-width: 200px;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  padding: var(--spacing-sm) 0;
  margin-top: var(--spacing-sm);
}

.dropdown-item {
  display: block;
  padding: var(--spacing-sm) var(--spacing-md);
  color: var(--text-secondary);
  text-decoration: none;
  transition: all var(--transition-fast);
  border: none;
  background: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.dropdown-item:hover {
  background-color: var(--bg-secondary);
  color: var(--primary-color);
}

.navbar-search {
  flex: 1;
  max-width: 400px;
  display: none;
}

.search-container {
  position: relative;
}

.search-input {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  padding-right: 2.5rem;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  background-color: var(--bg-secondary);
  font-size: var(--text-sm);
  transition: all var(--transition-fast);
}

.search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgb(59 130 246 / 0.1);
}

.search-button {
  position: absolute;
  right: var(--spacing-sm);
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--text-light);
  cursor: pointer;
  transition: color var(--transition-fast);
}

.search-button:hover {
  color: var(--primary-color);
}

.search-icon {
  width: 1.25rem;
  height: 1.25rem;
}

.search-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  margin-top: var(--spacing-xs);
  z-index: 50;
}

.suggestion-item {
  padding: var(--spacing-sm) var(--spacing-md);
  cursor: pointer;
  transition: background-color var(--transition-fast);
}

.suggestion-item:hover {
  background-color: var(--bg-secondary);
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.auth-buttons {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.action-button {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  background: none;
  border: none;
  color: var(--text-secondary);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.action-button:hover {
  background-color: var(--bg-secondary);
  color: var(--primary-color);
}

.action-icon {
  width: 1.25rem;
  height: 1.25rem;
}

.badge {
  position: absolute;
  top: -2px;
  right: -2px;
  background-color: var(--danger-color);
  color: var(--text-white);
  font-size: 0.75rem;
  font-weight: var(--font-medium);
  padding: 0.125rem 0.375rem;
  border-radius: 9999px;
  min-width: 1.25rem;
  text-align: center;
}

.user-menu {
  position: relative;
  cursor: pointer;
}

.user-avatar {
  width: 2.5rem;
  height: 2.5rem;
  background-color: var(--primary-color);
  color: var(--text-white);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--font-medium);
  font-size: var(--text-sm);
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  min-width: 200px;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  padding: var(--spacing-sm) 0;
  margin-top: var(--spacing-sm);
}

.user-info {
  padding: var(--spacing-sm) var(--spacing-md);
}

.user-name {
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.user-email {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.logout-btn {
  color: var(--danger-color);
}

.logout-btn:hover {
  background-color: #fee2e2;
  color: #dc2626;
}

.mobile-menu-toggle {
  display: none;
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: var(--spacing-sm);
}

.menu-icon {
  width: 1.5rem;
  height: 1.5rem;
}

.mobile-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background-color: var(--bg-primary);
  border-bottom: 1px solid var(--border-light);
  box-shadow: var(--shadow-lg);
}

.mobile-menu-content {
  padding: var(--spacing-lg);
}

.mobile-nav {
  margin-bottom: var(--spacing-lg);
}

.mobile-nav-link {
  display: block;
  padding: var(--spacing-md) 0;
  color: var(--text-secondary);
  font-weight: var(--font-medium);
  text-decoration: none;
  border-bottom: 1px solid var(--border-light);
  transition: color var(--transition-fast);
  background: none;
  border-top: none;
  border-left: none;
  border-right: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.mobile-nav-link:hover,
.mobile-nav-link.router-link-active {
  color: var(--primary-color);
}

.mobile-nav-link:last-child {
  border-bottom: none;
}

.mobile-section-title {
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: var(--spacing-lg) 0 var(--spacing-md);
}

.category-link {
  padding-left: var(--spacing-md);
  font-size: var(--text-sm);
}

.mobile-user-section {
  border-top: 1px solid var(--border-light);
  padding-top: var(--spacing-lg);
  margin-top: var(--spacing-lg);
}

.mobile-user-info {
  margin-bottom: var(--spacing-md);
}

.mobile-user-name {
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.mobile-user-email {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.mobile-auth-section {
  border-top: 1px solid var(--border-light);
  padding-top: var(--spacing-lg);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

/* Responsive Design */
@media (min-width: 768px) {
  .desktop-nav {
    display: flex;
  }
  
  .navbar-search {
    display: block;
  }
  
  .mobile-menu-toggle {
    display: none;
  }
}

@media (max-width: 767px) {
  .mobile-menu-toggle {
    display: block;
  }
  
  .navbar-actions {
    gap: var(--spacing-xs);
  }
  
  .action-button {
    width: 2rem;
    height: 2rem;
  }
  
  .user-avatar {
    width: 2rem;
    height: 2rem;
  }
}
</style>
