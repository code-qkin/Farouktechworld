import { defineStore } from 'pinia'
import { ref, computed, watch, shallowRef } from 'vue'
import http, { getErrorMessage } from '../api/http'

const POS_STORAGE_KEY = 'ftw_pos_draft'

function savePosState(data, orderId, orderStatus) {
  try {
    sessionStorage.setItem(POS_STORAGE_KEY, JSON.stringify({ data, orderId, orderStatus }))
  } catch {}
}
function clearPosState() {
  try { sessionStorage.removeItem(POS_STORAGE_KEY) } catch {}
}
function loadPosState() {
  try {
    const raw = sessionStorage.getItem(POS_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export const useAdminStore = defineStore('admin', () => {

  // ── STATE ──────────────────────────────────────────────────────────────────

  const orders = ref([])
  const inventory = ref([])

  // Pagination meta
  const ordersMeta = ref({ total: 0, current_page: 1, last_page: 1, per_page: 50 })
  const invMeta    = ref({ total: 0, current_page: 1, last_page: 1, per_page: 30 })
  const invStats   = ref({ total_skus: 0, total_stock: 0, cost_value: 0, selling_value: 0, low_stock: 0, out_of_stock: 0 })

  // Loading states
  const ordersLoading    = ref(false)
  const invLoading       = ref(false)
  const invFullyLoaded   = ref(false)
  const customersLoading = ref(false)
  const devicesLoading   = ref(false)

  // Dashboard stats — global, no filters
  const dashStats        = ref({ netRevenue: 0, activeTickets: 0, devicesInShop: 0, pendingCount: 0, readyCount: 0, unpaidBalance: 0 })
  // Orders page stats — filter-aware, updated with every fetchOrders call
  const orderFilterStats = ref({ netRevenue: 0, activeTickets: 0, devicesInShop: 0, pendingCount: 0, readyCount: 0, unpaidBalance: 0 })
  const rawDevicesInShop = ref([])
  const devicesMeta = ref({ total: 0, current_page: 1, last_page: 1, per_page: 30 })
  const services = ref([])
  const rawCustomers = ref([]) // from /customers API
  const staff = ref([])

  const SETTINGS_KEY = 'ftw_settings'
  const defaultSettings = {
    shopName: 'FaroukTech Repairs',
    phone: '0803 000 1100',
    address: '12 Tech Avenue, Ikeja, Lagos',
    currency: '₦',
    taxRate: 0,
    receiptFooter: 'Thank you for choosing FaroukTech Repairs. Your trust means everything!',
    smsReminders: true,
    lowStockAlerts: true,
    dailySummary: false,
    printLogo: true,
    requireApproval: true,
  }
  function loadSettings() {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY)
      return stored ? { ...defaultSettings, ...JSON.parse(stored) } : { ...defaultSettings }
    } catch { return { ...defaultSettings } }
  }
  const settings = ref(loadSettings())

  function saveSettings() {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings.value))
  }

  // Visibility toggles
  const revenueHidden = ref(false)
  const stockValueHidden = ref(false)

  // Filters
  const orderSearch = ref('')
  const orderTime = ref('all')
  const orderFromDate = ref('')
  const orderToDate = ref('')
  const orderStatus = ref('all')
  const orderType = ref('all')
  const orderPay = ref('all')
  const invSearch = ref('')
  const invCat = ref('all')
  const invSubcat = ref('all')
  const invStock = ref('all')
  const invDevice = ref('all')
  const custSearch = ref('')

  // POS
  const posOpen = ref(false)
  const posLoading = ref(false)
  const _savedPos = loadPosState()
  const posData = ref(_savedPos ? _savedPos.data : null)
  const editingOrderId = ref(_savedPos ? _savedPos.orderId : null)
  const editingOrderStatus = ref(_savedPos ? _savedPos.orderStatus : null)

  watch(posData, (v) => {
    if (v) savePosState(v, editingOrderId.value, editingOrderStatus.value)
    else clearPosState()
  }, { deep: true })
  watch([editingOrderId, editingOrderStatus], ([id, status]) => {
    if (posData.value) savePosState(posData.value, id, status)
  })

  // Payment modal
  const payOpen = ref(false)
  const payLoading = ref(false)
  const payAmount = ref('')
  const payMethod = ref('Cash')
  const payNote = ref('')
  const payOrderId = ref(null)

  // Feedback
  const confirm = ref(null)
  const confirmCallback = shallowRef(null)   // kept outside reactive so Vue never wraps it
  const toasts = ref([])

  // Job Queue
  const jobPriority = ref({})

  // Messages
  const messages = ref([])

  // Stock Purchases
  const purchases    = ref([])
  const stockBatches = ref(JSON.parse(localStorage.getItem('ftw_stockBatches') || '[]'))

  // Expenses
  const EXPENSES_KEY = 'ftw_expenses'
  function loadExpenses() {
    try {
      const stored = localStorage.getItem(EXPENSES_KEY)
      return stored ? JSON.parse(stored) : []
    } catch { return [] }
  }
  const expenses = ref(loadExpenses())

  function saveExpenses() {
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses.value))
  }

  async function fetchExpenses() {
    expenses.value = loadExpenses()
    return expenses.value
  }

  // Activity log per order (keyed by order id)
  const activityLog = ref({})

  // Payroll period
  const payPeriod = ref('June 2026')

  // Notes
  const notes = ref('')


  // ── FETCH FUNCTIONS ────────────────────────────────────────────────────────

  async function fetchOrders({ page = 1, search = '', status = 'all', type = 'all', pay = 'all', time = 'all', from_date = '', to_date = '', perPage = 50, fetchStats = true } = {}) {
    if (!orders.value.length) {
      ordersLoading.value = true
    }
    const filterParams = { search, status, type, pay, time }
    if (from_date || orderFromDate.value) filterParams.from_date = from_date || orderFromDate.value
    if (to_date || orderToDate.value) filterParams.to_date = to_date || orderToDate.value
    if (fetchStats) {
      http.get('/orders/stats', { params: filterParams })
        .then(r => { orderFilterStats.value = r.data })
        .catch(e => console.error('[stats error]', e?.response?.status, e?.response?.data))
    }
    try {
      const { data } = await http.get('/orders', {
        params: { page, per_page: perPage, ...filterParams }
      })
      orders.value = (data.data ?? data).map(mapOrder)
      if (data.total !== undefined) {
        ordersMeta.value = { total: data.total, current_page: data.current_page, last_page: data.last_page, per_page: data.per_page }
      }
    } catch (err) {
      console.error('Error fetching orders:', err)
    } finally {
      ordersLoading.value = false
    }
  }

  async function fetchDashStats() {
    try {
      const { data } = await http.get('/orders/stats')
      dashStats.value = data
    } catch (err) {
      console.error('Error fetching stats:', err)
    }
  }

  async function fetchServices() {
    try {
      const { data } = await http.get('/services')
      services.value = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : [])
    } catch (err) {
      console.error('Error fetching services:', err)
      services.value = []
    }
  }

  async function fetchCustomers() {
    customersLoading.value = true
    try {
      const { data } = await http.get('/customers')
      rawCustomers.value = data.data || data
    } catch (err) {
      console.error('Error fetching customers:', err)
    } finally {
      customersLoading.value = false
    }
  }

  async function createCustomer(payload) {
    const { data } = await http.post('/customers', payload)
    rawCustomers.value = [...rawCustomers.value, data]
    return data
  }

  async function updateServiceDefinition(serviceId, payload) {
    const { data } = await http.patch(`/services/${serviceId}`, payload)
    
    // Instantly apply to local state for immediate UI feedback
    if (data && data.service) {
      const idx = services.value.findIndex(s => s.id === serviceId)
      if (idx !== -1) {
        services.value[idx] = data.service
        services.value = [...services.value] // Trigger deep reactivity
      }
    }
    
    await fetchServices()
    return data
  }

  async function addServicePriceRule(serviceId, modelPattern, price) {
    const { data } = await http.post(`/services/${serviceId}/price-rules`, { model_pattern: modelPattern, price })
    await fetchServices()
    toast('success', 'Price rule added')
    return data
  }

  async function updateServicePriceRule(ruleId, payload) {
    const { data } = await http.patch(`/price-rules/${ruleId}`, payload)
    await fetchServices()
    toast('success', 'Price rule updated')
    return data
  }

  async function deleteServicePriceRule(ruleId) {
    await http.delete(`/price-rules/${ruleId}`)
    await fetchServices()
    toast('success', 'Price rule removed')
  }

  function lookupServicePrice(serviceId, deviceModel) {
    if (!serviceId || !deviceModel) return null
    const svc = services.value.find(s => s.id === serviceId)
    if (!svc || !svc.price_rules?.length) return null
    const model = deviceModel.toLowerCase()
    for (const rule of svc.price_rules) {
      const pattern = rule.model_pattern.toLowerCase()
      if (model.includes(pattern) || pattern.includes(model)) return rule.price
    }
    return null
  }

  function mapInventory(i) {
    return {
      ...i,
      subcategory: String(i.subcategory || '').trim(),
      price: i.selling_price,
      cost: i.cost_price,
      stock: i.quantity,
      min: i.low_stock_threshold,
      device: detectDeviceType(i.model),
    }
  }

  const devicesStats = ref(null)

  async function fetchDevicesInShop({ page = 1, perPage = 30, search = '', status = 'all' } = {}) {
    devicesLoading.value = true
    try {
      const { data } = await http.get('/orders/devices-in-shop', { params: { page, per_page: perPage, search, status } })
      rawDevicesInShop.value = data.data ?? data
      if (data.stats) devicesStats.value = data.stats
      if (data.total !== undefined) {
        devicesMeta.value = { total: data.total, current_page: data.current_page, last_page: data.last_page, per_page: data.per_page }
      }
    } catch (err) {
      console.error('Error fetching devices in shop:', err)
    } finally {
      devicesLoading.value = false
    }
  }

  async function fetchInvStats({ search = '', type = 'all', subcategory = 'all', stock = 'all', device = 'all' } = {}) {
    try {
      const { data } = await http.get('/inventory/stats', { params: { search, type, subcategory, stock, device } })
      invStats.value = data
    } catch (err) {
      console.error('Error fetching inv stats:', err)
    }
  }

  async function fetchInventory({ page = 1, search = '', type = 'all', subcategory = 'all', stock = 'all', device = 'all', perPage = 30 } = {}) {
    invLoading.value = true
    fetchInvStats({ search, type, subcategory, stock, device })
    try {
      const { data } = await http.get('/inventory', {
        params: { page, per_page: perPage, search, type, subcategory, stock, device }
      })
      inventory.value = (data.data ?? data).map(mapInventory)
      invFullyLoaded.value = false
      if (data.total !== undefined) {
        invMeta.value = { total: data.total, current_page: data.current_page, last_page: data.last_page, per_page: data.per_page }
      }
    } catch (err) {
      console.error('Error fetching inventory:', err)
    } finally {
      invLoading.value = false
    }
  }

  async function fetchAllInventory() {
    invLoading.value = true
    try {
      const { data } = await http.get('/inventory', { params: { all: '1' } })
      inventory.value = data.map(mapInventory)
      invFullyLoaded.value = true
    } catch (err) {
      console.error('Error fetching inventory:', err)
    } finally {
      invLoading.value = false
    }
  }

