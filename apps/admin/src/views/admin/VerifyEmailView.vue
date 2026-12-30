<template>
  <div class="min-h-screen flex items-center justify-center bg-purple-50 p-4">
    <div class="w-full max-w-md bg-white p-8 rounded-[20px] shadow-2xl border-t-4 border-primary text-center">
      
      <!-- Verifying state -->
      <div v-if="loading" class="py-8">
        <LoaderCircle class="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
        <h3 class="text-xl font-syne font-bold text-gray-800">Verifying Your Email...</h3>
        <p class="text-sm text-gray-500 mt-2">Please wait while we validate your link.</p>
      </div>

      <!-- Verified Success State -->
      <div v-else-if="verified" class="py-6">
        <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
          <CheckCircle2 :size="36" />
        </div>
        <h3 class="text-2xl font-syne font-extrabold text-gray-800">Email Verified!</h3>
        <p class="text-sm text-gray-600 mt-2 mb-6">
          Your email has been successfully verified. Your account is now awaiting admin approval.
        </p>
        <RouterLink to="/admin/login" class="inline-block w-full bg-primary text-white font-bold py-3 rounded-[10px] hover:bg-primary-dark transition shadow-md">
          Go to Sign In
        </RouterLink>
      </div>

      <!-- Verification Link Sent / Unverified State -->
      <div v-else class="py-6">
        <div class="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
          <MailCheck :size="36" />
        </div>
        <h3 class="text-2xl font-syne font-extrabold text-gray-800">Verify Your Email</h3>
        <p class="text-sm text-gray-600 mt-2">
          We sent a verification link to <span class="font-bold text-purple-900 bg-purple-100 px-2 py-0.5 rounded border border-purple-200 break-all">{{ resendEmail || 'your email' }}</span>. Please check your inbox and click the link to verify.
        </p>

        <div v-if="error" class="mt-4 p-3 text-xs font-bold text-red-700 bg-red-100 rounded-[10px]">
          {{ error }}
        </div>
        <div v-if="resendSuccess" class="mt-4 p-3 text-xs font-bold text-green-700 bg-green-100 rounded-[10px]">
          {{ resendSuccess }}
        </div>

        <div class="mt-6 space-y-4">
          <!-- Non-editable Read Only Email Display -->
          <div v-if="resendEmail" class="bg-gray-100 p-3 rounded-[10px] border border-gray-200 text-xs font-medium text-gray-600 flex items-center justify-between select-none">
            <span class="truncate text-gray-800 font-bold">{{ resendEmail }}</span>
            <span class="text-[10px] uppercase font-extrabold tracking-wider bg-gray-200 text-gray-500 px-2 py-0.5 rounded">Locked</span>
          </div>

          <!-- If user already signed out, ask for password so Firebase can send the link -->
          <div v-if="needsPassword" class="text-left space-y-1.5">
            <label class="block text-[11px] font-bold uppercase tracking-wide text-gray-600">
              Confirm Password to Resend
            </label>
            <input
              v-model="resendPassword"
              type="password"
              autocomplete="current-password"
              placeholder="Enter your account password"
              class="w-full border border-gray-300 rounded-[10px] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <button @click="handleResend" :disabled="resendLoading || !resendEmail" class="w-full bg-purple-900 text-white font-bold text-xs py-3 px-4 rounded-[10px] hover:bg-purple-800 transition disabled:opacity-50 shadow-md">
            {{ resendLoading ? 'Sending Link...' : 'Resend Verification Email' }}
          </button>

          <RouterLink to="/admin/login" class="inline-block text-xs font-bold text-primary hover:underline mt-2">
            Back to Sign In
          </RouterLink>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { applyActionCode } from 'firebase/auth'
import { MailCheck, CheckCircle2, LoaderCircle } from 'lucide-vue-next'
import { auth as fbAuth } from '../../firebaseConfig'
import { useAuthStore } from '../../stores/authStore'
import { getErrorMessage } from '../../api/http'

const route = useRoute()
const authStore = useAuthStore()

const loading = ref(false)
const verified = ref(false)
const error = ref('')

const resendEmail = ref(route.query.email || '')
const resendPassword = ref('')
const needsPassword = ref(false)
const resendLoading = ref(false)
const resendSuccess = ref('')

onMounted(async () => {
  const oobCode = route.query.oobCode
  if (oobCode) {
    loading.value = true
    error.value = ''
    try {
      await applyActionCode(fbAuth, String(oobCode))
      verified.value = true
    } catch (e) {
      error.value = getErrorMessage(e, 'The verification link is invalid or has expired.')
    } finally {
      loading.value = false
    }
  }
})

async function handleResend() {
  if (!resendEmail.value) return
  resendLoading.value = true
  resendSuccess.value = ''
  error.value = ''
  try {
    const res = await authStore.resendVerificationEmail(resendEmail.value, resendPassword.value)
    resendSuccess.value = res?.message || 'A new verification link has been sent to your email.'
    needsPassword.value = false
    resendPassword.value = ''
  } catch (e) {
    if (e?.code === 'auth/password-required-for-resend') {
      needsPassword.value = true
      error.value = 'Please enter your password above to resend the verification email.'
    } else {
      error.value = getErrorMessage(e, 'Failed to resend verification email.')
    }
  } finally {
    resendLoading.value = false
  }
}
</script>
