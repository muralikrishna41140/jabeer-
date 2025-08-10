<template>
  <footer class="footer">
    <div class="container">
      <!-- Main Footer Content -->
      <div class="footer-content">
        <!-- Brand Section -->
        <div class="footer-section brand-section">
          <div class="footer-brand">
            <span class="brand-icon">⚡</span>
            <span class="brand-text">TechStore</span>
          </div>
          <p class="brand-description">
            Your one-stop destination for the latest tech gadgets and electronics. 
            Quality products, competitive prices, and exceptional customer service.
          </p>
          <div class="social-links">
            <a href="#" class="social-link" aria-label="Facebook">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            <a href="#" class="social-link" aria-label="Twitter">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
              </svg>
            </a>
            <a href="#" class="social-link" aria-label="Instagram">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.621 5.367 11.988 11.988 11.988s11.987-5.367 11.987-11.988C24.004 5.367 18.637.001 12.017.001zM8.449 16.988c-1.297 0-2.348-1.051-2.348-2.348s1.051-2.348 2.348-2.348 2.348 1.051 2.348 2.348-1.051 2.348-2.348 2.348zm7.718 0c-1.297 0-2.348-1.051-2.348-2.348s1.051-2.348 2.348-2.348 2.348 1.051 2.348 2.348-1.051 2.348-2.348 2.348z"/>
              </svg>
            </a>
            <a href="#" class="social-link" aria-label="LinkedIn">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
            </a>
          </div>
        </div>

        <!-- Quick Links -->
        <div class="footer-section">
          <h4 class="footer-title">Quick Links</h4>
          <ul class="footer-links">
            <li><router-link to="/" class="footer-link">Home</router-link></li>
            <li><router-link to="/products" class="footer-link">Products</router-link></li>
            <li><router-link to="/categories" class="footer-link">Categories</router-link></li>
            <li><router-link to="/deals" class="footer-link">Deals</router-link></li>
            <li><router-link to="/about" class="footer-link">About Us</router-link></li>
            <li><router-link to="/contact" class="footer-link">Contact</router-link></li>
          </ul>
        </div>

        <!-- Categories -->
        <div class="footer-section">
          <h4 class="footer-title">Categories</h4>
          <ul class="footer-links">
            <li v-for="category in popularCategories" :key="category">
              <router-link 
                :to="`/products?category=${category}`" 
                class="footer-link"
              >
                {{ formatCategory(category) }}
              </router-link>
            </li>
          </ul>
        </div>

        <!-- Customer Service -->
        <div class="footer-section">
          <h4 class="footer-title">Customer Service</h4>
          <ul class="footer-links">
            <li><a href="#" class="footer-link">Help Center</a></li>
            <li><a href="#" class="footer-link">Shipping Info</a></li>
            <li><a href="#" class="footer-link">Returns</a></li>
            <li><a href="#" class="footer-link">Track Order</a></li>
            <li><a href="#" class="footer-link">Size Guide</a></li>
            <li><a href="#" class="footer-link">FAQ</a></li>
          </ul>
        </div>

        <!-- Newsletter -->
        <div class="footer-section newsletter-section">
          <h4 class="footer-title">Stay Updated</h4>
          <p class="newsletter-description">
            Subscribe to our newsletter and get the latest deals and product updates.
          </p>
          <form @submit.prevent="subscribeNewsletter" class="newsletter-form">
            <div class="newsletter-input-group">
              <input
                v-model="newsletterEmail"
                type="email"
                placeholder="Enter your email"
                class="newsletter-input"
                required
              >
              <button 
                type="submit" 
                :disabled="isSubscribing"
                class="newsletter-btn"
              >
                <svg v-if="isSubscribing" class="loading" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" opacity="0.3"/>
                  <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                <span v-else>Subscribe</span>
              </button>
            </div>
          </form>
          <p class="newsletter-privacy">
            By subscribing, you agree to our 
            <a href="#" class="privacy-link">Privacy Policy</a>.
          </p>
        </div>
      </div>

      <!-- Footer Bottom -->
      <div class="footer-bottom">
        <div class="footer-bottom-content">
          <div class="copyright">
            <p>&copy; {{ currentYear }} TechStore. All rights reserved.</p>
          </div>
          <div class="footer-bottom-links">
            <a href="#" class="footer-bottom-link">Privacy Policy</a>
            <a href="#" class="footer-bottom-link">Terms of Service</a>
            <a href="#" class="footer-bottom-link">Cookie Policy</a>
          </div>
          <div class="payment-methods">
            <span class="payment-text">We Accept:</span>
            <div class="payment-icons">
              <div class="payment-icon">💳</div>
              <div class="payment-icon">🏦</div>
              <div class="payment-icon">📱</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Back to Top Button -->
    <button 
      v-if="showBackToTop"
      @click="scrollToTop"
      class="back-to-top"
      aria-label="Back to top"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m5 15 7-7 7 7"/>
      </svg>
    </button>
  </footer>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useProductsStore } from '../stores/products.js'
