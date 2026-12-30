<template>
  <div class="min-h-screen flex items-center justify-center bg-purple-50 p-4 relative">
    <div class="w-full max-w-md bg-white p-8 rounded-[20px] shadow-2xl border-t-4 border-primary">
      
      <div class="text-center mb-8">
        <div class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3 text-primary">
          <KeyRound :size="24" />
        </div>
        <h2 class="text-2xl font-syne font-extrabold text-purple-900">Set New Password</h2>
        <p class="text-sm text-gray-500 mt-1">Enter your new password for {{ email || 'your account' }}</p>
      </div>

      <div v-if="status.message" :class="['p-4 mb-6 text-sm font-bold rounded-[12px] border text-center', status.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200']">
        {{ status.message }}
      </div>

      <form v-if="!status.success" @submit.prevent="handleReset" class="space-y-5">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">New Password</label>
          <input
            v-model="password"
            type="password"
            required
            minlength="6"
            class="w-full border border-gray-300 rounded-[10px] p-3 focus:ring-2 focus:ring-primary outline-none text-sm"
            placeholder="••••••••"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
          <input
            v-model="passwordConfirmation"
            type="password"
            required
            minlength="6"
            class="w-full border border-gray-300 rounded-[10px] p-3 focus:ring-2 focus:ring-primary outline-none text-sm"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-primary hover:bg-primary-dark text-white py-3 px-4 rounded-[10px] shadow-md font-bold text-sm transition flex items-center justify-center gap-2"
        >
          <Loader2 v-if="loading" :size="18" class="animate-spin" />
          <span>{{ loading ? 'Resetting Password...' : 'Reset Password' }}</span>
        </button>
      </form>

      <div v-else class="mt-6 text-center">
        <RouterLink
          to="/admin/login"
          class="inline-flex items-center justify-center gap-2 w-full bg-primary text-white py-3 px-4 rounded-[10px] font-bold text-sm hover:bg-primary-dark transition"
        >
          Proceed to Login →
        </RouterLink>
      </div>

      <div class="text-center mt-6">
        <RouterLink to="/admin/login" class="text-xs font-bold text-gray-500 hover:text-purple-900 transition">
          ← Back to Login
        </RouterLink>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth'
import { KeyRound, Loader2 } from 'lucide-vue-next'
import { auth as fbAuth } from '../../firebaseConfig'
import { getErrorMessage } from '../../api/http'

const route = useRoute()
const router = useRouter()

const oobCode = ref('')
const email = ref('')
const password = ref('')
const passwordConfirmation = ref('')
const loading = ref(false)
const status = ref({ type: '', message: '' })

onMounted(async () => {
  oobCode.value = String(route.query.oobCode || route.query.token || '')
  email.value = String(route.query.email || '')

  if (!oobCode.value) {
    status.value = {
      type: 'error',
      message: 'Invalid password reset link. Please request a new link from the login page.',
    }
    return
  }

  try {
    const resolvedEmail = await verifyPasswordResetCode(fbAuth, oobCode.value)
    if (resolvedEmail) email.value = resolvedEmail
  } catch (err) {
    status.value = {
      type: 'error',
      message: getErrorMessage(err, 'This password reset link is invalid or has expired.'),
    }
  }
})

async function handleReset() {
  if (password.value !== passwordConfirmation.value) {
    status.value = { type: 'error', message: 'Password confirmation does not match.' }
    return
  }

  loading.value = true
  status.value = { type: '', message: '' }

  try {
    await confirmPasswordReset(fbAuth, oobCode.value, password.value)

    status.value = {
      type: 'success',
      message: 'Password reset successful! You can now log in with your new password.',
    }

    setTimeout(() => {
      router.push('/admin/login')
    }, 2500)
  } catch (err) {
    status.value = {
      type: 'error',
      message: getErrorMessage(err, 'Failed to reset password. The link may have expired.'),
    }
  } finally {
    loading.value = false
  }
}
</script>
