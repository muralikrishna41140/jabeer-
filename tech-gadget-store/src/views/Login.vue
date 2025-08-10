<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { useUIStore } from '../stores/ui.js'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const uiStore = useUIStore()

// Form state
const isLogin = ref(true)
const loading = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)

// Form data
const loginForm = ref({
  username: '',
  password: ''
})

const registerForm = ref({
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

// Form validation
const loginErrors = ref({})
const registerErrors = ref({})

// Computed properties
const redirectPath = computed(() => route.query.redirect || '/')

const isLoginFormValid = computed(() => {
  return loginForm.value.username && loginForm.value.password && Object.keys(loginErrors.value).length === 0
})

const isRegisterFormValid = computed(() => {
  return registerForm.value.firstName &&
         registerForm.value.lastName &&
         registerForm.value.username &&
         registerForm.value.email &&
         registerForm.value.password &&
         registerForm.value.confirmPassword &&
         Object.keys(registerErrors.value).length === 0
})

// Validation functions
const validateLogin = () => {
  const errors = {}
  
  if (!loginForm.value.username.trim()) {
    errors.username = 'Username is required'
  }
  
  if (!loginForm.value.password) {
    errors.password = 'Password is required'
  }
  
  loginErrors.value = errors
  return Object.keys(errors).length === 0
}

const validateRegister = () => {
  const errors = {}
  
  if (!registerForm.value.firstName.trim()) {
    errors.firstName = 'First name is required'
  }
  
  if (!registerForm.value.lastName.trim()) {
    errors.lastName = 'Last name is required'
  }
  
  if (!registerForm.value.username.trim()) {
    errors.username = 'Username is required'
  } else if (registerForm.value.username.length < 3) {
    errors.username = 'Username must be at least 3 characters'
  }
  
  if (!registerForm.value.email.trim()) {
    errors.email = 'Email is required'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerForm.value.email)) {
    errors.email = 'Please enter a valid email address'
  }
  
  if (!registerForm.value.password) {
    errors.password = 'Password is required'
  } else if (registerForm.value.password.length < 6) {
    errors.password = 'Password must be at least 6 characters'
  }
  
  if (!registerForm.value.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password'
  } else if (registerForm.value.password !== registerForm.value.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match'
  }
  
  registerErrors.value = errors
  return Object.keys(errors).length === 0
}

// Actions
const handleLogin = async () => {
  if (!validateLogin()) return
  
  try {
    loading.value = true
    
    const result = await authStore.login({
      username: loginForm.value.username,
      password: loginForm.value.password
    })
    
    if (result.success) {
      uiStore.showNotification({
        type: 'success',
        title: 'Welcome back!',
        message: 'You have been successfully logged in'
      })
      
      router.push(redirectPath.value)
    } else {
      uiStore.showNotification({
        type: 'error',
        title: 'Login Failed',
        message: result.error || 'Invalid username or password'
      })
    }
  } catch (error) {
    console.error('Login error:', error)
    uiStore.showNotification({
      type: 'error',
      title: 'Login Error',
      message: 'An error occurred during login. Please try again.'
    })
  } finally {
    loading.value = false
  }
}

const handleRegister = async () => {
  if (!validateRegister()) return
  
  try {
    loading.value = true
    
    const userData = {
      firstName: registerForm.value.firstName,
      lastName: registerForm.value.lastName,
      username: registerForm.value.username,
      email: registerForm.value.email,
      password: registerForm.value.password,
      name: `${registerForm.value.firstName} ${registerForm.value.lastName}`
    }
    
    const result = await authStore.register(userData)
    
    if (result.success) {
      uiStore.showNotification({
        type: 'success',
        title: 'Account Created!',
        message: 'Your account has been created successfully. You are now logged in.'
      })
      
      router.push(redirectPath.value)
    } else {
      uiStore.showNotification({
        type: 'error',
        title: 'Registration Failed',
        message: result.error || 'Username or email already exists'
      })
    }
  } catch (error) {
    console.error('Registration error:', error)
    uiStore.showNotification({
      type: 'error',
      title: 'Registration Error',
      message: 'An error occurred during registration. Please try again.'
    })
  } finally {
    loading.value = false
  }
}

const switchMode = () => {
  isLogin.value = !isLogin.value
  // Clear forms and errors when switching
  loginForm.value = { username: '', password: '' }
  registerForm.value = { firstName: '', lastName: '', username: '', email: '', password: '', confirmPassword: '' }
  loginErrors.value = {}
  registerErrors.value = {}
  showPassword.value = false
  showConfirmPassword.value = false
}

const togglePasswordVisibility = (field = 'password') => {
  if (field === 'confirmPassword') {
    showConfirmPassword.value = !showConfirmPassword.value
  } else {
    showPassword.value = !showPassword.value
  }
}

// Demo login
const loginAsDemo = async () => {
  loginForm.value.username = 'demo'
  loginForm.value.password = 'demo123'
  await handleLogin()
}

// Check if user is already logged in
onMounted(() => {
  if (authStore.isAuthenticated) {
    router.push(redirectPath.value)
  }
})
</script>

<template>
  <div class="auth-page">
    <div class="auth-container">
      <!-- Background Decoration -->
      <div class="auth-background">
        <div class="bg-shape shape-1"></div>
        <div class="bg-shape shape-2"></div>
        <div class="bg-shape shape-3"></div>
      </div>

      <!-- Auth Form -->
      <div class="auth-form-container">
        <div class="auth-form">
          <!-- Logo/Brand -->
          <div class="auth-header">
            <router-link to="/" class="brand-link">
              <h1 class="brand-title">TechGadget</h1>
            </router-link>
            <h2 class="auth-title">
              {{ isLogin ? 'Welcome Back' : 'Create Account' }}
            </h2>
            <p class="auth-subtitle">
              {{ isLogin ? 'Sign in to your account' : 'Join our community today' }}
            </p>
          </div>

          <!-- Demo Login Banner -->
          <div v-if="isLogin" class="demo-banner">
            <p>Quick Demo Access:</p>
            <button @click="loginAsDemo" class="demo-btn" :disabled="loading">
              Login as Demo User
            </button>
          </div>

          <!-- Login Form -->
          <form v-if="isLogin" @submit.prevent="handleLogin" class="auth-form-content">
            <div class="form-group">
              <label for="login-username" class="form-label">Username</label>
              <input
                v-model="loginForm.username"
                @blur="validateLogin"
                type="text"
                id="login-username"
                class="form-input"
                :class="{ error: loginErrors.username }"
                placeholder="Enter your username"
                autocomplete="username"
              >
              <span v-if="loginErrors.username" class="error-message">
                {{ loginErrors.username }}
              </span>
            </div>

            <div class="form-group">
              <label for="login-password" class="form-label">Password</label>
              <div class="password-input">
                <input
                  v-model="loginForm.password"
                  @blur="validateLogin"
                  :type="showPassword ? 'text' : 'password'"
                  id="login-password"
                  class="form-input"
                  :class="{ error: loginErrors.password }"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                >
                <button
                  type="button"
                  @click="togglePasswordVisibility()"
                  class="password-toggle"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                >
                  {{ showPassword ? '👁️' : '👁️‍🗨️' }}
                </button>
              </div>
              <span v-if="loginErrors.password" class="error-message">
                {{ loginErrors.password }}
              </span>
            </div>

            <div class="form-actions">
              <button
                type="submit"
                :disabled="!isLoginFormValid || loading"
                class="btn btn-primary auth-submit"
              >
                <span v-if="loading" class="loading-spinner"></span>
                {{ loading ? 'Signing In...' : 'Sign In' }}
              </button>
            </div>
          </form>

          <!-- Register Form -->
          <form v-else @submit.prevent="handleRegister" class="auth-form-content">
            <div class="form-row">
              <div class="form-group">
                <label for="register-firstname" class="form-label">First Name</label>
                <input
                  v-model="registerForm.firstName"
                  @blur="validateRegister"
                  type="text"
                  id="register-firstname"
                  class="form-input"
                  :class="{ error: registerErrors.firstName }"
                  placeholder="John"
                  autocomplete="given-name"
                >
                <span v-if="registerErrors.firstName" class="error-message">
                  {{ registerErrors.firstName }}
                </span>
              </div>

              <div class="form-group">
                <label for="register-lastname" class="form-label">Last Name</label>
                <input
                  v-model="registerForm.lastName"
                  @blur="validateRegister"
                  type="text"
                  id="register-lastname"
                  class="form-input"
                  :class="{ error: registerErrors.lastName }"
                  placeholder="Doe"
                  autocomplete="family-name"
                >
                <span v-if="registerErrors.lastName" class="error-message">
                  {{ registerErrors.lastName }}
                </span>
              </div>
            </div>

            <div class="form-group">
              <label for="register-username" class="form-label">Username</label>
              <input
                v-model="registerForm.username"
                @blur="validateRegister"
                type="text"
                id="register-username"
                class="form-input"
                :class="{ error: registerErrors.username }"
                placeholder="johndoe"
                autocomplete="username"
              >
              <span v-if="registerErrors.username" class="error-message">
                {{ registerErrors.username }}
              </span>
            </div>

            <div class="form-group">
              <label for="register-email" class="form-label">Email</label>
              <input
                v-model="registerForm.email"
                @blur="validateRegister"
                type="email"
                id="register-email"
                class="form-input"
                :class="{ error: registerErrors.email }"
                placeholder="john@example.com"
                autocomplete="email"
              >
              <span v-if="registerErrors.email" class="error-message">
                {{ registerErrors.email }}
              </span>
            </div>

            <div class="form-group">
              <label for="register-password" class="form-label">Password</label>
              <div class="password-input">
                <input
                  v-model="registerForm.password"
                  @blur="validateRegister"
                  :type="showPassword ? 'text' : 'password'"
                  id="register-password"
                  class="form-input"
                  :class="{ error: registerErrors.password }"
                  placeholder="Enter your password"
                  autocomplete="new-password"
                >
                <button
                  type="button"
                  @click="togglePasswordVisibility()"
                  class="password-toggle"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                >
                  {{ showPassword ? '👁️' : '👁️‍🗨️' }}
                </button>
              </div>
              <span v-if="registerErrors.password" class="error-message">
                {{ registerErrors.password }}
              </span>
            </div>

            <div class="form-group">
              <label for="register-confirm-password" class="form-label">Confirm Password</label>
              <div class="password-input">
                <input
                  v-model="registerForm.confirmPassword"
                  @blur="validateRegister"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  id="register-confirm-password"
                  class="form-input"
                  :class="{ error: registerErrors.confirmPassword }"
                  placeholder="Confirm your password"
                  autocomplete="new-password"
                >
                <button
                  type="button"
                  @click="togglePasswordVisibility('confirmPassword')"
                  class="password-toggle"
                  :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
                >
                  {{ showConfirmPassword ? '👁️' : '👁️‍🗨️' }}
                </button>
              </div>
              <span v-if="registerErrors.confirmPassword" class="error-message">
                {{ registerErrors.confirmPassword }}
              </span>
            </div>

            <div class="form-actions">
              <button
                type="submit"
                :disabled="!isRegisterFormValid || loading"
                class="btn btn-primary auth-submit"
              >
                <span v-if="loading" class="loading-spinner"></span>
                {{ loading ? 'Creating Account...' : 'Create Account' }}
              </button>
            </div>
          </form>

          <!-- Form Switch -->
          <div class="form-switch">
            <p>
              {{ isLogin ? "Don't have an account?" : "Already have an account?" }}
              <button @click="switchMode" class="switch-btn">
                {{ isLogin ? 'Sign Up' : 'Sign In' }}
              </button>
            </p>
          </div>

          <!-- Social Login (placeholder) -->
          <div class="social-login">
            <div class="divider">
              <span>or continue with</span>
            </div>
            <div class="social-buttons">
              <button class="social-btn google-btn" disabled>
                🌐 Google
              </button>
              <button class="social-btn facebook-btn" disabled>
                📘 Facebook
              </button>
            </div>
            <p class="social-note">Social login coming soon!</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
  padding: var(--spacing-lg);
  position: relative;
  overflow: hidden;
}

