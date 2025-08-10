<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart.js'
import { useUIStore } from '../stores/ui.js'

const router = useRouter()
const cartStore = useCartStore()
const uiStore = useUIStore()

// Computed properties
const cartItems = computed(() => cartStore.cartItems)
const cartTotal = computed(() => cartStore.cartTotal)
const cartItemsCount = computed(() => cartStore.cartItemsCount)
const isEmpty = computed(() => cartItems.value.length === 0)

// Shipping calculation
const subtotal = computed(() => cartTotal.value)
const shipping = computed(() => subtotal.value > 100 ? 0 : 9.99)
const tax = computed(() => subtotal.value * 0.08) // 8% tax
const total = computed(() => subtotal.value + shipping.value + tax.value)

// Free shipping progress
const freeShippingThreshold = 100
const freeShippingProgress = computed(() => {
  if (subtotal.value >= freeShippingThreshold) return 100
  return (subtotal.value / freeShippingThreshold) * 100
})
const amountForFreeShipping = computed(() => {
  return Math.max(0, freeShippingThreshold - subtotal.value)
})

// Actions
const updateQuantity = (productId, newQuantity) => {
  if (newQuantity <= 0) {
    removeFromCart(productId)
  } else {
    cartStore.updateQuantity(productId, newQuantity)
  }
}

const removeFromCart = (productId) => {
  cartStore.removeFromCart(productId)
  uiStore.showNotification({
    type: 'info',
    title: 'Item Removed',
    message: 'Item has been removed from your cart'
  })
}

const clearCart = () => {
  cartStore.clearCart()
  uiStore.showNotification({
    type: 'info',
    title: 'Cart Cleared',
    message: 'All items have been removed from your cart'
  })
}

const proceedToCheckout = () => {
  // For now, just show a notification since checkout page isn't implemented yet
  uiStore.showNotification({
    type: 'info',
    title: 'Checkout Coming Soon',
    message: 'Checkout functionality will be available soon!'
  })
}

const continueShopping = () => {
  router.push('/products')
}

const moveToWishlist = (product) => {
  cartStore.removeFromCart(product.id)
  cartStore.toggleWishlist(product)
  uiStore.showNotification({
    type: 'success',
    title: 'Moved to Wishlist',
    message: `${product.title} has been moved to your wishlist`
  })
}
</script>

