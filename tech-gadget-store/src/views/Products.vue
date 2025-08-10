<template>
  <div class="products-page">
    <div class="container">
      <!-- Page Header -->
      <div class="page-header">
        <div class="header-content">
          <h1 class="page-title">
            {{ pageTitle }}
          </h1>
          <p class="page-description">
            {{ pageDescription }}
          </p>
        </div>
        
        <!-- View Toggle -->
        <div class="view-controls">
          <button 
            @click="viewMode = 'grid'"
            :class="['view-btn', { active: viewMode === 'grid' }]"
            title="Grid view"
          >
            <svg class="view-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path>
            </svg>
          </button>
          <button 
            @click="viewMode = 'list'"
            :class="['view-btn', { active: viewMode === 'list' }]"
            title="List view"
          >
            <svg class="view-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path>
            </svg>
          </button>
        </div>
      </div>

      <div class="products-layout">
        <!-- Sidebar Filters -->
        <FilterSidebar 
          :isMobileOpen="showMobileFilters"
          :isMobile="uiStore.isMobile"
          @close="showMobileFilters = false"
          @filtersChanged="handleFiltersChanged"
        />

        <!-- Main Content -->
        <div class="products-main">
          <!-- Toolbar -->
          <div class="products-toolbar">
            <div class="toolbar-left">
              <button 
                v-if="uiStore.isMobile"
                @click="showMobileFilters = true"
                class="filters-toggle-btn"
              >
                <svg class="filter-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"></path>
                </svg>
                Filters
              </button>
              
              <div class="results-info">
                <span class="results-count">
                  {{ isLoading ? 'Loading...' : `${totalResults} products found` }}
                </span>
                <div v-if="hasActiveFilters" class="active-filters">
                  <span class="filter-label">Active filters:</span>
                  <div class="filter-tags">
                    <span v-if="filters.category" class="filter-tag">
                      {{ formatCategory(filters.category) }}
                      <button @click="clearFilter('category')" class="filter-remove">✕</button>
                    </span>
                    <span v-if="filters.rating > 0" class="filter-tag">
                      {{ filters.rating }}+ stars
                      <button @click="clearFilter('rating')" class="filter-remove">✕</button>
                    </span>
                    <span v-if="filters.inStockOnly" class="filter-tag">
                      In stock
                      <button @click="clearFilter('inStockOnly')" class="filter-remove">✕</button>
                    </span>
                    <button @click="clearAllFilters" class="clear-all-btn">Clear all</button>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="toolbar-right">
              <select 
                v-model="sortOption"
                @change="handleSortChange"
                class="sort-select"
              >
                <option value="name-asc">Name (A-Z)</option>
                <option value="name-desc">Name (Z-A)</option>
                <option value="price-asc">Price (Low to High)</option>
                <option value="price-desc">Price (High to Low)</option>
                <option value="rating-desc">Rating (High to Low)</option>
                <option value="newest-desc">Newest First</option>
              </select>
            </div>
          </div>

          <!-- Products Grid/List -->
          <div class="products-container">
            <!-- Loading overlay -->
            <div v-if="isLoading" class="loading-overlay">
              <div class="loading-page">
                <div class="loading loading-lg"></div>
                <div class="loading-text">Loading products...</div>
              </div>
            </div>
            
            <!-- Error State -->
            <div v-else-if="productsStore.error" class="error-container">
              <div class="error-page">
                <div class="error-icon">⚠️</div>
                <h3 class="error-title">Failed to load products</h3>
                <p class="error-description">{{ productsStore.error }}</p>
                <button @click="retryLoad" class="btn btn-primary">Try Again</button>
              </div>
            </div>
            
            <!-- Products content -->
            <div v-else>
              <div 
                v-if="displayedProducts.length > 0"
                :class="[
                  'products-grid', 
                  viewMode === 'list' ? 'list-view' : 'grid-view'
                ]"
              >
                <ProductCard 
                  v-for="product in displayedProducts" 
                  :key="product.id"
                  :product="product"
                  :showDescription="viewMode === 'list'"
                  :layout="viewMode"
                  :class="viewMode === 'list' ? 'list-layout' : ''"
                />
              </div>
              
              <!-- Empty State -->
              <div v-else class="empty-state">
                <div class="empty-icon">🔍</div>
                <h3 class="empty-title">
                  {{ productsStore.products.length === 0 ? 'Loading products...' : 'No products found' }}
                </h3>
                <p class="empty-description">
                  {{ productsStore.products.length === 0 ? 'Please wait while we load the products.' : 'Try adjusting your filters or search criteria.' }}
                </p>
                <button v-if="productsStore.products.length > 0" @click="clearAllFilters" class="btn btn-primary">
                  Clear Filters
                </button>
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <div v-if="!isLoading && totalPages > 1" class="pagination-container">
            <div class="pagination">
              <button 
                @click="goToPage(currentPage - 1)"
                :disabled="currentPage === 1"
                class="pagination-btn"
              >
                <svg class="pagination-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
                </svg>
                Previous
              </button>
              
              <div class="pagination-numbers">
                <button 
                  v-for="page in visiblePages" 
                  :key="page"
                  @click="goToPage(page)"
                  :class="['pagination-number', { active: page === currentPage }]"
                  v-show="page !== '...'"
                >
                  {{ page }}
                </button>
                <span v-if="visiblePages.includes('...')" class="pagination-ellipsis">...</span>
              </div>
              
              <button 
                @click="goToPage(currentPage + 1)"
                :disabled="currentPage === totalPages"
                class="pagination-btn"
              >
                Next
                <svg class="pagination-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                </svg>
              </button>
            </div>
            
            <div class="pagination-info">
              Showing {{ (currentPage - 1) * itemsPerPage + 1 }} - {{ Math.min(currentPage * itemsPerPage, totalResults) }} of {{ totalResults }} products
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductsStore } from '../stores/products.js'
import { useUIStore } from '../stores/ui.js'
import ProductCard from '../components/ProductCard.vue'
import FilterSidebar from '../components/FilterSidebar.vue'
import { apiUtils } from '../services/api.js'