/* Background Decoration */
.auth-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.bg-shape {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  animation: float 6s ease-in-out infinite;
}

.shape-1 {
  width: 300px;
  height: 300px;
  top: -150px;
  right: -150px;
  animation-delay: 0s;
}

.shape-2 {
  width: 200px;
  height: 200px;
  bottom: -100px;
  left: -100px;
  animation-delay: 2s;
}

.shape-3 {
  width: 150px;
  height: 150px;
  top: 50%;
  left: -75px;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(180deg); }
}

/* Auth Container */
.auth-container {
  width: 100%;
  max-width: 450px;
  position: relative;
}

.auth-form-container {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
  overflow: hidden;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.auth-form {
  padding: var(--spacing-xl);
}

/* Header */
.auth-header {
  text-align: center;
  margin-bottom: var(--spacing-xl);
}

.brand-link {
  text-decoration: none;
  color: inherit;
}

.brand-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--primary-color);
  margin: 0 0 var(--spacing-lg) 0;
}

.auth-title {
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0 0 var(--spacing-sm) 0;
}

.auth-subtitle {
  color: var(--text-secondary);
  margin: 0;
}

/* Demo Banner */
.demo-banner {
  background: var(--bg-secondary);
  padding: var(--spacing-md);
  border-radius: var(--radius-lg);
  text-align: center;
  margin-bottom: var(--spacing-lg);
  border: 1px solid var(--border-light);
}