import { useUIStore } from '../stores/ui.js'

// Stores
const productsStore = useProductsStore()
const uiStore = useUIStore()

// Reactive data
const newsletterEmail = ref('')
const isSubscribing = ref(false)
const showBackToTop = ref(false)

// Computed properties
const currentYear = computed(() => new Date().getFullYear())

const popularCategories = computed(() => {
  // Get first 6 categories or all if less than 6
  return productsStore.categories.slice(0, 6)
})

// Methods
const formatCategory = (category) => {
  return category.split('-').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const subscribeNewsletter = async () => {
  if (!newsletterEmail.value) return
  
  isSubscribing.value = true
  
  try {
    // Simulate newsletter subscription
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    uiStore.showNotification({
      type: 'success',
      message: 'Successfully subscribed to newsletter!',
      duration: 3000
    })
    
    newsletterEmail.value = ''
  } catch (error) {
    uiStore.showNotification({
      type: 'error',
      message: 'Failed to subscribe. Please try again.',
      duration: 3000
    })
  } finally {
    isSubscribing.value = false
  }
}

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

const handleScroll = () => {
  showBackToTop.value = window.scrollY > 500
}

// Lifecycle
onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.footer {
  background-color: var(--bg-dark);
  color: var(--text-white);
  margin-top: var(--spacing-2xl);
  position: relative;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: var(--spacing-2xl);
  padding: var(--spacing-2xl) 0;
}

.footer-section {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.brand-section {
  grid-column: span 2;
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-white);
  margin-bottom: var(--spacing-md);
}

.brand-icon {
  font-size: var(--text-3xl);
  color: var(--primary-color);
}

.brand-description {
  color: #cbd5e1;
  line-height: 1.6;
  margin-bottom: var(--spacing-lg);
  max-width: 400px;
}

.social-links {
  display: flex;
  gap: var(--spacing-md);
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--text-white);
  border-radius: 50%;
  transition: all var(--transition-fast);
  text-decoration: none;
}

.social-link:hover {
  background-color: var(--primary-color);
  transform: translateY(-2px);
}

.social-link svg {
  width: 1.25rem;
  height: 1.25rem;
}

.footer-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-white);
  margin: 0 0 var(--spacing-md) 0;
}

.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.footer-link {
  color: #cbd5e1;
  text-decoration: none;
  transition: color var(--transition-fast);
  font-size: var(--text-sm);
}

.footer-link:hover {
  color: var(--primary-color);
}

.newsletter-section {
  background-color: rgba(255, 255, 255, 0.05);
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.newsletter-description {
  color: #cbd5e1;
  font-size: var(--text-sm);
  line-height: 1.5;
  margin-bottom: var(--spacing-lg);
}

.newsletter-form {
  margin-bottom: var(--spacing-md);
}

.newsletter-input-group {
  display: flex;
  gap: var(--spacing-sm);
}

.newsletter-input {
  flex: 1;
  padding: var(--spacing-md);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-md);
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--text-white);
  font-size: var(--text-sm);
  transition: all var(--transition-fast);
}

.newsletter-input::placeholder {
  color: #94a3b8;
}

