<template>
  <div class="home-page">
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="hero-background">
        <div class="hero-gradient"></div>
        <div class="floating-elements">
          <div class="floating-orb orb-1"></div>
          <div class="floating-orb orb-2"></div>
          <div class="floating-orb orb-3"></div>
          <div class="floating-particles">
            <div class="particle" v-for="n in 20" :key="n" :style="getParticleStyle(n)"></div>
          </div>
        </div>
      </div>
      
      <div class="container">
        <div class="hero-content">
          <div class="hero-text">
            <div class="hero-badge">
              <span class="badge-icon">✨</span>
              <span>Welcome to the Future of Tech</span>
              <div class="badge-glow"></div>
            </div>
            
            <h1 class="hero-title">
              <span class="title-line">Discover the World's</span>
              <span class="highlight-word">
                <span class="highlight-text">Best Tech</span>
                <svg class="highlight-underline" viewBox="0 0 200 12" fill="none">
                  <path d="M2 10C50 2 100 2 150 10C170 12 190 8 198 10" stroke="url(#gradient)" stroke-width="3" stroke-linecap="round"/>
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" style="stop-color:#6366f1"/>
                      <stop offset="100%" style="stop-color:#8b5cf6"/>
                    </linearGradient>
                  </defs>
                </svg>
              </span>
              <span class="title-line">Collection</span>
            </h1>
            
            <p class="hero-description">
              <span class="description-highlight">Experience premium technology</span> that transforms your digital lifestyle. 
              From cutting-edge smartphones to innovative smart home devices - 
              discover products that define the future.
            </p>
            
            <div class="hero-actions">
              <router-link to="/products" class="btn btn-primary btn-hero premium-btn">
                <span class="btn-content">
                  <span>Explore Collection</span>
                  <svg class="btn-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
                <div class="btn-shine"></div>
              </router-link>
              
              <div v-if="!isAuthenticated" class="auth-actions">
                <router-link to="/login" class="btn-glass premium-glass">
                  <span>Sign In</span>
                  <div class="glass-shine"></div>
                </router-link>
                <router-link to="/signup" class="btn-outline-white premium-outline">
                  <span>Get Started</span>
                  <div class="outline-glow"></div>
                </router-link>
              </div>
            </div>
            
            <div class="hero-metrics">
              <div class="metric">
                <span class="metric-number">50K+</span>
                <span class="metric-label">Happy Customers</span>
              </div>
              <div class="metric-divider"></div>
              <div class="metric">
                <span class="metric-number">1000+</span>
                <span class="metric-label">Products</span>
              </div>
              <div class="metric-divider"></div>
              <div class="metric">
                <span class="metric-number">99%</span>
                <span class="metric-label">Satisfaction</span>
              </div>
            </div>
          </div>
          
          <div class="hero-visual">
            <div class="product-showcase">
              <div class="showcase-grid">
                <div class="product-card card-1">
                  <div class="product-glow"></div>
                  <div class="product-icon">📱</div>
                  <div class="product-name">Phones</div>
                </div>
                <div class="product-card card-2">
                  <div class="product-glow"></div>
                  <div class="product-icon">💻</div>
                  <div class="product-name">Laptops</div>
                </div>
                <div class="product-card card-3">
                  <div class="product-glow"></div>
                  <div class="product-icon">🎧</div>
                  <div class="product-name">Audio</div>
                </div>
                <div class="product-card card-4">
                  <div class="product-glow"></div>
                  <div class="product-icon">⌚</div>
                  <div class="product-name">Watches</div>
                </div>
                
                <div class="showcase-center">
                  <div class="center-product">
                    <div class="center-glow"></div>
                    <div class="center-ring"></div>
                    <div class="center-icon">🚀</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="features-section">
      <div class="container">
        <div class="section-header">
          <div class="section-badge">Why Choose Us</div>
          <h2 class="section-title">Premium Experience</h2>
          <p class="section-description">
            We're committed to providing the best shopping experience with premium quality products and exceptional service.
          </p>
        </div>
        
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon-wrapper">
              <div class="feature-glow"></div>
              <div class="feature-icon">🚚</div>
            </div>
            <h3 class="feature-title">Free Shipping</h3>
            <p class="feature-description">
              Free shipping on all orders over $50. Get your products delivered fast.
            </p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon-wrapper">
              <div class="feature-glow"></div>
              <div class="feature-icon">🔒</div>
            </div>
            <h3 class="feature-title">Secure Payment</h3>
            <p class="feature-description">
              Your payment information is secure with our encrypted checkout process.
            </p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon-wrapper">
              <div class="feature-glow"></div>
              <div class="feature-icon">↩️</div>
            </div>
            <h3 class="feature-title">Easy Returns</h3>
            <p class="feature-description">
              30-day return policy. Not satisfied? Get your money back, no questions asked.
            </p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon-wrapper">
              <div class="feature-glow"></div>
              <div class="feature-icon">💬</div>
            </div>
            <h3 class="feature-title">24/7 Support</h3>
            <p class="feature-description">
              Our customer support team is here to help you anytime, day or night.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Newsletter Section -->
    <section class="newsletter-section">
      <div class="container">
        <div class="newsletter-card">
          <div class="newsletter-icon">📧</div>
          <h2 class="newsletter-title">Stay Updated</h2>
          <p class="newsletter-description">
            Get the latest deals, product updates, and exclusive offers delivered to your inbox.
          </p>
          
          <form @submit.prevent="subscribeNewsletter" class="newsletter-form">
            <div class="input-group">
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
                <span v-if="isSubscribing">Subscribing...</span>
                <span v-else>Subscribe</span>
              </button>
            </div>
          </form>
          
          <p class="newsletter-note">
            We respect your privacy. Unsubscribe at any time.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useProductsStore } from '../stores/products.js'
