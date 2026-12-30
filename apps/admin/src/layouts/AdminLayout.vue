<template>
  <div
    style="display:flex;height:100vh;overflow:hidden;background:#F1F5F9;font-family:'Inter',system-ui,-apple-system,sans-serif">
    <!-- Mobile backdrop -->
    <div v-if="sidebarOpen && isMobile && hasSidebar" @click="sidebarOpen = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);backdrop-filter:blur(3px);z-index:40" />

    <!-- ── Sidebar (Only if hasSidebar === true) ── -->
    <aside v-if="hasSidebar" :style="sidebarStyle">
      <!-- Logo -->
      <div style="padding:20px 18px 16px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0">
        <RouterLink to="/" style="display:flex;align-items:center;gap:11px;text-decoration:none">
          <div
            style="width:36px;height:36px;border-radius:10px;background:#7C3AED;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:14px;letter-spacing:-0.04em;box-shadow:0 4px 12px rgba(124,58,237,0.45);flex-shrink:0">
            FT</div>
          <div style="line-height:1.2">
            <div style="color:#fff;font-weight:700;font-size:15px;letter-spacing:-0.01em">{{ admin.settings.shopName }}</div>
            <div style="color:#A78BFA;font-size:11px;font-weight:600;">{{ roleName }} Portal</div>
          </div>
        </RouterLink>
        <button v-if="isMobile" @click="sidebarOpen = false"
          style="background:none;border:none;color:#64748B;cursor:pointer;padding:4px;display:flex;align-items:center">
          <X :size="18" />
        </button>
      </div>

      <!-- Nav -->
      <nav style="flex:1;overflow-y:auto;padding:4px 12px 12px" class="no-scrollbar">
        <div v-for="group in filteredNavGroups" :key="group.label" style="margin-top:18px">
          <div
            style="color:#475569;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;padding:0 10px 7px">
            {{ group.label }}</div>
          <div style="display:flex;flex-direction:column;gap:2px">
            <RouterLink v-for="item in group.items" :key="item.to" :to="item.to" @click="sidebarOpen = false"
              class="nav-item"
              :style="isActive(item.to)
                ? 'display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:9px;background:#7C3AED;color:#fff;font-size:13px;font-weight:600;text-decoration:none;transition:all .15s'
                : 'display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:9px;color:#94A3B8;font-size:13px;font-weight:500;text-decoration:none;transition:all .15s'">
              <component :is="item.icon" :size="16" style="flex-shrink:0" />
              <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{ item.label }}</span>
            </RouterLink>
          </div>
        </div>
      </nav>

      <!-- User footer -->
      <div
        style="padding:13px 16px;border-top:1px solid #1E293B;display:flex;align-items:center;gap:11px;flex-shrink:0">
        <div
          style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#7C3AED,#A476FF);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:13px;flex-shrink:0">
          {{ initial }}
        </div>
        <div style="flex:1;line-height:1.25;min-width:0">
          <div
            style="color:#fff;font-weight:600;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
            {{ auth.user?.name || auth.user?.email || 'Staff' }}</div>
          <div style="color:#64748B;font-size:11px">{{ auth.viewRole || auth.role || 'Staff' }}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          <button v-if="Boolean(auth.user?.is_technician) || ['technician', 'senior', 'junior'].includes(auth.role)" @click="$router.push('/technician/dashboard')" title="Switch to Tech View"
            style="background:#1E293B;border:none;color:#A78BFA;cursor:pointer;padding:6px 8px;border-radius:8px;display:flex;align-items:center;gap:5px;font-size:10px;font-weight:700;white-space:nowrap;transition:all .15s;">
            <Wrench :size="11" /> Tech View
          </button>
          <button @click="showLogoutConfirm = true" title="Log out"
            style="background:none;border:none;color:#64748B;cursor:pointer;padding:7px;border-radius:99px;display:flex;align-items:center;transition:all .15s">
            <LogOut :size="16" />
          </button>
        </div>
      </div>
    </aside>

    <!-- ── Main content wrapper ── -->
    <div style="flex:1;display:flex;flex-direction:column;min-width:0;overflow:hidden">
      
      <!-- Top Bar for Standalone Roles (has_sidebar === false) -->
      <header v-if="!hasSidebar" style="min-height:58px;background:#0F172A;border-bottom:1px solid #1E293B;display:flex;align-items:center;justify-content:space-between;padding:10px 24px;flex-shrink:0;z-index:30">
        <div style="display:flex;align-items:center;gap:12px;">
          <RouterLink to="/" style="display:flex;align-items:center;gap:10px;text-decoration:none">
            <div style="width:34px;height:34px;border-radius:10px;background:#7C3AED;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:13px;letter-spacing:-0.04em;">FT</div>
            <div>
              <div style="color:#fff;font-weight:700;font-size:14px;">{{ admin.settings.shopName }}</div>
              <div style="color:#A78BFA;font-size:10.5px;font-weight:600;">{{ roleName }} Workspace</div>
            </div>
          </RouterLink>
        </div>

        <div style="display:flex;align-items:center;gap:12px;">
          <div style="display:flex;align-items:center;gap:8px;color:#fff;font-size:12.5px;font-weight:600;">
            <div style="width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#7C3AED,#A476FF);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;">
              {{ initial }}
            </div>
            <span class="hidden sm:inline">{{ auth.user?.name || auth.user?.email }}</span>
          </div>

          <button v-if="Boolean(auth.user?.is_technician) || ['technician', 'senior', 'junior'].includes(auth.role)" @click="$router.push('/technician/dashboard')" title="Switch to Tech View"
            style="background:rgba(167,139,250,0.15);border:1px solid rgba(167,139,250,0.3);color:#C4B5FD;cursor:pointer;padding:6px 12px;border-radius:8px;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700;transition:all .15s;">
            <Wrench :size="13" />
            <span>Tech View</span>
          </button>

          <button @click="showLogoutConfirm = true" title="Log out"
            style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);color:#94A3B8;cursor:pointer;padding:6px 12px;border-radius:8px;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700;">
            <LogOut :size="14" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <!-- Mobile Top Bar for Sidebar Mode -->
      <header v-else-if="isMobile" style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#0F172A;border-bottom:1px solid #1E293B;display:flex;align-items:center;justify-content:space-between;padding:0 16px;flex-shrink:0;z-index:30">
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
        <RouterView v-slot="{ Component }">
          <KeepAlive :include="['OrdersView']">
            <component :is="Component" />
          </KeepAlive>
        </RouterView>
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

    <!-- Toast stack -->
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
import { Menu, X, LogOut, Activity, ClipboardList, ClipboardCheck, Smartphone, Package, Users, TrendingUp, Banknote, AlertCircle, Settings, CheckCircle, XCircle, MessageSquare, ShoppingCart, Receipt, Shield, Wrench, ShieldCheck, AlertTriangle, Wallet } from 'lucide-vue-next'
import { useAuthStore } from '../stores/authStore'
import { useAdminStore } from '../stores/adminStore'

