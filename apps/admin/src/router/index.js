import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { updateRouteSEO } from '../utils/seo'

const routes = [
  // Redirect legacy storefront paths to staff login (public storefront is in apps/web)
  { path: '/', redirect: '/admin/login' },
  { path: '/about', redirect: '/admin/login' },
  { path: '/services', redirect: '/admin/login' },
  { path: '/pricing', redirect: '/admin/login' },
  { path: '/proof-of-work', redirect: '/admin/login' },
  { path: '/track-order/:ticketId?', redirect: '/admin/login' },
  { path: '/track/:ticketId?', redirect: '/admin/login' },
  { path: '/quote', redirect: '/admin/login' },

  // Auth
  { path: '/admin/login',          name: 'admin-login',          component: () => import('../views/admin/LoginView.vue') },
  { path: '/admin/register',       name: 'admin-register',       component: () => import('../views/admin/SignUpView.vue') },
  { path: '/admin/verify-email',   name: 'admin-verify-email',   component: () => import('../views/admin/VerifyEmailView.vue') },
  { path: '/admin/reset-password',  name: 'admin-reset-password',  component: () => import('../views/admin/ResetPasswordView.vue') },

  // ── Admin / CEO / Staff Layout ─────────────────────────────────────────────
  {
    path: '/admin',
    component: () => import('../layouts/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/admin/dashboard' },
      { path: 'dashboard',          name: 'dashboard',          component: () => import('../views/admin/DashboardView.vue') },
      { path: 'workspace',          name: 'role-dashboard',     component: () => import('../views/admin/CustomRoleDashboardView.vue') },
      { path: 'pos',                name: 'pos',                component: () => import('../views/admin/POSView.vue') },
      { path: 'orders',             name: 'orders',             component: () => import('../views/admin/OrdersView.vue') },
      { path: 'orders/:ticketId',   name: 'order-detail',       component: () => import('../views/admin/OrderDetailView.vue') },
      { path: 'devices',            name: 'devices',            component: () => import('../views/admin/DeviceManagerView.vue') },
      { path: 'store',              name: 'store',              component: () => import('../views/admin/StoreInventoryView.vue') },
      { path: 'customers',          name: 'customers',          component: () => import('../views/admin/CustomerManagementView.vue') },
      { path: 'customers/:phone',   name: 'customer-profile',   component: () => import('../views/admin/CustomerProfileView.vue') },
      { path: 'performance',        name: 'performance',        component: () => import('../views/admin/PerformanceView.vue') },
      { path: 'payroll',            name: 'payroll',            component: () => import('../views/admin/PayrollView.vue') },
      { path: 'debt-analysis',      name: 'debt-analysis',      component: () => import('../views/admin/DebtAnalysisView.vue') },
      { path: 'roles',              name: 'roles',              component: () => import('../views/admin/ManageRolesView.vue') },
      { path: 'users',              name: 'users',              component: () => import('../views/admin/UserManagementView.vue') },
      { path: 'staff/:id',          name: 'staff-detail',       component: () => import('../views/admin/WorkerStatView.vue') },

      { path: 'messages',           name: 'messages',           component: () => import('../views/admin/MessagingLogView.vue') },
      { path: 'stock-purchases',    name: 'stock-purchases',    component: () => import('../views/admin/StockPurchaseView.vue') },
      { path: 'service-prices',     name: 'service-prices',     component: () => import('../views/admin/ServicePricesView.vue') },
      { path: 'expenses',           name: 'expenses',           component: () => import('../views/admin/ExpenseTrackerView.vue') },
      { path: 'warranties',         name: 'warranties',         component: () => import('../views/admin/WarrantyView.vue') },
      { path: 'settings',           name: 'settings',           component: () => import('../views/admin/SettingsView.vue') },
      { path: 'cash-summary',       redirect: '/admin/payments' },
      { path: 'payments',           name: 'payments-register',  component: () => import('../views/admin/PaymentRegisterView.vue') },
      { path: 'activity-log',       name: 'activity-log',       component: () => import('../views/admin/ActivityLogView.vue') },
      { path: 'part-usage',         name: 'part-usage',         component: () => import('../views/admin/PartUsageView.vue') },
      { path: 'service-warranty',   name: 'service-warranty',   component: () => import('../views/admin/ServiceWarrantyView.vue') },
      { path: 'spoilt-parts',       name: 'spoilt-parts',       component: () => import('../views/admin/SpoiltPartsView.vue') },
      { path: 'pending-approvals',  name: 'pending-approvals',  component: () => import('../views/admin/PendingApprovalsView.vue') },
    ],
  },

  // ── Secretary ───────────────────────────────────────────────────────────────
  {
    path: '/secretary',
    component: () => import('../layouts/SecretaryLayout.vue'),
    meta: { requiresAuth: true, roles: ['secretary'] },
    children: [
      { path: '', redirect: '/secretary/dashboard' },
      { path: 'dashboard',         name: 'secretary-dashboard',     component: () => import('../views/secretary/DashboardView.vue') },
      { path: 'pos',               name: 'secretary-pos',           component: () => import('../views/admin/POSView.vue') },
      { path: 'orders',            name: 'secretary-orders',        component: () => import('../views/admin/OrdersView.vue') },
      { path: 'orders/:ticketId',  name: 'secretary-order-detail',  component: () => import('../views/admin/OrderDetailView.vue') },
      { path: 'customers',         name: 'secretary-customers',     component: () => import('../views/admin/CustomerManagementView.vue') },
      { path: 'customers/:phone',  name: 'secretary-cust-profile',  component: () => import('../views/admin/CustomerProfileView.vue') },
      { path: 'warranties',        name: 'secretary-warranties',    component: () => import('../views/admin/WarrantyView.vue') },
      { path: 'messages',          name: 'secretary-messages',      component: () => import('../views/admin/MessagingLogView.vue') },
    ],
  },

  // ── Technician ──────────────────────────────────────────────────────────────
  {
    path: '/technician',
    component: () => import('../layouts/TechnicianLayout.vue'),
    meta: { requiresAuth: true, requiresTechnician: true },
    children: [
      { path: '', redirect: '/technician/dashboard' },
      { path: 'dashboard', name: 'technician-dashboard', component: () => import('../views/technician/DashboardView.vue') },
    ],
  },

  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFoundView.vue') },
]