import { useAuthStore } from '../stores/auth.js'
import { useUIStore } from '../stores/ui.js'

// Stores
const productsStore = useProductsStore()
const authStore = useAuthStore()
const uiStore = useUIStore()

// Reactive data
const newsletterEmail = ref('')
const isSubscribing = ref(false)

// Computed properties
const isAuthenticated = computed(() => authStore.isAuthenticated)

// Methods
const getParticleStyle = (index) => {
  const positions = [
    { top: '10%', left: '15%', delay: '0s' },
    { top: '20%', left: '85%', delay: '0.5s' },
    { top: '30%', left: '70%', delay: '1s' },
    { top: '40%', left: '25%', delay: '1.5s' },
    { top: '50%', left: '90%', delay: '2s' },
    { top: '60%', left: '40%', delay: '2.5s' },
    { top: '70%', left: '10%', delay: '3s' },
    { top: '80%', left: '75%', delay: '3.5s' },
    { top: '15%', left: '60%', delay: '4s' },
    { top: '35%', left: '80%', delay: '4.5s' },
    { top: '55%', left: '20%', delay: '5s' },
    { top: '75%', left: '55%', delay: '5.5s' },
    { top: '25%', left: '45%', delay: '6s' },
    { top: '45%', left: '95%', delay: '6.5s' },
    { top: '65%', left: '5%', delay: '7s' },
    { top: '85%', left: '35%', delay: '7.5s' },
    { top: '5%', left: '50%', delay: '8s' },
    { top: '95%', left: '65%', delay: '8.5s' },
    { top: '12%', left: '30%', delay: '9s' },
    { top: '88%', left: '85%', delay: '9.5s' }
  ];
  
  const position = positions[(index - 1) % positions.length];
  return {
    position: 'absolute',
    top: position.top,
    left: position.left,
    animationDelay: position.delay
  };
}

const getBgParticleStyle = (index) => {
  const positions = [
    { top: '5%', left: '20%', size: '4px' },
    { top: '15%', left: '80%', size: '6px' },
    { top: '25%', left: '10%', size: '3px' },
    { top: '35%', left: '90%', size: '5px' },
    { top: '45%', left: '30%', size: '4px' },
    { top: '55%', left: '70%', size: '3px' },
    { top: '65%', left: '15%', size: '6px' },
    { top: '75%', left: '85%', size: '4px' }
  ];
  
  const position = positions[(index - 1) % positions.length];
  return {
    position: 'absolute',
    top: position.top,
    left: position.left,
    width: position.size,
    height: position.size,
    animationDelay: `${index * 0.8}s`
  };
}