const auth = useAuthStore()
const admin = useAdminStore()
const router = useRouter()
const route = useRoute()

const sidebarOpen = ref(false)
const isMobile = ref(window.innerWidth < 1024)

const roleName = computed(() => auth.user?.role_name || (auth.role ? auth.role.replace(/_/g, ' ').toUpperCase() : 'Staff'))

const hasSidebar = computed(() => {
  if (['admin', 'ceo'].includes(auth.role)) return true
  if (auth.user?.has_sidebar !== undefined && auth.user?.has_sidebar !== null) {
    return Boolean(auth.user.has_sidebar)
  }
  const roleRecord = admin.roles.find(r => r.slug === auth.role)
  if (roleRecord && roleRecord.has_sidebar !== undefined) {
    return Boolean(roleRecord.has_sidebar)
  }
  return true
})

const navGroups = [
  {
    label: 'Operations',
    items: [
      { to: '/admin/dashboard', icon: Activity, label: 'Dashboard', module: 'dashboard' },
      { to: '/admin/orders', icon: ClipboardList, label: 'Orders', module: 'orders' },
      { to: '/admin/devices', icon: Smartphone, label: 'Devices In Shop', module: 'devices' },

      { to: '/admin/store', icon: Package, label: 'Inventory', module: 'store' },
      { to: '/admin/stock-purchases', icon: ShoppingCart, label: 'Stock Purchases', module: 'stock_purchases' },
      { to: '/admin/service-prices',  icon: Wrench,       label: 'Service Prices', module: 'service_prices' },
      { to: '/admin/customers', icon: Users, label: 'Customers', module: 'customers' },
      { to: '/admin/warranties', icon: Shield, label: 'Warranties', module: 'warranties' },
      { to: '/admin/service-warranty', icon: ShieldCheck, label: 'Warranty Settings', module: 'service_warranty' },
      { to: '/admin/spoilt-parts', icon: AlertTriangle, label: 'Spoilt Parts', module: 'spoilt_parts' },
    ],
  },
  {
    label: 'Reports',
    items: [
      { to: '/admin/performance', icon: TrendingUp, label: 'Performance', module: 'performance' },
      { to: '/admin/payroll', icon: Banknote, label: 'Payroll', module: 'payroll' },
      { to: '/admin/debt-analysis', icon: AlertCircle, label: 'Debt Analysis', module: 'debt_analysis' },
      { to: '/admin/expenses', icon: Receipt, label: 'Expenses', module: 'expenses' },
      { to: '/admin/payments', icon: Wallet, label: 'Payments', module: 'payments' },
    ],
  },
  {
    label: 'Settings',
    items: [
      { to: '/admin/users', icon: Users, label: 'Staff', module: 'users' },
      { to: '/admin/roles', icon: Shield, label: 'Manage Roles', module: 'roles' },
      { to: '/admin/pending-approvals', icon: ClipboardCheck, label: 'Pending Approvals', module: 'pending_approvals' },
      { to: '/admin/activity-log', icon: ClipboardList, label: 'Activity Log', module: 'activity_log' },
      { to: '/admin/settings', icon: Settings, label: 'Settings', module: 'settings' },
    ],
  },
]

