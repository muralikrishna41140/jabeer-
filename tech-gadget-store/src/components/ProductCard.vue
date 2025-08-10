<template>
  <div class="product-card" @click="handleCardClick">
    <!-- Product Image -->
    <div class="product-image-container">
      <img 
        v-if="!imageError"
        :src="product.thumbnail" 
        :alt="product.title"
        class="product-image"
        @error="handleImageError"
        @load="handleImageLoad"
        loading="lazy"
      >
      
      <!-- Fallback image when original fails -->
      <div v-else class="product-image-fallback">
        <svg class="fallback-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span class="fallback-text">{{ product.title }}</span>
      </div>
      
      <!-- Discount Badge -->
      <div v-if="product.discountPercentage > 0" class="discount-badge">
        -{{ Math.round(product.discountPercentage) }}%
      </div>
      
      <!-- Quick Actions -->
      <div class="product-actions">
        <button 
          @click.stop="toggleWishlist"
          :class="['action-btn', 'wishlist-btn', { active: isInWishlist }]"
          :title="isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'"
        >
          <svg class="action-icon" fill="currentColor" viewBox="0 0 24 24">
            <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
        
        <button 
          @click.stop="quickView"
          class="action-btn quick-view-btn"
          title="Quick view"
        >
          <svg class="action-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        </button>
      </div>
      
      <!-- Stock Status -->
      <div v-if="!product.isInStock" class="stock-status out-of-stock">
        Out of Stock
      </div>
      <div v-else-if="product.stock <= 5" class="stock-status low-stock">
        Only {{ product.stock }} left
      </div>
    </div>

    <!-- Product Info -->
    <div class="product-info">
      <!-- Category & Brand -->
      <div class="product-meta">
        <span class="product-category">{{ formatCategory(product.category) }}</span>
        <span v-if="product.brand" class="product-brand">{{ product.brand }}</span>
      </div>
      
      <!-- Title -->
      <h3 class="product-title">{{ product.title }}</h3>
      
      <!-- Rating -->
      <div class="product-rating">
        <div class="stars">
          <span 
            v-for="star in 5" 
            :key="star"
            :class="['star', { filled: star <= Math.round(product.rating) }]"
          >
            ★
          </span>
        </div>
        <span class="rating-text">({{ product.rating?.toFixed(1) || '0.0' }})</span>
      </div>
      
      <!-- Price -->
      <div class="product-price">
        <span v-if="product.discountPercentage > 0" class="original-price">
          {{ product.formattedPrice }}
        </span>
        <span class="current-price">
          {{ product.formattedDiscountedPrice || product.formattedPrice }}
        </span>
      </div>
      
      <!-- Description Preview -->
      <p v-if="showDescription" class="product-description">
        {{ truncatedDescription }}
      </p>
    </div>

    <!-- Add to Cart Button -->
    <div class="product-footer">
      <button 
        v-if="!isInCart"
        @click.stop="addToCart"
        :disabled="!product.isInStock || isLoading"
        class="btn btn-primary add-to-cart-btn"
      >
        <svg v-if="isLoading" class="loading" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" opacity="0.3"/>
          <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
        </svg>
        <span v-else>Add to Cart</span>
      </button>
      
      <div v-else class="quantity-controls">
        <button 
          @click.stop="decrementQuantity"
          class="quantity-btn"
          :disabled="isLoading"
        >
          -
        </button>
        <span class="quantity-display">{{ cartQuantity }}</span>
        <button 
          @click.stop="incrementQuantity"
          class="quantity-btn"
          :disabled="isLoading || cartQuantity >= product.stock"
        >
          +
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart.js'
import { useUIStore } from '../stores/ui.js'
import { useAuthStore } from '../stores/auth.js'

// Props
const props = defineProps({
  product: {
    type: Object,
    required: true
  },
  showDescription: {
    type: Boolean,
    default: false
  },
  layout: {
    type: String,
    default: 'grid' // grid or list
  }
})

// Stores
const cartStore = useCartStore()
const uiStore = useUIStore()
const authStore = useAuthStore()
const router = useRouter()