// Router
const route = useRoute()
const router = useRouter()

// Stores
const productsStore = useProductsStore()
const uiStore = useUIStore()

// Reactive data
const viewMode = ref('grid')
const showMobileFilters = ref(false)
const sortOption = ref('name-asc')
const searchDebounceTimeout = ref(null)
const isInitialized = ref(true) // Start as true to show content immediately
const componentMounted = ref(true) // Start as true

// Show component immediately when created
// componentMounted.value = true

// Computed properties
const isLoading = computed(() => productsStore.isLoading)
const displayedProducts = computed(() => productsStore.paginatedProducts)
const totalResults = computed(() => productsStore.filteredProducts.length)
const currentPage = computed(() => productsStore.pagination.currentPage)
const totalPages = computed(() => productsStore.pagination.totalPages)
const itemsPerPage = computed(() => productsStore.pagination.itemsPerPage)
const filters = computed(() => productsStore.filters)

const hasActiveFilters = computed(() => {
  return filters.value.category !== '' ||
         filters.value.rating > 0 ||
         filters.value.inStockOnly ||
         filters.value.onSaleOnly ||
         (filters.value.selectedBrands && filters.value.selectedBrands.length > 0)
})

const pageTitle = computed(() => {
  if (route.query.search) {
    return `Search results for "${route.query.search}"`
  } else if (route.query.category) {
    return formatCategory(route.query.category)
  } else {
    return 'All Products'
  }
})

const pageDescription = computed(() => {
  if (route.query.search) {
    return `Found ${totalResults.value} products matching your search`
  } else if (route.query.category) {
    return `Browse our collection of ${formatCategory(route.query.category).toLowerCase()}`
  } else {
    return 'Discover our complete range of tech gadgets and electronics'
  }
})

const visiblePages = computed(() => {
  const pages = []
  const total = totalPages.value
  const current = currentPage.value
  
  if (total <= 7) {
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    pages.push(1)
    
    if (current > 4) {
      pages.push('...')
    }
    
    const start = Math.max(2, current - 2)
    const end = Math.min(total - 1, current + 2)
    
    for (let i = start; i <= end; i++) {
      pages.push(i)
    }
    
    if (current < total - 3) {
      pages.push('...')
    }
    
    pages.push(total)
  }
  
  return pages
})