.newsletter-input:focus {
  outline: none;
  border-color: var(--primary-color);
  background-color: rgba(255, 255, 255, 0.15);
}

.newsletter-btn {
  padding: var(--spacing-md) var(--spacing-lg);
  background-color: var(--primary-color);
  color: var(--text-white);
  border: none;
  border-radius: var(--radius-md);
  font-weight: var(--font-medium);
  cursor: pointer;
  transition: all var(--transition-fast);
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 100px;
}

.newsletter-btn:hover:not(:disabled) {
  background-color: var(--primary-hover);
  transform: translateY(-1px);
}

.newsletter-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.newsletter-privacy {
  font-size: var(--text-xs);
  color: #94a3b8;
  line-height: 1.4;
}

.privacy-link {
  color: var(--primary-color);
  text-decoration: none;
}

.privacy-link:hover {
  text-decoration: underline;
}

.footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding: var(--spacing-lg) 0;
}

.footer-bottom-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-lg);
  flex-wrap: wrap;
}

.copyright p {
  margin: 0;
  font-size: var(--text-sm);
  color: #94a3b8;
}

.footer-bottom-links {
  display: flex;
  gap: var(--spacing-lg);
}

.footer-bottom-link {
  font-size: var(--text-sm);
  color: #cbd5e1;
  text-decoration: none;
  transition: color var(--transition-fast);
}

.footer-bottom-link:hover {
  color: var(--primary-color);
}

.payment-methods {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.payment-text {
  font-size: var(--text-sm);
  color: #94a3b8;
}

.payment-icons {
  display: flex;
  gap: var(--spacing-xs);
}

.payment-icon {
  font-size: var(--text-lg);
  opacity: 0.7;
  transition: opacity var(--transition-fast);
}

.payment-icon:hover {
  opacity: 1;
}

.back-to-top {
  position: fixed;
  bottom: var(--spacing-xl);
  right: var(--spacing-xl);
  width: 3rem;
  height: 3rem;
  background-color: var(--primary-color);
  color: var(--text-white);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-lg);
  transition: all var(--transition-fast);
  z-index: 50;
}

.back-to-top:hover {
  background-color: var(--primary-hover);
  transform: translateY(-2px);
}

.back-to-top svg {
  width: 1.5rem;
  height: 1.5rem;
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

/* Responsive Design */
@media (max-width: 1024px) {
  .brand-section {
    grid-column: span 1;
  }
  
  .footer-content {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: var(--spacing-xl);
  }
}

@media (max-width: 768px) {
  .footer-content {
    grid-template-columns: 1fr;
    gap: var(--spacing-lg);
    padding: var(--spacing-lg) 0;
  }
  
  .footer-bottom-content {
    flex-direction: column;
    text-align: center;
    gap: var(--spacing-md);
  }
  
  .footer-bottom-links {
    justify-content: center;
    flex-wrap: wrap;
    gap: var(--spacing-md);
  }
  
  .newsletter-input-group {
    flex-direction: column;
  }
  
  .newsletter-btn {
    width: 100%;
  }
  
  .social-links {
    justify-content: center;
  }
  
  .back-to-top {
    bottom: var(--spacing-lg);
    right: var(--spacing-lg);
    width: 2.5rem;
    height: 2.5rem;
  }
  
  .back-to-top svg {
    width: 1.25rem;
    height: 1.25rem;
  }
}

@media (max-width: 480px) {
  .footer {
    margin-top: var(--spacing-xl);
  }
  
  .footer-content {
    padding: var(--spacing-md) 0;
  }
  
  .newsletter-section {
    padding: var(--spacing-md);
  }
  
  .payment-methods {
    flex-direction: column;
    gap: var(--spacing-xs);
  }
}

/* Dark theme adjustments */
[data-theme="dark"] .footer {
  background-color: #020617;
  border-top: 1px solid #334155;
}

[data-theme="dark"] .newsletter-section {
  background-color: rgba(255, 255, 255, 0.03);
  border-color: rgba(255, 255, 255, 0.05);
}
</style>
