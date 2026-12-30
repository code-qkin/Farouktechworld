import { computed } from 'vue'
import { useAuthStore } from '../stores/authStore'
import { useAdminStore } from '../stores/adminStore'
import {
  Activity, ClipboardList, Smartphone, Package, ShoppingCart, Wrench,
  Users, Shield, ShieldCheck, AlertTriangle, TrendingUp, Banknote,
  Receipt, Wallet, MessageSquare, Clock, Plus, ArrowRight,
  ExternalLink, Sparkles, CheckCircle2, LayoutGrid
} from 'lucide-vue-next'

export function useRoleDashboard() {
  const auth = useAuthStore()
  const admin = useAdminStore()

  const user = computed(() => auth.user)
  const roleSlug = computed(() => auth.role)
  const roleName = computed(() => auth.user?.role_name || (auth.role ? auth.role.replace(/_/g, ' ').toUpperCase() : 'Staff Member'))

  const isSuperAdmin = computed(() => ['admin', 'ceo'].includes(roleSlug.value))
  const isTechnician = computed(() => Boolean(auth.user?.is_technician) && ['technician', 'senior', 'junior'].includes(roleSlug.value))
  const isSecretary = computed(() => roleSlug.value === 'secretary')
  const isCustomRole = computed(() => !isSuperAdmin.value && !isTechnician.value && !isSecretary.value)

  // Module catalog mapping for role widgets and shortcuts
  const MODULE_DEFINITIONS = [
    {
      key: 'dashboard',
      label: 'Main Dashboard',
      description: 'Live operations overview and general metrics',
      icon: Activity,
      to: '/admin/dashboard',
      color: '#7C3AED',
      bg: '#F5F3FF',
    },
    {
      key: 'pos',
      label: 'POS & Intake',
      description: 'Create new tickets and process sales',
      icon: Plus,
      to: '/admin/pos',
      color: '#059669',
      bg: '#ECFDF5',
      actionLabel: 'Open POS Intake',
    },
    {
      key: 'orders',
      label: 'Orders & Repairs',
      description: 'Manage active customer repair tickets',
      icon: ClipboardList,
      to: '/admin/orders',
      color: '#2563EB',
      bg: '#EFF6FF',
      actionLabel: 'View All Orders',
    },
    {
      key: 'devices',
      label: 'Devices in Shop',
      description: 'Physical workshop device status tracking',
      icon: Smartphone,
      to: '/admin/devices',
      color: '#0284C7',
      bg: '#F0F9FF',
      actionLabel: 'Check Devices',
    },
    {
      key: 'store',
      label: 'Inventory & Store',
      description: 'Manage spare parts, accessories, and stock',
      icon: Package,
      to: '/admin/store',
      color: '#D97706',
      bg: '#FFFBEB',
      actionLabel: 'Manage Stock',
    },
    {
      key: 'stock_purchases',
      label: 'Stock Purchases',
      description: 'Supplier orders and inventory intake batches',
      icon: ShoppingCart,
      to: '/admin/stock-purchases',
      color: '#4F46E5',
      bg: '#EEF2FF',
    },
    {
      key: 'service_prices',
      label: 'Service Prices',
      description: 'Labor rates, service catalog, and price rules',
      icon: Wrench,
      to: '/admin/service-prices',
      color: '#7C3AED',
      bg: '#F5F3FF',
    },
    {
      key: 'customers',
      label: 'Customers Directory',
      description: 'Customer contact records, history, and balances',
      icon: Users,
      to: '/admin/customers',
      color: '#0D9488',
      bg: '#F0FDFA',
      actionLabel: 'Search Customers',
    },
    {
      key: 'messages',
      label: 'SMS & Messaging',
      description: 'Send broadcasts and customer notifications',
      icon: MessageSquare,
      to: '/admin/messages',
      color: '#9333EA',
      bg: '#FAF5FF',
      actionLabel: 'Send Broadcast',
    },
    {
      key: 'warranties',
      label: 'Warranties',
      description: 'Customer warranty policies and claims',
      icon: Shield,
      to: '/admin/warranties',
      color: '#16A34A',
      bg: '#F0FDF4',
    },
    {
      key: 'service_warranty',
      label: 'Warranty Settings',
      description: 'Warranty durations and service rules',
      icon: ShieldCheck,
      to: '/admin/service-warranty',
      color: '#059669',
      bg: '#ECFDF5',
    },
    {
      key: 'spoilt_parts',
      label: 'Spoilt Parts',
      description: 'Review and manage damaged repair components',
      icon: AlertTriangle,
      to: '/admin/spoilt-parts',
      color: '#DC2626',
      bg: '#FEF2F2',
    },
    {
      key: 'pending_approvals',
      label: 'Pending Approvals',
      description: 'No-part justifications and technician requests',
      icon: Clock,
      to: '/admin/pending-approvals',
      color: '#EA580C',
      bg: '#FFF7ED',
    },
    {
      key: 'payments',
      label: 'Payments Register',
      description: 'Daily cashflow and recorded payments',
      icon: Wallet,
      to: '/admin/payments',
      color: '#16A34A',
      bg: '#F0FDF4',
      actionLabel: 'View Payments',
    },
    {
      key: 'expenses',
      label: 'Expense Tracker',
      description: 'Workshop operational and petty cash expenses',
      icon: Receipt,
      to: '/admin/expenses',
      color: '#E11D48',
      bg: '#FFF1F2',
    },
    {
      key: 'performance',
      label: 'Performance Reports',
      description: 'Staff output, analytics, and business health',
      icon: TrendingUp,
      to: '/admin/performance',
      color: '#2563EB',
      bg: '#EFF6FF',
    },
    {
      key: 'payroll',
      label: 'Payroll & Commissions',
      description: 'Staff earnings and commission payouts',
      icon: Banknote,
      to: '/admin/payroll',
      color: '#059669',
      bg: '#ECFDF5',
    },
  ]

  // Accessible modules for current user
  const accessibleModules = computed(() => {
    if (isSuperAdmin.value) return MODULE_DEFINITIONS.filter(m => m.key !== 'dashboard')
    
    // Check direct user permissions or fallback to role permissions in adminStore
    const roleRecord = admin.roles.find(r => r.slug === roleSlug.value)
    const rolePerms = roleRecord?.permissions || {}

    return MODULE_DEFINITIONS.filter(m => {
      if (m.key === 'dashboard') return false
      if (auth.can(m.key, 'view')) return true
      const mod = rolePerms[m.key] || rolePerms[m.key.replace(/_/g, '-')]
      return Boolean(mod?.view)
    })
  })

  // Quick Action cards for current user based on write permissions
  const quickActions = computed(() => {
    const list = []
    const roleRecord = admin.roles.find(r => r.slug === roleSlug.value)
    const rolePerms = roleRecord?.permissions || {}
    const canWrite = (key) => auth.can(key, 'write') || Boolean(rolePerms[key]?.write)
    const canView = (key) => auth.can(key, 'view') || Boolean(rolePerms[key]?.view)

    if (canWrite('pos') || isSuperAdmin.value) {
      list.push({
        title: 'New Repair / Sale',
        description: 'Intake a device or sell store items',
        to: '/admin/pos',
        icon: Plus,
        color: '#7C3AED',
      })
    }
    if (canView('orders') || isSuperAdmin.value) {
      list.push({
        title: 'Search Orders',
        description: 'Lookup tickets, repair status & diagnostics',
        to: '/admin/orders',
        icon: ClipboardList,
        color: '#2563EB',
      })
    }
    if (canWrite('store') || isSuperAdmin.value) {
      list.push({
        title: 'Inventory Lookup',
        description: 'Check spare parts & stock levels',
        to: '/admin/store',
        icon: Package,
        color: '#D97706',
      })
    }
    if (canWrite('messages') || isSuperAdmin.value) {
      list.push({
        title: 'Customer Broadcast',
        description: 'Send SMS & WhatsApp updates',
        to: '/admin/messages',
        icon: MessageSquare,
        color: '#9333EA',
      })
    }
    if (canView('customers') || isSuperAdmin.value) {
      list.push({
        title: 'Customer Directory',
        description: 'View customer accounts and history',
        to: '/admin/customers',
        icon: Users,
        color: '#0D9488',
      })
    }
    if (canView('service_prices') || isSuperAdmin.value) {
      list.push({
        title: 'Service Prices',
        description: 'Check repair labor & price catalog',
        to: '/admin/service-prices',
        icon: Wrench,
        color: '#7C3AED',
      })
    }
    return list
  })

  // Dynamic statistics tailored to user permissions
  const permittedStats = computed(() => {
    const stats = []
    const roleRecord = admin.roles.find(r => r.slug === roleSlug.value)
    const rolePerms = roleRecord?.permissions || {}
    const canView = (key) => auth.can(key, 'view') || Boolean(rolePerms[key]?.view)

    if (canView('orders') || isSuperAdmin.value) {
      stats.push({
        label: 'Active Tickets',
        value: admin.activeTickets || admin.pendingCount || 0,
        sub: 'Repairs currently in workshop',
        icon: ClipboardList,
        color: '#2563EB',
        bg: '#EFF6FF',
        to: '/admin/orders',
      })
      stats.push({
        label: 'Ready for Pickup',
        value: admin.readyCount || 0,
        sub: 'Waiting for customer collection',
        icon: CheckCircle2,
        color: '#16A34A',
        bg: '#F0FDF4',
        to: '/admin/orders',
      })
    }

    if (canView('devices') || isSuperAdmin.value) {
      stats.push({
        label: 'Devices In Shop',
        value: admin.devicesInShop || 0,
        sub: 'Physical devices on benches',
        icon: Smartphone,
        color: '#7C3AED',
        bg: '#F5F3FF',
        to: '/admin/devices',
      })
    }

    if (canView('store') || isSuperAdmin.value) {
      stats.push({
        label: 'Low Stock Alerts',
        value: admin.lowStockCount || 0,
        sub: 'Inventory items below threshold',
        icon: AlertTriangle,
        color: '#D97706',
        bg: '#FFFBEB',
        to: '/admin/store',
      })
    }

    if (canView('customers') || isSuperAdmin.value) {
      stats.push({
        label: 'Total Customers',
        value: admin.customers?.length || 0,
        sub: 'Registered client profiles',
        icon: Users,
        color: '#0D9488',
        bg: '#F0FDFA',
        to: '/admin/customers',
      })
    }

    return stats
  })

  return {
    user,
    roleSlug,
    roleName,
    isSuperAdmin,
    isTechnician,
    isSecretary,
    isCustomRole,
    accessibleModules,
    quickActions,
    permittedStats,
    can: auth.can,
  }
}
