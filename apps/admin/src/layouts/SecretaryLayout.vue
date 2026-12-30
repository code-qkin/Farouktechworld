<template>
  <div style="display:flex;height:100vh;overflow:hidden;background:#F1F5F9;font-family:'Inter',system-ui,sans-serif">
    <div v-if="sidebarOpen && isMobile" @click="sidebarOpen = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:40" />

    <!-- Sidebar -->
    <aside :style="sidebarStyle">
      <div style="padding:20px 18px 16px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0">
        <RouterLink to="/" style="display:flex;align-items:center;gap:11px;text-decoration:none">
          <div style="width:36px;height:36px;border-radius:10px;background:#7C3AED;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:14px;flex-shrink:0">FT</div>
          <div style="line-height:1.2">
            <div style="color:#fff;font-weight:700;font-size:15px">{{ admin.settings.shopName }}</div>
            <div style="color:#64748B;font-size:11px;font-weight:500">Secretary</div>
          </div>
        </RouterLink>
        <button v-if="isMobile" @click="sidebarOpen = false"
          style="background:none;border:none;color:#64748B;cursor:pointer;padding:4px;display:flex">
          <X :size="18" />
        </button>
      </div>

      <nav style="flex:1;overflow-y:auto;padding:4px 12px 12px">
        <div v-for="group in navGroups" :key="group.label" style="margin-top:18px">
          <div style="color:#475569;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;padding:0 10px 7px">{{ group.label }}</div>
          <div style="display:flex;flex-direction:column;gap:2px">
            <RouterLink v-for="item in group.items" :key="item.to" :to="item.to" @click="sidebarOpen = false"
              :style="isActive(item.to)
                ? 'display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:9px;background:#7C3AED;color:#fff;font-size:13px;font-weight:600;text-decoration:none'
                : 'display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:9px;color:#94A3B8;font-size:13px;font-weight:500;text-decoration:none'">
              <component :is="item.icon" :size="16" style="flex-shrink:0" />
              <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{ item.label }}</span>
            </RouterLink>
          </div>
        </div>
      </nav>

      <div style="padding:13px 16px;border-top:1px solid #1E293B;display:flex;align-items:center;gap:11px;flex-shrink:0">
        <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#7C3AED,#A476FF);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:13px;flex-shrink:0">
          {{ initial }}
        </div>
        <div style="flex:1;line-height:1.25;min-width:0">
          <div style="color:#fff;font-weight:600;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{ auth.user?.name || 'Secretary' }}</div>
          <div style="color:#64748B;font-size:11px">Secretary</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          <button v-if="Boolean(auth.user?.is_technician)" @click="$router.push('/technician/dashboard')" title="Switch to Tech View"
            style="background:#1E293B;border:none;color:#A78BFA;cursor:pointer;padding:6px 8px;border-radius:8px;display:flex;align-items:center;gap:5px;font-size:10px;font-weight:700;white-space:nowrap;">
            <Wrench :size="11" /> Tech View
          </button>
          <button @click="showLogoutConfirm = true" title="Log out" style="background:none;border:none;color:#64748B;cursor:pointer;padding:7px;border-radius:9px;display:flex">
            <LogOut :size="16" />
          </button>
        </div>
      </div>
    </aside>

    <!-- Main -->
    <div style="flex:1;display:flex;flex-direction:column;min-width:0;overflow:hidden">
      <!-- Mobile Top Bar -->
      <header v-if="isMobile" style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#0F172A;border-bottom:1px solid #1E293B;display:flex;align-items:center;justify-content:space-between;padding:0 16px;flex-shrink:0;z-index:30">
        <button @click="sidebarOpen = true" aria-label="Open Navigation Menu"
          style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);color:#fff;cursor:pointer;padding:7px;display:flex;align-items:center;justify-content:center;border-radius:10px">
          <Menu :size="20" />
        </button>
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:30px;height:30px;border-radius:8px;background:#7C3AED;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:12px">FT</div>
          <span style="color:#fff;font-weight:700;font-size:14.5px;letter-spacing:-0.01em">{{ admin.settings.shopName }}</span>
        </div>
        <div style="width:34px"></div>
      </header>

      <main style="flex:1;overflow-y:auto;background:#F1F5F9">
        <RouterView />
      </main>
    </div>

    <!-- Confirm Dialog -->
    <div v-if="admin.confirm" @click.self="admin.hideConfirm()"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;z-index:9990;padding:20px;">
      <div style="background:#fff;border-radius:18px;padding:26px 28px;max-width:400px;width:100%;box-shadow:0 24px 64px rgba(0,0,0,0.25);">
        <div style="font-size:16px;font-weight:800;color:#0F172A;margin-bottom:8px;">{{ admin.confirm.title }}</div>
        <div style="font-size:13px;color:#64748B;margin-bottom:24px;line-height:1.5;">{{ admin.confirm.message }}</div>
        <div style="display:flex;gap:10px;justify-content:flex-end;">
          <button @click="admin.hideConfirm()"
            style="background:#F1F5F9;color:#374151;border:none;border-radius:10px;padding:9px 16px;font-size:13px;font-weight:700;cursor:pointer">
            Cancel
          </button>
          <button @click="admin.confirmCallback && admin.confirmCallback(); admin.hideConfirm()"
            style="background:#DC2626;color:#fff;border:none;border-radius:10px;padding:9px 16px;font-size:13px;font-weight:700;cursor:pointer">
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
      <div v-for="t in admin.toasts" :key="t.id" class="animate-slide-in"
        :style="`pointer-events:auto;display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:12px;font-size:13px;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,0.18);min-width:260px;max-width:380px;border:1px solid rgba(255,255,255,0.1);${t.type === 'error' ? 'background:#DC2626;color:#fff' : t.type === 'warning' ? 'background:#D97706;color:#fff' : 'background:#0F172A;color:#fff'}`">
        <component :is="t.type === 'error' ? XCircle : t.type === 'warning' ? AlertTriangle : CheckCircle" :size="17"
          :style="t.type === 'error' ? 'color:#FEE2E2;flex-shrink:0' : t.type === 'warning' ? 'color:#FEF3C7;flex-shrink:0' : 'color:#4ADE80;flex-shrink:0'" />
        <span style="flex:1;line-height:1.35">{{ t.msg }}</span>
        <button @click="admin.dismissToast(t.id)"
          style="background:none;border:none;color:rgba(255,255,255,0.7);cursor:pointer;padding:2px 4px;font-size:13px;font-weight:bold;line-height:1;margin-left:4px;"
          onmouseover="this.style.color='#fff'"
          onmouseout="this.style.color='rgba(255,255,255,0.7)'">✕</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Menu, X, LogOut, Activity, ClipboardList, Users, MessageSquare, Shield, Package, CheckCircle, XCircle, AlertTriangle, ShoppingBag, Wrench } from 'lucide-vue-next'