.demo-banner p {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin: 0 0 var(--spacing-sm) 0;
}

.demo-btn {
  background: var(--success-color);
  color: white;
  border: none;
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.demo-btn:hover:not(:disabled) {
  background: var(--success-dark);
  transform: translateY(-1px);
}

.demo-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Form */
.auth-form-content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-md);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.form-label {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.form-input {
  padding: var(--spacing-md);
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: var(--text-md);
  transition: all var(--transition-fast);
}

.form-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(var(--primary-color-rgb), 0.1);
}

.form-input.error {
  border-color: var(--danger-color);
}

.form-input.error:focus {
  box-shadow: 0 0 0 3px rgba(var(--danger-color-rgb), 0.1);
}

.password-input {
  position: relative;
}

.password-toggle {
  position: absolute;
  right: var(--spacing-md);
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: var(--text-md);
  color: var(--text-secondary);
  padding: 0;
  line-height: 1;
}

.password-toggle:hover {
  color: var(--text-primary);
}

.error-message {
  font-size: var(--text-sm);
  color: var(--danger-color);
  margin-top: var(--spacing-xs);
}

/* Form Actions */
.form-actions {
  margin-top: var(--spacing-md);
}

.auth-submit {
  width: 100%;
  padding: var(--spacing-md) var(--spacing-lg);
  font-size: var(--text-md);
  font-weight: var(--font-semibold);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
}