<template>
  <div class="cart-page">
    <div class="cart-container">
      <!-- Page Header -->
      <div class="page-header">
        <h1>Shopping Cart</h1>
        <span v-if="!isEmpty" class="item-count">{{ cartItemsCount }} {{ cartItemsCount === 1 ? 'item' : 'items' }}</span>
      </div>

      <!-- Empty Cart State -->
      <div v-if="isEmpty" class="empty-cart">
        <div class="empty-icon">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added any items to your cart yet.</p>
        <button @click="continueShopping" class="btn btn-primary">Start Shopping</button>
      </div>

      <!-- Cart Content -->
      <div v-else class="cart-content">
        <!-- Free Shipping Progress -->
        <div v-if="amountForFreeShipping > 0" class="free-shipping-bar">
          <div class="progress-info">
            <span>Add ${{ amountForFreeShipping.toFixed(2) }} more for FREE shipping!</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: freeShippingProgress + '%' }"></div>
          </div>
        </div>
        <div v-else class="free-shipping-achieved">
          <span class="success-icon">✅</span>
          <span>Congratulations! You qualify for FREE shipping!</span>
        </div>

        <div class="cart-layout">
          <!-- Cart Items -->
          <div class="cart-items">
            <div class="cart-header">
              <h3>Items in Your Cart</h3>
              <button @click="clearCart" class="clear-cart-btn">Clear All</button>
            </div>

            <div class="items-list">
              <div 
                v-for="item in cartItems" 
                :key="item.id"
                class="cart-item"
              >
                <!-- Product Image -->
                <div class="item-image">
                  <router-link :to="`/product/${item.id}`">
                    <img :src="item.thumbnail" :alt="item.title">
                  </router-link>
                </div>

                <!-- Product Info -->
                <div class="item-info">
                  <router-link :to="`/product/${item.id}`" class="item-title">
                    {{ item.title }}
                  </router-link>
                  <p class="item-description">{{ item.description }}</p>
                  <div class="item-meta">
                    <span class="item-brand">{{ item.brand }}</span>
                    <span class="item-category">{{ item.category }}</span>
                  </div>
                  
                  <!-- Mobile Actions -->
                  <div class="mobile-actions">
                    <button @click="moveToWishlist(item)" class="mobile-action-btn">
                      Move to Wishlist
                    </button>
                    <button @click="removeFromCart(item.id)" class="mobile-action-btn remove">
                      Remove
                    </button>
                  </div>
                </div>

                <!-- Quantity Controls -->
                <div class="item-quantity">
                  <label class="quantity-label">Qty:</label>
                  <div class="quantity-controls">
                    <button 
                      @click="updateQuantity(item.id, item.quantity - 1)"
                      :disabled="item.quantity <= 1"
                      class="quantity-btn"
                    >
                      -
                    </button>
                    <input 
                      :value="item.quantity"
                      @input="updateQuantity(item.id, parseInt($event.target.value) || 1)"
                      type="number" 
                      min="1" 
                      :max="item.stock"
                      class="quantity-input"
                    >
                    <button 
                      @click="updateQuantity(item.id, item.quantity + 1)"
                      :disabled="item.quantity >= item.stock"
                      class="quantity-btn"
                    >
                      +
                    </button>
                  </div>
                  <span class="stock-info">{{ item.stock }} available</span>
                </div>

                <!-- Price -->
                <div class="item-price">
                  <div class="unit-price">${{ item.price.toFixed(2) }}</div>
                  <div class="total-price">${{ (item.price * item.quantity).toFixed(2) }}</div>
                </div>

                <!-- Desktop Actions -->
                <div class="item-actions">
                  <button @click="moveToWishlist(item)" class="action-btn wishlist-btn">
                    🤍 Wishlist
                  </button>
                  <button @click="removeFromCart(item.id)" class="action-btn remove-btn">
                    🗑️ Remove
                  </button>
                </div>
              </div>
            </div>

            <!-- Continue Shopping -->
            <div class="continue-shopping">
              <button @click="continueShopping" class="btn btn-outline">
                ← Continue Shopping
              </button>
            </div>
          </div>

          <!-- Order Summary -->
          <div class="order-summary">
            <div class="summary-card">
              <h3>Order Summary</h3>
              
              <div class="summary-lines">
                <div class="summary-line">
                  <span>Subtotal ({{ cartItemsCount }} items)</span>
                  <span>${{ subtotal.toFixed(2) }}</span>
                </div>
                
                <div class="summary-line">
                  <span>Shipping</span>
                  <span v-if="shipping === 0" class="free">FREE</span>
                  <span v-else>${{ shipping.toFixed(2) }}</span>
                </div>
                
                <div class="summary-line">
                  <span>Tax</span>
                  <span>${{ tax.toFixed(2) }}</span>
                </div>
                
                <div class="summary-line total-line">
                  <span>Total</span>
                  <span class="total-amount">${{ total.toFixed(2) }}</span>
                </div>
              </div>

              <button @click="proceedToCheckout" class="btn btn-primary checkout-btn">
                Proceed to Checkout
              </button>

              <!-- Payment Methods -->
              <div class="payment-methods">
                <p>We accept:</p>
                <div class="payment-icons">
                  <span class="payment-icon">💳</span>
                  <span class="payment-icon">🏦</span>
                  <span class="payment-icon">📱</span>
                </div>
              </div>

              <!-- Security Info -->
              <div class="security-info">
                <span class="security-icon">🔒</span>
                <span>Secure checkout guaranteed</span>
              </div>
            </div>

            <!-- Promo Code -->
            <div class="promo-section">
              <h4>Have a promo code?</h4>
              <div class="promo-input">
                <input type="text" placeholder="Enter code" class="promo-field">
                <button class="btn btn-outline promo-btn">Apply</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cart-page {
  min-height: 100vh;
  background: var(--bg-primary);
  padding: var(--spacing-lg) 0;
}