// Methods
const formatCategory = (category) => {
  return category.split('-').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const handleFiltersChanged = (newFilters) => {
  productsStore.updateFilters(newFilters)
  updateURL()
}

const handleSortChange = () => {
  const [sortBy, sortOrder] = sortOption.value.split('-')
  productsStore.updateFilters({ sortBy, sortOrder })
}

const clearFilter = (filterKey) => {
  const newFilters = { ...filters.value }
  
  if (filterKey === 'category') {
    newFilters.category = ''
  } else if (filterKey === 'rating') {
    newFilters.rating = 0
  } else if (filterKey === 'inStockOnly') {
    newFilters.inStockOnly = false
  } else if (filterKey === 'onSaleOnly') {
    newFilters.onSaleOnly = false
  }
  
  productsStore.updateFilters(newFilters)
  updateURL()
}

const clearAllFilters = () => {
  productsStore.resetFilters()
  updateURL()
}

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    productsStore.setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const updateURL = () => {
  const query = {}
  
  if (filters.value.category) {
    query.category = filters.value.category
  }
  
  if (filters.value.searchQuery) {
    query.search = filters.value.searchQuery
  }
  
  if (filters.value.rating > 0) {
    query.rating = filters.value.rating
  }
  
  if (filters.value.inStockOnly) {
    query.inStock = 'true'
  }
  
  if (filters.value.onSaleOnly) {
    query.onSale = 'true'
  }
  
  router.replace({ query })
}

const initializeFromQuery = () => {
  const query = route.query
  const newFilters = {}
  
  if (query.category) {
    newFilters.category = query.category
  }
  
  if (query.search) {
    newFilters.searchQuery = query.search
  }
  
  if (query.rating) {
    newFilters.rating = parseInt(query.rating)
  }
  
  if (query.inStock === 'true') {
    newFilters.inStockOnly = true
  }
  
  if (query.onSale === 'true') {
    newFilters.onSaleOnly = true
  }
  
  if (Object.keys(newFilters).length > 0) {
    productsStore.updateFilters(newFilters)
  }
}

const handleSearch = async () => {
  if (route.query.search) {
    await productsStore.searchProducts(route.query.search)
  } else if (route.query.category) {
    await productsStore.fetchProductsByCategory(route.query.category)
  } else {
    await productsStore.fetchProducts()
  }
}

const retryLoad = async () => {
  console.log('Retrying product load...')
  isInitialized.value = false
  await initializeProducts()
}

const initializeProducts = async () => {
  try {
    console.log('Initializing Products page...')
    
    // Don't block the UI - set loading but allow component to show
    // Initialize the store in background
    if (productsStore.products.length === 0) {
      await productsStore.initialize()
    }
    
    console.log('Store initialized')
    
    // Handle route query parameters
    initializeFromQuery()
    console.log('Query initialized')
    
    // Perform search based on current state
    await handleSearch()
    console.log('Search completed')
    
    // Set the sort option after initialization
    sortOption.value = `${filters.value.sortBy}-${filters.value.sortOrder}`
    
    console.log('Products page fully initialized')
    
  } catch (error) {
    console.error('Error loading products:', error)
  }
}

// Watch for route changes
watch(() => route.query, async (newQuery, oldQuery) => {
  // Only run if component is properly initialized
  if (isInitialized.value && JSON.stringify(newQuery) !== JSON.stringify(oldQuery)) {
    console.log('Route query changed, reinitializing...')
    initializeFromQuery()
    await handleSearch()
  }
}, { immediate: false })

// Watch for sort option changes
watch(() => filters.value, (newFilters) => {
  if (isInitialized.value) {
    sortOption.value = `${newFilters.sortBy}-${newFilters.sortOrder}`
  }
})

// Lifecycle
onMounted(async () => {
  console.log('Products component mounted')
  await initializeProducts()
})

onUnmounted(() => {
  clearTimeout(searchDebounceTimeout.value)
})
</script>

<style scoped>
.products-page {
  min-height: 100vh;
  padding: var(--spacing-xl) 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: var(--spacing-xl);
  padding-bottom: var(--spacing-lg);
  border-bottom: 1px solid var(--border-light);
}

.header-content {
  flex: 1;
}

.page-title {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin: 0 0 var(--spacing-sm) 0;
}

.page-description {
  font-size: var(--text-lg);
  color: var(--text-secondary);
  margin: 0;
}

.view-controls {
  display: flex;
  gap: var(--spacing-xs);
  background-color: var(--bg-secondary);
  padding: var(--spacing-xs);
  border-radius: var(--radius-md);
}

.view-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  background: none;
  border: none;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.view-btn:hover {
  color: var(--text-primary);
}

.view-btn.active {
  background-color: var(--bg-primary);
  color: var(--primary-color);
  box-shadow: var(--shadow-sm);
}

.view-icon {
  width: 1.25rem;
  height: 1.25rem;
}

.products-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: var(--spacing-xl);
}

.products-main {
  min-width: 0;
}

.products-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--spacing-lg);
  gap: var(--spacing-lg);
}