.auth-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-spinner {
  width: 1rem;
  height: 1rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

/* Form Switch */
.form-switch {
  text-align: center;
  margin-top: var(--spacing-xl);
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--border-light);
}

.form-switch p {
  color: var(--text-secondary);
  margin: 0;
}

.switch-btn {
  background: none;
  border: none;
  color: var(--primary-color);
  cursor: pointer;
  font-weight: var(--font-medium);
  text-decoration: underline;
  margin-left: var(--spacing-xs);
}

.switch-btn:hover {
  color: var(--primary-dark);
}

/* Social Login */
.social-login {
  margin-top: var(--spacing-xl);
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--border-light);
}

.divider {
  text-align: center;
  margin-bottom: var(--spacing-lg);
  position: relative;
}

.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background: var(--border-light);
}

.divider span {
  background: var(--bg-primary);
  color: var(--text-secondary);
  padding: 0 var(--spacing-md);
  font-size: var(--text-sm);
  position: relative;
}

.social-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.social-btn {
  padding: var(--spacing-md);
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  cursor: not-allowed;
  font-size: var(--text-sm);
  transition: all var(--transition-fast);
  opacity: 0.6;
}

.social-note {
  text-align: center;
  font-size: var(--text-xs);
  color: var(--text-light);
  margin: 0;
  font-style: italic;
}

/* Responsive Design */
@media (max-width: 768px) {
  .auth-page {
    padding: var(--spacing-md);
  }
  
  .auth-form {
    padding: var(--spacing-lg);
  }
  
  .form-row {
    grid-template-columns: 1fr;
    gap: var(--spacing-md);
  }
  
  .shape-1,
  .shape-2,
  .shape-3 {
    display: none;
  }
}

@media (max-width: 480px) {
  .auth-container {
    max-width: 100%;
  }
  
  .brand-title {
    font-size: var(--text-xl);
  }
  
  .auth-title {
    font-size: var(--text-lg);
  }
  
  .social-buttons {
    grid-template-columns: 1fr;
  }
}

/* Dark mode adjustments */
.dark .auth-form-container {
  background: rgba(var(--bg-primary-rgb), 0.95);
  border-color: rgba(255, 255, 255, 0.2);
}

.dark .bg-shape {
  background: rgba(255, 255, 255, 0.05);
}
</style>
