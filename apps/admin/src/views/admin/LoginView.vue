<template>
  <div class="min-h-screen flex bg-[#FAF8FF] font-sans relative">
    <!-- Toast Notification -->
    <div
      v-if="toast.message"
      :class="[
        'fixed top-5 right-5 z-50 px-4 py-3 rounded-xl font-semibold text-sm shadow-2xl flex items-center gap-3 max-w-sm border',
        toast.type === 'success'
          ? 'bg-[#0F172A] text-white border-emerald-500/30'
          : toast.type === 'warning'
            ? 'bg-amber-600 text-white border-amber-400/30'
            : 'bg-red-600 text-white border-red-400/30',
      ]"
    >
      <span class="flex-1 leading-snug">{{ toast.message }}</span>
      <button @click="toast.message = ''" class="text-white/80 hover:text-white text-xs font-bold px-1">✕</button>
    </div>

    <!-- Forgot Password Modal -->
    <div
      v-if="showForgotModal"
      @click.self="showForgotModal = false"
      class="fixed inset-0 bg-[#140A28]/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
    >
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 relative border border-purple-100">
        <button
          @click="showForgotModal = false"
          class="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-lg transition"
          aria-label="Close"
        >
          <X :size="18" />
        </button>
        <div class="text-center mb-5">
          <div class="w-12 h-12 bg-purple-100 text-[#7C3AED] rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Mail :size="22" />
          </div>
          <h3 class="text-lg font-extrabold text-[#140A28]">Reset your password</h3>
          <p class="text-xs text-slate-500 mt-1">Enter your staff email and we'll send a reset link.</p>
        </div>
        <form @submit.prevent="handlePasswordReset" class="space-y-4">
          <div class="relative">
            <Mail :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              v-model="resetEmail"
              type="email"
              required
              class="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none transition"
              placeholder="staff@farouktechworld.com"
            />
          </div>
          <div
            v-if="resetStatus.message"
            :class="[
              'text-xs font-semibold px-3 py-2.5 rounded-xl text-center border',
              resetStatus.success
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-red-50 text-red-700 border-red-200',
            ]"
          >
            {{ resetStatus.message }}
          </div>
          <button
            :disabled="resetStatus.loading"
            class="w-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white py-2.5 rounded-xl text-sm font-bold transition shadow-md shadow-purple-500/20 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            <LoaderCircle v-if="resetStatus.loading" :size="16" class="animate-spin" />
            <span>{{ resetStatus.loading ? 'Sending...' : 'Send Reset Link' }}</span>
          </button>
        </form>
      </div>
    </div>

    <!-- Centered Auth Form Panel -->
    <main class="flex-1 flex flex-col items-center justify-center p-5 sm:p-10">
      <div class="w-full max-w-[430px]">
        <!-- Brand Header -->
        <div class="flex items-center justify-start gap-3 mb-6">
          <div class="w-11 h-11 shrink-0 rounded-2xl bg-[#7C3AED] flex items-center justify-center text-white font-black text-base tracking-tighter shadow-lg shadow-purple-500/30">
            FT
          </div>
          <div class="text-left">
            <div class="font-extrabold text-[#140A28] text-lg leading-tight">FaroukTechWorld</div>
            <div class="text-xs font-semibold text-[#7C3AED] leading-tight mt-0.5">Staff Portal</div>
          </div>
        </div>

        <!-- Card -->
        <div class="bg-white rounded-3xl shadow-xl shadow-purple-950/5 border border-purple-100/80 p-7 sm:p-9">
          <!-- Mode Switcher Pill -->
          <div class="grid grid-cols-2 p-1 bg-purple-50 rounded-xl border border-purple-100 mb-7">
            <span class="py-2 text-center text-xs font-extrabold rounded-lg bg-[#7C3AED] text-white shadow-sm">
              Sign In
            </span>
            <RouterLink
              to="/admin/register"
              class="py-2 text-center text-xs font-bold rounded-lg text-slate-600 hover:text-[#7C3AED] transition no-underline"
            >
              Create Account
            </RouterLink>
          </div>

          <div class="mb-6">
            <h2 class="text-2xl font-black text-[#140A28] tracking-tight">Welcome back</h2>
            <p class="text-sm text-slate-500 mt-1">Sign in to access your staff dashboard.</p>
          </div>

          <form @submit.prevent="handleLogin" class="space-y-4">
            <div
              v-if="auth.error"
              class="px-3.5 py-3 text-xs font-semibold text-red-700 bg-red-50 rounded-xl border border-red-200 leading-relaxed"
            >
              {{ auth.error }}
              <div v-if="auth.error.toLowerCase().includes('verify your email')" class="mt-1.5">
                <RouterLink
                  :to="{ path: '/admin/verify-email', query: { email } }"
                  class="underline text-[#7C3AED] font-bold hover:text-[#140A28]"
                >
                  Resend verification link →
                </RouterLink>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Email Address</label>
              <div class="relative">
                <Mail :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  v-model="email"
                  type="email"
                  required
                  autocomplete="email"
                  class="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none transition"
                  placeholder="name@farouktechworld.com"
                />
              </div>
            </div>

            <div>
              <div class="flex justify-between items-center mb-1.5">
                <label class="block text-xs font-bold text-slate-700 uppercase tracking-wide">Password</label>
                <button
                  type="button"
                  @click="showForgotModal = true"
                  class="text-xs font-bold text-[#7C3AED] hover:text-[#5B21B6] transition"
                >
                  Forgot password?
                </button>
              </div>
              <div class="relative">
                <Lock :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  autocomplete="current-password"
                  class="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none transition"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                >
                  <EyeOff v-if="showPassword" :size="16" />
                  <Eye v-else :size="16" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              :disabled="auth.loading"
              class="w-full mt-2 flex justify-center items-center gap-2 py-3 px-4 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-bold shadow-lg shadow-purple-600/25 transition disabled:opacity-60 cursor-pointer"
            >
              <LoaderCircle v-if="auth.loading" :size="17" class="animate-spin" />
              <LogIn v-else :size="17" />
              <span>{{ auth.loading ? 'Signing in...' : 'Sign In' }}</span>
            </button>
          </form>

          <!-- Divider -->
          <div class="flex items-center my-6">
            <div class="flex-1 border-t border-slate-200"></div>
            <span class="px-3 text-[11px] text-slate-400 font-bold uppercase tracking-wider">Or continue with</span>
            <div class="flex-1 border-t border-slate-200"></div>
          </div>

          <!-- Google Sign-In -->
          <button
            @click="handleGoogleSignIn"
            :disabled="auth.loading"
            type="button"
            class="w-full flex justify-center items-center gap-2.5 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 transition shadow-sm cursor-pointer disabled:opacity-60"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>

        <p class="text-center text-xs text-slate-400 mt-6">
          © {{ new Date().getFullYear() }} FaroukTechWorld Limited · Authorized Staff Only
        </p>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Lock, LogIn, Mail, X, Eye, EyeOff, LoaderCircle } from 'lucide-vue-next'