import { useAuthStore } from '../stores/authStore'
import { useAdminStore } from '../stores/adminStore'

const auth = useAuthStore()
const admin = useAdminStore()
const router = useRouter()
const route = useRoute()

const sidebarOpen = ref(false)
const isMobile = ref(window.innerWidth < 1024)

const navGroups = [
  {
    label: 'Operations',
    items: [
      { to: '/secretary/dashboard', icon: Activity, label: 'Dashboard' },
      { to: '/secretary/pos', icon: ShoppingBag, label: 'New Order (POS)' },
      { to: '/secretary/orders', icon: ClipboardList, label: 'Orders' },
      { to: '/secretary/customers', icon: Users, label: 'Customers' },
      { to: '/secretary/warranties', icon: Shield, label: 'Warranties' },
    ],
  },
]

function isActive(path) {
  if (path === '/secretary/orders') return route.path === '/secretary/orders' || route.path.startsWith('/secretary/orders/')
  return route.path === path || route.path.startsWith(path + '/')
}

const sidebarStyle = computed(() => {
  const base = 'width:256px;flex-shrink:0;background:#0F172A;display:flex;flex-direction:column;height:100vh;'
  if (isMobile.value) {
    return base + `position:fixed;left:0;top:0;z-index:45;transition:transform 0.25s ease;transform:translateX(${sidebarOpen.value ? '0' : '-100%'});`
  }
  return base + 'position:relative;'
})

const initial = computed(() => (auth.user?.name || 'S').charAt(0).toUpperCase())

const showLogoutConfirm = ref(false)

async function confirmLogout() {
  showLogoutConfirm.value = false
  await auth.logout()
  router.push('/admin/login')
}

const handleResize = () => { isMobile.value = window.innerWidth < 1024 }
onMounted(() => {
  window.addEventListener('resize', handleResize)
  admin.fetchDashStats()
})
onUnmounted(() => window.removeEventListener('resize', handleResize))
</script>