const router = createRouter({
  history: createWebHistory('/'),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
})

function homeForRole(user) {
  if (!user) return { name: 'admin-login' }
  const role = user.role
  if (user.default_route) {
    return user.default_route
  }
  if (role === 'secretary') return { name: 'secretary-dashboard' }
  if (['technician', 'senior', 'junior'].includes(role) && user.is_technician) {
    return { name: 'technician-dashboard' }
  }
  if (['admin', 'ceo'].includes(role)) {
    return { name: 'dashboard' }
  }
  // All other custom or specialized roles that do not have a hardcoded dashboard
  return { name: 'role-dashboard' }
}

function resolveRouteModule(routeName) {
  const name = String(routeName || '').replace(/^secretary-/, '').replace(/-/g, '_')
  const map = {
    'role_dashboard': 'dashboard',
    'order_detail': 'orders',
    'staff_detail': 'users',
    'customer_profile': 'customers',
    'cust_profile': 'customers',
    'payments_register': 'payments',
    'technician_dashboard': 'workbench',
  }
  return map[name] || name
}

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  const isGuestAuthRoute = ['admin-login', 'admin-register', 'admin-reset-password', 'admin-verify-email'].includes(to.name)

  // Only initialize session (/auth/me) if trying to access protected routes or if not already checked
  if (!auth.user && !isGuestAuthRoute && to.meta.requiresAuth) {
    await auth.init()
  }

  // Redirect logged-in users away from login/register pages
  if (isGuestAuthRoute && auth.user) {
    return homeForRole(auth.user)
  }

  if (!to.meta.requiresAuth) return

  // Not logged in → go to login
  if (!auth.user) return { name: 'admin-login' }

  const role = auth.role

  // Super-admin access for admin and ceo
  if (['admin', 'ceo'].includes(role)) {
    return
  }

  // Technician section: requires is_technician flag in addition to role, unless admin/ceo
  if (to.meta.requiresTechnician) {
    if (auth.user?.is_technician || ['technician', 'senior', 'junior'].includes(role)) {
      return
    }
    return homeForRole(auth.user)
  }

  // Built-in secretary access to secretary routes
  if (role === 'secretary' && to.path.startsWith('/secretary')) {
    return
  }

  // Custom roles: allow access to dynamic role dashboard
  if (to.name === 'role-dashboard') {
    return
  }

  // Non-superadmin trying to access the hardcoded CEO dashboard → redirect to their home dashboard
  if (to.name === 'dashboard' && !['admin', 'ceo'].includes(role)) {
    if (role === 'secretary') return { name: 'secretary-dashboard' }
    return { name: 'role-dashboard' }
  }

  // Check dynamic module permissions for custom roles & staff
  const moduleKey = resolveRouteModule(to.name)
  if (moduleKey && auth.can(moduleKey, 'view')) {
    return
  }

  // Allow custom roles to access their configured default_route
  if (auth.user?.default_route && (to.path === auth.user.default_route || to.path.startsWith(auth.user.default_route))) {
    return
  }

  // Wrong section for this role → redirect to their home
  const fallback = homeForRole(auth.user)
  if (fallback && typeof fallback === 'object' && fallback.name === to.name) return
  if (typeof fallback === 'string' && fallback === to.path) return
  return fallback
})

router.afterEach((to) => {
  updateRouteSEO(to)
})

export default router
