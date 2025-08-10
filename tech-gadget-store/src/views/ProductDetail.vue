<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductsStore } from '../stores/products.js'
import { useCartStore } from '../stores/cart.js'
import { useUIStore } from '../stores/ui.js'

const route = useRoute()
const router = useRouter()
const productsStore = useProductsStore()
const cartStore = useCartStore()
const uiStore = useUIStore()

const product = ref(null)
const loading = ref(true)
const error = ref(null)
const selectedImage = ref(0)
const quantity = ref(1)
const showFullDescription = ref(false)

// Related products
const relatedProducts = computed(() => {
  if (!product.value) return []
  return productsStore.products
    .filter(p => p.category === product.value.category && p.id !== product.value.id)
    .slice(0, 4)
})

// Check if product is in cart
const isInCart = computed(() => cartStore.isInCart(product.value?.id))

// Check if product is in wishlist
const isInWishlist = computed(() => cartStore.isInWishlist(product.value?.id))

// Product rating stars
const ratingStars = computed(() => {
  if (!product.value?.rating) return []
  const rating = product.value.rating
  const stars = []
  for (let i = 1; i <= 5; i++) {
    if (i <= rating) {
      stars.push('full')
    } else if (i - 0.5 <= rating) {
      stars.push('half')
    } else {
      stars.push('empty')
    }
  }
  return stars
})

// Fetch product data
const fetchProduct = async () => {
  try {
    loading.value = true
    error.value = null
    const productId = route.params.id
    
    product.value = await productsStore.fetchProductById(productId)
    
    if (!product.value) {
      error.value = 'Product not found'
    }
  } catch (err) {
    console.error('Error fetching product:', err)
    error.value = 'Failed to load product'
  } finally {
    loading.value = false
  }
}

// Add to cart
const addToCart = () => {
  if (product.value) {
    cartStore.addToCart(product.value, quantity.value)
    uiStore.showNotification({
      type: 'success',
      title: 'Added to Cart',
      message: `${product.value.title} has been added to your cart`
    })
  }
}

// Toggle wishlist
const toggleWishlist = () => {
  if (product.value) {
    cartStore.toggleWishlist(product.value)
    const action = isInWishlist.value ? 'Added to' : 'Removed from'
    uiStore.showNotification({
      type: 'info',
      title: `${action} Wishlist`,
      message: `${product.value.title} has been ${action.toLowerCase()} your wishlist`
    })
  }
}

// Buy now
const buyNow = () => {
  addToCart()
  router.push('/cart')
}

// Share product
const shareProduct = () => {
  if (navigator.share) {
    navigator.share({
      title: product.value.title,
      text: product.value.description,
      url: window.location.href
    })
  } else {
    // Fallback - copy to clipboard
    navigator.clipboard.writeText(window.location.href)
    uiStore.showNotification({
      type: 'success',
      title: 'Link Copied',
      message: 'Product link copied to clipboard'
    })
  }
}

// Image navigation
const previousImage = () => {
  if (product.value?.images) {
    selectedImage.value = selectedImage.value > 0 
      ? selectedImage.value - 1 
      : product.value.images.length - 1
  }
}

const nextImage = () => {
  if (product.value?.images) {
    selectedImage.value = selectedImage.value < product.value.images.length - 1 
      ? selectedImage.value + 1 
      : 0
  }
}

onMounted(() => {
  fetchProduct()
})
</script>