.toolbar-left {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.filters-toggle-btn {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  align-self: flex-start;
}

.filters-toggle-btn:hover {
  background-color: var(--bg-tertiary);
  color: var(--text-primary);
}

.filter-icon {
  width: 1rem;
  height: 1rem;
}

.results-info {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.results-count {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  font-weight: var(--font-medium);
}

.active-filters {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.filter-label {
  font-size: var(--text-xs);
  color: var(--text-light);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.filter-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-xs);
  align-items: center;
}

.filter-tag {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-xs) var(--spacing-sm);
  background-color: var(--primary-color);
  color: var(--text-white);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
}

.filter-remove {
  background: none;
  border: none;
  color: var(--text-white);
  cursor: pointer;
  font-size: var(--text-xs);
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  transition: background-color var(--transition-fast);
}

.filter-remove:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.clear-all-btn {
  background: none;
  border: 1px solid var(--border-light);
  color: var(--text-secondary);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.clear-all-btn:hover {
  background-color: var(--bg-secondary);
  color: var(--text-primary);
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.sort-select {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  background-color: var(--bg-primary);
  color: var(--text-primary);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: border-color var(--transition-fast);
}

.sort-select:focus {
  outline: none;
  border-color: var(--primary-color);
}

.products-container {
  margin-bottom: var(--spacing-xl);
}

.products-grid {
  display: grid;
  gap: var(--spacing-lg);
}

.products-grid.grid-view {
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
}

.products-grid.list-view {
  grid-template-columns: 1fr;
  gap: var(--spacing-md);
}

.empty-state {
  text-align: center;
  padding: var(--spacing-2xl);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: var(--spacing-lg);
  opacity: 0.5;
}

.empty-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0 0 var(--spacing-md) 0;
}

.empty-description {
  color: var(--text-secondary);
  margin: 0 0 var(--spacing-lg) 0;
}

.loading-container {
  margin-bottom: var(--spacing-xl);
}

.products-skeleton {
  display: grid;
  gap: var(--spacing-lg);
}

.products-skeleton.grid-view {
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
}

.products-skeleton.list-view {
  grid-template-columns: 1fr;
  gap: var(--spacing-md);
}

.product-skeleton {
  background-color: var(--bg-secondary);
  border-radius: var(--radius-lg);
  height: 350px;
  animation: skeleton-loading 1.5s infinite;
}

.product-skeleton.list-skeleton {
  height: 200px;
}

.pagination-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
  margin-top: var(--spacing-xl);
}

.pagination {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.pagination-btn {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  font-size: var(--text-sm);
}

.pagination-btn:hover:not(:disabled) {
  background-color: var(--bg-secondary);
  color: var(--text-primary);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-icon {
  width: 1rem;
  height: 1rem;
}

.pagination-numbers {
  display: flex;
  gap: var(--spacing-xs);
}

.pagination-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  font-size: var(--text-sm);
}

.pagination-number:hover {
  background-color: var(--bg-secondary);
  color: var(--text-primary);
}

.pagination-number.active {
  background-color: var(--primary-color);
  color: var(--text-white);
  border-color: var(--primary-color);
}

.pagination-ellipsis {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  color: var(--text-light);
}

.pagination-info {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

/* Responsive Design */
@media (max-width: 1024px) {
  .products-layout {
    grid-template-columns: 1fr;
    gap: var(--spacing-lg);
  }
  
  .products-grid.grid-view {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-lg);
  }
  
  .view-controls {
    align-self: flex-end;
  }
  
  .products-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: var(--spacing-md);
  }
  
  .toolbar-right {
    justify-content: flex-end;
  }
  
  .products-grid.grid-view {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
  
  .pagination {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .pagination-btn {
    font-size: var(--text-xs);
    padding: var(--spacing-xs) var(--spacing-sm);
  }
  
  .pagination-number {
    width: 2rem;
    height: 2rem;
    font-size: var(--text-xs);
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: var(--text-2xl);
  }
  
  .products-grid.grid-view {
    grid-template-columns: 1fr;
  }
  
  .filter-tags {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .pagination-info {
    text-align: center;
    font-size: var(--text-xs);
  }
}

.error-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  padding: var(--spacing-xl);
}

.error-page {
  text-align: center;
  max-width: 400px;
}

.error-icon {
  font-size: 4rem;
  margin-bottom: var(--spacing-lg);
}

.error-title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--spacing-sm);
}

.error-description {
  color: var(--text-secondary);
  margin-bottom: var(--spacing-lg);
  line-height: 1.6;
}

.loading-overlay {
  position: relative;
  min-height: 400px;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