const filteredNavGroups = computed(() => {
  const isSuper = ['admin', 'ceo'].includes(auth.role)
  const roleRecord = admin.roles.find(r => r.slug === auth.role)
  const rolePerms = roleRecord?.permissions || {}

  return navGroups.map(group => ({
    label: group.label,
    items: group.items
      .map(item => {
        if (item.module === 'dashboard') {
          return {
            ...item,
            to: isSuper ? '/admin/dashboard' : '/admin/workspace',
            label: isSuper ? 'Dashboard' : 'My Workspace'
          }
        }
        return item
      })
      .filter(item => {
        if (isSuper) return true
        if (item.module === 'dashboard') return true
        if (auth.can(item.module, 'sidebar')) return true
        const mod = rolePerms[item.module] || rolePerms[item.module.replace(/_/g, '-')]
        return Boolean(mod?.sidebar)
      })
  })).filter(group => group.items.length > 0)
})

function isActive(path) {
  if (path === '/admin/orders') return route.path === '/admin/orders' || route.path.startsWith('/admin/orders/')
  return route.path === path || route.path.startsWith(path + '/')
}

const sidebarStyle = computed(() => {
  const base = 'width:256px;flex-shrink:0;background:#0F172A;display:flex;flex-direction:column;height:100vh;'
  if (isMobile.value) {
    return base + `position:fixed;left:0;top:0;z-index:45;transition:transform 0.25s ease;transform:translateX(${sidebarOpen.value ? '0' : '-100%'});box-shadow:0 0 40px rgba(0,0,0,0.4);`
  }
  return base + 'position:relative;'
})

const initial = computed(() => {
  const name = auth.user?.name || auth.user?.email || 'A'
  return name.charAt(0).toUpperCase()
})

const showLogoutConfirm = ref(false)

async function confirmLogout() {
  await auth.logout()
  router.push('/admin/login')
}

const handleResize = () => { isMobile.value = window.innerWidth < 1024 }
onMounted(async () => {
  window.addEventListener('resize', handleResize)
  if (!admin.roles.length) {
    await admin.fetchRoles()
  }
})
onUnmounted(() => window.removeEventListener('resize', handleResize))
</script>