<template>
  <div class="product-detail">
    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Loading product details...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-container">
      <h2>{{ error }}</h2>
      <button @click="$router.go(-1)" class="btn btn-primary">Go Back</button>
    </div>

    <!-- Product Content -->
    <div v-else-if="product" class="product-content">
      <!-- Breadcrumb -->
      <nav class="breadcrumb">
        <router-link to="/">Home</router-link>
        <span class="breadcrumb-separator">></span>
        <router-link to="/products">Products</router-link>
        <span class="breadcrumb-separator">></span>
        <span class="breadcrumb-current">{{ product.title }}</span>
      </nav>

      <!-- Product Main -->
      <div class="product-main">
        <!-- Image Gallery -->
        <div class="product-gallery">
          <div class="main-image">
            <img 
              :src="product.images?.[selectedImage] || product.thumbnail" 
              :alt="product.title"
              class="product-image"
            >
            <div v-if="product.images?.length > 1" class="image-navigation">
              <button @click="previousImage" class="nav-btn nav-prev" aria-label="Previous image">
                ←
              </button>
              <button @click="nextImage" class="nav-btn nav-next" aria-label="Next image">
                →
              </button>
            </div>
          </div>
          
          <!-- Thumbnail List -->
          <div v-if="product.images?.length > 1" class="thumbnail-list">
            <button
              v-for="(image, index) in product.images"
              :key="index"
              @click="selectedImage = index"
              :class="['thumbnail', { active: selectedImage === index }]"
            >
              <img :src="image" :alt="`${product.title} image ${index + 1}`">
            </button>
          </div>
        </div>

        <!-- Product Info -->
        <div class="product-info">
          <div class="product-header">
            <h1 class="product-title">{{ product.title }}</h1>
            <button @click="shareProduct" class="share-btn" aria-label="Share product">
              📤
            </button>
          </div>

          <div class="product-meta">
            <div class="rating-section">
              <div class="stars">
                <span 
                  v-for="(star, index) in ratingStars" 
                  :key="index"
                  :class="['star', star]"
                >
                  ★
                </span>
              </div>
              <span class="rating-text">({{ product.rating }} out of 5)</span>
            </div>
            
            <div class="brand-category">
              <span class="brand">Brand: {{ product.brand }}</span>
              <span class="category">Category: {{ product.category }}</span>
            </div>
          </div>

          <div class="price-section">
            <div class="price-info">
              <span class="current-price">${{ product.price?.toFixed(2) }}</span>
              <span v-if="product.discountPercentage" class="discount">
                {{ product.discountPercentage }}% OFF
              </span>
            </div>
            <div class="stock-info">
              <span :class="['stock-status', product.stock > 10 ? 'in-stock' : 'low-stock']">
                {{ product.stock > 0 ? `${product.stock} in stock` : 'Out of stock' }}
              </span>
            </div>
          </div>

          <!-- Description -->
          <div class="description-section">
            <h3>Description</h3>
            <div class="description-content">
              <p :class="{ 'truncated': !showFullDescription }">
                {{ product.description }}
              </p>
              <button 
                v-if="product.description?.length > 200"
                @click="showFullDescription = !showFullDescription"
                class="toggle-description"
              >
                {{ showFullDescription ? 'Show Less' : 'Show More' }}
              </button>
            </div>
          </div>

          <!-- Purchase Actions -->
          <div class="purchase-actions">
            <div class="quantity-selector">
              <label for="quantity">Quantity:</label>
              <div class="quantity-input">
                <button 
                  @click="quantity = Math.max(1, quantity - 1)"
                  :disabled="quantity <= 1"
                  class="quantity-btn"
                >
                  -
                </button>
                <input 
                  v-model.number="quantity" 
                  type="number" 
                  min="1" 
                  :max="product.stock"
                  class="quantity-field"
                  id="quantity"
                >
                <button 
                  @click="quantity = Math.min(product.stock, quantity + 1)"
                  :disabled="quantity >= product.stock"
                  class="quantity-btn"
                >
                  +
                </button>
              </div>
            </div>

            <div class="action-buttons">
              <button 
                @click="addToCart"
                :disabled="product.stock === 0"
                class="btn btn-primary add-to-cart"
              >
                {{ isInCart ? 'Update Cart' : 'Add to Cart' }}
              </button>
              
              <button 
                @click="buyNow"
                :disabled="product.stock === 0"
                class="btn btn-secondary buy-now"
              >
                Buy Now
              </button>
              
              <button 
                @click="toggleWishlist"
                :class="['btn', 'btn-outline', 'wishlist-btn', { active: isInWishlist }]"
                :aria-label="isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'"
              >
                {{ isInWishlist ? '❤️' : '🤍' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Related Products -->
      <div v-if="relatedProducts.length > 0" class="related-products">
        <h3>Related Products</h3>
        <div class="related-grid">
          <div 
            v-for="relatedProduct in relatedProducts" 
            :key="relatedProduct.id"
            class="related-item"
          >
            <router-link :to="`/product/${relatedProduct.id}`" class="related-link">
              <img :src="relatedProduct.thumbnail" :alt="relatedProduct.title">
              <h4>{{ relatedProduct.title }}</h4>
              <p class="related-price">${{ relatedProduct.price?.toFixed(2) }}</p>
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.product-detail {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--spacing-lg);
}

.loading-container,
.error-container {
  text-align: center;
  padding: var(--spacing-xl) 0;
}

.loading-spinner {
  width: 3rem;
  height: 3rem;
  border: 4px solid var(--border-light);
  border-top: 4px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto var(--spacing-md);
}

/* Breadcrumb */
.breadcrumb {
  margin-bottom: var(--spacing-lg);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.breadcrumb a {
  color: var(--primary-color);
  text-decoration: none;
}

.breadcrumb a:hover {
  text-decoration: underline;
}

.breadcrumb-separator {
  margin: 0 var(--spacing-sm);
}

.breadcrumb-current {
  color: var(--text-primary);
  font-weight: var(--font-medium);
}

/* Product Main */
.product-main {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-xl);
  margin-bottom: var(--spacing-xl);
}

/* Image Gallery */
.product-gallery {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.main-image {
  position: relative;
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  overflow: hidden;
  aspect-ratio: 1;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-navigation {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  transform: translateY(-50%);
  display: flex;
  justify-content: space-between;
  padding: 0 var(--spacing-md);
}

.nav-btn {
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  cursor: pointer;
  font-size: var(--text-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-normal);
}

.nav-btn:hover {
  background: rgba(0, 0, 0, 0.7);
}

/* Thumbnails */
.thumbnail-list {
  display: flex;
  gap: var(--spacing-sm);
  overflow-x: auto;
  padding: var(--spacing-xs) 0;
}

.thumbnail {
  flex-shrink: 0;
  width: 4rem;
  height: 4rem;
  border: 2px solid transparent;
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.thumbnail.active {
  border-color: var(--primary-color);
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Product Info */
.product-info {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.product-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--spacing-md);
}

.product-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin: 0;
  line-height: 1.2;
}

.share-btn {
  background: none;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  padding: var(--spacing-sm);
  cursor: pointer;
  font-size: var(--text-lg);
  transition: all var(--transition-fast);
}

.share-btn:hover {
  background: var(--bg-secondary);
}

/* Product Meta */
.product-meta {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.rating-section {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.stars {
  display: flex;
  gap: 2px;
}

.star {
  font-size: var(--text-lg);
  color: var(--border-light);
}

.star.full {
  color: var(--warning-color);
}

.star.half {
  background: linear-gradient(90deg, var(--warning-color) 50%, var(--border-light) 50%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.rating-text {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.brand-category {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

/* Price Section */
.price-section {
  padding: var(--spacing-lg);
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
}

.price-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-sm);
}

.current-price {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  color: var(--primary-color);
}

.discount {
  background: var(--success-color);
  color: white;
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
}

.stock-status {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
}

.stock-status.in-stock {
  color: var(--success-color);
}

.stock-status.low-stock {
  color: var(--warning-color);
}

/* Description */
.description-section h3 {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0 0 var(--spacing-md) 0;
}

.description-content p {
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0;
}

.description-content p.truncated {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.toggle-description {
  background: none;
  border: none;
  color: var(--primary-color);
  cursor: pointer;
  font-size: var(--text-sm);
  margin-top: var(--spacing-sm);
  text-decoration: underline;
}

/* Purchase Actions */
.purchase-actions {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.quantity-selector {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.quantity-selector label {
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.quantity-input {
  display: flex;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.quantity-btn {
  background: var(--bg-secondary);
  border: none;
  padding: var(--spacing-sm) var(--spacing-md);
  cursor: pointer;
  font-size: var(--text-lg);
  color: var(--text-primary);
  transition: all var(--transition-fast);
}

.quantity-btn:hover:not(:disabled) {
  background: var(--bg-tertiary);
}

.quantity-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quantity-field {
  border: none;
  padding: var(--spacing-sm) var(--spacing-md);
  text-align: center;
  width: 4rem;
  background: var(--bg-primary);
  color: var(--text-primary);
}

.action-buttons {
  display: flex;
  gap: var(--spacing-md);
}

.add-to-cart {
  flex: 1;
}

.buy-now {
  flex: 1;
}

.wishlist-btn {
  flex-shrink: 0;
  width: 3rem;
  font-size: var(--text-lg);
}

.wishlist-btn.active {
  background: var(--primary-color);
  color: white;
  border-color: var(--primary-color);
}

/* Related Products */
.related-products {
  border-top: 1px solid var(--border-light);
  padding-top: var(--spacing-xl);
}

.related-products h3 {
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0 0 var(--spacing-lg) 0;
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--spacing-lg);
}

.related-item {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: all var(--transition-normal);
}

.related-item:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.related-link {
  display: block;
  text-decoration: none;
  color: inherit;
  padding: var(--spacing-md);
}

.related-item img {
  width: 100%;
  height: 150px;
  object-fit: cover;
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-md);
}

.related-item h4 {
  font-size: var(--text-md);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  margin: 0 0 var(--spacing-sm) 0;
  line-height: 1.3;
}

.related-price {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--primary-color);
  margin: 0;
}

/* Responsive Design */
@media (max-width: 768px) {
  .product-detail {
    padding: var(--spacing-md);
  }
  
  .product-main {
    grid-template-columns: 1fr;
    gap: var(--spacing-lg);
  }
  
  .product-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .related-grid {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: var(--spacing-md);
  }
}

@media (max-width: 480px) {
  .product-title {
    font-size: var(--text-xl);
  }
  
  .current-price {
    font-size: var(--text-2xl);
  }
  
  .quantity-selector {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-sm);
  }
}
</style>