async function fetchUsers() {
  try {
    const { data } = await http.get('/users').catch(e => { if (e.response?.status === 403) return { data: [] }; throw e })
    const AV_COLORS = [
      ['#F3E8FF','#6D28D9'],['#DBEAFE','#1D4ED8'],['#D1FAE5','#065F46'],
      ['#FEF3C7','#92400E'],['#FCE7F3','#9D174D'],['#E0F2FE','#0369A1'],
      ['#FEE2E2','#991B1B'],['#ECFDF5','#065F46'],
    ]
    staff.value = (data.users ?? data).map(u => {
      const ci = (u.name?.charCodeAt(0) || 0) % AV_COLORS.length
      return {
        ...u,
        active: u.status === 'active',
        joined: u.created_at ? new Date(u.created_at).toLocaleDateString('en-NG', { day:'numeric', month:'short', year:'numeric' }) : '—',
        base: 0,
        commRate: 0.1,
        bonus: 0,
        deduct: 0,
        payStatus: 'pending',
        av: AV_COLORS[ci],
      }
    })
  } catch (err) {
    console.error('Error fetching users:', err)
  }
}



  // ── HELPERS ────────────────────────────────────────────────────────────────

  function detectDeviceType(model) {
    if (!model) return 'Other'
    const m = model.toLowerCase()
    if (m.includes('iphone')) return 'iPhone'
    if (m.includes('ipad')) return 'iPad'
    if (m.includes('watch')) return 'Watch'
    if (m.includes('samsung')) return 'Samsung'
    return 'Other'
  }

  const STATUS_LABELS = { pending: 'Pending', in_progress: 'In Progress', ready: 'Ready for Pickup', completed: 'Completed', collected: 'Collected', void: 'Void' }
  function statusLabel(s) { return STATUS_LABELS[s] || (s ? s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : '') }

  const TYPE_LABELS = { repair: 'Repair', product: 'Store Sale', store_sale: 'Store Sale', sale: 'Store Sale', mixed: 'Mixed' }
  function typeLabel(t) {
    const key = String(t || '').trim().toLowerCase()
    return TYPE_LABELS[key] || (key ? key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Repair')
  }

  const hideMoney = computed(() => revenueHidden.value)

  function toggleHideMoney() {
    revenueHidden.value = !revenueHidden.value
    stockValueHidden.value = !stockValueHidden.value
  }

  function money(n) {
    if (revenueHidden.value) return '••••••'
    if (n === null || n === undefined || isNaN(n)) return settings.value.currency + '0'
    return settings.value.currency + Number(n).toLocaleString('en-US')
  }

  function formatMoney(n) {
    if (n === null || n === undefined || isNaN(n)) return settings.value.currency + '0'
    return settings.value.currency + Number(n).toLocaleString('en-US')
  }
  function shortMoney(n) {
    if (revenueHidden.value) return '••••'
    const c = settings.value.currency
    if (n >= 1000000) return c + (n / 1000000).toFixed(1) + 'M'
    if (n >= 1000) return c + Math.round(n / 1000) + 'k'
    return c + n
  }
  function timeAgo(dateStr) {
    const map = {
      '27 Jun 2026': 'Today',
      '26 Jun 2026': 'Yesterday',
      '25 Jun 2026': '2 days ago',
      '24 Jun 2026': '3 days ago',
      '23 Jun 2026': '4 days ago',
      '22 Jun 2026': '5 days ago',
    }
    return map[dateStr] || dateStr
  }
  function stockStatus(item) {
    if (item.stock === 0) return 'out'
    if (item.stock <= item.min) return 'low'
    return 'in'
  }
  function daysAgo(dateStr) {
    const map = { '27 Jun 2026': 0, '26 Jun 2026': 1, '25 Jun 2026': 2, '24 Jun 2026': 3, '23 Jun 2026': 4, '22 Jun 2026': 5 }
    return map[dateStr] ?? 0
  }

  // Toast
  function toast(type, msg) {
    const id = Date.now() + Math.random()
    toasts.value.push({ id, type, msg })
    setTimeout(() => { toasts.value = toasts.value.filter(t => t.id !== id) }, 3000)
  }


  // ── COMPUTED ───────────────────────────────────────────────────────────────

  const liveOrders = computed(() => orders.value.filter(o => o.status !== 'void'))
  // Dashboard stats come from the lightweight /orders/stats endpoint
  const netRevenue    = computed(() => dashStats.value.netRevenue ?? 0)
  const activeTickets = computed(() => dashStats.value.activeTickets ?? 0)
  const devicesInShop = computed(() => dashStats.value.devicesInShop ?? (devicesMeta.value.total || rawDevicesInShop.value.length || 0))
  const pendingCount  = computed(() => dashStats.value.pendingCount ?? 0)
  const readyCount    = computed(() => dashStats.value.readyCount ?? 0)
  const unpaidBalance = computed(() => dashStats.value.unpaidBalance ?? 0)
  const invAlerts     = computed(() => (invStats.value.low_stock || 0) + (invStats.value.out_of_stock || 0) || inventory.value.filter(i => i.stock <= i.min).length)

  // filteredOrders = current page (filtering is server-side); total from meta
  const filteredOrders = computed(() => orders.value)

  const invDevices = computed(() => ['all', 'iPhone', 'iPad', 'Watch', 'Samsung', 'Other'])
  const filteredInventory = computed(() => inventory.value)
  const totalStockValue = computed(() => invStats.value.cost_value)
  const lowStockCount   = computed(() => invStats.value.low_stock)
  const outOfStockCount = computed(() => invStats.value.out_of_stock)

  // customers already includes order stats from the backend
  const customers = computed(() => rawCustomers.value)

  const filteredCustomers = computed(() => {
    const q = custSearch.value.toLowerCase()
    if (!q) return customers.value
    return customers.value.filter(c => c.name?.toLowerCase().includes(q) || c.phone?.includes(q))
  })
  const totalOutstanding = computed(() => customers.value.reduce((s, c) => s + (c.outstanding || 0), 0))
  const returningCount = computed(() => customers.value.filter(c => c.returning).length)

  const devicesInShopList = computed(() => rawDevicesInShop.value)

  const plOrders = computed(() => liveOrders.value.map(o => {
    const revenue = o.total - (o.discount || 0)
    let cost = 0
    o.items?.forEach(item => {
      if (item.kind === 'repair') item.services?.forEach(s => { cost += s.pcost || 0 })
      else if (item.kind === 'product') cost += (item.cost || 0) * item.qty
    })
    const profit = revenue - cost
    const margin = revenue > 0 ? Math.round(profit / revenue * 100) : 0
    return { ...o, revenue, cost, profit, margin }
  }))
  const totalRevenue = computed(() => plOrders.value.reduce((s, o) => s + o.revenue, 0))
  const totalCost = computed(() => plOrders.value.reduce((s, o) => s + o.cost, 0))
  const totalProfit = computed(() => plOrders.value.reduce((s, o) => s + o.profit, 0))
  const profitMargin = computed(() => totalRevenue.value > 0 ? Math.round(totalProfit.value / totalRevenue.value * 100) : 0)

  const staffPayroll = computed(() => staff.value.map(s => {
    const workerOrders = liveOrders.value.filter(o => o.items?.some(item => item.kind === 'repair' && item.services?.some(svc => svc.worker === s.name?.split(' ')[0])))
    const revenue = workerOrders.reduce((sum, o) => sum + o.paid, 0)
    const commission = Math.round(revenue * (s.commRate || 0))
    const net = (s.base || 0) + commission + (s.bonus || 0) - (s.deduct || 0)
    return { ...s, commission, revenue, net }
  }))
  const totalPayroll = computed(() => staffPayroll.value.reduce((s, m) => s + m.net, 0))

  function parseDateSafely(dateInput) {
    if (!dateInput) return new Date()
    if (dateInput instanceof Date && !isNaN(dateInput.getTime())) return dateInput
    const d = new Date(dateInput)
    if (!isNaN(d.getTime())) return d
    const parsed = Date.parse(dateInput)
    if (!isNaN(parsed)) return new Date(parsed)
    return new Date()
  }

  const warranties = computed(() => {
    const today = new Date()

    return orders.value
      .filter(o => String(o.status || '').toLowerCase() !== 'void')
      .map(o => {
        const orderServicesList = []
        const relevantItems = (o.items || []).filter(i => ['repair', 'product'].includes(i.kind) || ['repair', 'product'].includes(i.type))
        
        if (!relevantItems.length) return null

        relevantItems.forEach(item => {
          const stLower = String(o.status || '').toLowerCase()
          const isCollected = Boolean(item.collected || item.collected_at || stLower === 'collected')
          const collectedDateRaw = item.collected_at || item.updated_at || o.updated_at || o.created_at
          const collectedDateObj = parseDateSafely(collectedDateRaw)

          const collectedDateFormatted = isCollected
            ? collectedDateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            : 'Not Collected Yet'

          if (item.kind === 'product' || item.type === 'product') {
            if (item.status === 'Void' || item.is_returned || item.voided) return

            const prodName = item.product_name || item.name || 'Product'
            const invDef = inventory.value.find(i => i.id === item.inventory_id || (i.name && i.name.toLowerCase() === prodName.toLowerCase()))
            const rawWarranty = invDef?.warranty_days ?? 0
            const warrantyDays = Math.max(0, parseInt(rawWarranty, 10) || 0)

            if (warrantyDays <= 0) {
              orderServicesList.push({
                serviceId: `prod-${item.id}`,
                device: 'Product',
                serviceName: prodName,
                collectedDate: isCollected ? collectedDateFormatted : 'Not Collected Yet',
                warrantyDays: 0,
                daysRemaining: 0,
                expiryDate: 'No warranty',
                status: 'none'
              })
              return
            }

            if (!isCollected) {
              orderServicesList.push({
                serviceId: `prod-${item.id}`,
                device: 'Product',
                serviceName: prodName,
                collectedDate: 'Not Collected Yet',
                warrantyDays,
                daysRemaining: warrantyDays,
                expiryDate: `Starts on collection (${warrantyDays}d)`,
                status: 'pending'
              })
              return
            }

            const expiryDateObj = new Date(collectedDateObj.getTime())
            expiryDateObj.setDate(expiryDateObj.getDate() + warrantyDays)
            const expiryDateFormatted = expiryDateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

            const diffMs = expiryDateObj.getTime() - today.getTime()
            const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

            let status = 'expired'
            if (daysRemaining > 7) status = 'active'
            else if (daysRemaining > 0) status = 'expiring'

            orderServicesList.push({
              serviceId: `prod-${item.id}`,
              device: 'Product',
              serviceName: prodName,
              collectedDate: collectedDateFormatted,
              warrantyDays,
              daysRemaining: isNaN(daysRemaining) ? 0 : daysRemaining,
              expiryDate: expiryDateFormatted,
              status
            })
          } else {
            const itemServices = item.services?.length ? item.services : [{ id: `item-${item.id}`, service_name: 'General Repair', name: 'General Repair' }]

            itemServices.forEach(svc => {
            if (svc.status === 'Void' || svc.status === 'Returned') return

            const svcName = svc.service_name || svc.name || 'Repair Service'
            const svcDef = services.value.find(s => s.name?.toLowerCase() === svcName.toLowerCase() || (svc.service_id && s.id === svc.service_id))
            const rawWarranty = svcDef?.warranty_days ?? svc.warranty_days ?? 0
            const warrantyDays = Math.max(0, parseInt(rawWarranty, 10) || 0)

            if (warrantyDays <= 0) {
              orderServicesList.push({
                serviceId: svc.id || item.id,
                device: item.device || item.device_model || item.name || 'Repair Device',
                serviceName: svcName,
                collectedDate: isCollected ? collectedDateFormatted : 'Not Collected Yet',
                warrantyDays: 0,
                daysRemaining: 0,
                expiryDate: 'No warranty',
                status: 'none'
              })
              return
            }

            if (!isCollected) {
              orderServicesList.push({
                serviceId: svc.id || item.id,
                device: item.device || item.device_model || item.name || 'Repair Device',
                serviceName: svcName,
                collectedDate: 'Not Collected Yet',
                warrantyDays,
                daysRemaining: warrantyDays,
                expiryDate: `Starts on collection (${warrantyDays}d)`,
                status: 'pending'
              })
              return
            }

            const expiryDateObj = new Date(collectedDateObj.getTime())
            expiryDateObj.setDate(expiryDateObj.getDate() + warrantyDays)
            const expiryDateFormatted = expiryDateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

            const diffMs = expiryDateObj.getTime() - today.getTime()
            const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

            let status = 'expired'
            if (daysRemaining > 7) status = 'active'
            else if (daysRemaining > 0) status = 'expiring'

            orderServicesList.push({
              serviceId: svc.id || item.id,
              device: item.device || item.device_model || item.name || 'Repair Device',
              serviceName: svcName,
              collectedDate: collectedDateFormatted,
              warrantyDays,
              daysRemaining: isNaN(daysRemaining) ? 0 : daysRemaining,
              expiryDate: expiryDateFormatted,
              status
            })
            })
          }
        })

        if (!orderServicesList.length) return null

        const activeCount = orderServicesList.filter(s => s.status === 'active').length
        const expiringCount = orderServicesList.filter(s => s.status === 'expiring').length
        const expiredCount = orderServicesList.filter(s => s.status === 'expired').length
        const pendingCount = orderServicesList.filter(s => s.status === 'pending').length
        const noWarrantyCount = orderServicesList.filter(s => s.status === 'none').length

        return {
          orderId: o.ticket_id || o.id,
          rawId: o.id,
          customer: {
            name: o.customer_name || o.customer?.name || 'Walk-in Customer',
            phone: o.customer_phone || o.customer?.phone || '',
          },
          orderDate: o.created_at ? new Date(o.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : (o.date || ''),
          status: o.status,
          services: orderServicesList,
          activeCount,
          expiringCount,
          expiredCount,
          pendingCount,
          noWarrantyCount,
        }
      })
      .filter(Boolean)
  })

  const debtOrders = computed(() => orders.value
    .filter(o => o.pay !== 'paid' && o.pay !== 'void' && o.status !== 'void' && (o.total - o.paid) > 0)
    .map(o => ({ ...o, balance: o.total - o.paid }))
  )
  const totalDebt = computed(() => debtOrders.value.reduce((s, o) => s + o.balance, 0))

  const jobQueueList = computed(() => orders.value
    .filter(o => ['pending', 'in_progress', 'ready'].includes(o.status) && o.items?.some(i => i.kind === 'repair'))
    .map((o, idx) => {
      const r = o.items?.find(i => i.kind === 'repair')
      const days = daysAgo(o.date)
      return { orderId: o.id, customer: o.customer?.name, device: r?.device || '', services: r?.services?.map(s => s.name).join(', ') || '', worker: r?.services?.[0]?.worker || '', status: o.status, date: o.date, days, priority: jobPriority.value[o.id] ?? idx, urgent: days >= 2 }
    })
    .sort((a, b) => a.priority - b.priority)
  )

  const totalExpenses = computed(() => expenses.value.reduce((s, e) => s + e.amount, 0))
  const totalPurchased = computed(() => purchases.value.reduce((s, p) => s + p.total, 0))


  // ── ACTIONS ────────────────────────────────────────────────────────────────

  function updateOrder(id, fn) {
    orders.value = orders.value.map(o => o.id === id ? fn({ ...o }) : o)
  }

  function addActivity(orderId, msg) {
    if (!activityLog.value[orderId]) activityLog.value[orderId] = []
    activityLog.value[orderId].unshift({ msg, time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) })
  }

  function addMessage(msg) {
    messages.value.unshift({ ...msg, id: Date.now(), date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), by: 'Admin' })
    toast('success', 'Message logged')
  }

  function addPurchase(p) {
    purchases.value.unshift({ ...p, id: Date.now() })
    toast('success', 'Purchase order added')
  }

  function addExpense(exp) {
    expenses.value.unshift({ ...exp, id: Date.now() })
    saveExpenses()
    toast('success', 'Expense added')
  }
  function deleteExpense(id) {
    expenses.value = expenses.value.filter(e => e.id !== id)
    saveExpenses()
    toast('success', 'Expense removed')
  }

  function moveJobUp(orderId) {
    const list = jobQueueList.value
    const idx = list.findIndex(j => j.orderId === orderId)
    if (idx <= 0) return
    const p = {}
    list.forEach((j, i) => { p[j.orderId] = i })
    p[orderId] = idx - 1
    p[list[idx - 1].orderId] = idx
    jobPriority.value = { ...jobPriority.value, ...p }
  }
  function moveJobDown(orderId) {
    const list = jobQueueList.value
    const idx = list.findIndex(j => j.orderId === orderId)
    if (idx >= list.length - 1) return
    const p = {}
    list.forEach((j, i) => { p[j.orderId] = i })
    p[orderId] = idx + 1
    p[list[idx + 1].orderId] = idx
    jobPriority.value = { ...jobPriority.value, ...p }
  }

  // POS
  function blankRepair() {
    return { device: '', imei: '', passcode: '', color: '', condition: '', services: [{ name: '', cost: '', discount: 0, technician_id: '' }] }
  } function freshPos() {
    return { customerId: null, custName: '', custPhone: '', repairs: [blankRepair()], products: [], discount: '', payAmount: '', payMethod: 'Cash', invSearch: '' }
  }
  function openPos() { clearPosState(); posData.value = freshPos(); editingOrderId.value = null; editingOrderStatus.value = null; posLoading.value = false; posOpen.value = true }

  function openPosForEdit(order) {
    const repairs = (order.items || [])
      .filter(i => (i.kind === 'repair' || i.type === 'repair' || (i.services && i.services.length > 0)) && !i.voided && !i.is_returned)
      .map(i => ({
        id: i.id,
        device: i.device || i.deviceName || '',
        imei: i.imei || '',
        passcode: i.passcode || '',
        color: i.device_color || '',
        condition: i.condition || '',
        services: (i.services || [])
          .filter(s => s.status !== 'Void' && s.status !== 'Returned')
          .map(s => ({ id: s.id, name: s.name, cost: s.cost, discount: s.discount || 0, technician_id: s.technician_id || '', _priceFromRule: false, status: s.status || '' }))
      }))

    const products = (order.items || [])
      .filter(i => (i.kind === 'product' || i.type === 'product' || (!i.services || !i.services.length)) && !i.voided && !i.is_returned)
      .map(i => ({ id: i.id, invId: i.inventory_id || null, name: i.name, qty: i.qty, price: i.price, discount: i.discount || 0, cost: i.cost || 0 }))

    posData.value = {
      customerId: order.customer_id || null,
      custName: order.customer?.name || '',
      custPhone: order.customer?.phone || '',
      repairs: repairs.length ? repairs : [blankRepair()],
      products,
      discount: order.discount || '',
      payAmount: '',
      payMethod: 'Cash',
      invSearch: '',
    }
    editingOrderId.value = order.id
    editingOrderStatus.value = order.status
    posLoading.value = false
    posOpen.value = true
  }

  function closePos() {
    clearPosState()
    posData.value = null
    editingOrderId.value = null
    editingOrderStatus.value = null
    posOpen.value = false
  }

  function addProductToPos(item) {
    if (!posData.value) posData.value = freshPos()
    const existing = posData.value.products.find(p => p.invId === item.id)
    if (existing) {
      if (existing.qty < item.stock) {
        existing.qty++
        toast('success', `Added another "${item.name}" (qty: ${existing.qty})`)
      } else {
        toast('warning', `Max stock reached for "${item.name}" (${item.stock} available)`)
      }
    } else {
      posData.value.products.push({
        invId: item.id,
        name: item.name,
        qty: 1,
        price: item.price,
        discount: 0,
        cost: item.cost || 0,
      })
      toast('success', `Added "${item.name}" to order`)
    }
  }

  async function submitPos() {
    posLoading.value = true
    try {
      const pos = posData.value

      // 1. Build the items array the backend expects
      const items = [
        // Map each repair
        ...pos.repairs
          .filter(r => r.device) // skip empty repairs
          .map(r => ({
            id: r.id,
            type: 'repair',
            device_model: r.device,
            device_color: r.color || null,
            imei: r.imei || null,
            passcode: r.passcode || null,
            condition: r.condition || null,
            services: r.services
              .filter(s => s.name)
              .map(s => ({
                id: s.id,
                service_name: s.name,
                cost: Number(s.cost) || 0,
                discount: Number(s.discount) || 0,
                technician_id: s.technician_id || null,
              }))
          })),

        // Map each product
        ...pos.products.map(p => ({
          id: p.id,
          type: 'product',
          inventory_id: p.invId || null,
          product_name: p.name,
          qty: p.qty,
          unit_price: p.price,
          total: p.price * p.qty,
        }))
      ]

      // 2. Determine order type
      const hasRepairs = pos.repairs.some(r => r.device)
      const hasProducts = pos.products.length > 0
      const order_type = hasRepairs && hasProducts ? 'mixed' : hasRepairs ? 'repair' : 'product'

      const payload = {
        order_type,
        customer_id: pos.customerId || null,
        customer_name: pos.custName,
        customer_phone: pos.custPhone || '',
        customer_email: null,
        notes: null,
        discount: Number(pos.discount) || 0,
        items,
      }

      let ticketId
      if (editingOrderId.value) {
        // 3a. Editing existing order — full replace
        const { data } = await http.put(`/orders/${editingOrderId.value}`, payload)
        ticketId = data.order?.ticket_id || editingOrderId.value
        toast('success', `Order ${ticketId} updated!`)
        editingOrderId.value = null
      } else {
        // 3b. New order
        const { data } = await http.post('/orders', payload)
        ticketId = data.order.ticket_id
        // 4. Initial payment
        if (Number(pos.payAmount) > 0) {
          await http.post(`/orders/${ticketId}/payments`, {
            amount: Number(pos.payAmount),
            method: pos.payMethod,
            note: '',
          })
        }
        toast('success', `Order ${ticketId} created!`)
      }

      // 5. Refresh and reset POS
      await fetchOrders()
      posData.value = null
      editingOrderId.value = null
      editingOrderStatus.value = null
      clearPosState()
      return ticketId

    } catch (err) {
      console.error('submitPos error:', err)
      toast('error', 'Failed to create order.')
    } finally {
      posLoading.value = false
    }
  }

  async function submitPayment(orderId) {
    payLoading.value = true
    try {
      const amount = Number(payAmount.value) || 0
      if (amount <= 0) return

      await http.post(`/orders/${orderId}/payments`, {
        amount,
        method: payMethod.value,
        note: payNote.value || null,
      })

      await reloadOrder(orderId)
      payOpen.value = false
      toast('success', 'Payment recorded')

    } catch (err) {
      console.error('submitPayment error:', err)
      toast('error', 'Failed to record payment.')
    } finally {
      payLoading.value = false
    }
  }

  function openPayment(orderId) {
    payOrderId.value = orderId
    payAmount.value = ''
    payMethod.value = 'Cash'
    payNote.value = ''
    payOpen.value = true
  }

  async function voidOrder(id) {
    try {
      await http.patch(`/orders/${id}`, { status: 'Void' })
      await reloadOrder(id)
      toast('success', 'Order voided')
    } catch (err) {
      console.error('voidOrder error:', err)
      toast('error', 'Failed to void order.')
    }
  }

  // Shared mapping so fetchOrders and reloadOrder stay consistent
  function mapOrder(o) {
    if (!o) return null
    return {
      ...o,
      id: o.ticket_id || o.id,
      ticket_id: o.ticket_id || o.id,
      type: o.order_type,
      total: Number(o.total_cost ?? o.total ?? 0),
      subtotal: Number(o.subtotal ?? o.total_cost ?? 0),
      paid: Number(o.amount_paid ?? o.paid ?? 0),
      discount: Number(o.discount ?? 0),
      date: o.created_at ? new Date(o.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : (o.date || ''),
      pay: (o.payment_status === 'Voided' || o.payment_status === 'Void' || (String(o.status || '').toLowerCase() === 'void' && (o.amount_paid || 0) <= 0))
         ? 'void'
         : o.payment_status === 'Refunded' ? 'refunded'
         : (o.payment_status === 'Refund Due' || (String(o.status || '').toLowerCase() === 'void' && (o.amount_paid || 0) > 0)) ? 'refund_due'
         : o.payment_status === 'Paid' ? 'paid'
         : o.payment_status === 'Part Payment' ? 'part'
         : 'unpaid',
      status: { 'Ready for Pickup': 'ready', 'In Progress': 'in_progress', 'Collected': 'collected', 'Completed': 'completed', 'Pending': 'pending', 'Void': 'void' }[o.status] ?? (o.status || '').toLowerCase().replace(/\s+/g, '_'),
      customer: { 
        name: o.customer_name || o.customer?.name || 'Walk-in Customer', 
        phone: o.customer_phone || o.customer?.phone || '', 
        email: o.customer_email || o.customer?.email || '' 
      },
      payments: (o.payments || []).map(p => ({
        ...p,
        amount: Number(p.amount) || 0,
        date: p.created_at || p.date,
      })),
      items: (o.items || []).map(item => {
        const isRepair = item.type === 'repair' || item.kind === 'repair' || (item.services && item.services.length > 0)
        const deviceStr = item.device_model || item.device || item.deviceName || ''
        const itemDiscount = Number(item.discount || 0)
        const isOrderPaid = (o.payment_status === 'Paid' && (o.amount_paid || 0) > 0)
        
        const rawServices = item.services || item.order_services || item.orderServices || []
        const mappedServices = rawServices.map(svc => {
          const cost = Number(svc.cost) || 0
          const discount = Number(svc.discount) || 0
          return {
            ...svc,
            name: svc.service_name || svc.name || 'Repair Service',
            service_name: svc.service_name || svc.name || 'Repair Service',
            cost,
            discount,
            net_cost: Math.max(0, cost - discount),
            status: svc.status || 'Pending',
            warranty_days: svc.service?.warranty_days ?? svc.warranty_days ?? null,
          }
        })

        let itemNetTotal = 0
        if (isRepair) {
          itemNetTotal = mappedServices.reduce((sum, s) => !['Void', 'Voided', 'Returned'].includes(s.status) ? sum + s.net_cost : sum, 0)
        } else {
          const activeQty = Math.max(0, (Number(item.qty) || 1) - (Number(item.returned_qty) || 0))
          itemNetTotal = Math.max(0, (activeQty * (Number(item.unit_price) || 0)) - itemDiscount)
        }

        const directPayments = (o.payments || []).filter(p => p.order_item_id && p.order_item_id == item.id).reduce((s, p) => s + (p.amount || 0), 0)
        const isItemPaid = Boolean(item.is_paid || isOrderPaid || (directPayments >= itemNetTotal && itemNetTotal > 0))

        return {
          ...item,
          kind: isRepair ? 'repair' : 'product',
          type: isRepair ? 'repair' : 'product',
          device: item.device_model || item.device || deviceStr,
          deviceName: item.device_model || item.product_name || item.name || deviceStr || 'Device',
          name: item.product_name || item.name || item.device_model || deviceStr || 'Item',
          color: item.device_color || item.color || '',
          device_color: item.device_color || item.color || '',
          price: Number(item.unit_price ?? item.price ?? 0),
          discount: itemDiscount,
          total: itemNetTotal,
          net_total: itemNetTotal,
          is_paid: isItemPaid,
          paid_amount: isOrderPaid ? itemNetTotal : (item.paid_amount ?? directPayments),
          paid_at: item.paid_at || null,
          services: mappedServices,
          parts_used: (item.parts_used || item.partsUsed || []).map(p => ({
            ...p,
            part_name: p.inventory?.name || p.notes || 'Part',
            model: p.inventory?.model || '',
            recorder_name: p.recorder?.name || '',
            unit_cost: Number(p.unit_cost_price ?? p.unit_cost ?? 0),
          })),
          no_part_justifications: (item.no_part_justifications || item.noPartJustifications || []).map(npj => ({
            ...npj,
            requester_name: npj.requester?.name || '',
          }))
        }
      })
    }
  }

  // Reload a single order by ticket id (used after service/payment mutations)
  async function reloadOrder(ticketId) {
    try {
      const { data } = await http.get(`/orders/${ticketId}`)
      const mapped = mapOrder(data)
      if (!mapped) return null
      const tid = String(ticketId).toLowerCase()
      const idx = orders.value.findIndex(o => 
        String(o.id || '').toLowerCase() === tid || 
        String(o.ticket_id || '').toLowerCase() === tid || 
        String(o.rawId || '').toLowerCase() === tid || 
        String(o.id || '') === String(mapped.id) || 
        String(o.ticket_id || '') === String(mapped.ticket_id)
      )
      if (idx >= 0) {
        orders.value[idx] = mapped
        orders.value = [...orders.value]
      } else {
        // order not in the current page — prepend it so the detail view can find it
        orders.value = [mapped, ...orders.value]
      }
      return mapped
    } catch (err) {
      console.error('reloadOrder error:', err)
      return null
    }
  }

  // Mark an item/device as paid
  async function markItemPaid(itemId, payload, ticketId) {
    try {
      await http.post(`/items/${itemId}/mark-paid`, payload || {})
      const updated = await reloadOrder(ticketId)
      toast('success', 'Item marked as Paid')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to mark item as paid')
      return null
    }
  }

  // Update per-service discount
  async function updateServiceDiscount(serviceId, discount, ticketId) {
    try {
      await http.patch(`/order-services/${serviceId}`, { discount: Number(discount) || 0 })
      const updated = await reloadOrder(ticketId)
      toast('success', 'Service discount updated')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to update service discount')
      return null
    }
  }

  // Update per-product discount
  async function updateItemDiscount(itemId, discount, ticketId) {
    try {
      await http.patch(`/items/${itemId}`, { discount: Number(discount) || 0 })
      const updated = await reloadOrder(ticketId)
      toast('success', 'Product discount updated')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to update product discount')
      return null
    }
  }

  // Update order-level global discount
  async function updateOrderDiscount(ticketId, discount) {
    try {
      await http.patch(`/orders/${ticketId}`, { discount: Number(discount) || 0 })
      const updated = await reloadOrder(ticketId)
      toast('success', 'Order discount updated')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to update order discount')
      return null
    }
  }

  // Assign a technician to a service → backend auto-sets service "In Progress"
  async function assignTechnician(serviceId, technicianId, ticketId) {
    try {
      const normalizedTechId = technicianId
        ? (/^\d+$/.test(String(technicianId)) ? Number(technicianId) : String(technicianId))
        : null
      await http.patch(`/order-services/${serviceId}`, {
        technician_id: normalizedTechId,
      })
      const updated = await reloadOrder(ticketId)
      toast('success', technicianId ? 'Technician assigned' : 'Technician removed')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to assign technician')
      return null
    }
  }

  // Log a part used → deducts stock → then marks service Completed
  async function completeWithPart(orderItemId, inventoryId, quantity, notes, serviceId, ticketId) {
    try {
      await http.post(`/order-items/${orderItemId}/parts-used`, {
        inventory_id: inventoryId,
        quantity,
        notes: notes || null,
      })
      await http.patch(`/order-services/${serviceId}`, { status: 'Completed' })
      const updated = await reloadOrder(ticketId)
      toast('success', 'Service completed — part logged')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to complete service')
      return null
    }
  }

  // Submit no-part justification → auto-approve (admin privilege) → marks service Completed
  async function completeNoPart(orderItemId, reason, serviceId, ticketId) {
    try {
      const { data } = await http.post(`/order-items/${orderItemId}/no-part-justification`, { reason })
      await http.patch(`/no-part-justifications/${data.justification.id}/approve`)
      await http.patch(`/order-services/${serviceId}`, { status: 'Completed' })
      const updated = await reloadOrder(ticketId)
      toast('success', 'Service completed — no part needed')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to complete service')
      return null
    }
  }

  //technician
  const technicians = ref([])
  const techniciansLoading = ref(false)

  async function fetchActivityLogs(params = {}) {
    try {
      const { data } = await http.get('/activity-logs', { params })
      return data
    } catch (err) {
      console.error('fetchActivityLogs error:', err)
      return []
    }
  }

  async function fetchTechnicians() {
    techniciansLoading.value = true
    try {
      const { data } = await http.get('/technicians')
      technicians.value = Array.isArray(data) ? data : (data.technicians || data.users || [])
      return technicians.value
    } catch (err) {
      console.error('Failed to fetch technicians:', err)
      return []
    } finally {
      techniciansLoading.value = false
    }
  }

  // ── VOID ACTIONS ─────────────────────────────────────────────────────────────

  async function voidService(serviceId, ticketId) {
    try {
      await http.patch(`/order-services/${serviceId}/void`)
      const updated = await reloadOrder(ticketId)
      toast('success', 'Service voided')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to void service')
      return null
    }
  }

  async function voidItem(itemId, ticketId) {
    try {
      await http.patch(`/items/${itemId}/void`)
      const updated = await reloadOrder(ticketId)
      toast('success', 'Device and its services voided')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to void device')
      return null
    }
  }

  async function editOrder(ticketId, payload) {
    try {
      await http.patch(`/orders/${ticketId}`, payload)
      const updated = await reloadOrder(ticketId)
      toast('success', 'Order updated')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to update order')
      throw err
    }
  }

  async function requestEditOrder(ticketId, reason) {
    try {
      await http.post(`/orders/${ticketId}/edit-requests`, { reason })
      toast('success', 'Edit request submitted — awaiting admin approval')
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to submit edit request')
      throw err
    }
  }

  async function returnService(serviceId, ticketId) {
    try {
      await http.patch(`/order-services/${serviceId}/return`)
      const updated = await reloadOrder(ticketId)
      toast('success', 'Service returned & cost deducted')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to process return')
      return null
    }
  }

  async function reworkService(serviceId, ticketId) {
    try {
      await http.patch(`/order-services/${serviceId}/rework`)
      const updated = await reloadOrder(ticketId)
      toast('success', 'Warranty rework initiated — service set back to In Progress')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to initiate warranty rework')
      return null
    }
  }

  async function returnItem(itemId, ticketId, returnQty = 1) {
    try {
      await http.patch(`/items/${itemId}/return`, { return_qty: returnQty })
      const updated = await reloadOrder(ticketId)
      toast('success', 'Item returned & stock restored')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to process return')
      return null
    }
  }

  // Mark ONE item (repair or product) as collected by the customer
  async function markItemCollected(itemId, ticketId) {
    try {
      await http.patch(`/items/${itemId}/collect`)
      const updated = await reloadOrder(ticketId)
      toast('success', 'Item marked as collected')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to mark as collected')
      return null
    }
  }

  // Mark ALL uncollected items on an order as collected
  async function markAllCollected(order) {
    try {
      const uncollected = (order.items || []).filter(
        i => !i.collected && !i.voided && !i.is_returned
      )
      if (!uncollected.length) {
        toast('error', 'All items are already collected')
        return null
      }
      const ticketId = order.ticket_id || order.id
      const { data } = await http.patch(`/orders/${ticketId}/collect`)
      const updated = data.order ? mapOrder(data.order) : await reloadOrder(ticketId)
      if (updated) {
        const idx = orders.value.findIndex(o => o.id === ticketId || o.ticket_id === ticketId || o.id === updated.id)
        if (idx >= 0) {
          orders.value[idx] = updated
          orders.value = [...orders.value]
        }
      }
      toast('success', 'All items marked as collected')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to mark all as collected')
      return null
    }
  }

  // Undo collection for a single item
  async function unmarkItemCollected(itemId, ticketId) {
    try {
      const { data } = await http.patch(`/items/${itemId}/uncollect`)
      const updated = data.order ? mapOrder(data.order) : await reloadOrder(ticketId)
      if (updated) {
        const idx = orders.value.findIndex(o => o.id === ticketId || o.ticket_id === ticketId || o.id === updated.id)
        if (idx >= 0) {
          orders.value[idx] = updated
          orders.value = [...orders.value]
        }
      }
      toast('success', 'Collection undone for item')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to undo collection')
      return null
    }
  }

  // Undo collection for all items on an order
  async function unmarkAllCollected(order) {
    try {
      const ticketId = order.ticket_id || order.id
      const { data } = await http.patch(`/orders/${ticketId}/uncollect`)
      const updated = data.order ? mapOrder(data.order) : await reloadOrder(ticketId)
      if (updated) {
        const idx = orders.value.findIndex(o => o.id === ticketId || o.ticket_id === ticketId || o.id === updated.id)
        if (idx >= 0) {
          orders.value[idx] = updated
          orders.value = [...orders.value]
        }
      }
      toast('success', 'Collection undone. Order unlocked.')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to undo collection')
      return null
    }
  }

  // Delete a specific payment transaction
  async function deletePayment(paymentId, ticketId) {
    try {
      const { data } = await http.delete(`/payments/${paymentId}`)
      const updated = data.order ? mapOrder(data.order) : (ticketId ? await reloadOrder(ticketId) : null)
      if (updated && ticketId) {
        const idx = orders.value.findIndex(o => o.id === ticketId || o.ticket_id === ticketId || o.id === updated.id)
        if (idx >= 0) {
          orders.value[idx] = updated
          orders.value = [...orders.value]
        }
      }
      toast('success', data.message || 'Payment deleted successfully')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to delete payment')
      return null
    }
  }

  // Reset all payments on an order back to 0
  async function resetOrderPayments(ticketId) {
    try {
      const { data } = await http.post(`/orders/${ticketId}/reset-payments`)
      const updated = data.order ? mapOrder(data.order) : await reloadOrder(ticketId)
      if (updated) {
        const idx = orders.value.findIndex(o => o.id === ticketId || o.ticket_id === ticketId || o.id === updated.id)
        if (idx >= 0) {
          orders.value[idx] = updated
          orders.value = [...orders.value]
        }
      }
      toast('success', data.message || 'All payments reset to ₦0')
      return updated
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to reset payments')
      return null
    }
  }

  async function linkPayment(paymentId, ticketId) {
    try {
      await http.patch(`/payments/${paymentId}/link`, { ticket_id: ticketId })
      toast('success', 'Payment linked successfully')
      await reloadOrder(ticketId)
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to link payment')
    }
  }

  async function requestVoid(ticketId, targetType, targetId, reason) {
    try {
      await http.post(`/orders/${ticketId}/void-requests`, {
        reason, target_type: targetType, target_id: targetId ?? null,
      })
      toast('success', 'Void request submitted for admin approval')
    } catch (err) {
      toast('error', err.response?.data?.message || 'Failed to submit void request')
    }
  }

  // ── INVENTORY CRUD ──────────────────────────────────────────────────────────

  async function addInventoryItem(payload) {
    const { data } = await http.post('/inventory', payload)
    await fetchInventory()
    toast('success', `${payload.name} added to inventory`)
    return data
  }

  async function updateInventoryItem(id, payload) {
    const { data } = await http.patch(`/inventory/${id}`, payload)
    await fetchInventory()
    toast('success', 'Item updated')
    return data
  }

  async function deleteInventoryItem(id) {
    await http.delete(`/inventory/${id}`)
    await fetchInventory()
    toast('success', 'Item deleted')
  }

  const stockBatchesLoading = ref(false)

  async function fetchStockBatches(params = {}) {
    stockBatchesLoading.value = true
    try {
      const { data } = await http.get('/stock-batches', { params })
      const list = Array.isArray(data) ? data : (data.data || [])
      stockBatches.value = Array.isArray(list) ? list : []
    } catch (err) {
      console.error('Error fetching stock batches from DB:', err)
      stockBatches.value = []
    } finally {
      stockBatchesLoading.value = false
    }
  }

  async function previewStockBatch(items) {
    const { data } = await http.post('/stock-batches/match-preview', { items })
    return data
  }

  async function batchImportInventory(supplier, items, date, currency = 'NGN', exchangeRate = 1, onProgress = null) {
    const { data } = await http.post('/stock-batches', {
      supplier: supplier || null,
      items,
      date: date || null,
      currency: currency || 'NGN',
      exchange_rate: Number(exchangeRate) || 1,
      _onProgress: onProgress || undefined,
    })
    onProgress?.({ pct: 98, processed: items.length, total: items.length, stage: 'Refreshing inventory & batch list…' })
    await Promise.all([fetchInventory(), fetchStockBatches()])
    onProgress?.({ pct: 100, processed: items.length, total: items.length, stage: 'Batch import complete!' })
    toast('success', data.message || 'Stock purchase batch saved successfully!')
    return data
  }

  async function rollbackStockBatch(id, onProgress = null) {
    const { data } = await http.post(`/stock-batches/${id}/rollback`, {
      _onProgress: onProgress || undefined,
    })
    onProgress?.({ pct: 98, stage: 'Refreshing inventory & batch list…' })
    await Promise.all([fetchStockBatches(), fetchInventory()])
    onProgress?.({ pct: 100, stage: 'Batch rollback complete!' })
    toast('success', data.message || 'Stock batch rolled back successfully.')
    return data
  }

  async function deleteStockBatch(id) {
    const { data } = await http.delete(`/stock-batches/${id}`)
    await fetchStockBatches()
    await fetchInventory()
    toast('success', data.message || 'Stock batch deleted.')
    return data
  }

  async function updateStockBatch(id, payload) {
    const { data } = await http.patch(`/stock-batches/${id}`, payload)
    await fetchStockBatches()
    toast('success', data.message || 'Stock batch supplier updated successfully.')
    return data
  }

  async function batchDeleteInventory(ids) {
    const { data } = await http.delete('/inventory/batch', { data: { ids } })
    await fetchInventory()
    toast('success', data.message)
    return data
  }

  async function batchUpdateInventory(items, fetchAll = false) {
    const { data } = await http.patch('/inventory/batch', { items })
    if (fetchAll) {
      await fetchAllInventory()
    } else {
      await fetchInventory()
    }
    toast('success', data.message)
    return data
  }

  const categories = ref([])
  const categoriesLoading = ref(false)

  async function fetchCategories() {
    categoriesLoading.value = true
    try {
      const { data } = await http.get('/categories')
      categories.value = Array.isArray(data.categories) ? data.categories : []
      return categories.value
    } catch (err) {
      console.error('Failed to fetch categories:', err)
      toast('error', 'Failed to load categories')
      return []
    } finally {
      categoriesLoading.value = false
    }
  }

  async function createCategory(name) {
    const { data } = await http.post('/categories', { name })
    await Promise.all([fetchCategories(), fetchInvStats()])
    toast('success', data.message || `Category "${name}" created`)
    return data
  }

  async function addSubcategory(category, name) {
    const { data } = await http.post('/subcategories', { category, name })
    await Promise.all([fetchCategories(), fetchInvStats()])
    toast('success', data.message || `Subcategory "${name}" added`)
    return data
  }

  async function renameCategory(oldName, newName) {
    const { data } = await http.put('/categories/rename', { old_name: oldName, new_name: newName })
    await Promise.all([fetchCategories(), fetchInventory(), fetchInvStats()])
    toast('success', data.message)
    return data
  }

  async function mergeCategories(sourceCategory, targetCategory) {
    const { data } = await http.post('/categories/merge', { source_category: sourceCategory, target_category: targetCategory })
    await Promise.all([fetchCategories(), fetchInventory(), fetchInvStats()])
    toast('success', data.message)
    return data
  }

  async function deleteCategory(category, reassignTo = 'General') {
    const { data } = await http.delete('/categories', { data: { category, reassign_to: reassignTo } })
    await Promise.all([fetchCategories(), fetchInventory(), fetchInvStats()])
    toast('success', data.message)
    return data
  }

  async function renameSubcategory(category, oldName, newName) {
    const { data } = await http.put('/subcategories/rename', { category, old_name: oldName, new_name: newName })
    await Promise.all([fetchCategories(), fetchInventory(), fetchInvStats()])
    toast('success', data.message)
    return data
  }

  async function deleteSubcategory(category, name) {
    const { data } = await http.delete('/subcategories', { data: { category, name } })
    await Promise.all([fetchCategories(), fetchInventory(), fetchInvStats()])
    toast('success', data.message)
    return data
  }

  // ── SERVICE CATEGORIES ─────────────────────────────────────────────────────
  const serviceCategories = ref([])
  const serviceCategoriesLoading = ref(false)

  async function fetchServiceCategories() {
    serviceCategoriesLoading.value = true
    try {
      const { data } = await http.get('/service-categories')
      serviceCategories.value = Array.isArray(data) ? data : []
      return serviceCategories.value
    } catch (err) {
      console.error('Failed to fetch service categories:', err)
      return []
    } finally {
      serviceCategoriesLoading.value = false
    }
  }

  async function createServiceCategory(name) {
    const { data } = await http.post('/service-categories', { category_name: name })
    await fetchServiceCategories()
    toast('success', data.message || 'Service category created')
    return data
  }

  async function renameServiceCategory(oldName, newName) {
    const { data } = await http.put('/service-categories/rename', { old_name: oldName, new_name: newName })
    await Promise.all([fetchServiceCategories(), fetchServices()])
    toast('success', data.message)
    return data
  }

  async function mergeServiceCategories(sourceCategory, targetCategory) {
    const { data } = await http.post('/service-categories/merge', { source_category: sourceCategory, target_category: targetCategory })
    await Promise.all([fetchServiceCategories(), fetchServices()])
    toast('success', data.message)
    return data
  }

  async function deleteServiceCategory(categoryName, reassignTo = 'General') {
    const { data } = await http.delete('/service-categories', { data: { category_name: categoryName, reassign_to: reassignTo } })
    await Promise.all([fetchServiceCategories(), fetchServices()])
    toast('success', data.message)
    return data
  }

  // Toast notifications with configurable timeout, deduplication & automatic error sanitization
  function toast(type = 'success', msg = '', duration = null) {
    let cleanMsg = msg
    if (typeof msg !== 'string' || type === 'error') {
      cleanMsg = getErrorMessage(msg, type === 'error' ? 'Something went wrong. Please try again.' : 'Done.')
    }
    cleanMsg = String(cleanMsg || (type === 'error' ? 'Something went wrong. Please try again.' : 'Done.')).trim()
    // Prevent duplicate stacked toasts with the exact same text
    if (toasts.value.some(t => t.type === type && t.msg === cleanMsg)) return null
    const id = Date.now() + Math.random()
    const timeoutMs = duration || (type === 'error' ? 5500 : type === 'warning' ? 4500 : 3500)
    toasts.value.push({ id, type, msg: cleanMsg })
    setTimeout(() => {
      dismissToast(id)
    }, timeoutMs)
    return id
  }

  function dismissToast(id) {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  function showConfirm(cfg) {
    const { onConfirm, ...rest } = cfg
    confirmCallback.value = onConfirm   // store function separately — safe from Vue wrapping
    confirm.value = rest
  }
  function hideConfirm() { confirm.value = null; confirmCallback.value = null }


  // Roles & Permissions
  const roles = ref([])
  const rolesLoading = ref(false)
  const roleModules = ref([])

  async function fetchRoles() {
    rolesLoading.value = true
    try {
      const { data } = await http.get('/roles')
      roles.value = data
      return data
    } catch (err) {
      console.error('fetchRoles error:', err)
      toast('error', 'Failed to load roles.')
      return []
    } finally {
      rolesLoading.value = false
    }
  }

  async function fetchRoleModules() {
    try {
      const { data } = await http.get('/roles/modules')
      roleModules.value = data
      return data
    } catch (err) {
      console.error('fetchRoleModules error:', err)
      return []
    }
  }

  async function createRole(payload) {
    try {
      const { data } = await http.post('/roles', payload)
      toast('success', data.message || 'Role created successfully.')
      await fetchRoles()
      return data.role
    } catch (err) {
      toast('error', err)
      throw err
    }
  }

  async function updateRole(id, payload) {
    try {
      const { data } = await http.put(`/roles/${id}`, payload)
      toast('success', data.message || 'Role updated successfully.')
      await fetchRoles()
      return data.role
    } catch (err) {
      toast('error', err)
      throw err
    }
  }

  async function deleteRole(id, reassignTo = null) {
    try {
      const url = reassignTo ? `/roles/${id}?reassign_to=${encodeURIComponent(reassignTo)}` : `/roles/${id}`
      const { data } = await http.delete(url)
      toast('success', data.message || 'Role deleted successfully.')
      await fetchRoles()
      return data
    } catch (err) {
      toast('error', err)
      throw err
    }
  }

  //init
  async function init() {
    await Promise.all([fetchDashStats(), fetchDevicesInShop(), fetchTechnicians(), fetchServices(), fetchCustomers()])
  }


  // ── RETURN ─────────────────────────────────────────────────────────────────

  return {
    // state
    orders, inventory, services, customers, rawCustomers, staff, settings, stockBatches, stockBatchesLoading,
    revenueHidden, stockValueHidden, hideMoney, technicians, devicesStats,
    orderSearch, orderTime, orderFromDate, orderToDate, orderStatus, orderType, orderPay,
    invSearch, invCat, invSubcat, invStock, invDevice, custSearch,
    ordersLoading, invLoading, invFullyLoaded, customersLoading, devicesLoading, ordersMeta, invMeta, devicesMeta, dashStats, invStats, orderFilterStats,
    posOpen, posLoading, posData,
    payOpen, payLoading, payAmount, payMethod, payNote, payOrderId,
    confirm, confirmCallback, toasts, payPeriod, notes,
    messages, purchases, expenses, activityLog,
    roles, rolesLoading, roleModules,
    // computed
    liveOrders, netRevenue, activeTickets, devicesInShop, invAlerts,
    filteredOrders, pendingCount, readyCount, unpaidBalance,
    invDevices, filteredInventory, totalStockValue, lowStockCount, outOfStockCount,
    filteredCustomers, totalOutstanding, returningCount,
    devicesInShopList,
    plOrders, totalRevenue, totalCost, totalProfit, profitMargin,
    staffPayroll, totalPayroll,
    debtOrders, totalDebt,
    jobQueueList, jobPriority,
    warranties,
    totalExpenses, totalPurchased,
    // actions
    saveSettings, toggleHideMoney,
    init, fetchOrders, fetchExpenses, fetchInventory, fetchAllInventory, fetchDashStats, fetchInvStats, fetchDevicesInShop, fetchServices, fetchUsers, fetchCustomers, createCustomer,
    updateServiceDefinition,
    addServicePriceRule, updateServicePriceRule, deleteServicePriceRule, lookupServicePrice,
    toast, dismissToast, updateOrder, addActivity,
    addMessage, addPurchase, addExpense, deleteExpense,
    moveJobUp, moveJobDown,
    openPos, openPosForEdit, editingOrderId, editingOrderStatus, closePos, addProductToPos, submitPos, blankRepair, freshPos,
    openPayment, submitPayment,
    voidOrder, reloadOrder, assignTechnician, completeWithPart, completeNoPart,
    voidService, voidItem, requestVoid, returnService, reworkService, returnItem, markItemCollected, unmarkItemCollected, markAllCollected, unmarkAllCollected, deletePayment, resetOrderPayments, linkPayment, editOrder, requestEditOrder,
    markItemPaid, updateServiceDiscount, updateItemDiscount, updateOrderDiscount,
    addInventoryItem, updateInventoryItem, deleteInventoryItem, fetchStockBatches, updateStockBatch, deleteStockBatch, rollbackStockBatch, previewStockBatch, batchImportInventory, batchDeleteInventory, batchUpdateInventory,
    categories, categoriesLoading, fetchCategories, createCategory, addSubcategory, renameCategory, mergeCategories, deleteCategory, renameSubcategory, deleteSubcategory,
    serviceCategories, serviceCategoriesLoading, fetchServiceCategories, createServiceCategory, renameServiceCategory, mergeServiceCategories, deleteServiceCategory,
    fetchRoles, fetchRoleModules, fetchModuleCatalog: fetchRoleModules, createRole, updateRole, deleteRole,
    showConfirm, hideConfirm, fetchTechnicians, fetchActivityLogs,
    // helpers
    money, formatMoney, shortMoney, timeAgo, stockStatus, statusLabel, typeLabel,
  }
})
