<template>
  <aside class="filter-sidebar" :class="{ 'mobile-open': isMobileOpen }">
    <div class="sidebar-header">
      <h3 class="sidebar-title">Filters</h3>
      <button 
        v-if="hasActiveFilters" 
        @click="clearAllFilters" 
        class="clear-filters-btn"
      >
        Clear All
      </button>
      <button 
        v-if="isMobile" 
        @click="$emit('close')" 
        class="close-btn"
      >
        ✕
      </button>
    </div>

    <div class="sidebar-content">
      <!-- Categories Filter -->
      <div class="filter-section">
        <h4 class="filter-title">Categories</h4>
        <div class="filter-content">
          <label class="filter-option">
            <input 
              type="radio" 
              :value="''" 
              v-model="localFilters.category"
              @change="updateFilters"
            >
            <span class="filter-label">All Categories</span>
            <span class="filter-count">({{ totalProductsCount }})</span>
          </label>
          
          <label 
            v-for="category in categories" 
            :key="category"
            class="filter-option"
          >
            <input 
              type="radio" 
              :value="category" 
              v-model="localFilters.category"
              @change="updateFilters"
            >
            <span class="filter-label">{{ formatCategory(category) }}</span>
            <span class="filter-count">({{ getCategoryCount(category) }})</span>
          </label>
        </div>
      </div>

      <!-- Price Range Filter -->
      <div class="filter-section">
        <h4 class="filter-title">Price Range</h4>
        <div class="filter-content">
          <div class="price-inputs">
            <div class="price-input-group">
              <label class="price-label">Min</label>
              <input 
                v-model.number="localFilters.priceRange.min"
                @input="debouncedUpdateFilters"
                type="number" 
                :min="priceRange.min"
                :max="priceRange.max"
                class="price-input"
                placeholder="0"
              >
            </div>
            <div class="price-input-group">
              <label class="price-label">Max</label>
              <input 
                v-model.number="localFilters.priceRange.max"
                @input="debouncedUpdateFilters"
                type="number" 
                :min="priceRange.min"
                :max="priceRange.max"
                class="price-input"
                placeholder="1000"
              >
            </div>
          </div>
          
          <!-- Price Range Slider -->
          <div class="price-slider-container">
            <input 
              v-model.number="localFilters.priceRange.min"
              @input="debouncedUpdateFilters"
              type="range" 
              :min="priceRange.min"
              :max="priceRange.max"
              :step="10"
              class="price-slider min-slider"
            >
            <input 
              v-model.number="localFilters.priceRange.max"
              @input="debouncedUpdateFilters"
              type="range" 
              :min="priceRange.min"
              :max="priceRange.max"
              :step="10"
              class="price-slider max-slider"
            >
          </div>
          
          <div class="price-display">
            {{ formatPrice(localFilters.priceRange.min) }} - {{ formatPrice(localFilters.priceRange.max) }}
          </div>
        </div>
      </div>

      <!-- Rating Filter -->
      <div class="filter-section">
        <h4 class="filter-title">Minimum Rating</h4>
        <div class="filter-content">
          <label 
            v-for="rating in [0, 1, 2, 3, 4]" 
            :key="rating"
            class="filter-option rating-option"
          >
            <input 
              type="radio" 
              :value="rating" 
              v-model.number="localFilters.rating"
              @change="updateFilters"
            >
            <div class="rating-display">
              <div class="stars">
                <span 
                  v-for="star in 5" 
                  :key="star"
                  :class="['star', { filled: star <= (rating || 5) }]"
                >
                  ★
                </span>
              </div>
              <span class="rating-text">
                {{ rating === 0 ? 'All Ratings' : `${rating}+ Stars` }}
              </span>
            </div>
          </label>
        </div>
      </div>

      <!-- Availability Filter -->
      <div class="filter-section">
        <h4 class="filter-title">Availability</h4>
        <div class="filter-content">
          <label class="filter-option checkbox-option">
            <input 
              type="checkbox" 
              v-model="localFilters.inStockOnly"
              @change="updateFilters"
            >
            <span class="filter-label">In Stock Only</span>
          </label>
          
          <label class="filter-option checkbox-option">
            <input 
              type="checkbox" 
              v-model="localFilters.onSaleOnly"
              @change="updateFilters"
            >
            <span class="filter-label">On Sale Only</span>
          </label>
        </div>
      </div>

      <!-- Brand Filter (if brands are available) -->
      <div v-if="brands.length > 0" class="filter-section">
        <h4 class="filter-title">Brands</h4>
        <div class="filter-content">
          <div class="brand-search">
            <input 
              v-model="brandSearchQuery"
              type="text" 
              placeholder="Search brands..."
              class="brand-search-input"
            >
          </div>
          <div class="brand-list">
            <label 
              v-for="brand in filteredBrands" 
              :key="brand"
              class="filter-option checkbox-option"
            >
              <input 
                type="checkbox" 
                :value="brand"
                v-model="localFilters.selectedBrands"
                @change="updateFilters"
              >
              <span class="filter-label">{{ brand }}</span>
              <span class="filter-count">({{ getBrandCount(brand) }})</span>
            </label>
          </div>
        </div>
      </div>

      <!-- Sort Options -->
      <div class="filter-section">
        <h4 class="filter-title">Sort By</h4>
        <div class="filter-content">
          <select 
            v-model="localFilters.sortBy"
            @change="updateFilters"
            class="sort-select"
          >
            <option value="name">Name</option>
            <option value="price">Price</option>
            <option value="rating">Rating</option>
            <option value="newest">Newest</option>
          </select>
          
          <div class="sort-order">
            <label class="filter-option">
              <input 
                type="radio" 
                value="asc" 
                v-model="localFilters.sortOrder"
                @change="updateFilters"
              >
              <span class="filter-label">
                {{ localFilters.sortBy === 'name' ? 'A-Z' : 'Low to High' }}
              </span>
            </label>
            <label class="filter-option">
              <input 
                type="radio" 
                value="desc" 
                v-model="localFilters.sortOrder"
                @change="updateFilters"
              >
              <span class="filter-label">
                {{ localFilters.sortBy === 'name' ? 'Z-A' : 'High to Low' }}
              </span>
            </label>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useProductsStore } from '../stores/products.js'
