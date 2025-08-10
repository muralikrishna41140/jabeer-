<script setup>
import { onMounted } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useAuthStore } from './stores/auth.js'
import { useCartStore } from './stores/cart.js'
import { useUIStore } from './stores/ui.js'
import Navbar from './components/Navbar.vue'
import Footer from './components/Footer.vue'

// Router
const route = useRoute()

// Stores
const authStore = useAuthStore()
const cartStore = useCartStore()
const uiStore = useUIStore()

// Initialize app
onMounted(() => {
  // Initialize stores
  authStore.initializeAuth()
  cartStore.initializeCart()
  uiStore.initializeUI()
})
</script>

<template>
  <div id="app">
    <!-- Navigation -->
    <Navbar />
    
    <!-- Main Content -->
    <main class="main-content">
      <RouterView :key="route.fullPath" />
    </main>
    
    <!-- Footer -->
    <Footer />
    
    <!-- Global Loading Overlay -->
    <div v-if="uiStore.globalLoading" class="global-loading">
      <div class="loading-spinner"></div>
    </div>
    
    <!-- Notifications -->
    <div class="notifications-container">
      <div 
        v-for="notification in uiStore.activeNotifications" 
        :key="notification.id"
        :class="['notification', `notification-${notification.type}`, { dismissed: notification.dismissed }]"
      >
        <div class="notification-content">
          <h4 v-if="notification.title" class="notification-title">{{ notification.title }}</h4>
          <p class="notification-message">{{ notification.message }}</p>
        </div>
        <button @click="uiStore.dismissNotification(notification.id)" class="notification-close">
          ✕
        </button>
      </div>
    </div>
  </div>
</template>

<style>
/* Import main CSS */
@import './assets/styles/main.css';

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  min-height: 0;
}

/* Global Loading Overlay */
.global-loading {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.loading-spinner {
  width: 3rem;
  height: 3rem;
  border: 4px solid rgba(255, 255, 255, 0.2);
  border-top: 4px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

/* Notifications */
.notifications-container {
  position: fixed;
  top: var(--spacing-lg);
  right: var(--spacing-lg);
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  max-width: 400px;
  width: 100%;
}

.notification {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  animation: slideInRight 0.3s ease-out;
  transition: all 0.3s ease;
}

.notification.dismissed {
  animation: slideOutRight 0.3s ease-in;
  opacity: 0;
  transform: translateX(100%);
}

.notification-info {
  border-left: 4px solid var(--primary-color);
}

.notification-success {
  border-left: 4px solid var(--success-color);
}

.notification-warning {
  border-left: 4px solid var(--warning-color);
}

.notification-error {
  border-left: 4px solid var(--danger-color);
}

.notification-content {
  flex: 1;
}

.notification-title {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0 0 var(--spacing-xs) 0;
}

.notification-message {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.4;
}

.notification-close {
  background: none;
  border: none;
  color: var(--text-light);
  cursor: pointer;
  font-size: var(--text-sm);
  padding: 0;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.notification-close:hover {
  background-color: var(--bg-secondary);
  color: var(--text-primary);
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(100%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slideOutRight {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(100%);
  }
}

/* Responsive notifications */
@media (max-width: 768px) {
  .notifications-container {
    top: var(--spacing-md);
    right: var(--spacing-md);
    left: var(--spacing-md);
    max-width: none;
  }
  
  .notification {
    padding: var(--spacing-sm) var(--spacing-md);
  }
}

/* Smooth page transitions */
.router-link-active {
  color: var(--primary-color) !important;
}

/* Utility classes for animations */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.slide-up-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* Scrollbar styling */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: var(--bg-secondary);
}

::-webkit-scrollbar-thumb {
  background: var(--border-medium);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--text-light);
}

/* Print styles */
@media print {
  .navbar,
  .footer,
  .notifications-container,
  .global-loading {
    display: none !important;
  }
  
  .main-content {
    margin: 0 !important;
    padding: 0 !important;
  }
}
</style>