import { useAuthStore, getHomeRoute, getAccountStatusError } from '../../stores/authStore'
import { getErrorMessage } from '../../api/http'

const router = useRouter()
const auth = useAuthStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)

const showForgotModal = ref(false)
const resetEmail = ref('')
const resetStatus = ref({ loading: false, success: false, message: '' })

const toast = ref({ message: '', type: '' })
let toastTimer = null

function showToast(message, type = 'warning', duration = 5000) {
  clearTimeout(toastTimer)
  toast.value = { message, type }
  toastTimer = setTimeout(() => {
    toast.value = { message: '', type: '' }
  }, duration)
}

function redirectAfterAuth(userObj) {
  router.push(getHomeRoute(userObj))
}

async function handleLogin() {
  await auth.login(email.value, password.value)
  if (!auth.error && auth.user) {
    redirectAfterAuth(auth.user)
  }
}

async function handleGoogleSignIn() {
  try {
    const res = await auth.loginWithGoogle()
    if (res?.user && !getAccountStatusError(res.user)) {
      redirectAfterAuth(res.user)
    } else {
      showToast(
        res?.message || 'Account created. Awaiting admin approval.',
        res?.blocked ? 'error' : 'warning',
        6000
      )
    }
  } catch (err) {
    showToast(getErrorMessage(err, 'Google Sign-In failed.'), 'error', 5000)
  }
}

async function handlePasswordReset() {
  if (!resetEmail.value) return
  resetStatus.value = { loading: true, success: false, message: '' }
  try {
    const data = await auth.resetPassword(resetEmail.value)
    resetStatus.value = {
      loading: false,
      success: true,
      message: data?.message || 'Password reset link sent! Check your email inbox.',
    }
  } catch (err) {
    resetStatus.value = {
      loading: false,
      success: false,
      message: getErrorMessage(err, 'Failed to send password reset link.'),
    }
  }
}
</script>