// Reactive data
const isLoading = ref(false)
const imageError = ref(false)

// Computed properties
const isInCart = computed(() => cartStore.isInCart(props.product.id))
const cartQuantity = computed(() => cartStore.getProductQuantity(props.product.id))
const isInWishlist = computed(() => cartStore.isInWishlist(props.product.id))

const truncatedDescription = computed(() => {
  if (!props.product.description) return ''
  const maxLength = props.layout === 'list' ? 150 : 80
  return props.product.description.length > maxLength
    ? props.product.description.substring(0, maxLength) + '...'
    : props.product.description
})

// Methods
const formatCategory = (category) => {
  return category?.split('-').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ') || ''
}

const handleCardClick = () => {
  router.push(`/product/${props.product.id}`)
}

const handleImageError = (event) => {
  const img = event.target
  console.log('Image error for:', props.product.title, 'URL:', img.src)
  
  // Try to use a placeholder image service first
  if (!img.src.includes('placeholder')) {
    img.src = `https://via.placeholder.com/300x300/f3f4f6/6b7280?text=${encodeURIComponent(props.product.title.substring(0, 20))}`
  } else {
    // If placeholder also fails, show our custom fallback
    imageError.value = true
  }
}

const handleImageLoad = (event) => {
  console.log('Image loaded successfully for:', props.product.title, 'URL:', event.target.src)
}

const addToCart = async () => {
  // Check if user is authenticated
  if (!authStore.isAuthenticated) {
    uiStore.showNotification({
      type: 'info',
      message: 'Please sign in to add items to your cart',
      duration: 4000
    })
    router.push('/login')
    return
  }

  isLoading.value = true
  
  try {
    const success = cartStore.addToCart(props.product, 1)
    
    if (success) {
      uiStore.showNotification({
        type: 'success',
        message: `${props.product.title} added to cart`,
        duration: 3000
      })
    } else {
      uiStore.showNotification({
        type: 'error',
        message: cartStore.error || 'Failed to add item to cart',
        duration: 3000
      })
    }
  } catch (error) {
    console.error('Error adding to cart:', error)
    uiStore.showNotification({
      type: 'error',
      message: 'Failed to add item to cart',
      duration: 3000
    })
  } finally {
    isLoading.value = false
  }
}

const incrementQuantity = async () => {
  isLoading.value = true
  
  try {
    const success = cartStore.incrementQuantity(props.product.id)
    
    if (!success) {
      uiStore.showNotification({
        type: 'warning',
        message: cartStore.error || 'Cannot increase quantity',
        duration: 3000
      })
    }
  } catch (error) {
    console.error('Error updating quantity:', error)
  } finally {
    isLoading.value = false
  }
}

const decrementQuantity = async () => {
  isLoading.value = true
  
  try {
    cartStore.decrementQuantity(props.product.id)
  } catch (error) {
    console.error('Error updating quantity:', error)
  } finally {
    isLoading.value = false
  }
}

const toggleWishlist = () => {
  // Check if user is authenticated
  if (!authStore.isAuthenticated) {
    uiStore.showNotification({
      type: 'info',
      message: 'Please sign in to add items to your wishlist',
      duration: 4000
    })
    router.push('/login')
    return
  }

  const success = cartStore.toggleWishlist(props.product)
  
  if (success) {
    const message = isInWishlist.value 
      ? `${props.product.title} added to wishlist`
      : `${props.product.title} removed from wishlist`
    
    uiStore.showNotification({
      type: 'info',
      message,
      duration: 2000
    })
  }
}

const quickView = () => {
  uiStore.openModal('productQuickView', props.product)
}
</script>

<style scoped>
.product-card {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: all var(--transition-normal);
  cursor: pointer;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-color);
}

.product-image-container {
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  background-color: var(--bg-secondary);
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-normal);
}

.product-image-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%);
  color: var(--text-secondary);
  text-align: center;
  padding: var(--spacing-md);
}

.fallback-icon {
  width: 3rem;
  height: 3rem;
  margin-bottom: var(--spacing-sm);
  opacity: 0.5;
}