.cart-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--spacing-lg);
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-xl);
  padding-bottom: var(--spacing-lg);
  border-bottom: 1px solid var(--border-light);
}

.page-header h1 {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin: 0;
}

.item-count {
  font-size: var(--text-lg);
  color: var(--text-secondary);
}

/* Empty Cart */
.empty-cart {
  text-align: center;
  padding: var(--spacing-xl) 0;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: var(--spacing-lg);
}

.empty-cart h2 {
  font-size: var(--text-2xl);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0 0 var(--spacing-md) 0;
}

.empty-cart p {
  font-size: var(--text-lg);
  color: var(--text-secondary);
  margin: 0 0 var(--spacing-xl) 0;
}

/* Free Shipping */
.free-shipping-bar {
  background: var(--bg-secondary);
  padding: var(--spacing-md);
  border-radius: var(--radius-lg);
  margin-bottom: var(--spacing-lg);
}

.progress-info {
  text-align: center;
  margin-bottom: var(--spacing-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.progress-bar {
  height: 8px;
  background: var(--border-light);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary-color), var(--success-color));
  transition: width var(--transition-normal);
}

.free-shipping-achieved {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  background: var(--success-color);
  color: white;
  padding: var(--spacing-md);
  border-radius: var(--radius-lg);
  margin-bottom: var(--spacing-lg);
  font-weight: var(--font-medium);
}

/* Cart Layout */
.cart-layout {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: var(--spacing-xl);
}

/* Cart Items */
.cart-items {
  background: var(--bg-primary);
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-lg);
}

.cart-header h3 {
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0;
}

.clear-cart-btn {
  background: none;
  border: 1px solid var(--danger-color);
  color: var(--danger-color);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: var(--text-sm);
  transition: all var(--transition-fast);
}

.clear-cart-btn:hover {
  background: var(--danger-color);
  color: white;
}

/* Cart Item */
.cart-item {
  display: grid;
  grid-template-columns: auto 1fr auto auto auto;
  gap: var(--spacing-lg);
  padding: var(--spacing-lg);
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  margin-bottom: var(--spacing-md);
  align-items: center;
}

.item-image {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-md);
  overflow: hidden;
  flex-shrink: 0;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-info {
  min-width: 0;
}

.item-title {
  display: block;
  font-size: var(--text-lg);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  text-decoration: none;
  margin-bottom: var(--spacing-xs);
  line-height: 1.3;
}

.item-title:hover {
  color: var(--primary-color);
}

.item-description {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin: 0 0 var(--spacing-sm) 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-meta {
  display: flex;
  gap: var(--spacing-md);
  font-size: var(--text-sm);
  color: var(--text-light);
}

.mobile-actions {
  display: none;
  gap: var(--spacing-sm);
  margin-top: var(--spacing-sm);
}

.mobile-action-btn {
  background: none;
  border: 1px solid var(--border-medium);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  cursor: pointer;
  color: var(--text-secondary);
  transition: all var(--transition-fast);
}

.mobile-action-btn:hover {
  background: var(--bg-tertiary);
}

.mobile-action-btn.remove {
  border-color: var(--danger-color);
  color: var(--danger-color);
}

.mobile-action-btn.remove:hover {
  background: var(--danger-color);
  color: white;
}

/* Quantity Controls */
.item-quantity {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-sm);
}