import { apiUtils } from '../services/api.js'

// Props
const props = defineProps({
  isMobileOpen: {
    type: Boolean,
    default: false
  },
  isMobile: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['close', 'filtersChanged'])

// Store
const productsStore = useProductsStore()

// Reactive data
const brandSearchQuery = ref('')
const localFilters = ref({
  category: '',
  priceRange: {
    min: 0,
    max: 10000
  },
  rating: 0,
  inStockOnly: false,
  onSaleOnly: false,
  selectedBrands: [],
  sortBy: 'name',
  sortOrder: 'asc'
})

// Computed properties
const categories = computed(() => productsStore.categories)
const priceRange = computed(() => productsStore.priceRange)
const totalProductsCount = computed(() => productsStore.products.length)

const brands = computed(() => {
  const brandSet = new Set()
  productsStore.products.forEach(product => {
    if (product.brand) {
      brandSet.add(product.brand)
    }
  })
  return Array.from(brandSet).sort()
})

const filteredBrands = computed(() => {
  if (!brandSearchQuery.value) return brands.value
  return brands.value.filter(brand => 
    brand.toLowerCase().includes(brandSearchQuery.value.toLowerCase())
  )
})

const hasActiveFilters = computed(() => {
  return localFilters.value.category !== '' ||
         localFilters.value.priceRange.min > 0 ||
         localFilters.value.priceRange.max < 10000 ||
         localFilters.value.rating > 0 ||
         localFilters.value.inStockOnly ||
         localFilters.value.onSaleOnly ||
         localFilters.value.selectedBrands.length > 0
})

// Methods
const formatCategory = (category) => {
  return category.split('-').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatPrice = (price) => {
  return apiUtils.formatPrice(price)
}

const getCategoryCount = (category) => {
  return productsStore.products.filter(product => 
    product.category === category
  ).length
}

const getBrandCount = (brand) => {
  return productsStore.products.filter(product => 
    product.brand === brand
  ).length
}

const updateFilters = () => {
  // Validate price range
  if (localFilters.value.priceRange.min > localFilters.value.priceRange.max) {
    localFilters.value.priceRange.min = localFilters.value.priceRange.max
  }
  
  emit('filtersChanged', { ...localFilters.value })
}

const debouncedUpdateFilters = apiUtils.debounce(updateFilters, 500)

const clearAllFilters = () => {
  localFilters.value = {
    category: '',
    priceRange: {
      min: priceRange.value.min,
      max: priceRange.value.max
    },
    rating: 0,
    inStockOnly: false,
    onSaleOnly: false,
    selectedBrands: [],
    sortBy: 'name',
    sortOrder: 'asc'
  }
  updateFilters()
}

// Watch for external filter changes
watch(() => productsStore.filters, (newFilters) => {
  if (newFilters) {
    localFilters.value = { ...newFilters }
  }
}, { deep: true, immediate: true })

// Watch for price range changes from store
watch(() => priceRange.value, (newRange) => {
  if (newRange && (localFilters.value.priceRange.min === 0 && localFilters.value.priceRange.max === 10000)) {
    localFilters.value.priceRange.min = newRange.min
    localFilters.value.priceRange.max = newRange.max
  }
}, { immediate: true })

// Initialize
onMounted(() => {
  if (priceRange.value) {
    localFilters.value.priceRange.min = priceRange.value.min
    localFilters.value.priceRange.max = priceRange.value.max
  }
})
</script>

<style scoped>
.filter-sidebar {
  width: 280px;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  height: fit-content;
  position: sticky;
  top: 100px;
  transition: all var(--transition-normal);
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-lg);
  border-bottom: 1px solid var(--border-light);
}

.sidebar-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0;
}

