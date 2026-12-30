<template>
  <div class="min-h-screen flex bg-[#FAF8FF] font-sans relative">
    <!-- Centered Sign Up Form Panel -->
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
            <RouterLink
              to="/admin/login"
              class="py-2 text-center text-xs font-bold rounded-lg text-slate-600 hover:text-[#7C3AED] transition no-underline"
            >
              Sign In
            </RouterLink>
            <span class="py-2 text-center text-xs font-extrabold rounded-lg bg-[#7C3AED] text-white shadow-sm">
              Create Account
            </span>
          </div>

          <div class="mb-6">
            <h2 class="text-2xl font-black text-[#140A28] tracking-tight">Create staff account</h2>
            <p class="text-sm text-slate-500 mt-1">Register to request access to the portal.</p>
          </div>

          <form @submit.prevent="handleRegister" class="space-y-4">
            <div
              v-if="error"
              class="px-3.5 py-3 text-xs font-semibold text-red-700 bg-red-50 rounded-xl border border-red-200 leading-relaxed"
            >
              {{ error }}
            </div>
            <div
              v-if="success"
              class="px-3.5 py-3 text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200 leading-relaxed"
            >
              {{ success }}
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Full Name</label>
              <div class="relative">
                <User :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  v-model="name"
                  type="text"
                  required
                  autocomplete="name"
                  class="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none transition"
                  placeholder="e.g. Farouk Adewale"
                />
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
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Password</label>
              <div class="relative">
                <Lock :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  minlength="6"
                  autocomplete="new-password"
                  class="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent outline-none transition"
                  placeholder="Minimum 6 characters"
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

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Confirm Password</label>
              <div class="relative">
                <Lock :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  v-model="confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  required
                  minlength="6"
                  autocomplete="new-password"
                  :class="[
                    'w-full pl-10 pr-10 py-2.5 border rounded-xl text-sm text-slate-900 bg-slate-50/50 focus:bg-white focus:ring-2 focus:border-transparent outline-none transition',
                    confirmPassword && confirmPassword !== password
                      ? 'border-red-300 focus:ring-red-400'
                      : 'border-slate-200 focus:ring-[#7C3AED]',
                  ]"
                  placeholder="Re-enter your password"
                />
                <button
                  type="button"
                  @click="showConfirmPassword = !showConfirmPassword"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  :aria-label="showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'"
                >
                  <EyeOff v-if="showConfirmPassword" :size="16" />
                  <Eye v-else :size="16" />
                </button>
              </div>
              <p v-if="confirmPassword && confirmPassword !== password" class="text-[11px] font-semibold text-red-600 mt-1">
                Passwords do not match.
              </p>
            </div>

            <button
              type="submit"
              :disabled="loading"
              class="w-full mt-2 flex justify-center items-center gap-2 py-3 px-4 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-bold shadow-lg shadow-purple-600/25 transition disabled:opacity-60 cursor-pointer"
            >
              <LoaderCircle v-if="loading" :size="17" class="animate-spin" />
              <UserPlus v-else :size="17" />
              <span>{{ loading ? 'Creating account...' : 'Create Account' }}</span>
            </button>
          </form>

          <!-- Divider -->
          <div class="flex items-center my-6">
            <div class="flex-1 border-t border-slate-200"></div>
            <span class="px-3 text-[11px] text-slate-400 font-bold uppercase tracking-wider">Or continue with</span>
            <div class="flex-1 border-t border-slate-200"></div>
          </div>

          <!-- Google Sign-Up -->
          <button
            @click="handleGoogleSignUp"
            :disabled="loading"
            type="button"
            class="w-full flex justify-center items-center gap-2.5 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 transition shadow-sm cursor-pointer disabled:opacity-60"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            <span>Sign up with Google</span>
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
import { User, Mail, Lock, UserPlus, Eye, EyeOff, LoaderCircle } from 'lucide-vue-next'
import { getErrorMessage } from '../../api/http'
import { useAuthStore, getHomeRoute, getAccountStatusError } from '../../stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const loading = ref(false)
const error = ref('')
const success = ref('')

async function handleRegister() {
  error.value = ''
  success.value = ''
  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match. Please check and try again.'
    return
  }
  loading.value = true
  try {
    const regEmail = email.value
    await authStore.register({
      name: name.value,
      email: regEmail,
      password: password.value,
    })
    name.value = ''
    email.value = ''
    password.value = ''
    confirmPassword.value = ''
    router.push({ path: '/admin/verify-email', query: { email: regEmail } })
  } catch (e) {
    error.value = getErrorMessage(e, 'Registration failed. Please try again.')
  } finally {
    loading.value = false
  }
}

async function handleGoogleSignUp() {
  error.value = ''
  success.value = ''
  loading.value = true
  try {
    const res = await authStore.loginWithGoogle()
    if (res?.user && !getAccountStatusError(res.user)) {
      success.value = 'Google account connected! Redirecting...'
      router.push(getHomeRoute(res.user))
    } else if (res?.blocked) {
      error.value = res.message || 'You have been suspended. Please contact an administrator.'
    } else {
      success.value = res?.message || 'Account created with Google. Awaiting admin approval.'
    }
  } catch (e) {
    error.value = getErrorMessage(e, 'Google Sign-Up failed. Please try again.')
  } finally {
    loading.value = false
  }
}
</script>