.fallback-text {
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  line-height: 1.2;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-card:hover .product-image {
  transform: scale(1.05);
}

.discount-badge {
  position: absolute;
  top: var(--spacing-sm);
  left: var(--spacing-sm);
  background-color: var(--danger-color);
  color: var(--text-white);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  z-index: 2;
}

.product-actions {
  position: absolute;
  top: var(--spacing-sm);
  right: var(--spacing-sm);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  opacity: 0;
  transition: opacity var(--transition-normal);
}

.product-card:hover .product-actions {
  opacity: 1;
}

.action-btn {
  width: 2.5rem;
  height: 2.5rem;
  border: none;
  border-radius: 50%;
  background-color: var(--bg-primary);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-fast);
  box-shadow: var(--shadow-md);
}

.action-btn:hover {
  background-color: var(--primary-color);
  color: var(--text-white);
  transform: scale(1.1);
}

.wishlist-btn.active {
  background-color: var(--danger-color);
  color: var(--text-white);
}

.action-icon {
  width: 1.25rem;
  height: 1.25rem;
}

.stock-status {
  position: absolute;
  bottom: var(--spacing-sm);
  left: var(--spacing-sm);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
}

.out-of-stock {
  background-color: var(--danger-color);
  color: var(--text-white);
}

.low-stock {
  background-color: var(--warning-color);
  color: var(--text-white);
}

.product-info {
  padding: var(--spacing-lg);
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--spacing-sm);
}

.product-category {
  font-size: var(--text-xs);
  color: var(--text-light);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.product-brand {
  font-size: var(--text-xs);
  color: var(--primary-color);
  font-weight: var(--font-medium);
}

.product-title {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  line-height: 1.4;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-rating {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.stars {
  display: flex;
  gap: 0.125rem;
}

.star {
  color: var(--border-light);
  font-size: var(--text-sm);
  transition: color var(--transition-fast);
}

.star.filled {
  color: var(--warning-color);
}

.rating-text {
  font-size: var(--text-xs);
  color: var(--text-light);
}

.product-price {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  flex-wrap: wrap;
}

.original-price {
  font-size: var(--text-sm);
  color: var(--text-light);
  text-decoration: line-through;
}

.current-price {
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--primary-color);
}

.product-description {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: 1.5;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-footer {
  padding: var(--spacing-lg);
  padding-top: 0;
  margin-top: auto;
}

.add-to-cart-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
}

.add-to-cart-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.quantity-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  background-color: var(--bg-secondary);
  border-radius: var(--radius-md);
  padding: var(--spacing-sm);
}

.quantity-btn {
  width: 2rem;
  height: 2rem;
  border: none;
  border-radius: var(--radius-sm);
  background-color: var(--primary-color);
  color: var(--text-white);
  font-weight: var(--font-medium);
  cursor: pointer;
  transition: all var(--transition-fast);
  display: flex;
  align-items: center;
  justify-content: center;
}

.quantity-btn:hover:not(:disabled) {
  background-color: var(--primary-hover);
  transform: scale(1.05);
}

.quantity-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quantity-display {
  min-width: 2rem;
  text-align: center;
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.loading {
  width: 1rem;
  height: 1rem;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* List layout variant */
.product-card.list-layout {
  flex-direction: row;
  height: auto;
}

.product-card.list-layout .product-image-container {
  aspect-ratio: 1;
  width: 200px;
  flex-shrink: 0;
}

.product-card.list-layout .product-info {
  flex: 1;
  padding: var(--spacing-lg);
}

.product-card.list-layout .product-footer {
  padding: var(--spacing-lg);
  margin-top: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 150px;
}

/* Responsive design */
@media (max-width: 768px) {
  .product-info {
    padding: var(--spacing-md);
  }
  
  .product-footer {
    padding: var(--spacing-md);
    padding-top: 0;
  }
  
  .product-title {
    font-size: var(--text-sm);
  }
  
  .current-price {
    font-size: var(--text-base);
  }
  
  .product-actions {
    opacity: 1;
  }
  
  .action-btn {
    width: 2rem;
    height: 2rem;
  }
  
  .action-icon {
    width: 1rem;
    height: 1rem;
  }
}
</style>
