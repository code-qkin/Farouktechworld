<template>
  <div style="min-height:100vh;background:#F8FAFC;font-family:'Inter',system-ui,sans-serif;">

    <!-- Sticky header -->
    <header style="background:#fff;position:sticky;top:0;z-index:30;border-bottom:1px solid #E2E8F0;padding:0 16px;height:52px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 1px 3px rgba(15,23,42,0.06);">
      <div style="display:flex;align-items:center;gap:10px;">
        <div style="background:#7C3AED;padding:8px;border-radius:10px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(124,58,237,0.35);">
          <Wrench :size="16" style="color:#fff;" />
        </div>
        <div style="line-height:1.2;">
          <div style="font-size:14px;font-weight:800;color:#0F172A;">Tech Hub</div>
          <div style="font-size:10px;color:#94A3B8;font-weight:500;max-width:130px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ auth.user?.name || auth.user?.email }}</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <button v-if="canSwitchToPrimary" @click="goToPrimaryView"
          style="display:flex;align-items:center;gap:5px;background:#F5F3FF;border:1px solid #DDD6FE;color:#7C3AED;padding:6px 12px;border-radius:8px;font-weight:700;font-size:11px;cursor:pointer;">
          <LayoutDashboard :size="12" /> {{ primaryViewLabel }}
        </button>
        <button @click="showLogoutConfirm = true"
          style="display:flex;align-items:center;gap:5px;background:#FEF2F2;border:1px solid #FECACA;color:#DC2626;padding:6px 12px;border-radius:8px;font-weight:700;font-size:11px;cursor:pointer;">
          <LogOut :size="12" /> Exit
        </button>
      </div>
    </header>

    <main>
      <RouterView />
    </main>

    <!-- Confirm Dialog -->
    <div v-if="admin.confirm"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:360px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="font-size:16px;font-weight:700;color:#0F172A;margin-bottom:8px">{{ admin.confirm.title }}</div>
        <div style="font-size:13px;color:#64748B;margin-bottom:20px">{{ admin.confirm.message }}</div>
        <div style="display:flex;gap:10px;justify-content:flex-end">
          <button @click="admin.hideConfirm()"
            style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer">
            Cancel
          </button>
          <button @click="admin.confirmCallback(); admin.hideConfirm()"
            style="background:#DC2626;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer">
            {{ admin.confirm.confirmLabel || 'Confirm' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Logout confirmation -->
    <div v-if="showLogoutConfirm" @click.self="showLogoutConfirm = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.5);display:flex;align-items:center;justify-content:center;z-index:200;padding:20px;">
      <div style="background:#fff;border-radius:18px;padding:28px;max-width:360px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,0.2);">
        <div style="font-size:16px;font-weight:800;color:#0F172A;margin-bottom:8px;">Log out?</div>
        <div style="font-size:13px;color:#64748B;margin-bottom:22px;">You'll need to sign in again to access the dashboard.</div>
        <div style="display:flex;gap:10px;">
          <button @click="showLogoutConfirm = false"
            style="flex:1;background:#F1F5F9;color:#374151;border:none;border-radius:10px;padding:11px;font-size:13px;font-weight:700;cursor:pointer;">
            Cancel
          </button>
          <button @click="confirmLogout"
            style="flex:1;background:#DC2626;color:#fff;border:none;border-radius:10px;padding:11px;font-size:13px;font-weight:700;cursor:pointer;">
            Log out
          </button>
        </div>
      </div>
    </div>

    <!-- Toasts -->
    <div style="position:fixed;bottom:24px;right:24px;display:flex;flex-direction:column;gap:10px;z-index:9999;pointer-events:none">
      <div v-for="t in toasts" :key="t.id" class="animate-slide-in"
        :style="`pointer-events:auto;display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:12px;font-size:13px;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,0.18);min-width:260px;max-width:380px;border:1px solid rgba(255,255,255,0.1);${t.type === 'error' ? 'background:#DC2626;color:#fff' : t.type === 'warning' ? 'background:#D97706;color:#fff' : 'background:#0F172A;color:#fff'}`">
        <component :is="t.type === 'error' ? XCircle : t.type === 'warning' ? AlertTriangle : CheckCircle" :size="17"
          :style="t.type === 'error' ? 'color:#FEE2E2;flex-shrink:0' : t.type === 'warning' ? 'color:#FEF3C7;flex-shrink:0' : 'color:#4ADE80;flex-shrink:0'" />
        <span style="flex:1;line-height:1.35">{{ t.msg }}</span>
        <button @click="dismissToast(t.id)"
          style="background:none;border:none;color:rgba(255,255,255,0.7);cursor:pointer;padding:2px 4px;font-size:13px;font-weight:bold;line-height:1;margin-left:4px;"
          onmouseover="this.style.color='#fff'"
          onmouseout="this.style.color='rgba(255,255,255,0.7)'">✕</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, provide } from 'vue'
import { useRouter } from 'vue-router'
import { LogOut, Wrench, LayoutDashboard, CheckCircle, XCircle, AlertTriangle } from 'lucide-vue-next'
import { useAuthStore } from '../stores/authStore'
import { useAdminStore } from '../stores/adminStore'
import { getErrorMessage } from '../api/http'

const auth   = useAuthStore()
const admin  = useAdminStore()
const router = useRouter()

const canSwitchToPrimary = computed(() => {
  const r = String(auth.role || '').toLowerCase()
  return Boolean(r && !['technician', 'senior', 'junior'].includes(r))
})

const primaryViewLabel = computed(() => {
  const r = String(auth.role || '').toLowerCase()
  if (r === 'secretary') return 'Secretary View'
  if (['admin', 'ceo'].includes(r)) return 'Admin View'
  return 'Workspace'
})

function goToPrimaryView() {
  const r = String(auth.role || '').toLowerCase()
  if (r === 'secretary') router.push('/secretary/dashboard')
  else if (['admin', 'ceo'].includes(r)) router.push('/admin/dashboard')
  else router.push(auth.user?.default_route || '/admin/workspace')
}

const showLogoutConfirm = ref(false)

async function confirmLogout() {
  await auth.logout()
  router.push('/admin/login')
}

const toasts = ref([])
function toast(type = 'success', msg = '', duration = null) {
  let cleanMsg = msg
  if (typeof msg !== 'string' || type === 'error') {
    cleanMsg = getErrorMessage(msg, type === 'error' ? 'Something went wrong. Please try again.' : 'Done.')
  }
  cleanMsg = String(cleanMsg || (type === 'error' ? 'Something went wrong. Please try again.' : 'Done.')).trim()
  if (toasts.value.some(t => t.type === type && t.msg === cleanMsg)) return
  const id = Date.now() + Math.random()
  const timeoutMs = duration || (type === 'error' ? 5500 : type === 'warning' ? 4500 : 3500)
  toasts.value.push({ id, type, msg: cleanMsg })
  setTimeout(() => { dismissToast(id) }, timeoutMs)
}
function dismissToast(id) {
  toasts.value = toasts.value.filter(t => t.id !== id)
}
provide('toast', toast)

</script>