const subscribeNewsletter = async () => {
  if (!newsletterEmail.value) return
  
  isSubscribing.value = true
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Show success message
    uiStore.showNotification({
      type: 'success',
      message: 'Successfully subscribed to newsletter!'
    })
    
    // Reset form
    newsletterEmail.value = ''
  } catch (error) {
    uiStore.showNotification({
      type: 'error',
      message: 'Failed to subscribe. Please try again.'
    })
  } finally {
    isSubscribing.value = false
  }
}

// Lifecycle
onMounted(async () => {
  // Initialize products store data
  await productsStore.initialize()
})
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  overflow-x: hidden;
}

/* Hero Section */
.hero-section {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  overflow: hidden;
}

.hero-background {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, 
    #0f0f23 0%, 
    #1a1a3e 25%, 
    #2d1b69 50%, 
    #1a1a3e 75%, 
    #0f0f23 100%);
}

.hero-gradient {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 30% 20%, rgba(99, 102, 241, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 80% 80%, rgba(139, 92, 246, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 40% 70%, rgba(59, 130, 246, 0.2) 0%, transparent 50%);
}

.floating-elements {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.floating-particles {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.particle {
  position: absolute;
  width: 3px;
  height: 3px;
  background: linear-gradient(45deg, #6366f1, #8b5cf6);
  border-radius: 50%;
  animation: floatParticle 12s linear infinite;
  opacity: 0.6;
}

@keyframes floatParticle {
  0% {
    transform: translateY(100vh) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 0.6;
  }
  90% {
    opacity: 0.6;
  }
  100% {
    transform: translateY(-100vh) rotate(360deg);
    opacity: 0;
  }
}

.floating-orb {
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(45deg, rgba(99, 102, 241, 0.6), rgba(139, 92, 246, 0.6));
  filter: blur(1px);
  animation: float 6s ease-in-out infinite;
}

.orb-1 {
  width: 300px;
  height: 300px;
  top: 10%;
  left: -5%;
  animation-delay: 0s;
}

.orb-2 {
  width: 200px;
  height: 200px;
  top: 60%;
  right: -10%;
  animation-delay: 2s;
}

.orb-3 {
  width: 150px;
  height: 150px;
  top: 80%;
  left: 20%;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  33% { transform: translateY(-20px) rotate(120deg); }
  66% { transform: translateY(20px) rotate(240deg); }
}

.hero-content {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  align-items: center;
  min-height: 100vh;
  padding: 2rem 0;
}

.hero-text {
  color: white;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50px;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 2rem;
  animation: fadeInUp 0.6s ease-out;
  position: relative;
  overflow: hidden;
}

.badge-glow {
  position: absolute;
  inset: -2px;
  background: linear-gradient(45deg, transparent, rgba(99, 102, 241, 0.5), transparent);
  border-radius: 50px;
  opacity: 0;
  animation: badgeGlow 3s ease-in-out infinite;
}

@keyframes badgeGlow {
  0%, 100% { opacity: 0; transform: rotate(0deg); }
  50% { opacity: 1; transform: rotate(180deg); }
}

.badge-icon {
  animation: sparkle 2s ease-in-out infinite;
}

@keyframes sparkle {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

.hero-title {
  font-size: clamp(3rem, 8vw, 5.5rem);
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 1.5rem;
  animation: fadeInUp 0.8s ease-out 0.2s both;
}

.title-line {
  display: block;
}

.description-highlight {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  font-weight: 600;
}

.highlight-word {
  position: relative;
  display: inline-block;
}

.highlight-text {
  background: linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-size: 200% 200%;
  animation: gradientShift 3s ease-in-out infinite;
}

@keyframes gradientShift {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.highlight-underline {
  position: absolute;
  bottom: -5px;
  left: 0;
  width: 100%;
  height: 12px;
  animation: drawUnderline 1s ease-out 1s both;
}

@keyframes drawUnderline {
  from { stroke-dasharray: 200; stroke-dashoffset: 200; }
  to { stroke-dasharray: 200; stroke-dashoffset: 0; }
}

.hero-description {
  font-size: 1.25rem;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 2.5rem;
  max-width: 500px;
  animation: fadeInUp 1s ease-out 0.4s both;
}

.hero-actions {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-bottom: 3rem;
  animation: fadeInUp 1.2s ease-out 0.6s both;
}

.btn-hero {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 2rem;
  font-size: 1.125rem;
  font-weight: 600;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  border: none;
  border-radius: 50px;
  text-decoration: none;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  max-width: max-content;
}

.premium-btn {
  box-shadow: 0 8px 32px rgba(99, 102, 241, 0.3);
}

.btn-shine {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
  transition: left 0.5s ease;
}

.btn-hero:hover .btn-shine {
  left: 100%;
}

.btn-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.btn-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.btn-hero:hover::before {
  opacity: 1;
}

.btn-hero:hover {
  transform: translateY(-2px);
  box-shadow: 0 20px 40px rgba(99, 102, 241, 0.4);
}

.btn-hero > * {
  position: relative;
  z-index: 1;
}

.btn-arrow {
  width: 20px;
  height: 20px;
  transition: transform 0.3s ease;
}

.btn-hero:hover .btn-arrow {
  transform: translateX(4px);
}

.auth-actions {
  display: flex;
  gap: 1rem;
}

.btn-glass {
  padding: 0.75rem 1.5rem;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  border-radius: 25px;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.premium-glass {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.glass-shine {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s ease;
}

.btn-glass:hover .glass-shine {
  left: 100%;
}

.btn-glass:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.btn-outline-white {
  padding: 0.75rem 1.5rem;
  background: transparent;
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: white;
  border-radius: 25px;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.premium-outline {
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.1);
}

.outline-glow {
  position: absolute;
  inset: -2px;
  background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  border-radius: 25px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.btn-outline-white:hover .outline-glow {
  opacity: 1;
}

.btn-outline-white:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.6);
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(255, 255, 255, 0.2);
}

.hero-metrics {
  display: flex;
  align-items: center;
  gap: 2rem;
  animation: fadeInUp 1.4s ease-out 0.8s both;
}

.metric {
  text-align: center;
}

.metric-number {
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: block;
}

.metric-label {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 0.25rem;
}

.metric-divider {
  width: 1px;
  height: 40px;
  background: rgba(255, 255, 255, 0.2);
}

/* Hero Visual */
.hero-visual {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 600px;
}

.product-showcase {
  position: relative;
  width: 100%;
  height: 100%;
}

.showcase-grid {
  position: relative;
  width: 100%;
  height: 100%;
}

.product-card {
  position: absolute;
  width: 120px;
  height: 120px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  cursor: pointer;
  animation: float 4s ease-in-out infinite;
}

.card-1 { top: 10%; left: 10%; animation-delay: 0s; }
.card-2 { top: 10%; right: 10%; animation-delay: 1s; }
.card-3 { bottom: 20%; left: 10%; animation-delay: 2s; }
.card-4 { bottom: 20%; right: 10%; animation-delay: 3s; }

.product-card:hover {
  transform: translateY(-10px) scale(1.05);
  background: rgba(255, 255, 255, 0.2);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}

.product-glow {
  position: absolute;
  inset: -2px;
  background: linear-gradient(45deg, #6366f1, #8b5cf6, #ec4899, #6366f1);
  border-radius: 20px;
  opacity: 0;
  filter: blur(6px);
  transition: opacity 0.3s ease;
  animation: rotate 4s linear infinite;
}

.product-card:hover .product-glow {
  opacity: 0.6;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.product-icon {
  font-size: 2rem;
  position: relative;
  z-index: 1;
}

.product-name {
  font-size: 0.75rem;
  font-weight: 500;
  color: white;
  position: relative;
  z-index: 1;
}

.showcase-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.center-product {
  position: relative;
  width: 150px;
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.center-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.6) 0%, transparent 70%);
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
}

.center-ring {
  position: absolute;
  inset: 10px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  animation: spin 10s linear infinite;
}

.center-ring::before {
  content: '';
  position: absolute;
  top: -2px;
  left: 50%;
  transform: translateX(-50%);
  width: 4px;
  height: 4px;
  background: #6366f1;
  border-radius: 50%;
}

.center-icon {
  font-size: 3rem;
  position: relative;
  z-index: 1;
  animation: float 3s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.6; }
  50% { transform: scale(1.1); opacity: 0.8; }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Features Section */
.features-section {
  padding: 8rem 0;
  background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
  position: relative;
}

.section-header {
  text-align: center;
  margin-bottom: 4rem;
}

.section-badge {
  display: inline-block;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 25px;
  font-size: 0.875rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.section-title {
  font-size: clamp(2.5rem, 5vw, 3.5rem);
  font-weight: 800;
  color: #1e293b;
  margin-bottom: 1rem;
}

.section-description {
  font-size: 1.25rem;
  color: #64748b;
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
}

.feature-card {
  background: white;
  border-radius: 20px;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
  position: relative;
  overflow: hidden;
}

.feature-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  transform: scaleX(0);
  transition: transform 0.3s ease;
}

.feature-card:hover::before {
  transform: scaleX(1);
}

.feature-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.feature-icon-wrapper {
  position: relative;
  display: inline-block;
  margin-bottom: 1.5rem;
}

.feature-icon {
  font-size: 3rem;
  position: relative;
  z-index: 1;
}

.feature-glow {
  position: absolute;
  inset: -10px;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.2) 0%, transparent 70%);
  border-radius: 50%;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.feature-card:hover .feature-glow {
  opacity: 1;
}

.feature-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 1rem;
}

.feature-description {
  color: #64748b;
  line-height: 1.6;
}

/* Newsletter Section */
.newsletter-section {
  padding: 6rem 0;
  background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
}

.newsletter-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 24px;
  padding: 3rem;
  text-align: center;
  max-width: 600px;
  margin: 0 auto;
}

.newsletter-icon {
  font-size: 3rem;
  margin-bottom: 1.5rem;
  animation: sparkle 2s ease-in-out infinite;
}

.newsletter-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: white;
  margin-bottom: 1rem;
}

.newsletter-description {
  font-size: 1.125rem;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 2rem;
  line-height: 1.6;
}

.newsletter-form {
  margin-bottom: 1.5rem;
}

.input-group {
  display: flex;
  gap: 1rem;
  max-width: 400px;
  margin: 0 auto;
}

.newsletter-input {
  flex: 1;
  padding: 1rem 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 50px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 1rem;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.newsletter-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.newsletter-input:focus {
  outline: none;
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.3);
}

.newsletter-btn {
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  border: none;
  border-radius: 50px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.newsletter-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(99, 102, 241, 0.4);
}

.newsletter-note {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.6);
}

/* Animation Keyframes */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsive Design */
@media (max-width: 1024px) {
  .hero-content {
    grid-template-columns: 1fr;
    gap: 3rem;
    text-align: center;
  }
  
  .hero-visual {
    height: 400px;
  }
  
  .features-grid {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  }
}

@media (max-width: 768px) {
  .hero-section {
    min-height: auto;
    padding: 4rem 0;
  }
  
  .hero-content {
    min-height: auto;
  }
  
  .hero-metrics {
    flex-direction: column;
    gap: 1rem;
  }
  
  .metric-divider {
    display: none;
  }
  
  .auth-actions {
    flex-direction: column;
  }
  
  .input-group {
    flex-direction: column;
  }
  
  .newsletter-card {
    padding: 2rem;
    margin: 0 1rem;
  }
  
  .product-card {
    width: 80px;
    height: 80px;
  }
  
  .product-icon {
    font-size: 1.5rem;
  }
  
  .product-name {
    font-size: 0.625rem;
  }
}
</style>