.clear-filters-btn {
  background: none;
  border: none;
  color: var(--primary-color);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: color var(--transition-fast);
}

.clear-filters-btn:hover {
  color: var(--primary-hover);
}

.close-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: var(--text-lg);
  cursor: pointer;
  padding: var(--spacing-xs);
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.close-btn:hover {
  background-color: var(--bg-secondary);
  color: var(--text-primary);
}

.sidebar-content {
  padding: 0;
  max-height: calc(100vh - 200px);
  overflow-y: auto;
}

.filter-section {
  border-bottom: 1px solid var(--border-light);
}

.filter-section:last-child {
  border-bottom: none;
}

.filter-title {
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  margin: 0;
  padding: var(--spacing-lg) var(--spacing-lg) var(--spacing-md);
}

.filter-content {
  padding: 0 var(--spacing-lg) var(--spacing-lg);
}

.filter-option {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) 0;
  cursor: pointer;
  transition: all var(--transition-fast);
  border-radius: var(--radius-sm);
}

.filter-option:hover {
  background-color: var(--bg-secondary);
  padding-left: var(--spacing-sm);
  padding-right: var(--spacing-sm);
}

.filter-option input[type="radio"],
.filter-option input[type="checkbox"] {
  margin: 0;
  cursor: pointer;
}

.filter-label {
  flex: 1;
  font-size: var(--text-sm);
  color: var(--text-secondary);
  cursor: pointer;
}

.filter-count {
  font-size: var(--text-xs);
  color: var(--text-light);
}

.rating-option {
  align-items: flex-start;
}

.rating-display {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  flex: 1;
}

.stars {
  display: flex;
  gap: 0.125rem;
}

.star {
  color: var(--border-light);
  font-size: var(--text-sm);
}

.star.filled {
  color: var(--warning-color);
}

.rating-text {
  font-size: var(--text-xs);
  color: var(--text-light);
}

.price-inputs {
  display: flex;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
}

.price-input-group {
  flex: 1;
}

.price-label {
  display: block;
  font-size: var(--text-xs);
  color: var(--text-light);
  margin-bottom: var(--spacing-xs);
}

.price-input {
  width: 100%;
  padding: var(--spacing-sm);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  background-color: var(--bg-secondary);
}

.price-input:focus {
  outline: none;
  border-color: var(--primary-color);
}

.price-slider-container {
  position: relative;
  margin: var(--spacing-md) 0;
  height: 20px;
}

.price-slider {
  position: absolute;
  width: 100%;
  height: 4px;
  background: none;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
}

.price-slider::-webkit-slider-track {
  height: 4px;
  background: var(--border-light);
  border-radius: 2px;
}

.price-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  background: var(--primary-color);
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid var(--bg-primary);
  box-shadow: var(--shadow-sm);
}

.price-slider::-moz-range-track {
  height: 4px;
  background: var(--border-light);
  border-radius: 2px;
  border: none;
}

.price-slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  background: var(--primary-color);
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid var(--bg-primary);
  box-shadow: var(--shadow-sm);
}

.price-display {
  text-align: center;
  font-size: var(--text-sm);
  color: var(--text-primary);
  font-weight: var(--font-medium);
}

.checkbox-option {
  padding: var(--spacing-sm) 0;
}

.brand-search {
  margin-bottom: var(--spacing-md);
}

.brand-search-input {
  width: 100%;
  padding: var(--spacing-sm);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  background-color: var(--bg-secondary);
}

.brand-search-input:focus {
  outline: none;
  border-color: var(--primary-color);
}

.brand-list {
  max-height: 200px;
  overflow-y: auto;
}

.sort-select {
  width: 100%;
  padding: var(--spacing-sm);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  background-color: var(--bg-secondary);
  margin-bottom: var(--spacing-md);
}

.sort-select:focus {
  outline: none;
  border-color: var(--primary-color);
}

.sort-order {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

/* Mobile styles */
@media (max-width: 768px) {
  .filter-sidebar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: 100vh;
    z-index: 200;
    border-radius: 0;
    transform: translateX(-100%);
    transition: transform var(--transition-normal);
  }
  
  .filter-sidebar.mobile-open {
    transform: translateX(0);
  }
  
  .sidebar-content {
    max-height: calc(100vh - 80px);
  }
}
</style>