.quantity-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.quantity-controls {
  display: flex;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.quantity-btn {
  background: var(--bg-primary);
  border: none;
  padding: var(--spacing-sm);
  cursor: pointer;
  font-size: var(--text-md);
  color: var(--text-primary);
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.quantity-btn:hover:not(:disabled) {
  background: var(--bg-tertiary);
}

.quantity-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quantity-input {
  border: none;
  padding: 0;
  text-align: center;
  width: 3rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: var(--text-sm);
}

.stock-info {
  font-size: var(--text-xs);
  color: var(--text-light);
}

/* Price */
.item-price {
  text-align: center;
}

.unit-price {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-bottom: var(--spacing-xs);
}

.total-price {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

/* Actions */
.item-actions {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.action-btn {
  background: none;
  border: 1px solid var(--border-medium);
  padding: var(--spacing-sm);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: var(--text-sm);
  color: var(--text-secondary);
  transition: all var(--transition-fast);
  white-space: nowrap;
}

.action-btn:hover {
  background: var(--bg-tertiary);
}

.remove-btn {
  border-color: var(--danger-color);
  color: var(--danger-color);
}

.remove-btn:hover {
  background: var(--danger-color);
  color: white;
}

/* Continue Shopping */
.continue-shopping {
  margin-top: var(--spacing-lg);
  text-align: center;
}

/* Order Summary */
.order-summary {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
  height: fit-content;
}

.summary-card {
  background: var(--bg-secondary);
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-light);
}

.summary-card h3 {
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0 0 var(--spacing-lg) 0;
}

.summary-lines {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.summary-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: var(--text-md);
}

.summary-line span:first-child {
  color: var(--text-secondary);
}

.summary-line span:last-child {
  color: var(--text-primary);
  font-weight: var(--font-medium);
}

.summary-line .free {
  color: var(--success-color);
  font-weight: var(--font-semibold);
}

.total-line {
  padding-top: var(--spacing-md);
  border-top: 1px solid var(--border-medium);
  font-size: var(--text-lg);
}

.total-line span {
  font-weight: var(--font-semibold);
}

.total-amount {
  color: var(--primary-color) !important;
  font-size: var(--text-xl) !important;
}

.checkout-btn {
  width: 100%;
  margin-bottom: var(--spacing-lg);
}

/* Payment Methods */
.payment-methods {
  text-align: center;
  margin-bottom: var(--spacing-lg);
}

.payment-methods p {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin: 0 0 var(--spacing-sm) 0;
}

.payment-icons {
  display: flex;
  justify-content: center;
  gap: var(--spacing-sm);
}

.payment-icon {
  font-size: var(--text-lg);
}

/* Security Info */
.security-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

/* Promo Section */
.promo-section {
  background: var(--bg-secondary);
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-light);
}

.promo-section h4 {
  font-size: var(--text-md);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  margin: 0 0 var(--spacing-md) 0;
}

.promo-input {
  display: flex;
  gap: var(--spacing-sm);
}

.promo-field {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: var(--text-sm);
}

.promo-btn {
  flex-shrink: 0;
}

/* Responsive Design */
@media (max-width: 768px) {
  .cart-container {
    padding: 0 var(--spacing-md);
  }
  
  .cart-layout {
    grid-template-columns: 1fr;
    gap: var(--spacing-lg);
  }
  
  .order-summary {
    order: -1;
  }
  
  .cart-item {
    grid-template-columns: auto 1fr auto;
    gap: var(--spacing-md);
  }
  
  .item-actions {
    display: none;
  }
  
  .mobile-actions {
    display: flex;
  }
  
  .item-quantity {
    grid-column: 1 / -1;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    margin-top: var(--spacing-md);
    padding-top: var(--spacing-md);
    border-top: 1px solid var(--border-light);
  }
  
  .item-price {
    align-self: start;
  }
}

@media (max-width: 480px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-sm);
  }
  
  .cart-item {
    grid-template-columns: auto 1fr;
    gap: var(--spacing-sm);
  }
  
  .item-image {
    width: 60px;
    height: 60px;
  }
  
  .item-price {
    grid-column: 1 / -1;
    text-align: left;
    margin-top: var(--spacing-sm);
  }
  
  .promo-input {
    flex-direction: column;
  }
}
</style>
