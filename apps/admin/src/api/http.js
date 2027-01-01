/**
 * Phase 1/Offline API Adapter (replaces Laravel axios calls for safe offline testing).
 * If apps/admin/src/api/localSnapshot.json exists (exported read-only via scripts/export-snapshot.mjs),
 * it automatically loads your real Firebase data into local memory with ZERO writes to live Firebase!
 */

const _snapModules = import.meta.glob('./localSnapshot.json', { eager: true })
const _snap = Object.values(_snapModules)[0]?.default || Object.values(_snapModules)[0] || null

const MOCK_USERS = (_snap?.users?.length ? _snap.users.map((u, idx) => ({
  ...u,
  permissions: u.permissions || (['ceo', 'admin'].includes(u.role) ? {
    dashboard: { view: true, write: true, sidebar: true },
    pos: { view: true, write: true, sidebar: true },
    orders: { view: true, write: true, sidebar: true },
    devices: { view: true, write: true, sidebar: true },
    store: { view: true, write: true, sidebar: true },
    customers: { view: true, write: true, sidebar: true },
    performance: { view: true, write: true, sidebar: true },
    payroll: { view: true, write: true, sidebar: true },
    debt_analysis: { view: true, write: true, sidebar: true },
    roles: { view: true, write: true, sidebar: true },
    users: { view: true, write: true, sidebar: true },
    messages: { view: true, write: true, sidebar: true },
    stock_purchases: { view: true, write: true, sidebar: true },
    service_prices: { view: true, write: true, sidebar: true },
    expenses: { view: true, write: true, sidebar: true },
    warranties: { view: true, write: true, sidebar: true },
    settings: { view: true, write: true, sidebar: true },
    payments: { view: true, write: true, sidebar: true },
    activity_log: { view: true, write: true, sidebar: true },
    part_usage: { view: true, write: true, sidebar: true },
    service_warranty: { view: true, write: true, sidebar: true },
    spoilt_parts: { view: true, write: true, sidebar: true },
    pending_approvals: { view: true, write: true, sidebar: true },
  } : { dashboard: { view: true, write: true, sidebar: true } }),
})).sort((a, b) => (a.role === 'ceo' ? -1 : b.role === 'ceo' ? 1 : a.role === 'admin' ? -1 : b.role === 'admin' ? 1 : 0)) : [
  {
    id: 1,
    name: 'Farouk Admin',
    email: 'admin@farouktechworld.com',
    phone: '08030001100',
    role: 'ceo',
    status: 'active',
    is_technician: true,
    permissions: {
      dashboard: { view: true, write: true, sidebar: true },
      pos: { view: true, write: true, sidebar: true },
      orders: { view: true, write: true, sidebar: true },
      devices: { view: true, write: true, sidebar: true },
      store: { view: true, write: true, sidebar: true },
      customers: { view: true, write: true, sidebar: true },
      performance: { view: true, write: true, sidebar: true },
      payroll: { view: true, write: true, sidebar: true },
      debt_analysis: { view: true, write: true, sidebar: true },
      roles: { view: true, write: true, sidebar: true },
      users: { view: true, write: true, sidebar: true },
      messages: { view: true, write: true, sidebar: true },
      stock_purchases: { view: true, write: true, sidebar: true },
      service_prices: { view: true, write: true, sidebar: true },
      expenses: { view: true, write: true, sidebar: true },
      warranties: { view: true, write: true, sidebar: true },
      settings: { view: true, write: true, sidebar: true },
      payments: { view: true, write: true, sidebar: true },
      activity_log: { view: true, write: true, sidebar: true },
      part_usage: { view: true, write: true, sidebar: true },
      service_warranty: { view: true, write: true, sidebar: true },
      spoilt_parts: { view: true, write: true, sidebar: true },
      pending_approvals: { view: true, write: true, sidebar: true },
    },
  },
  {
    id: 2,
    name: 'Aisha Bello (Secretary)',
    email: 'secretary@farouktechworld.com',
    phone: '08051112233',
    role: 'secretary',
    status: 'active',
    is_technician: false,
    permissions: {
      dashboard: { view: true, write: true, sidebar: true },
      pos: { view: true, write: true, sidebar: true },
      orders: { view: true, write: true, sidebar: true },
      customers: { view: true, write: true, sidebar: true },
      warranties: { view: true, write: true, sidebar: true },
      messages: { view: true, write: true, sidebar: true },
    },
  },
  {
    id: 3,
    name: 'Tunde Adewale (Technician)',
    email: 'tech@farouktechworld.com',
    phone: '08062223344',
    role: 'technician',
    status: 'active',
    is_technician: true,
    permissions: {
      dashboard: { view: true, write: true, sidebar: true },
    },
  },
])

const MOCK_SERVICES = _snap?.services?.length ? _snap.services.map(s => ({
  ...s,
  warranty_days: s.warranty_days ?? 0,
})) : [
  { id: 1, name: 'Screen Replacement', category: 'Display', base_price: 35000, duration: '45 mins', price_rules: [{ id: 1, model_pattern: 'iPhone 14', price: 65000 }] },
  { id: 2, name: 'Battery Replacement', category: 'Power', base_price: 15000, duration: '30 mins', price_rules: [] },
  { id: 3, name: 'Charging Port Repair', category: 'Hardware', base_price: 18000, duration: '45 mins', price_rules: [] },
  { id: 4, name: 'Water Damage Treatment', category: 'Board', base_price: 40000, duration: '24 hrs', price_rules: [] },
  { id: 5, name: 'Software Unlocking & Flashing', category: 'Software', base_price: 12000, duration: '1 hr', price_rules: [] },
]

const MOCK_INVENTORY = _snap?.inventory?.length ? [..._snap.inventory] : [
  { id: 1, name: 'iPhone 14 Pro OLED Screen', sku: 'SCR-IP14P', category: 'Screens', device_model: 'iPhone 14 Pro', quantity: 8, min_stock: 3, cost_price: 52000, selling_price: 75000, type: 'part' },
  { id: 2, name: 'Samsung S23 Charging Flex', sku: 'CHG-SS23', category: 'Charging Ports', device_model: 'Samsung Galaxy S23', quantity: 14, min_stock: 5, cost_price: 6500, selling_price: 15000, type: 'part' },
  { id: 3, name: 'iPhone 13 Original Battery', sku: 'BAT-IP13', category: 'Batteries', device_model: 'iPhone 13', quantity: 2, min_stock: 4, cost_price: 12000, selling_price: 22000, type: 'part' },
  { id: 4, name: '20W USB-C Fast Charger', sku: 'ACC-20W', category: 'Accessories', device_model: 'Universal', quantity: 25, min_stock: 5, cost_price: 5000, selling_price: 9500, type: 'product' },
]

const MOCK_CUSTOMERS = _snap?.customers?.length ? [..._snap.customers] : [
  { id: 1, name: 'Aminu Bello', phone: '08031234567', email: 'aminu@gmail.com', total_orders: 3, total_spent: 115000, balance: 25000 },
  { id: 2, name: 'Chioma Okafor', phone: '07055678901', email: 'chioma@gmail.com', total_orders: 1, total_spent: 18000, balance: 0 },
  { id: 3, name: 'Ibrahim Musa', phone: '08167890123', email: 'ibrahim@gmail.com', total_orders: 2, total_spent: 85000, balance: 0 },
]

const MOCK_ORDERS = _snap?.orders?.length ? [..._snap.orders] : [
  {
    id: 1,
    ticket_id: 'FTW-202612-A1B2',
    ticketId: 'FTW-202612-A1B2',
    order_type: 'repair',
    status: 'In Progress',
    payment_status: 'Part Payment',
    paymentStatus: 'Part Payment',
    total_cost: 45000,
    totalCost: 45000,
    amount_paid: 20000,
    amountPaid: 20000,
    balance: 25000,
    discount: 0,
    created_at: new Date().toISOString(),
    customer: MOCK_CUSTOMERS[0],
    worker_name: 'Tunde Adewale (Technician)',
    notes: 'Customer wants device back by Friday',
    items: [
      {
        id: 101,
        type: 'repair',
        device_model: 'iPhone 14 Pro',
        deviceModel: 'iPhone 14 Pro',
        imei: '352809000123456',
        passcode: '1234',
        condition: 'Cracked screen, powers on',
        collected: false,
        services: [
          { id: 201, service: 'Screen Replacement', service_name: 'Screen Replacement', cost: 35000, status: 'In Progress', technician_id: 3, technician_name: 'Tunde Adewale' },
          { id: 202, service: 'Battery Replacement', service_name: 'Battery Replacement', cost: 10000, status: 'Pending', technician_id: 3, technician_name: 'Tunde Adewale' },
        ],
      },
    ],
    payments: [
      { id: 301, amount: 20000, method: 'Transfer', reference: 'TRF-8821', created_at: new Date().toISOString(), recorded_by: 'Farouk Admin' },
    ],
  },
  {
    id: 2,
    ticket_id: 'FTW-202612-C3D4',
    ticketId: 'FTW-202612-C3D4',
    order_type: 'repair',
    status: 'Ready for Pickup',
    payment_status: 'Paid',
    paymentStatus: 'Paid',
    total_cost: 18000,
    totalCost: 18000,
    amount_paid: 18000,
    amountPaid: 18000,
    balance: 0,
    discount: 0,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    customer: MOCK_CUSTOMERS[1],
    worker_name: 'Tunde Adewale (Technician)',
    notes: '',
    items: [
      {
        id: 102,
        type: 'repair',
        device_model: 'Samsung Galaxy S23',
        deviceModel: 'Samsung Galaxy S23',
        imei: '490154203237518',
        passcode: '0000',
        condition: 'Not charging',
        collected: false,
        services: [
          { id: 203, service: 'Charging Port Repair', service_name: 'Charging Port Repair', cost: 18000, status: 'Completed', technician_id: 3, technician_name: 'Tunde Adewale' },
        ],
      },
    ],
    payments: [
      { id: 302, amount: 18000, method: 'Cash', reference: 'CSH-1092', created_at: new Date(Date.now() - 86400000).toISOString(), recorded_by: 'Aisha Bello' },
    ],
  },
]

const MOCK_ROLES = [
  { id: 1, slug: 'ceo', name: 'CEO / Owner', is_system: true, has_sidebar: true, users_count: 1, permissions: MOCK_USERS[0].permissions },
  { id: 2, slug: 'admin', name: 'Administrator', is_system: true, has_sidebar: true, users_count: 0, permissions: MOCK_USERS[0].permissions },
  { id: 3, slug: 'secretary', name: 'Front Desk / Secretary', is_system: true, has_sidebar: true, users_count: 1, permissions: MOCK_USERS[1].permissions },
  { id: 4, slug: 'technician', name: 'Technician', is_system: true, has_sidebar: false, users_count: 1, permissions: MOCK_USERS[2].permissions },
]

const MOCK_PARTS_USED = _snap?.partsUsed?.length ? [..._snap.partsUsed] : []
const MOCK_SPOILT_PARTS = []
const MOCK_JUSTIFICATIONS = []
const MOCK_EDIT_REQUESTS = []
const MOCK_STOCK_BATCHES = []
const MOCK_SAVED_CATEGORIES = new Map() // category_name -> Set(subcategories)
function getCurrentUser() {
  try {
    const raw = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('ftw_user') : null
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

function buildPartsIndex() {
  const bySvc = new Map()
  const byItem = new Map()
  for (const p of MOCK_PARTS_USED) {
    const normalized = { ...p, qty: p.qty ?? p.quantity ?? 1, part_type: p.part_type || 'used' }
    if (p.order_service_id) {
      const k = String(p.order_service_id)
      if (!bySvc.has(k)) bySvc.set(k, [])
      bySvc.get(k).push(normalized)
    }
    if (p.order_item_id) {
      const k = String(p.order_item_id)
      if (!byItem.has(k)) byItem.set(k, [])
      byItem.get(k).push(normalized)
    }
  }
  return { bySvc, byItem }
}

function normalizePath(url) {
  return String(url || '').split('?')[0].replace(/^\/+/, '/')
}

// Hydrate technician_id & technician object on v1 orders from MOCK_USERS by name
const _userByNormName = new Map()
for (const u of MOCK_USERS) {
  const n = String(u.name || '').trim().toLowerCase()
  if (n) _userByNormName.set(n, u)
}
function findMockUserByName(name) {
  const n = String(name || '').trim().toLowerCase()
  if (!n) return null
  if (_userByNormName.has(n)) return _userByNormName.get(n)
  for (const [k, u] of _userByNormName.entries()) {
    if (k.includes(n) || n.includes(k)) return u
  }
  return null
}
for (const o of MOCK_ORDERS) {
  for (const item of o.items || []) {
    for (const s of item.services || []) {
      const rawName = String(s.technician_name || s.worker || '').trim()
      const matched = (s.technician_id ? MOCK_USERS.find(u => String(u.id) === String(s.technician_id)) : null) || findMockUserByName(rawName)
      if (matched) {
        s.technician_id = matched.id
        s.technician_name = matched.name
        s.technician = { id: matched.id, name: matched.name }
      } else if (rawName) {
        s.technician_name = rawName
        s.technician = { id: s.technician_id || null, name: rawName }
      }
    }
  }
}

const MOCK_ACTIVITY_LOGS = _snap?.activityLogs?.length ? [..._snap.activityLogs] : []

function paginateArr(list, params = {}) {
  const page = Math.max(1, Number(params.page) || 1)
  const perPage = Math.max(1, Number(params.per_page) || 50)
  const start = (page - 1) * perPage
  return {
    data: list.slice(start, start + perPage),
    total: list.length,
    current_page: page,
    last_page: Math.max(1, Math.ceil(list.length / perPage)),
    per_page: perPage,
  }
}

function calcOrderStats(orders) {
  let netRevenue = 0, activeTickets = 0, devicesInShop = 0, pendingCount = 0, inProgressCount = 0, readyCount = 0, completedCount = 0, collectedCount = 0, unpaidBalance = 0
  const repairCounts = new Map()
  const sellerMap = new Map()

  const now = new Date()
  const dayOfWeekIso = now.getDay() === 0 ? 7 : now.getDay() // 1=Mon .. 7=Sun
  const startOfThisWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (dayOfWeekIso - 1))
  const endOfThisWeek = new Date(startOfThisWeek.getFullYear(), startOfThisWeek.getMonth(), startOfThisWeek.getDate() + 6, 23, 59, 59, 999)
  const startOfLastWeek = new Date(startOfThisWeek.getFullYear(), startOfThisWeek.getMonth(), startOfThisWeek.getDate() - 7)
  const endOfLastWeek = new Date(startOfThisWeek.getFullYear(), startOfThisWeek.getMonth(), startOfThisWeek.getDate() - 1, 23, 59, 59, 999)

  const fmtShortDate = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  const thisWeekBuckets = [0, 0, 0, 0, 0, 0, 0]
  const lastWeekBuckets = [0, 0, 0, 0, 0, 0, 0]

  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const weekCount = Math.ceil(daysInMonth / 7)
  const monthLabels = Array.from({ length: weekCount }, (_, idx) => {
    const startDay = idx * 7 + 1
    const endDay = Math.min((idx + 1) * 7, daysInMonth)
    return `Wk ${idx + 1} (${startDay}-${endDay})`
  })
  const monthBuckets = Array(weekCount).fill(0)

  const yearLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const yearBuckets = Array(12).fill(0)
  const allYearsMap = new Map()

  for (const o of orders) {
    if (String(o.status || '').toLowerCase() === 'void') continue
    const paid = Number(o.amount_paid ?? o.amountPaid) || 0
    netRevenue += paid
    if (!['Paid', 'Voided', 'Void'].includes(o.payment_status || o.paymentStatus)) {
      unpaidBalance += Math.max(0, Number(o.balance) || 0)
    }
    if (o.status === 'Pending') { pendingCount++; activeTickets++ }
    else if (o.status === 'In Progress') { inProgressCount++; activeTickets++ }
    else if (o.status === 'Ready for Pickup') { readyCount++; activeTickets++ }
    else if (o.status === 'Completed') completedCount++
    else if (o.status === 'Collected') collectedCount++

    const dt = o.created_at ? new Date(o.created_at) : null
    if (dt && !Number.isNaN(dt.getTime())) {
      const ts = dt.getTime()
      const isoIdx = (dt.getDay() === 0 ? 7 : dt.getDay()) - 1
      if (ts >= startOfThisWeek.getTime() && ts <= endOfThisWeek.getTime()) {
        thisWeekBuckets[isoIdx] += paid
      } else if (ts >= startOfLastWeek.getTime() && ts <= endOfLastWeek.getTime()) {
        lastWeekBuckets[isoIdx] += paid
      }
      if (dt.getFullYear() === now.getFullYear() && dt.getMonth() === now.getMonth()) {
        const wIdx = Math.min(Math.floor((dt.getDate() - 1) / 7), weekCount - 1)
        monthBuckets[wIdx] += paid
      }
      if (dt.getFullYear() === now.getFullYear()) {
        yearBuckets[dt.getMonth()] += paid
      }
      const yrKey = String(dt.getFullYear())
      allYearsMap.set(yrKey, (allYearsMap.get(yrKey) || 0) + paid)
    }

    for (const item of o.items || []) {
      if (item.voided || item.is_returned) continue
      if (item.type === 'repair') {
        if (!item.collected && o.status !== 'Collected') devicesInShop++
        for (const s of item.services || []) {
          if (String(s.status || '').toLowerCase() === 'void') continue
          const name = String(s.service_name || s.service || '').trim()
          if (name) repairCounts.set(name, (repairCounts.get(name) || 0) + 1)
        }
      } else {
        const pname = String(item.product_name || item.name || item.device_model || '').trim()
        if (!pname) continue
        const netQty = Math.max(0, (Number(item.qty ?? item.quantity) || 1) - (Number(item.returned_qty) || 0))
        if (netQty <= 0) continue
        const unitPrice = Number(item.unit_price ?? item.price) || 0
        const cur = sellerMap.get(pname) || { name: pname, qty: 0, total_val: 0 }
        cur.qty += netQty
        cur.total_val += unitPrice * netQty
        sellerMap.set(pname, cur)
      }
    }
  }

  const allTimeEntries = [...allYearsMap.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  const allTimeLabels = allTimeEntries.map(([y]) => y)
  const allTimeBuckets = allTimeEntries.map(([, v]) => v)

  const velocity = {
    this_week: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      data: thisWeekBuckets,
      total: thisWeekBuckets.reduce((a, b) => a + b, 0),
      range: `${fmtShortDate(startOfThisWeek)} – ${fmtShortDate(endOfThisWeek)}`,
      active_idx: dayOfWeekIso - 1,
    },
    last_week: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      data: lastWeekBuckets,
      total: lastWeekBuckets.reduce((a, b) => a + b, 0),
      range: `${fmtShortDate(startOfLastWeek)} – ${fmtShortDate(endOfLastWeek)}`,
      active_idx: -1,
    },
    this_month: {
      labels: monthLabels,
      data: monthBuckets,
      total: monthBuckets.reduce((a, b) => a + b, 0),
      range: now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
      active_idx: Math.min(Math.floor((now.getDate() - 1) / 7), weekCount - 1),
    },
    this_year: {
      labels: yearLabels,
      data: yearBuckets,
      total: yearBuckets.reduce((a, b) => a + b, 0),
      range: `${now.getFullYear()} Financial Year`,
      active_idx: now.getMonth(),
    },
    all_time: {
      labels: allTimeLabels,
      data: allTimeBuckets,
      total: allTimeBuckets.reduce((a, b) => a + b, 0),
      range: allTimeLabels.length ? `${allTimeLabels[0]} – ${allTimeLabels[allTimeLabels.length - 1]} Lifetime` : 'Lifetime',
      active_idx: allTimeLabels.length - 1,
    },
  }

  const sortedRepairs = [...repairCounts.entries()].sort((a, b) => b[1] - a[1])
  const topRepairs = sortedRepairs.slice(0, 5).map(([name, count]) => ({ name, count }))
  const rareRepairs = [...repairCounts.entries()]
    .filter(([, count]) => count <= 5)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }))

  const allSellers = [...sellerMap.values()]
  const topSellersVolume = [...allSellers].sort((a, b) => b.qty - a.qty).slice(0, 5)
  const topSellersRevenue = [...allSellers].sort((a, b) => b.total_val - a.total_val).slice(0, 5)

  const lowStockWatchlist = MOCK_INVENTORY
    .filter(i => (Number(i.quantity) || 0) <= (Number(i.min_stock) || 5))
    .sort((a, b) => (Number(b.selling_price ?? b.cost_price) || 0) - (Number(a.selling_price ?? a.cost_price) || 0))
    .slice(0, 4)
    .map(i => ({
      name: i.name,
      model: i.device_model || i.model || i.category || '',
      stock: Number(i.quantity) || 0,
      price: Number(i.selling_price ?? i.cost_price) || 0,
    }))

  return {
    total: orders.length,
    netRevenue,
    activeTickets,
    devicesInShop,
    pendingCount,
    inProgressCount,
    readyCount,
    completedCount,
    collectedCount,
    unpaidBalance,
    weekData: thisWeekBuckets,
    velocity,
    topRepairs,
    topSellers: topSellersVolume,
    topSellersVolume,
    topSellersRevenue,
    rareRepairs,
    lowStockWatchlist,
  }
}

function parseLocalDayBound(str, endOfDay = false) {
  const m = String(str || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (m) {
    return endOfDay
      ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 23, 59, 59, 999).getTime()
      : new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0, 0).getTime()
  }
  const d = new Date(str)
  if (Number.isNaN(d.getTime())) return null
  return endOfDay ? d.getTime() + 86399999 : d.getTime()
}

function matchesDateFilter(dateStr, period, fromDate, toDate) {
  const p = String(period || 'all').toLowerCase().trim()
  if ((p === 'all' || p === '') && !fromDate && !toDate) return true
  const ts = new Date(dateStr || 0).getTime()
  if (!ts || Number.isNaN(ts)) return false
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const dayOfWeekIso = now.getDay() === 0 ? 7 : now.getDay() // 1=Mon .. 7=Sun

  if (p === 'today') return ts >= startOfToday
  if (p === 'yesterday') return ts >= startOfToday - 86400000 && ts < startOfToday
  if (p === 'week' || p === 'this_week' || p === 'this week') {
    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (dayOfWeekIso - 1)).getTime()
    return ts >= startOfWeek
  }
  if (p === '7d') return ts >= startOfToday - 7 * 86400000
  if (p === '30d') return ts >= startOfToday - 30 * 86400000
  if (p === 'month' || p === 'this_month' || p === 'this month') {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
    return ts >= startOfMonth
  }
  if (p === 'last_month' || p === 'last month') {
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime()
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
    return ts >= startOfLastMonth && ts < startOfThisMonth
  }
  if (p === 'year' || p === 'this_year' || p === 'this year') {
    const startOfYear = new Date(now.getFullYear(), 0, 1).getTime()
    return ts >= startOfYear
  }
  if (fromDate) {
    const f = parseLocalDayBound(fromDate, false)
    if (f !== null && ts < f) return false
  }
  if (toDate) {
    const t = parseLocalDayBound(toDate, true)
    if (t !== null && ts > t) return false
  }
  return true
}

function filterMockOrders(params = {}) {
  let list = MOCK_ORDERS
  if (params.search) {
    const q = String(params.search).toLowerCase()
    list = list.filter(o =>
      String(o.ticket_id || o.id).toLowerCase().includes(q) ||
      String(o.customer?.name || '').toLowerCase().includes(q) ||
      String(o.customer?.phone || '').toLowerCase().includes(q) ||
      (o.items || []).some(i => String(i.device_model || i.deviceModel || '').toLowerCase().includes(q))
    )
  }
  if (params.status && params.status !== 'all') {
    const map = { ready: 'Ready for Pickup', in_progress: 'In Progress', collected: 'Collected', completed: 'Completed', pending: 'Pending', void: 'Void' }
    const target = map[params.status] || params.status
    list = list.filter(o => o.status === target || String(o.status || '').toLowerCase() === String(params.status).toLowerCase())
  }
  if (params.pay && params.pay !== 'all') {
    const pmap = { paid: 'Paid', part: 'Part Payment', unpaid: 'Unpaid' }
    const target = pmap[params.pay] || params.pay
    list = list.filter(o => (o.payment_status || o.paymentStatus) === target)
  }
  if (params.type && params.type !== 'all') {
    const t = String(params.type).toLowerCase()
    list = list.filter(o => {
      const ot = String(o.order_type || '').toLowerCase()
      if (t === 'product') return ot === 'product' || ot === 'store_sale' || ot === 'sale'
      return ot === t
    })
  }
  if ((params.time && params.time !== 'all') || params.from_date || params.to_date) {
    list = list.filter(o => matchesDateFilter(o.created_at, params.time, params.from_date, params.to_date))
  }
  return list
}

function filterMockPayments(params = {}) {
  let all = MOCK_ORDERS.flatMap(o =>
    (o.payments || []).map(p => ({
      ...p,
      order_id: p.order_id || o.ticket_id,
      ticket_id: o.ticket_id,
      customer_name: o.customer?.name || 'Customer',
      order: p.order || { id: o.ticket_id, ticket_id: o.ticket_id, customer_name: o.customer?.name || 'Customer', customer_phone: o.customer?.phone || '' },
    }))
  )
  if (params.search) {
    const q = String(params.search).toLowerCase()
    all = all.filter(p =>
      String(p.ticket_id || '').toLowerCase().includes(q) ||
      String(p.customer_name || '').toLowerCase().includes(q) ||
      String(p.sender_name || '').toLowerCase().includes(q) ||
      String(p.note || '').toLowerCase().includes(q) ||
      String(p.transaction_reference || '').toLowerCase().includes(q) ||
      String(p.method || '').toLowerCase().includes(q)
    )
  }
  if ((params.period && params.period !== 'all') || params.from_date || params.to_date) {
    all = all.filter(p => matchesDateFilter(p.created_at, params.period, params.from_date, params.to_date))
  }
  if (params.gateway && params.gateway !== 'All' && params.gateway !== 'all') {
    const g = String(params.gateway).toLowerCase()
    all = all.filter(p =>
      String(p.method || '').toLowerCase().includes(g) ||
      String(p.gateway || '').toLowerCase().includes(g)
    )
  }
  if (params.unlinked === '1' || params.unlinked === 1) {
    all = all.filter(p => !p.order_id)
  } else if (params.unlinked === '0' || params.unlinked === 0) {
    all = all.filter(p => Boolean(p.order_id))
  }
  if (params.min_amount) {
    const min = Number(params.min_amount) || 0
    all = all.filter(p => (Number(p.amount) || 0) >= min)
  }
  const sortBy = params.sort_by || 'date_desc'
  all.sort((a, b) => {
    if (sortBy === 'date_asc') return new Date(a.created_at || 0) - new Date(b.created_at || 0)
    if (sortBy === 'amount_desc') return (Number(b.amount) || 0) - (Number(a.amount) || 0)
    if (sortBy === 'amount_asc') return (Number(a.amount) || 0) - (Number(b.amount) || 0)
    return new Date(b.created_at || 0) - new Date(a.created_at || 0)
  })
  return all
}

function resolveMockGet(url, config = {}) {
  const path = normalizePath(url)

  if (path === '/auth/me') {
    if (sessionStorage.getItem('ftw_logged_out') === '1') {
      throw apiError(401, 'Your session has expired. Please sign in again.')
    }
    if (sessionStorage.getItem('ftw_session_v') === '2') {
      const cached = sessionStorage.getItem('ftw_user')
      if (cached) return JSON.parse(cached)
    }
    throw apiError(401, 'Please sign in to continue.')
  }
  if (path === '/orders/stats') {
    return calcOrderStats(filterMockOrders(config?.params || {}))
  }
  if (path === '/orders/devices-in-shop') {
    const params = config?.params || {}
    const statusMap = {
      'Ready for Pickup': 'ready',
      'In Progress': 'in_progress',
      'Collected': 'collected',
      'Completed': 'ready',
      'Pending': 'in_progress',
    }
    const allDevices = []
    for (const o of MOCK_ORDERS) {
      if (o.status === 'Void') continue
      for (const item of o.items || []) {
        if (item.type !== 'repair' || item.voided) continue
        const st = item.collected ? 'collected' : (statusMap[o.status] || 'in_progress')
        const worker = (item.services || []).find(s => s.technician_name)?.technician_name || o.worker_name || ''
        allDevices.push({
          orderId: o.ticket_id || o.id,
          device: item.device_model || item.deviceModel || 'Device',
          customer: o.customer?.name || 'Walk-in Customer',
          phone: o.customer?.phone || '',
          imei: item.imei || '',
          status: st,
          worker,
          date: o.created_at ? new Date(o.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '',
        })
      }
    }
    const stats = {
      total: allDevices.filter(d => d.status !== 'collected').length,
      total_repaired: allDevices.filter(d => d.status === 'ready' || d.status === 'collected').length,
      in_progress: allDevices.filter(d => d.status === 'in_progress').length,
      ready: allDevices.filter(d => d.status === 'ready').length,
      collected: allDevices.filter(d => d.status === 'collected').length,
    }
    let filtered = allDevices
    if (params.status && params.status !== 'all') {
      filtered = filtered.filter(d => d.status === params.status)
    }
    if (params.search) {
      const q = String(params.search).toLowerCase()
      filtered = filtered.filter(d =>
        d.orderId.toLowerCase().includes(q) ||
        d.device.toLowerCase().includes(q) ||
        d.customer.toLowerCase().includes(q) ||
        d.phone.toLowerCase().includes(q) ||
        d.imei.toLowerCase().includes(q)
      )
    }
    return { ...paginateArr(filtered, params), stats }
  }
  if (path === '/orders') {
    const filtered = filterMockOrders(config?.params || {})
    return { ...paginateArr(filtered, config?.params || {}), stats: calcOrderStats(filtered) }
  }
  if (path.startsWith('/orders/')) {
    const id = path.split('/')[2]
    const order = MOCK_ORDERS.find(o => o.ticket_id === id || String(o.id) === id) || MOCK_ORDERS[0]
    if (!order) return null
    const { bySvc, byItem } = buildPartsIndex()
    return {
      ...order,
      items: (order.items || []).map(item => {
        const itemParts = []
        const seenPartIds = new Set()
        for (const p of byItem.get(String(item.id)) || []) {
          if (!seenPartIds.has(String(p.id))) { seenPartIds.add(String(p.id)); itemParts.push(p) }
        }
        for (const s of item.services || []) {
          for (const p of bySvc.get(String(s.id)) || []) {
            if (!seenPartIds.has(String(p.id))) { seenPartIds.add(String(p.id)); itemParts.push(p) }
          }
        }
        const itemJusts = MOCK_JUSTIFICATIONS.filter(j =>
          String(j.order_item_id) === String(item.id) ||
          (item.services || []).some(s => String(s.id) === String(j.order_service_id))
        )
        return {
          ...item,
          parts_used: itemParts.map(p => ({
            ...p,
            inventory: { name: p.part_name, model: p.model || '' },
            recorder: { name: p.worker || 'Staff' },
            unit_cost_price: p.cost_price || p.unit_price || 0,
          })),
          no_part_justifications: itemJusts.map(j => ({
            ...j,
            requester: j.requester || { name: j.requester_name || 'Technician' },
          })),
        }
      }),
    }
  }
  if (path.startsWith('/track/')) {
    const id = decodeURIComponent(path.split('/')[2] || '')
    const found = MOCK_ORDERS.find(o => o.ticket_id.toLowerCase() === id.toLowerCase())
    return found || MOCK_ORDERS[0]
  }
  if (path === '/inventory/stats') {
    const params = config?.params || {}
    let list = MOCK_INVENTORY
    if (params.search) {
      const q = String(params.search).toLowerCase()
      list = list.filter(i => String(i.name || '').toLowerCase().includes(q) || String(i.category || '').toLowerCase().includes(q) || String(i.device_model || '').toLowerCase().includes(q))
    }
    if (params.type && params.type !== 'all') {
      list = list.filter(i => i.category === params.type || i.type === params.type)
    }
    if (params.device && params.device !== 'all') {
      const dq = String(params.device).toLowerCase()
      list = list.filter(i => String(i.device_model || i.model || '').toLowerCase().includes(dq))
    }
    if (params.stock === 'low') list = list.filter(i => (Number(i.quantity) || 0) > 0 && (Number(i.quantity) || 0) <= (Number(i.min_stock) || 3))
    else if (params.stock === 'out') list = list.filter(i => (Number(i.quantity) || 0) <= 0)
    else if (params.stock === 'ok' || params.stock === 'in_stock') list = list.filter(i => (Number(i.quantity) || 0) > (Number(i.min_stock) || 3))
    let total_stock = 0, cost_value = 0, selling_value = 0, low_stock = 0, out_of_stock = 0
    for (const i of list) {
      const qty = Number(i.quantity) || 0
      const min = Number(i.min_stock) || 3
      total_stock += qty
      cost_value += qty * (Number(i.cost_price) || 0)
      selling_value += qty * (Number(i.selling_price) || 0)
      if (qty <= 0) out_of_stock += 1
      else if (qty <= min) low_stock += 1
    }
    const categories = [...new Set(MOCK_INVENTORY.map(i => i.category).filter(Boolean))].sort()
    return { total_skus: list.length, total_stock, cost_value, selling_value, low_stock, out_of_stock, categories }
  }
  if (path === '/inventory/public/categories') {
    return [...new Set(MOCK_INVENTORY.map(i => i.category).filter(Boolean))].sort()
  }
  if (path === '/categories') {
    const map = new Map()
    const ensure = (cat) => {
      if (!map.has(cat)) {
        map.set(cat, { category_name: cat, total_skus: 0, total_stock: 0, total_units: 0, total_value: 0, low_stock_skus: 0, _subMap: new Map() })
      }
      return map.get(cat)
    }
    for (const [cat, subSet] of MOCK_SAVED_CATEGORIES.entries()) {
      const cur = ensure(cat)
      for (const s of subSet) {
        if (!cur._subMap.has(s)) cur._subMap.set(s, { name: s, total_skus: 0, total_stock: 0 })
      }
    }
    for (const i of MOCK_INVENTORY) {
      const cat = i.category || 'Uncategorized'
      const sub = String(i.subcategory || '').trim()
      const cur = ensure(cat)
      const qty = Number(i.quantity) || 0
      cur.total_skus += 1
      cur.total_stock += qty
      cur.total_units += qty
      cur.total_value += qty * (Number(i.selling_price) || 0)
      if (sub) {
        const se = cur._subMap.get(sub) || { name: sub, total_skus: 0, total_stock: 0 }
        se.total_skus += 1
        se.total_stock += qty
        cur._subMap.set(sub, se)
      }
    }
    const categories = [...map.values()]
      .map(({ _subMap, ...rest }) => ({
        ...rest,
        subcategories: [..._subMap.values()].sort((a, b) => a.name.localeCompare(b.name)),
      }))
      .sort((a, b) => a.category_name.localeCompare(b.category_name))
    return { categories }
  }
  if (path === '/inventory/public' || path === '/inventory') {
    const params = config?.params || {}
    let list = MOCK_INVENTORY.map(i => ({ ...i, subcategory: String(i.subcategory || '').trim(), low_stock_threshold: i.min_stock || 3, model: i.device_model }))
    if (params.search) {
      const q = String(params.search).toLowerCase()
      list = list.filter(i =>
        String(i.name || '').toLowerCase().includes(q) ||
        String(i.category || '').toLowerCase().includes(q) ||
        String(i.subcategory || '').toLowerCase().includes(q) ||
        String(i.model || '').toLowerCase().includes(q)
      )
    }
    if (params.type && params.type !== 'all') {
      list = list.filter(i => i.category === params.type || i.type === params.type)
    }
    if (params.subcategory && params.subcategory !== 'all') {
      const subFilter = String(params.subcategory).trim()
      if (subFilter === '__none__') {
        list = list.filter(i => !String(i.subcategory || '').trim())
      } else {
        list = list.filter(i => String(i.subcategory || '').trim().toLowerCase() === subFilter.toLowerCase())
      }
    }
    if (params.device && params.device !== 'all') {
      const dq = String(params.device).toLowerCase()
      list = list.filter(i => String(i.model || '').toLowerCase().includes(dq))
    }
    if (params.stock === 'low') list = list.filter(i => (Number(i.quantity) || 0) > 0 && (Number(i.quantity) || 0) <= i.low_stock_threshold)
    else if (params.stock === 'out') list = list.filter(i => (Number(i.quantity) || 0) <= 0)
    else if (params.stock === 'ok' || params.stock === 'in_stock') list = list.filter(i => (Number(i.quantity) || 0) > i.low_stock_threshold)
    if (params.all === '1') return list
    return paginateArr(list, { page: params.page, per_page: params.per_page || 30 })
  }
  if (path === '/inventory/factory-defects') {
    return MOCK_SPOILT_PARTS.filter(s => s.type === 'factory_defect')
  }
  if (path.startsWith('/inventory/')) {
    const id = Number(path.split('/')[2])
    return MOCK_INVENTORY.find(i => i.id === id) || MOCK_INVENTORY[0]
  }
  if (path === '/services/public' || path === '/services') {
    return MOCK_SERVICES
  }
  if (path === '/service-categories') {
    return ['Display', 'Power', 'Hardware', 'Board', 'Software']
  }
  if (path === '/services/price-lookup') {
    return { price: 35000 }
  }
  if (path === '/customers') {
    return MOCK_CUSTOMERS.map(c => ({
      ...c,
      orders: c.orders_count ?? c.total_orders ?? 0,
      order_count: c.orders_count ?? c.total_orders ?? 0,
      spent: c.total_spent ?? 0,
      lastVisit: c.last_visit ? new Date(c.last_visit).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '',
      returning: (c.orders_count ?? c.total_orders ?? 0) > 1,
    }))
  }
  if (path.startsWith('/customers/')) {
    const id = decodeURIComponent(path.split('/')[2] || '')
    const cust = MOCK_CUSTOMERS.find(c => String(c.id) === id || c.phone === id) || MOCK_CUSTOMERS[0]
    const custPhone = String(cust?.phone || id || '').trim()
    const custName = String(cust?.name || '').trim().toLowerCase()
    const custOrders = MOCK_ORDERS.filter(o =>
      (custPhone && String(o.customer?.phone || '').trim() === custPhone) ||
      (custName && String(o.customer?.name || '').trim().toLowerCase() === custName)
    )
    return { ...cust, orders: custOrders }
  }
  if (path === '/users') return MOCK_USERS
  if (path === '/technicians') return MOCK_USERS.filter(u => u.is_technician || u.role === 'technician')
  if (path.startsWith('/users/') && path.endsWith('/jobs')) {
    const uid = path.split('/')[2]
    const user = MOCK_USERS.find(u => String(u.id) === String(uid))
    const uName = String(user?.name || '').trim().toLowerCase()
    const params = config?.params || {}
    const now = new Date()
    const thisMonth = now.getMonth()
    const thisYear = now.getFullYear()
    const allJobs = []
    let jobsThisMonth = 0, completedJobs = 0, inProgressJobs = 0

    for (const o of MOCK_ORDERS) {
      if (o.status === 'Void') continue
      const isClosed = o.status === 'Collected' || o.status === 'Completed'
      for (const item of o.items || []) {
        if (item.type !== 'repair' || item.voided) continue
        for (const s of item.services || []) {
          if (['Void', 'Voided'].includes(s.status)) continue
          const matchById = user && s.technician_id && String(s.technician_id) === String(user.id)
          const w = String(s.technician_name || s.worker || '').trim().toLowerCase()
          const matchByName = uName && w && (w === uName || w.includes(uName) || uName.includes(w))
          if (!matchById && !matchByName) continue
          const status = (s.status === 'Completed' || s.status === 'Done' || item.collected || isClosed) ? 'Completed' : (s.status || 'In Progress')
          if (status === 'Completed') {
            completedJobs++
            const dt = new Date(s.completed_at || o.created_at || 0)
            if (dt.getMonth() === thisMonth && dt.getFullYear() === thisYear) jobsThisMonth++
          } else {
            inProgressJobs++
          }
          allJobs.push({
            service_id: s.id,
            service_name: s.service_name || s.service || 'Repair Service',
            service_status: status,
            ticket_id: o.ticket_id,
            device_model: item.device_model || item.deviceModel || 'Device',
            device_color: item.device_color || '',
            created_at: s.completed_at || o.created_at,
          })
        }
      }
    }
    const pageRes = paginateArr(allJobs, { page: params.page || 1, per_page: params.per_page || 15 })
    return {
      jobs: pageRes.data,
      meta: { current_page: pageRes.current_page, last_page: pageRes.last_page, total: pageRes.total, per_page: pageRes.per_page },
      stats: { jobs_this_month: jobsThisMonth, completed_jobs: completedJobs, total_jobs: allJobs.length, in_progress: inProgressJobs },
    }
  }
  if (path.startsWith('/users/')) {
    const uid = path.split('/')[2]
    return MOCK_USERS.find(u => String(u.id) === String(uid)) || null
  }
  if (path === '/roles/modules') {
    return Object.keys(MOCK_USERS[0].permissions).map(key => ({ key, label: key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) }))
  }
  if (path === '/roles') {
    const roleCounts = new Map()
    for (const u of MOCK_USERS) {
      const slug = String(u.role || 'technician').toLowerCase()
      roleCounts.set(slug, (roleCounts.get(slug) || 0) + 1)
    }
    const rolesList = MOCK_ROLES.map(r => ({ ...r, users_count: roleCounts.get(r.slug) || 0 }))
    for (const [slug, count] of roleCounts.entries()) {
      if (!rolesList.some(r => r.slug === slug)) {
        rolesList.push({
          id: rolesList.length + 1,
          slug,
          name: slug.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
          is_system: false,
          has_sidebar: true,
          users_count: count,
          permissions: { dashboard: { view: true, write: true, sidebar: true } },
        })
      }
    }
    return rolesList
  }
  if (path === '/payments/stats') {
    const filtered = filterMockPayments(config?.params || {})
    let total_received = 0, unlinked_count = 0, unlinked_amount = 0, overpaid_amount = 0
    for (const p of filtered) {
      const amt = Number(p.amount) || 0
      total_received += amt
      if (!p.order_id) { unlinked_count++; unlinked_amount += amt }
    }
    for (const o of MOCK_ORDERS) {
      if (o.status === 'Void') continue
      const paid = Number(o.amount_paid) || 0
      const total = Number(o.total_cost) || 0
      if (paid > total && total > 0) overpaid_amount += (paid - total)
    }
    return { total_received, unlinked_count, unlinked_amount, overpaid_amount }
  }
  if (path === '/payments') {
    const params = config?.params || {}
    const filtered = filterMockPayments(params)
    return paginateArr(filtered, { page: params.page || 1, per_page: params.perPage || params.per_page || 15 })
  }
  if (path === '/my-jobs') {
    const { bySvc, byItem } = buildPartsIndex()
    const cachedUser = (() => { try { return JSON.parse(sessionStorage.getItem('ftw_user') || 'null') } catch { return null } })()
    const myId = cachedUser?.id ? String(cachedUser.id) : ''
    const myName = String(cachedUser?.name || '').trim().toLowerCase()

    const now = new Date()
    const thisMonth = now.getMonth()
    const thisYear = now.getFullYear()
    let completedTotal = 0
    let completedThisMonth = 0
    const active = []

    const matchesTech = (svc) => {
      if (myId && svc.technician_id && String(svc.technician_id) === myId) return true
      const w = String(svc.technician_name || svc.worker || '').trim().toLowerCase()
      if (!w || !myName) return false
      return w === myName || w.includes(myName) || myName.includes(w)
    }

    for (const o of MOCK_ORDERS) {
      if (o.status === 'Void') continue
      const isOrderClosed = o.status === 'Collected' || o.status === 'Completed'
      for (const i of o.items || []) {
        if (i.type !== 'repair' || i.voided) continue
        const svcs = (i.services || []).filter(matchesTech)
        if (!svcs.length) continue

        for (const s of svcs) {
          const isDone = s.status === 'Completed' || s.status === 'Done' || i.collected || isOrderClosed
          if (isDone) {
            completedTotal++
            const dt = new Date(s.completed_at || o.created_at || 0)
            if (dt.getMonth() === thisMonth && dt.getFullYear() === thisYear) completedThisMonth++
          }
        }

        if (isOrderClosed || i.collected) continue
        const pendingSvcs = svcs.filter(s => s.status !== 'Completed' && s.status !== 'Done' && !s.voided)
        if (!pendingSvcs.length) continue

        if (active.length < 100) {
          const deviceName = i.device_model || i.deviceModel || 'Device'
          active.push({
            ...i,
            ticket_id: o.ticket_id,
            status: o.status,
            created_at: o.created_at,
            customer_name: o.customer?.name || 'Customer',
            customer_phone: o.customer?.phone || '',
            device: deviceName,
            color: i.device_color || '',
            services: pendingSvcs.map((s, sIdx) => {
              const justs = MOCK_JUSTIFICATIONS.filter(j => String(j.order_service_id) === String(s.id))
              const approvedJust = justs.find(j => j.status === 'approved') || null
              const pendingJust = justs.find(j => j.status === 'pending') || null
              const loggedParts = bySvc.get(String(s.id)) || (sIdx === 0 ? byItem.get(String(i.id)) || [] : [])
              return {
                ...s,
                order_item_id: i.id,
                device_model: deviceName,
                device_color: i.device_color || '',
                passcode: i.passcode || '',
                condition: i.condition || '',
                created_at: o.created_at,
                updated_at: s.completed_at || o.created_at,
                parts_used: loggedParts,
                spoilt_parts: MOCK_SPOILT_PARTS.filter(sp => String(sp.order_service_id) === String(s.id)),
                no_part_justification: approvedJust || pendingJust || null,
                has_approved_justification: Boolean(approvedJust),
                has_pending_justification: Boolean(pendingJust),
                pending_reason: pendingJust?.reason || '',
              }
            }),
          })
        }
      }
    }
    return {
      jobs: active,
      stats: {
        completed_total: completedTotal,
        completed_this_month: completedThisMonth,
      },
    }
  }
  if (path === '/my-history') {
    const params = config?.params || {}
    const q = String(params.search || '').trim().toLowerCase()
    const cachedUser = (() => { try { return JSON.parse(sessionStorage.getItem('ftw_user') || 'null') } catch { return null } })()
    const myId = cachedUser?.id ? String(cachedUser.id) : ''
    const myName = String(cachedUser?.name || '').trim().toLowerCase()

    const completedByTicket = []
    for (const o of MOCK_ORDERS) {
      if (o.status === 'Void') continue
      const isOrderClosed = o.status === 'Collected' || o.status === 'Completed'
      const matchedItems = []
      for (const i of o.items || []) {
        if (i.type !== 'repair') continue
        const doneSvcs = (i.services || []).filter(s => {
          const isDone = s.status === 'Completed' || s.status === 'Done' || i.collected || isOrderClosed
          if (!isDone) return false
          if (myId && s.technician_id && String(s.technician_id) === myId) return true
          const w = String(s.technician_name || s.worker || '').trim().toLowerCase()
          if (!w || !myName) return false
          return w === myName || w.includes(myName) || myName.includes(w)
        })
        if (!doneSvcs.length) continue
        const deviceName = i.device_model || i.deviceModel || 'Device'
        matchedItems.push({ item: i, doneSvcs, deviceName })
      }
      if (!matchedItems.length) continue
      const custName = o.customer?.name || 'Customer'
      if (q) {
        const devNames = matchedItems.map(m => m.deviceName).join(' ')
        const svcNames = matchedItems.flatMap(m => m.doneSvcs.map(s => s.service_name || s.service || '')).join(' ')
        const hay = `${o.ticket_id} ${devNames} ${svcNames} ${custName} ${o.customer?.phone || ''}`.toLowerCase()
        if (!hay.includes(q)) continue
      }
      completedByTicket.push({ order: o, matchedItems, custName })
    }

    const pageRes = paginateArr(completedByTicket, { page: params.page || 1, per_page: params.per_page || 12 })
    const { bySvc, byItem } = buildPartsIndex()
    pageRes.data = pageRes.data.map(({ order: o, matchedItems, custName }) => {
      const first = matchedItems[0]
      return {
        id: o.id,
        ticket_id: o.ticket_id,
        status: o.status,
        created_at: o.created_at,
        customer_name: custName,
        customer_phone: o.customer?.phone || '',
        device: first.deviceName,
        color: first.item.device_color || '',
        passcode: first.item.passcode || '',
        condition: first.item.condition || '',
        services: matchedItems.flatMap(({ item: i, doneSvcs, deviceName }) =>
          doneSvcs.map((s, sIdx) => {
            const loggedParts = bySvc.get(String(s.id)) || (sIdx === 0 ? byItem.get(String(i.id)) || [] : [])
            const just = MOCK_JUSTIFICATIONS.find(j => String(j.order_service_id) === String(s.id)) || null
            return {
              ...s,
              status: 'Completed',
              item_collected: Boolean(i.collected || o.status === 'Collected'),
              order_item_id: i.id,
              device_model: deviceName,
              device_color: i.device_color || '',
              passcode: i.passcode || '',
              condition: i.condition || '',
              created_at: o.created_at,
              updated_at: s.completed_at || o.created_at,
              parts_used: loggedParts,
              no_part_justification: just,
              has_approved_justification: just?.status === 'approved',
              has_pending_justification: just?.status === 'pending',
            }
          })
        ),
      }
    })
    return pageRes
  }
  if (path === '/parts-used') {
    const params = config?.params || {}
    let list = MOCK_PARTS_USED
    if (params.search) {
      const q = String(params.search).toLowerCase()
      list = list.filter(p =>
        String(p.ticket_id || '').toLowerCase().includes(q) ||
        String(p.part_name || '').toLowerCase().includes(q) ||
        String(p.model || '').toLowerCase().includes(q) ||
        String(p.worker || '').toLowerCase().includes(q) ||
        String(p.customer_name || '').toLowerCase().includes(q)
      )
    }
    if (params.time && params.time !== 'All') {
      list = list.filter(p => matchesDateFilter(p.created_at, params.time))
    }
    const pageRes = paginateArr(list, { page: params.page || 1, per_page: params.per_page || 500 })
    pageRes.data = pageRes.data.map(p => ({
      ...p,
      worker_name: p.worker || 'Unassigned',
      technician: { name: p.worker || 'Unassigned' },
      price: p.unit_price || p.cost_price || 0,
      cost: p.cost_price || p.unit_price || 0,
    }))
    return pageRes
  }
  if (path === '/inventory/factory-defects') {
    const list = MOCK_SPOILT_PARTS.filter(s => s.type === 'factory_defect')
    return list
  }
  if (path === '/spoilt-parts') {
    const params = config?.params || {}
    let list = [...MOCK_SPOILT_PARTS]
    if (params.type || String(url).includes('factory_defect')) {
      const targetType = params.type || 'factory_defect'
      list = list.filter(s => s.type === targetType)
    }
    if (params.reported_by === 'me') {
      const me = (() => { try { return JSON.parse(sessionStorage.getItem('ftw_user') || 'null') } catch { return null } })()
      if (me?.id) list = list.filter(s => String(s.reported_by) === String(me.id))
    }
    if (params.all === '1' || params.all === 1) return list
    return paginateArr(list, { page: params.page || 1, per_page: params.per_page || 30 })
  }
  if (path === '/no-part-justifications') {
    return MOCK_JUSTIFICATIONS
  }
  if (path === '/edit-requests') {
    return MOCK_EDIT_REQUESTS.map(r => ({
      ...r,
      order: MOCK_ORDERS.find(o => String(o.ticket_id) === String(r.ticket_id) || String(o.id) === String(r.order_id)) || r.order || null,
    }))
  }
  if (path === '/activity-logs') {
    const params = config?.params || {}
    let list = MOCK_ACTIVITY_LOGS
    if (params.ticket_id) {
      const tq = String(params.ticket_id).trim().toLowerCase()
      list = list.filter(l => String(l.ticket_id || '').toLowerCase().includes(tq))
    }
    if (params.search) {
      const q = String(params.search).toLowerCase()
      list = list.filter(l =>
        String(l.description || '').toLowerCase().includes(q) ||
        String(l.ticket_id || '').toLowerCase().includes(q) ||
        String(l.user?.name || '').toLowerCase().includes(q) ||
        String(l.action || '').toLowerCase().includes(q)
      )
    }
    if (params.action && params.action !== 'all') {
      list = list.filter(l => String(l.action || '').toLowerCase().includes(String(params.action).toLowerCase()))
    }
    if (params.from || params.to || params.from_date || params.to_date) {
      list = list.filter(l => matchesDateFilter(l.created_at, 'custom', params.from || params.from_date, params.to || params.to_date))
    }
    const pageRes = paginateArr(list, { page: params.page || 1, per_page: params.per_page || 25 })
    const countBy = (rx) => list.filter(l => rx.test(String(l.action || ''))).length
    const counts = {
      edits: countBy(/edit|update/i),
      payments: countBy(/pay/i),
      voids: countBy(/void/i),
      returns: countBy(/return/i),
      parts: countBy(/part/i),
      new_orders: countBy(/create|new_order/i),
    }
    return {
      ...pageRes,
      meta: { total: pageRes.total, current_page: pageRes.current_page, last_page: pageRes.last_page, per_page: pageRes.per_page },
      summary: counts,
      stats: counts,
    }
  }
  if (path === '/stock-batches') {
    const params = config?.params || {}
    const sorted = [...MOCK_STOCK_BATCHES].sort(
      (a, b) => new Date(b.date || b.created_at || 0) - new Date(a.date || a.created_at || 0)
    )
    if (params.page || params.per_page) return paginateArr(sorted, params)
    return sorted
  }
  if (path === '/payroll/configs' || path === '/payroll/technician-rates' || path === '/payroll/payouts' || path === '/payroll/history') {
    return []
  }
  if (path === '/reports/debts') {
    const params = config?.params || {}
    const q = String(params.search || '').trim().toLowerCase()
    const now = Date.now()
    let total_debt = 0
    let largest_debt = null
    const buckets = [0, 0, 0]
    const debts = []
    const period = params.period || 'all'
    const bucketFilter = params.aging || params.bucket || 'all'
    for (const o of MOCK_ORDERS) {
      if (o.status === 'Void') continue
      if (['Paid', 'Voided', 'Void'].includes(o.payment_status || o.paymentStatus)) continue
      if (period !== 'all' && !matchesDateFilter(o.created_at, period, params.from_date, params.to_date)) continue
      const bal = Math.max(0, Number(o.balance) || 0)
      if (bal <= 0) continue
      const cust = o.customer?.name || 'Walk-in Customer'
      const phone = o.customer?.phone || ''
      if (q && !`${o.ticket_id} ${cust} ${phone}`.toLowerCase().includes(q)) continue
      const ageDays = Math.floor((now - new Date(o.created_at || now).getTime()) / 86400000)
      const bucketKey = ageDays <= 2 ? '0_2_days' : ageDays <= 4 ? '3_4_days' : '5_plus_days'
      total_debt += bal
      if (!largest_debt || bal > largest_debt.balance) largest_debt = { balance: bal, customer: cust, ticket_id: o.ticket_id }
      if (ageDays <= 2) buckets[0] += bal
      else if (ageDays <= 4) buckets[1] += bal
      else buckets[2] += bal
      if (bucketFilter !== 'all' && bucketKey !== bucketFilter) continue
      debts.push({
        id: o.ticket_id,
        ticket_id: o.ticket_id,
        customer: cust,
        customer_name: cust,
        customer_phone: phone,
        phone,
        total: Number(o.total_cost) || 0,
        paid: Number(o.amount_paid) || 0,
        balance: bal,
        status: o.status,
        age_days: Math.max(0, ageDays),
        date: o.created_at,
        created_at: o.created_at,
      })
    }
    const pageRes = paginateArr(debts, { page: params.page || 1, per_page: params.per_page || 20 })
    return {
      data: pageRes.data,
      meta: { total: pageRes.total, current_page: pageRes.current_page, last_page: pageRes.last_page, per_page: pageRes.per_page },
      summary: { total_debt, largest_debt, buckets },
    }
  }
  if (path === '/reports/profit-loss-orders' || path.startsWith('/reports/')) {
    const params = config?.params || {}
    let valid = MOCK_ORDERS.filter(o => o.status !== 'Void')
    if (params.search) {
      const q = String(params.search).trim().toLowerCase()
      valid = valid.filter(o =>
        String(o.ticket_id || o.id).toLowerCase().includes(q) ||
        String(o.customer?.name || '').toLowerCase().includes(q) ||
        String(o.customer?.phone || '').toLowerCase().includes(q)
      )
    }
    if ((params.period && params.period !== 'all') || params.from_date || params.to_date) {
      valid = valid.filter(o => matchesDateFilter(o.created_at, params.period, params.from_date, params.to_date))
    }
    if (params.type && params.type !== 'all') {
      const t = String(params.type).toLowerCase()
      valid = valid.filter(o => {
        const ot = String(o.order_type || '').toLowerCase()
        if (t === 'product') return ot === 'product' || ot === 'store_sale' || ot === 'sale'
        return ot === t
      })
    }
    if (params.status && params.status !== 'all') {
      const pmap = { paid: 'Paid', part: 'Part Payment', unpaid: 'Unpaid' }
      const target = pmap[params.status] || params.status
      valid = valid.filter(o => (o.payment_status || o.paymentStatus) === target)
    }
    let total_revenue = 0, total_cost = 0, repairs_profit = 0, products_profit = 0
    const rows = valid.map(o => {
      const rev = Math.max(0, (Number(o.total_cost) || 0) - (Number(o.discount) || 0))
      let cost = 0
      for (const it of o.items || []) {
        if (it.type !== 'repair') cost += (Number(it.cost) || 0) * (Number(it.qty) || 1)
      }
      const profit = rev - cost
      const margin = rev > 0 ? Math.round((profit / rev) * 100) : 0
      total_revenue += rev
      total_cost += cost
      const isProd = ['product', 'store_sale', 'sale'].includes(String(o.order_type || '').toLowerCase())
      if (isProd) products_profit += profit
      else repairs_profit += profit
      return {
        id: o.ticket_id,
        ticket_id: o.ticket_id,
        customer: o.customer?.name || 'Walk-in Customer',
        customer_name: o.customer?.name || 'Walk-in Customer',
        type: isProd ? 'product' : (o.order_type || 'repair'),
        order_type: isProd ? 'product' : (o.order_type || 'repair'),
        date: o.created_at,
        created_at: o.created_at,
        revenue: rev,
        cost,
        profit,
        margin,
        status: o.status,
      }
    })
    const sortBy = params.sort_by || params.sort || 'date_desc'
    rows.sort((a, b) => {
      if (sortBy === 'date_asc') return new Date(a.created_at || 0) - new Date(b.created_at || 0)
      if (sortBy === 'profit_desc') return b.profit - a.profit
      if (sortBy === 'profit_asc') return a.profit - b.profit
      if (sortBy === 'revenue_desc') return b.revenue - a.revenue
      if (sortBy === 'margin_desc') return b.margin - a.margin
      return new Date(b.created_at || 0) - new Date(a.created_at || 0)
    })
    const total_profit = total_revenue - total_cost
    const avg_margin = total_revenue > 0 ? Math.round((total_profit / total_revenue) * 100) : 0
    const pageRes = paginateArr(rows, { page: params.page || 1, per_page: params.per_page || 25 })
    return {
      data: pageRes.data,
      rows: pageRes.data,
      meta: { total: pageRes.total, current_page: pageRes.current_page, last_page: pageRes.last_page, per_page: pageRes.per_page },
      summary: {
        total_revenue,
        total_cost,
        total_profit,
        avg_margin,
        total_orders: valid.length,
        repairs_profit,
        products_profit,
        staff_payroll: 0,
        expenses_spoilage: 0,
      },
    }
  }
  return {}
}

function apiError(status, message) {
  const err = new Error(message)
  err.response = { status, data: { message } }
  return err
}

function getCurrentMockUser() {
  try {
    const cached = sessionStorage.getItem('ftw_user')
    if (cached) return JSON.parse(cached)
  } catch {}
  return MOCK_USERS.find(u => u.role === 'ceo') || MOCK_USERS[0]
}

function pushMockActivity(action, description, ticketId = null) {
  const me = getCurrentMockUser()
  MOCK_ACTIVITY_LOGS.unshift({
    id: Date.now() + Math.floor(Math.random() * 1000),
    action,
    description,
    ticket_id: ticketId,
    user: { id: me?.id, name: me?.name || 'Staff' },
    user_name: me?.name || 'Staff',
    created_at: new Date().toISOString(),
  })
}

function findOrderAndItem(itemId) {
  for (const o of MOCK_ORDERS) {
    const item = (o.items || []).find(i => String(i.id) === String(itemId))
    if (item) return { order: o, item }
  }
  return null
}

function findOrderAndService(svcId) {
  for (const o of MOCK_ORDERS) {
    for (const item of o.items || []) {
      const svc = (item.services || []).find(s => String(s.id) === String(svcId))
      if (svc) return { order: o, item, svc }
    }
  }
  return null
}

function recalcMockOrder(o) {
  if (!o) return
  let subtotal = 0
  const activeServices = []
  for (const item of o.items || []) {
    if (item.voided) continue
    if (item.type === 'repair') {
      for (const s of item.services || []) {
        if (['Void', 'Voided', 'Returned'].includes(s.status)) continue
        activeServices.push(s)
        subtotal += Math.max(0, (Number(s.cost) || 0) - (Number(s.discount) || 0))
      }
    } else if (!item.is_returned) {
      const activeQty = Math.max(0, (Number(item.qty ?? item.quantity) || 1) - (Number(item.returned_qty) || 0))
      subtotal += Math.max(0, activeQty * (Number(item.unit_price ?? item.price) || 0) - (Number(item.discount) || 0))
    }
  }
  const discount = Number(o.discount) || 0
  const totalCost = Math.max(0, subtotal - discount)
  const paid = Number(o.amount_paid ?? o.amountPaid) || 0
  const balance = Math.max(0, totalCost - paid)
  o.subtotal = subtotal
  o.total_cost = totalCost
  o.totalCost = totalCost
  o.balance = balance
  if (o.status !== 'Void') {
    o.payment_status = totalCost <= 0 && paid <= 0 ? 'Unpaid' : (balance <= 0 && paid > 0 ? 'Paid' : (paid > 0 ? 'Part Payment' : 'Unpaid'))
    o.paymentStatus = o.payment_status
  }

  if (o.status !== 'Void' && activeServices.length > 0) {
    const allCompleted = activeServices.every(s => s.status === 'Completed')
    const allAssigned = activeServices.every(s => Boolean(s.technician_id || s.technician_name))
    if (allCompleted) {
      if (!['Completed', 'Collected'].includes(o.status)) o.status = 'Ready for Pickup'
    } else {
      if (['Ready for Pickup', 'Completed', 'Collected'].includes(o.status)) o.status = 'In Progress'
      else if (allAssigned && o.status === 'Pending') o.status = 'In Progress'
    }
  }
}

function resolveMockMutation(method, url, body = {}) {
  const path = normalizePath(url)
  const me = getCurrentMockUser()

  if (path === '/auth/login') {
    const email = String(body?.email || '').toLowerCase().trim()
    const password = String(body?.password || '').trim()
    if (!email || !password) {
      throw apiError(422, 'Please enter both email and password.')
    }
    const matched = MOCK_USERS.find(u => String(u.email || '').toLowerCase().trim() === email)
    const expectedPass = matched?.password || 'farouk123'
    if (!matched || password !== expectedPass) {
      throw apiError(401, 'Incorrect email or password. Please try again.')
    }
    if (matched.status && matched.status !== 'active' && !['ceo', 'admin'].includes(String(matched.role || '').toLowerCase())) {
      throw apiError(403, 'Your account is pending admin approval or suspended.')
    }
    sessionStorage.removeItem('ftw_logged_out')
    sessionStorage.setItem('ftw_session_v', '2')
    sessionStorage.setItem('ftw_user', JSON.stringify(matched))
    return { user: matched }
  }
  if (path === '/auth/google') {
    throw apiError(400, 'Google Sign-In is available once Live Firebase Auth is enabled. Sign in with your staff email in offline mode.')
  }
  if (path === '/auth/logout') {
    sessionStorage.removeItem('ftw_user')
    sessionStorage.setItem('ftw_logged_out', '1')
    return { ok: true }
  }
  if (path === '/auth/register') {
    return { message: 'Account registered. Awaiting admin approval.' }
  }
  if ((path === '/orders' && method === 'post') || (method === 'put' && /^\/orders\/[^/]+$/.test(path))) {
    const isEdit = method === 'put'
    const existing = isEdit ? MOCK_ORDERS.find(o => o.ticket_id === path.split('/')[2] || String(o.id) === path.split('/')[2]) : null
    const nowMs = Date.now()
    const nowIso = new Date().toISOString()
    const ticket = existing?.ticket_id || `FTW-${String(nowMs).slice(-6)}`
    const normalizedItems = (body.items || []).map((item, idx) => {
      const itemId = item.id || `item-${nowMs}-${idx}-${Math.floor(Math.random() * 1000)}`
      if (item.type === 'repair' || (item.services && item.services.length > 0)) {
        return {
          ...item,
          id: itemId,
          type: 'repair',
          kind: 'repair',
          name: item.device_model || item.name || 'Device',
          device_model: item.device_model || item.name || 'Device',
          deviceModel: item.device_model || item.name || 'Device',
          collected: Boolean(item.collected),
          services: (item.services || []).map((s, sIdx) => {
            const tech = s.technician_id ? MOCK_USERS.find(u => String(u.id) === String(s.technician_id)) : null
            return {
              ...s,
              id: s.id || `svc-${nowMs}-${idx}-${sIdx}-${Math.floor(Math.random() * 1000)}`,
              order_item_id: itemId,
              service: s.service_name || s.service || s.name || 'Repair Service',
              service_name: s.service_name || s.service || s.name || 'Repair Service',
              cost: Number(s.cost) || 0,
              discount: Number(s.discount) || 0,
              status: s.status || (tech ? 'In Progress' : 'Pending'),
              technician_id: tech ? tech.id : (s.technician_id || null),
              technician_name: tech ? tech.name : (s.technician_name || ''),
              technician: tech ? { id: tech.id, name: tech.name } : null,
            }
          }),
        }
      }
      if (!isEdit && item.inventory_id) {
        const inv = MOCK_INVENTORY.find(i => String(i.id) === String(item.inventory_id))
        if (inv) inv.quantity = Math.max(0, (Number(inv.quantity) || 0) - (Number(item.qty) || 1))
      }
      return {
        ...item,
        id: itemId,
        type: 'product',
        kind: 'product',
        name: item.product_name || item.name || 'Product',
        product_name: item.product_name || item.name || 'Product',
        qty: Number(item.qty) || 1,
        unit_price: Number(item.unit_price ?? item.price) || 0,
        collected: Boolean(item.collected),
        services: [],
      }
    })

    const custObj = {
      name: body.customer_name || body.customer?.name || existing?.customer?.name || 'Walk-in Customer',
      phone: body.customer_phone || body.customer?.phone || existing?.customer?.phone || '',
      email: body.customer_email || body.customer?.email || existing?.customer?.email || '',
    }

    if (existing) {
      Object.assign(existing, {
        ...body,
        customer_name: custObj.name,
        customer_phone: custObj.phone,
        customer_email: custObj.email,
        customer: custObj,
        items: normalizedItems,
        updated_at: nowIso,
      })
      recalcMockOrder(existing)
      pushMockActivity('order.updated', `${me?.name || 'Staff'} updated order ${ticket}`, ticket)
      return { order: existing, ticket_id: ticket }
    }

    const created = {
      id: ticket,
      ticket_id: ticket,
      ticketId: ticket,
      order_type: body.order_type || 'repair',
      status: 'Pending',
      payment_status: 'Unpaid',
      paymentStatus: 'Unpaid',
      amount_paid: 0,
      amountPaid: 0,
      payments: [],
      discount: Number(body.discount) || 0,
      customer_name: custObj.name,
      customer_phone: custObj.phone,
      customer_email: custObj.email,
      customer: custObj,
      notes: body.notes || '',
      items: normalizedItems,
      created_at: nowIso,
    }
    recalcMockOrder(created)
    MOCK_ORDERS.unshift(created)
    pushMockActivity('order.created', `${me?.name || 'Staff'} created order ${ticket}`, ticket)
    return { order: created, ticket_id: ticket }
  }
  if (method === 'post' && /^\/orders\/[^/]+\/payments$/.test(path)) {
    const ticketId = path.split('/')[2]
    const order = MOCK_ORDERS.find(o => o.ticket_id === ticketId || String(o.id) === ticketId)
    if (!order) throw apiError(404, 'Order not found.')
    const amount = Number(body.amount) || 0
    if (amount <= 0) throw apiError(422, 'Payment amount must be greater than zero.')
    const pay = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      order_id: order.ticket_id,
      amount,
      method: body.method || 'Cash',
      reference: body.reference || `PAY-${Date.now().toString().slice(-6)}`,
      notes: body.notes || '',
      recorded_by: me?.name || 'Staff',
      created_at: new Date().toISOString(),
    }
    order.payments = [...(order.payments || []), pay]
    order.amount_paid = (Number(order.amount_paid ?? order.amountPaid) || 0) + amount
    order.amountPaid = order.amount_paid
    recalcMockOrder(order)
    pushMockActivity('payment.recorded', `${me?.name || 'Staff'} recorded ₦${amount.toLocaleString()} (${pay.method}) on ${order.ticket_id}`, order.ticket_id)
    return { payment: pay, order }
  }
  if ((method === 'patch' || method === 'put') && /^\/services\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const svc = MOCK_SERVICES.find(s => String(s.id) === String(id))
    if (svc) Object.assign(svc, body)
    return svc || { ok: true }
  }
  // ── Service Rework (Warranty Repair) ──
  if ((method === 'patch' || method === 'post') && /^\/order-services\/[^/]+\/rework$/.test(path)) {
    const svcId = path.split('/')[2]
    const found = findOrderAndService(svcId)
    if (!found) throw apiError(404, 'Service not found.')
    const { order, item, svc } = found
    svc.status = 'In Progress'
    svc.completed_at = null
    svc.rework_part_required = true
    item.collected = false
    item.collected_at = null
    order.is_locked = false
    order.status = 'In Progress'
    pushMockActivity('service.rework', `${me?.name || 'Staff'} started warranty repair on "${svc.service_name}"`, order.ticket_id)
    return { message: 'Service re-opened for warranty repair.', service: svc }
  }
  // ── Void Service ──
  if (method === 'patch' && /^\/order-services\/[^/]+\/void$/.test(path)) {
    const svcId = path.split('/')[2]
    const found = findOrderAndService(svcId)
    if (!found) throw apiError(404, 'Service not found.')
    const { order, item, svc } = found
    if (svc.status === 'Completed' || item.collected) {
      throw apiError(422, 'Completed or collected services cannot be voided. Use Return option instead.')
    }
    svc.status = 'Void'
    recalcMockOrder(order)
    pushMockActivity('service.voided', `Service "${svc.service_name}" voided by ${me?.name || 'Staff'}`, order.ticket_id)
    return { message: 'Service voided.', service: svc }
  }
  // ── Return Service ──
  if (method === 'patch' && /^\/order-services\/[^/]+\/return$/.test(path)) {
    const svcId = path.split('/')[2]
    const found = findOrderAndService(svcId)
    if (!found) throw apiError(404, 'Service not found.')
    const { order, item, svc } = found
    if (!item.collected) throw apiError(422, 'Cannot return a service for a device that has not been collected by the customer.')
    if (svc.status === 'Returned') throw apiError(422, 'Service already returned.')
    // Warranty expiration check
    const sName = String(svc.service_name || svc.service || '').trim().toLowerCase()
    const master = MOCK_SERVICES.find(m => (svc.service_id && String(m.id) === String(svc.service_id)) || String(m.name || '').trim().toLowerCase() === sName)
    const warrantyDays = master && master.warranty_days !== undefined ? Number(master.warranty_days) : 0
    if (warrantyDays > 0) {
      const startDate = new Date(item.collected_at || order.created_at || Date.now())
      const expiry = new Date(startDate.getTime() + warrantyDays * 86400000)
      if (Date.now() > expiry.getTime()) {
        const daysExpired = Math.max(1, Math.floor((Date.now() - expiry.getTime()) / 86400000))
        throw apiError(422, `Warranty Expired! The ${warrantyDays}-day warranty for "${svc.service_name}" expired ${daysExpired} days ago.`)
      }
    }
    svc.status = 'Returned'
    const remaining = (item.services || []).filter(s => !['Returned', 'Void', 'Voided'].includes(s.status))
    if (remaining.length === 0) {
      item.is_returned = true
      item.returned_qty = Number(item.qty ?? item.quantity) || 1
      item.collected = false
    }
    const anyStillCollected = (order.items || []).some(i => i.collected && !i.voided && !i.is_returned)
    if (!anyStillCollected) { order.is_locked = false; order.locked = false }
    recalcMockOrder(order)
    pushMockActivity('service.returned', `Service "${svc.service_name}" returned by ${me?.name || 'Staff'}`, order.ticket_id)
    return { message: `Service "${svc.service_name}" returned.`, service: svc }
  }
  // ── Update Service (Assign Technician / Complete / Undo / Discount) — Full v2 Rules ──
  if (method === 'patch' && /^\/order-services\/[^/]+$/.test(path)) {
    const svcId = path.split('/')[2]
    const found = findOrderAndService(svcId)
    if (!found) throw apiError(404, 'Service not found.')
    const { order, item, svc } = found

    if (item.collected) {
      throw apiError(422, 'This device is already collected. Undo collection first.')
    }
    if (['Completed', 'Void', 'Returned'].includes(svc.status) && 'technician_id' in body && String(body.technician_id || '') !== String(svc.technician_id || '')) {
      throw apiError(422, `Cannot reassign a ${svc.status.toLowerCase()} service.`)
    }

    const oldStatus = svc.status
    const nextStatus = body.status

    if (nextStatus === 'Completed') {
      const hasTech = Boolean(svc.technician_id || svc.technician_name || body.technician_id)
      if (!hasTech) {
        throw apiError(422, 'Assign a technician before completing this service.')
      }
      if (svc.rework_part_required) {
        throw apiError(422, 'Log a part or No-Part reason for this warranty repair first.')
      }
      const hasParts = MOCK_PARTS_USED.some(p => String(p.order_service_id) === String(svc.id))
      const hasJustification = MOCK_JUSTIFICATIONS.some(j =>
        String(j.order_service_id) === String(svc.id) && ['approved', 'pending'].includes(j.status)
      )
      if (!hasParts && !hasJustification) {
        throw apiError(422, 'Select a part used or submit a No-Part reason first.')
      }
    }

    Object.assign(svc, body)
    if ('technician_id' in body) {
      const tech = body.technician_id ? MOCK_USERS.find(u => String(u.id) === String(body.technician_id)) : null
      svc.technician_id = tech ? tech.id : (body.technician_id || null)
      svc.technician_name = tech ? tech.name : ''
      svc.technician = tech ? { id: tech.id, name: tech.name } : null
      if (tech) {
        svc.assigned_at = new Date().toISOString()
        if (svc.status === 'Pending') svc.status = 'In Progress'
      }
    }
    if (nextStatus === 'Completed') {
      svc.completed_at = new Date().toISOString()
      if (oldStatus !== 'Completed') {
        pushMockActivity('service.completed', `Service "${svc.service_name}" completed by ${me?.name || 'Technician'}`, order.ticket_id)
      }
    } else if (nextStatus === 'In Progress' && oldStatus === 'Completed') {
      svc.completed_at = null
      pushMockActivity('service.undone', `Service "${svc.service_name}" completion undone by ${me?.name || 'Technician'}`, order.ticket_id)
    }

    recalcMockOrder(order)
    return { message: 'Service updated.', service: svc }
  }
  // ── Item Collect / Uncollect / Void / Return ──
  if (method === 'patch' && /^\/items\/[^/]+\/collect$/.test(path)) {
    const itemId = path.split('/')[2]
    const found = findOrderAndItem(itemId)
    if (!found) throw apiError(404, 'Item not found.')
    const { order, item } = found
    const nowIso = new Date().toISOString()
    item.collected = true
    item.collected_at = nowIso
    for (const s of item.services || []) {
      if (!['Void', 'Voided', 'Returned', 'Completed'].includes(s.status)) {
        s.status = 'Completed'
        s.completed_at = nowIso
      }
    }
    const allCollected = (order.items || []).every(i => i.collected || i.voided)
    if (allCollected) {
      order.is_locked = true
      order.status = order.status === 'Void' ? 'Void' : 'Collected'
      pushMockActivity('order.collected', `All items collected — Order ${order.ticket_id} marked as Collected`, order.ticket_id)
    }
    return { message: allCollected ? 'All items collected. Order is now locked.' : 'Item marked as collected.', item }
  }
  if (method === 'patch' && /^\/items\/[^/]+\/uncollect$/.test(path)) {
    const itemId = path.split('/')[2]
    const found = findOrderAndItem(itemId)
    if (!found) throw apiError(404, 'Item not found.')
    const { order, item } = found
    item.collected = false
    item.collected_at = null
    order.is_locked = false
    recalcMockOrder(order)
    if (order.status === 'Collected') order.status = 'Ready for Pickup'
    pushMockActivity('item.uncollected', `Collection undone for "${item.device_model || item.name}" on ${order.ticket_id}`, order.ticket_id)
    return { message: 'Item marked as uncollected. Order unlocked.', item, order }
  }
  if (method === 'patch' && /^\/orders\/[^/]+\/collect$/.test(path)) {
    const ticketId = path.split('/')[2]
    const order = MOCK_ORDERS.find(o => o.ticket_id === ticketId || String(o.id) === ticketId)
    if (!order) throw apiError(404, 'Order not found.')
    const nowIso = new Date().toISOString()
    for (const item of order.items || []) {
      if (item.voided) continue
      item.collected = true
      item.collected_at = nowIso
      for (const s of item.services || []) {
        if (!['Void', 'Voided', 'Returned', 'Completed'].includes(s.status)) {
          s.status = 'Completed'
          s.completed_at = nowIso
        }
      }
    }
    order.is_locked = true
    order.status = 'Collected'
    pushMockActivity('order.collected', `All items collected on ${order.ticket_id}`, order.ticket_id)
    return { message: 'All items marked as collected.', order }
  }
  if (method === 'patch' && /^\/orders\/[^/]+\/uncollect$/.test(path)) {
    const ticketId = path.split('/')[2]
    const order = MOCK_ORDERS.find(o => o.ticket_id === ticketId || String(o.id) === ticketId)
    if (!order) throw apiError(404, 'Order not found.')
    for (const item of order.items || []) {
      item.collected = false
      item.collected_at = null
    }
    order.is_locked = false
    order.status = 'Ready for Pickup'
    recalcMockOrder(order)
    return { message: 'Order collection undone.', order }
  }
  if (method === 'patch' && /^\/items\/[^/]+\/void$/.test(path)) {
    const itemId = path.split('/')[2]
    const found = findOrderAndItem(itemId)
    if (!found) throw apiError(404, 'Item not found.')
    const { order, item } = found
    item.voided = true
    for (const s of item.services || []) s.status = 'Void'
    recalcMockOrder(order)
    return { message: 'Item voided.', item }
  }
  if (method === 'patch' && /^\/items\/[^/]+\/return$/.test(path)) {
    const itemId = path.split('/')[2]
    const found = findOrderAndItem(itemId)
    if (!found) throw apiError(404, 'Item not found.')
    const { order, item } = found
    if (!item.collected) throw apiError(422, 'Cannot return an item or device that has not been collected by the customer.')
    const startDate = new Date(item.collected_at || order.created_at || Date.now())
    if (item.type === 'repair') {
      const activeSvcs = (item.services || []).filter(s => !['Void', 'Voided', 'Returned'].includes(s.status))
      if (activeSvcs.length > 0) {
        let hasActiveWarranty = false
        for (const s of activeSvcs) {
          const sName = String(s.service_name || s.service || '').trim().toLowerCase()
          const master = MOCK_SERVICES.find(m => (s.service_id && String(m.id) === String(s.service_id)) || String(m.name || '').trim().toLowerCase() === sName)
          const wDays = master && master.warranty_days !== undefined ? Number(master.warranty_days) : 0
          if (wDays > 0) {
            if (Date.now() <= startDate.getTime() + wDays * 86400000) hasActiveWarranty = true
          } else {
            hasActiveWarranty = true
          }
        }
        if (!hasActiveWarranty) throw apiError(422, `Warranty Expired! The warranty period for services on "${item.device_model || item.name}" has expired.`)
      }
      for (const s of item.services || []) {
        if (!['Void', 'Voided', 'Returned'].includes(s.status)) s.status = 'Returned'
      }
      item.is_returned = true
      item.returned_qty = Number(item.qty ?? item.quantity) || 1
      item.collected = false
    } else {
      const inv = MOCK_INVENTORY.find(i => String(i.id) === String(item.inventory_id))
      const prodWarrantyDays = Number(inv?.warranty_days) || 0
      if (prodWarrantyDays > 0 && item.collected_at) {
        const expiryMs = startDate.getTime() + prodWarrantyDays * 86400000
        if (Date.now() > expiryMs) {
          const daysExpired = Math.max(1, Math.floor((Date.now() - expiryMs) / 86400000))
          throw apiError(422, `Warranty Expired! The ${prodWarrantyDays}-day warranty for "${item.product_name || item.name}" expired ${daysExpired} days ago.`)
        }
      }
      const totalQty = Number(item.qty ?? item.quantity) || 1
      const alreadyReturned = Number(item.returned_qty) || 0
      const remainingActive = totalQty - alreadyReturned
      if (remainingActive <= 0) throw apiError(422, 'All units for this product item have already been returned.')
      const rQty = Math.max(1, Number(body.return_qty) || 1)
      if (rQty > remainingActive) throw apiError(422, `Cannot return more than remaining active units (${remainingActive}).`)
      item.returned_qty = alreadyReturned + rQty
      if (item.returned_qty >= totalQty) {
        item.is_returned = true
        item.collected = false
      }
      if (inv) inv.quantity += rQty
    }
    const anyStillCollected = (order.items || []).some(i => i.collected && !i.voided && !i.is_returned)
    if (!anyStillCollected) { order.is_locked = false; order.locked = false }
    const uncollectedActive = (order.items || []).some(i => !i.voided && !i.is_returned && !i.collected)
    if (order.status === 'Collected' && uncollectedActive) order.status = 'Ready for Pickup'
    recalcMockOrder(order)
    pushMockActivity('item.returned', `Item "${item.device_model || item.product_name || item.name || 'Item'}" returned by ${me?.name || 'Staff'}`, order.ticket_id)
    return { message: 'Item returned successfully.', item }
  }
  // ── Parts Used (Log & Undo) — Full v2 Rules ──
  if (method === 'post' && /^\/order-items\/[^/]+\/parts-used$/.test(path)) {
    const itemId = path.split('/')[2]
    const found = findOrderAndItem(itemId)
    if (found) {
      if (found.item.collected || found.item.voided || ['Collected', 'Void'].includes(found.order.status)) {
        throw apiError(422, 'Cannot add parts to a collected or voided device.')
      }
      if (body.order_service_id) {
        const svc = (found.item.services || []).find(s => String(s.id) === String(body.order_service_id))
        if (svc && ['Completed', 'Void'].includes(svc.status)) {
          throw apiError(422, 'Re-open this service before adding parts.')
        }
        if (svc) svc.rework_part_required = false
      }
    }
    const inv = MOCK_INVENTORY.find(i => String(i.id) === String(body.inventory_id))
    const qty = Math.max(1, Number(body.quantity) || 1)
    if (!inv) throw apiError(404, 'Inventory item not found.')
    if ((Number(inv.quantity) || 0) < qty) throw apiError(422, `Not enough stock for "${inv.name}". Only ${inv.quantity} available.`)
    inv.quantity -= qty
    const rec = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      ticket_id: found?.order?.ticket_id || '',
      customer_name: found?.order?.customer?.name || '',
      order_item_id: itemId,
      order_service_id: body.order_service_id || null,
      inventory_id: inv.id,
      part_name: inv.name,
      model: inv.device_model || inv.model || '',
      part_type: 'normal',
      quantity: qty,
      qty,
      cost_price: Number(inv.cost_price) || 0,
      unit_price: Number(inv.selling_price) || Number(inv.cost_price) || 0,
      notes: body.notes || '',
      recorded_by: me?.id || null,
      worker: me?.name || 'Technician',
      created_at: new Date().toISOString(),
    }
    MOCK_PARTS_USED.unshift(rec)
    pushMockActivity('part.logged', `${me?.name || 'Technician'} logged ${qty}× "${inv.name}" as part used`, found?.order?.ticket_id || null)
    return { message: 'Part logged successfully.', part: rec, part_used: rec, data: rec }
  }
  if (method === 'delete' && /^\/parts-used\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const idx = MOCK_PARTS_USED.findIndex(p => String(p.id) === String(id))
    if (idx === -1) throw apiError(404, 'Part not found.')
    const [removed] = MOCK_PARTS_USED.splice(idx, 1)
    const inv = MOCK_INVENTORY.find(i => String(i.id) === String(removed.inventory_id))
    if (inv) inv.quantity += Number(removed.quantity ?? removed.qty) || 1
    pushMockActivity('part.unlogged', `${me?.name || 'Technician'} unlogged ${removed.qty || 1}× "${removed.part_name}" (stock restored)`, removed.ticket_id || null)
    return { message: 'Part record removed and stock restored.' }
  }
  // ── No-Part Justification (Submit, Approve, Reject, Undo) — Full v2 Rules ──
  if (method === 'post' && /^\/order-items\/[^/]+\/no-part-justification$/.test(path)) {
    const itemId = path.split('/')[2]
    const found = findOrderAndItem(itemId)
    const serviceId = body.order_service_id || null
    let targetSvc = null
    if (found && serviceId) {
      targetSvc = (found.item.services || []).find(s => String(s.id) === String(serviceId))
      if (targetSvc && ['Completed', 'Void'].includes(targetSvc.status)) {
        throw apiError(422, 'Cannot submit a No-Part reason for a completed or voided service.')
      }
      if (MOCK_PARTS_USED.some(p => String(p.order_service_id) === String(serviceId))) {
        throw apiError(422, 'Parts are already logged for this service.')
      }
    }
    const hasPending = MOCK_JUSTIFICATIONS.some(j =>
      j.status === 'pending' && (serviceId ? String(j.order_service_id) === String(serviceId) : String(j.order_item_id) === String(itemId))
    )
    if (hasPending) throw apiError(422, 'A No-Part request is already pending for this service.')

    const isAdminOrCeo = ['admin', 'ceo'].includes(String(me?.role || '').toLowerCase())
    const status = isAdminOrCeo ? 'approved' : 'pending'
    const rec = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      order_item_id: itemId,
      order_service_id: serviceId,
      ticket_id: found?.order?.ticket_id || '',
      service_name: targetSvc?.service_name || '',
      device_model: found?.item?.device_model || found?.item?.name || '',
      order_item: found ? { id: found.item.id, device_model: found.item.device_model, order: { ticket_id: found.order.ticket_id, customer_name: found.order.customer?.name } } : null,
      reason: body.reason || '',
      requested_by: me?.id || null,
      requester: { id: me?.id, name: me?.name || 'Technician' },
      requester_name: me?.name || 'Technician',
      status,
      reviewed_by: isAdminOrCeo ? me?.id : null,
      reviewed_at: isAdminOrCeo ? new Date().toISOString() : null,
      created_at: new Date().toISOString(),
    }
    if (targetSvc) targetSvc.rework_part_required = false
    MOCK_JUSTIFICATIONS.unshift(rec)
    return {
      message: isAdminOrCeo ? 'Justification submitted and automatically approved.' : 'Justification submitted for approval.',
      justification: rec,
    }
  }
  if (method === 'patch' && /^\/no-part-justifications\/[^/]+\/(approve|reject)$/.test(path)) {
    const parts = path.split('/')
    const id = parts[2]
    const action = parts[3]
    const rec = MOCK_JUSTIFICATIONS.find(j => String(j.id) === String(id))
    if (!rec) throw apiError(404, 'Justification not found.')
    rec.status = action === 'approve' ? 'approved' : 'rejected'
    rec.reviewed_by = me?.id || null
    rec.reviewer = { id: me?.id, name: me?.name || 'Admin' }
    rec.reviewed_at = new Date().toISOString()
    return { message: `Justification ${rec.status}.`, justification: rec }
  }
  if (method === 'delete' && /^\/no-part-justifications\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const idx = MOCK_JUSTIFICATIONS.findIndex(j => String(j.id) === String(id))
    if (idx !== -1) MOCK_JUSTIFICATIONS.splice(idx, 1)
    return { message: 'Justification removed successfully.' }
  }
  if (method === 'delete' && /^\/order-services\/[^/]+\/no-part-justification$/.test(path)) {
    const svcId = path.split('/')[2]
    for (let i = MOCK_JUSTIFICATIONS.length - 1; i >= 0; i--) {
      if (String(MOCK_JUSTIFICATIONS[i].order_service_id) === String(svcId)) {
        MOCK_JUSTIFICATIONS.splice(i, 1)
      }
    }
    return { message: 'Justification removed successfully.' }
  }
  // ── Spoilt Parts & Factory Defects — Full v2 Rules ──
  if (method === 'post' && /^\/order-items\/[^/]+\/spoilt-parts$/.test(path)) {
    const itemId = path.split('/')[2]
    const found = findOrderAndItem(itemId)
    if (found) {
      if (found.item.collected || found.item.voided || ['Collected', 'Void'].includes(found.order.status)) {
        throw apiError(422, 'Cannot log spoilt parts for a collected or voided device.')
      }
      if (body.order_service_id) {
        const svc = (found.item.services || []).find(s => String(s.id) === String(body.order_service_id))
        if (svc && ['Completed', 'Void'].includes(svc.status)) {
          throw apiError(422, 'Cannot log spoilt parts for a completed or voided service.')
        }
      }
    }

    const spId = Date.now() + Math.floor(Math.random() * 1000)
    const nowIso = new Date().toISOString()
    let primaryInv = null
    let firstPartUsedId = null
    let totalQty = 0
    let estimatedValue = 0

    if (body.type === 'shop_part' && Array.isArray(body.spoilt_items) && body.spoilt_items.length) {
      for (const si of body.spoilt_items) {
        const inv = MOCK_INVENTORY.find(i => String(i.id) === String(si.inventory_id))
        const qty = Math.max(1, Number(si.quantity) || 1)
        if (!inv) throw apiError(404, `Inventory item #${si.inventory_id} not found.`)
        if ((Number(inv.quantity) || 0) < qty) throw apiError(422, `Not enough stock for "${inv.name}". Only ${inv.quantity} available.`)
        inv.quantity -= qty
        const pu = {
          id: Date.now() + Math.floor(Math.random() * 10000),
          spoilt_part_id: spId,
          spoilt_status: 'pending_review',
          ticket_id: found?.order?.ticket_id || '',
          customer_name: found?.order?.customer?.name || '',
          order_item_id: itemId,
          order_service_id: body.order_service_id || null,
          inventory_id: inv.id,
          part_name: inv.name,
          model: inv.device_model || inv.model || '',
          part_type: 'spoilt',
          quantity: qty,
          qty,
          cost_price: Number(inv.cost_price) || 0,
          unit_price: Number(inv.selling_price) || Number(inv.cost_price) || 0,
          notes: body.notes || '',
          recorded_by: me?.id || null,
          worker: me?.name || 'Technician',
          created_at: nowIso,
        }
        MOCK_PARTS_USED.unshift(pu)
        if (!firstPartUsedId) { firstPartUsedId = pu.id; primaryInv = inv }
        totalQty += qty
        estimatedValue += (Number(inv.selling_price) || Number(inv.cost_price) || 0) * qty
      }
    } else if (body.type === 'customer_part') {
      totalQty = 1
    }

    let replacementInv = null
    let replacementStoreVal = 0
    if (body.replacement_type === 'inventory' && Array.isArray(body.replacement_items) && body.replacement_items.length) {
      for (const ri of body.replacement_items) {
        const inv = MOCK_INVENTORY.find(i => String(i.id) === String(ri.inventory_id))
        const qty = Math.max(1, Number(ri.quantity) || 1)
        if (!inv) throw apiError(404, `Replacement item #${ri.inventory_id} not found.`)
        if ((Number(inv.quantity) || 0) < qty) throw apiError(422, `Not enough stock for replacement "${inv.name}". Only ${inv.quantity} available.`)
        inv.quantity -= qty
        const pu = {
          id: Date.now() + Math.floor(Math.random() * 10000),
          spoilt_part_id: spId,
          spoilt_status: 'pending_review',
          ticket_id: found?.order?.ticket_id || '',
          customer_name: found?.order?.customer?.name || '',
          order_item_id: itemId,
          order_service_id: body.order_service_id || null,
          inventory_id: inv.id,
          part_name: inv.name,
          model: inv.device_model || inv.model || '',
          part_type: 'replacement',
          quantity: qty,
          qty,
          cost_price: Number(inv.cost_price) || 0,
          unit_price: Number(inv.selling_price) || Number(inv.cost_price) || 0,
          notes: '',
          recorded_by: me?.id || null,
          worker: me?.name || 'Technician',
          created_at: nowIso,
        }
        MOCK_PARTS_USED.unshift(pu)
        if (!replacementInv) replacementInv = inv
        replacementStoreVal += (Number(inv.selling_price) || Number(inv.cost_price) || 0) * qty
      }
    }

    if (body.type === 'shop_part') {
      if (body.replacement_type === 'external' && Number(body.replacement_cost) > 0) {
        estimatedValue += Number(body.replacement_cost)
      }
    } else {
      if (body.replacement_type === 'external' && Number(body.replacement_cost) > 0) estimatedValue = Number(body.replacement_cost)
      else if (body.replacement_type === 'inventory' && replacementStoreVal > 0) estimatedValue = replacementStoreVal
    }

    const sp = {
      id: spId,
      type: body.type || 'shop_part',
      spoilt_inventory_id: primaryInv?.id || null,
      spoilt_inventory: primaryInv ? { id: primaryInv.id, name: primaryInv.name, model: primaryInv.device_model || '' } : null,
      part_used_id: firstPartUsedId,
      part_name: body.part_name || primaryInv?.name || 'Part',
      quantity: totalQty || 1,
      estimated_value: estimatedValue > 0 ? estimatedValue : null,
      notes: body.notes || '',
      replacement_type: body.replacement_type || 'none',
      replacement_inventory_id: replacementInv?.id || null,
      replacement_inventory: replacementInv ? { id: replacementInv.id, name: replacementInv.name, model: replacementInv.device_model || '' } : null,
      replacement_name: body.replacement_name || replacementInv?.name || null,
      replacement_cost: body.replacement_cost || null,
      order_id: found?.order?.id || null,
      order: found ? { id: found.order.id, ticket_id: found.order.ticket_id, customer_name: found.order.customer?.name } : null,
      order_item_id: itemId,
      order_item: found ? { id: found.item.id, device_model: found.item.device_model } : null,
      order_service_id: body.order_service_id || null,
      reported_by: me?.id || null,
      reporter: { id: me?.id, name: me?.name || 'Technician' },
      status: 'pending_review',
      created_at: nowIso,
    }
    MOCK_SPOILT_PARTS.unshift(sp)
    pushMockActivity('spoilt.reported', `${me?.name || 'Technician'} reported spoilt part on ${found?.order?.ticket_id || 'order'}`, found?.order?.ticket_id || null)
    return { message: 'Spoilt part reported.', spoilt_part: sp, data: sp }
  }
  if (method === 'post' && path === '/inventory/factory-defects') {
    const inv = MOCK_INVENTORY.find(i => String(i.id) === String(body.inventory_id))
    const qty = Math.max(1, Number(body.quantity) || 1)
    if (inv) {
      if ((Number(inv.quantity) || 0) < qty) throw apiError(422, `Not enough stock for "${inv.name}".`)
      inv.quantity -= qty
    }
    const rec = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      type: 'factory_defect',
      spoilt_inventory_id: inv?.id || body.inventory_id || null,
      spoilt_inventory: inv ? { id: inv.id, name: inv.name, model: inv.device_model || '' } : null,
      inventory_id: inv?.id || body.inventory_id || null,
      part_name: inv?.name || body.part_name || 'Part',
      quantity: qty,
      estimated_value: inv ? (Number(inv.cost_price) || 0) * qty : 0,
      notes: body.notes || body.reason || '',
      reported_by: me?.id || null,
      reporter: { id: me?.id, name: me?.name || 'Technician' },
      status: 'pending_review',
      created_at: new Date().toISOString(),
    }
    MOCK_SPOILT_PARTS.unshift(rec)
    pushMockActivity('defect.reported', `${me?.name || 'Technician'} reported ${qty}× factory defect "${rec.part_name}"`)
    return { message: 'Factory defect reported.', spoilt_part: rec, data: rec }
  }
  if (method === 'patch' && /^\/spoilt-parts\/[^/]+\/review$/.test(path)) {
    const id = path.split('/')[2]
    const sp = MOCK_SPOILT_PARTS.find(s => String(s.id) === String(id))
    if (!sp) throw apiError(404, 'Spoilt part not found.')
    const isDeduction = body.responsibility === 'technician' && Number(body.deduction_amount) > 0
    Object.assign(sp, {
      responsibility: body.responsibility,
      salary_deduction: isDeduction,
      deduction_amount: isDeduction ? Number(body.deduction_amount) : null,
      notes: body.notes ?? sp.notes,
      reviewed_by: me?.id || null,
      reviewer: { id: me?.id, name: me?.name || 'Admin' },
      reviewed_at: new Date().toISOString(),
      status: 'reviewed',
    })
    for (const p of MOCK_PARTS_USED) {
      if (String(p.spoilt_part_id) === String(sp.id)) p.spoilt_status = 'reviewed'
    }
    pushMockActivity('spoilt.reviewed', `${me?.name || 'Admin'} reviewed spoilt part — ${body.responsibility} responsible`)
    return { message: 'Spoilt part reviewed.', spoilt_part: sp }
  }
  if (method === 'patch' && /^\/spoilt-parts\/[^/]+\/undo-review$/.test(path)) {
    const id = path.split('/')[2]
    const sp = MOCK_SPOILT_PARTS.find(s => String(s.id) === String(id))
    if (!sp) throw apiError(404, 'Spoilt part not found.')
    Object.assign(sp, {
      responsibility: null,
      salary_deduction: false,
      deduction_amount: null,
      reviewed_by: null,
      reviewer: null,
      reviewed_at: null,
      status: 'pending_review',
    })
    for (const p of MOCK_PARTS_USED) {
      if (String(p.spoilt_part_id) === String(sp.id)) p.spoilt_status = 'pending_review'
    }
    return { message: 'Review reverted to pending.', spoilt_part: sp }
  }
  if (method === 'delete' && /^\/spoilt-parts\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const idx = MOCK_SPOILT_PARTS.findIndex(s => String(s.id) === String(id))
    if (idx === -1) throw apiError(404, 'Spoilt part not found.')
    const sp = MOCK_SPOILT_PARTS[idx]
    if (sp.status !== 'pending_review') throw apiError(422, 'Already reviewed — cannot undo.')
    // Restore stock for BOTH linked spoilt & replacement parts
    for (let i = MOCK_PARTS_USED.length - 1; i >= 0; i--) {
      const p = MOCK_PARTS_USED[i]
      if (String(p.spoilt_part_id) === String(sp.id) || String(p.id) === String(sp.part_used_id)) {
        const inv = MOCK_INVENTORY.find(x => String(x.id) === String(p.inventory_id))
        if (inv) inv.quantity += Number(p.quantity ?? p.qty) || 1
        MOCK_PARTS_USED.splice(i, 1)
      }
    }
    MOCK_SPOILT_PARTS.splice(idx, 1)
    pushMockActivity('spoilt.undone', `${me?.name || 'Technician'} undid spoilt part log (stock restored)`, sp.order?.ticket_id || null)
    return { message: 'Spoilt part undone and stock restored.' }
  }
  if (method === 'patch' && /^\/users\/[^/]+$/.test(path)) {
    const uid = path.split('/')[2]
    const user = MOCK_USERS.find(u => String(u.id) === String(uid))
    if (!user) throw apiError(404, 'Staff member not found.')
    if (String(user.role || '').toLowerCase() === 'ceo' && body.status && body.status !== 'active') {
      throw apiError(403, 'The CEO account cannot be suspended.')
    }
    Object.assign(user, body)
    return { user, message: 'Staff member updated.' }
  }
  if (method === 'delete' && /^\/users\/[^/]+$/.test(path)) {
    throw apiError(403, 'Users cannot be deleted. Suspend the account instead.')
  }
  if (method === 'post' && /^\/orders\/[^/]+\/(edit-requests|void-requests)$/.test(path)) {
    const [, , rawId, kind] = path.split('/')
    const ticketId = decodeURIComponent(rawId)
    const isVoid = kind === 'void-requests'
    const reason = String(body?.reason || '').trim()
    if (!reason) throw apiError(422, 'Please provide a reason for this request.')
    const order = MOCK_ORDERS.find(o => String(o.ticket_id) === ticketId || String(o.id) === ticketId)
    if (!order) throw apiError(404, 'Order not found.')
    const targetType = isVoid ? String(body?.target_type || 'order').toLowerCase() : null
    const targetId = isVoid && body?.target_id != null ? String(body.target_id) : null
    const dup = MOCK_EDIT_REQUESTS.find(r =>
      r.status === 'pending' &&
      String(r.ticket_id) === String(order.ticket_id) &&
      (isVoid ? r.request_type === 'void' && r.target_type === targetType && String(r.target_id ?? '') === String(targetId ?? '') : r.request_type === 'edit')
    )
    if (dup) throw apiError(422, isVoid ? 'A void request for this target is already pending.' : 'An edit request is already pending for this order.')
    const actor = getCurrentUser()
    const rec = {
      id: Date.now(),
      order_id: order.id,
      ticket_id: order.ticket_id || order.id,
      requested_by: actor?.id || null,
      requester: actor ? { id: actor.id, name: actor.name, role: actor.role } : { name: 'Staff', role: '' },
      reason,
      status: 'pending',
      request_type: isVoid ? 'void' : 'edit',
      type: isVoid ? 'void' : 'edit',
      target_type: targetType,
      target_id: targetId,
      created_at: new Date().toISOString(),
    }
    MOCK_EDIT_REQUESTS.unshift(rec)
    if (!isVoid) {
      order.is_locked = true
      order.locked = true
    }
    MOCK_ACTIVITY_LOGS.unshift({
      id: `log-${Date.now()}`,
      action: isVoid ? 'void_request.created' : 'edit_request.created',
      ticket_id: rec.ticket_id,
      description: `${rec.requester.name} requested to ${isVoid ? `void ${targetType}` : 'edit'} Order ${rec.ticket_id}: "${reason}"`,
      user: rec.requester,
      created_at: rec.created_at,
    })
    return isVoid
      ? { message: 'Void request submitted. Awaiting admin approval.', request: rec }
      : { message: 'Edit request submitted. Waiting for admin approval.', edit_request: rec }
  }
  if (method === 'patch' && /^\/edit-requests\/[^/]+\/(approve|reject)$/.test(path)) {
    const [, , reqId, action] = path.split('/')
    const actor = getCurrentUser()
    if (!['admin', 'ceo'].includes(String(actor?.role || '').toLowerCase())) {
      throw apiError(403, 'Only admin or CEO can approve or reject requests.')
    }
    const rec = MOCK_EDIT_REQUESTS.find(r => String(r.id) === String(reqId))
    if (!rec) throw apiError(404, 'Request not found.')
    const isVoid = rec.request_type === 'void'
    const nowIso = new Date().toISOString()
    rec.reviewed_by = actor?.id || null
    rec.reviewed_at = nowIso
    if (action === 'reject') {
      rec.status = 'rejected'
      MOCK_ACTIVITY_LOGS.unshift({
        id: `log-${Date.now()}`,
        action: isVoid ? 'void_request.rejected' : 'edit_request.rejected',
        ticket_id: rec.ticket_id,
        description: `${actor.name} rejected ${isVoid ? 'void' : 'edit'} request on Order ${rec.ticket_id}`,
        user: { id: actor.id, name: actor.name, role: actor.role },
        created_at: nowIso,
      })
      return { message: `${isVoid ? 'Void' : 'Edit'} request rejected.` }
    }
    rec.status = 'approved'
    const order = MOCK_ORDERS.find(o => String(o.ticket_id) === String(rec.ticket_id) || String(o.id) === String(rec.order_id))
    if (isVoid && order) {
      if (rec.target_type === 'service' && rec.target_id) {
        for (const it of order.items || []) {
          for (const s of it.services || []) {
            if (String(s.id) === String(rec.target_id)) { s.status = 'Void'; s.voided = true }
          }
        }
      } else if (rec.target_type === 'item' && rec.target_id) {
        for (const it of order.items || []) {
          if (String(it.id) === String(rec.target_id)) {
            it.voided = true; it.status = 'Void'
            for (const s of it.services || []) { s.status = 'Void'; s.voided = true }
          }
        }
      } else {
        order.status = 'Void'
      }
      MOCK_ACTIVITY_LOGS.unshift({
        id: `log-${Date.now()}`,
        action: 'void_request.approved',
        ticket_id: rec.ticket_id,
        description: `${actor.name} approved and executed void request (${rec.target_type}) on Order ${rec.ticket_id}`,
        user: { id: actor.id, name: actor.name, role: actor.role },
        created_at: nowIso,
      })
      return { message: 'Void request approved and executed.' }
    }
    if (order) { order.is_locked = false; order.locked = false }
    MOCK_ACTIVITY_LOGS.unshift({
      id: `log-${Date.now()}`,
      action: 'edit_request.approved',
      ticket_id: rec.ticket_id,
      description: `${actor.name} approved edit request — Order ${rec.ticket_id} unlocked`,
      user: { id: actor.id, name: actor.name, role: actor.role },
      created_at: nowIso,
    })
    return { message: 'Edit request approved. Order is now unlocked.' }
  }
  if (method === 'post' && path === '/stock-batches/match-preview') {
    const rawItems = Array.isArray(body?.items) ? body.items : []
    if (rawItems.length === 0) throw apiError(422, 'Please add at least one item to preview.')
    return buildStockMatchPreview(rawItems, MOCK_INVENTORY)
  }
  if (method === 'post' && path === '/stock-batches') {
    const rawItems = Array.isArray(body?.items) ? body.items : []
    if (rawItems.length === 0) throw apiError(422, 'Please add at least one item to import.')
    const actor = getCurrentUser()
    const batchId = MOCK_STOCK_BATCHES.length + 1
    const nowIso = new Date().toISOString()
    const supplier = String(body.supplier || body.supplier_name || 'Unknown Supplier').trim() || 'Unknown Supplier'
    const purchaseDate = body.date || body.purchase_date || nowIso.split('T')[0]

    // 1. Optional catalog rename migrations
    const migrations = new Map()
    for (const row of rawItems) {
      if (row.rename_sku && row.match_name && row.name) {
        const oldClean = cleanPartName(row.match_name).toLowerCase()
        const newClean = cleanPartName(row.name)
        if (oldClean && newClean.toLowerCase() !== oldClean) migrations.set(oldClean, newClean)
      }
    }
    if (migrations.size > 0) {
      for (const invRec of MOCK_INVENTORY) {
        const invClean = cleanPartName(invRec.name || '', invRec.model || invRec.device_model || '').toLowerCase()
        if (migrations.has(invClean)) {
          invRec.name = cleanPartName(migrations.get(invClean), invRec.model || invRec.device_model || '')
        }
      }
    }

    let totalCost = 0
    let totalRevenue = 0
    const savedItems = []

    for (const row of rawItems) {
      const qty = Math.max(1, Math.round(Number(row.quantity) || 1))
      const cost = Math.max(0, Number(row.cost_price) || 0)
      const selling = Math.max(0, Number(row.selling_price) || 0)
      const lowStock = Math.max(0, Number(row.low_stock_threshold ?? 2))
      const model = String(row.model || '').trim()
      const variant = String(row.variant || '').trim()
      const category = String(row.category || 'General').trim() || 'General'
      const subcategory = String(row.subcategory || '').trim()
      const cleanedName = cleanPartName(row.name, model)

      totalCost += cost * qty
      totalRevenue += selling * qty

      let inv = row.inventory_id ? MOCK_INVENTORY.find(i => String(i.id) === String(row.inventory_id)) : null
      if (!inv) {
        const nameLower = cleanedName.toLowerCase()
        const modelLower = model.toLowerCase()
        const variantLower = variant.toLowerCase()
        inv = MOCK_INVENTORY.find(i =>
          cleanPartName(i.name || '', i.model || i.device_model || '').toLowerCase() === nameLower &&
          String(i.model || i.device_model || '').trim().toLowerCase() === modelLower &&
          String(i.variant || '').trim().toLowerCase() === variantLower
        ) || null
      }

      if (inv) {
        inv.quantity = (Number(inv.quantity) || 0) + qty
        if (cost > 0) inv.cost_price = cost
        if (selling > 0) inv.selling_price = selling
        if (category && !inv.category) inv.category = category
        if (subcategory) inv.subcategory = subcategory
        if (cleanedName) inv.name = cleanedName
      } else {
        inv = {
          id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: cleanedName,
          model: model || 'Universal',
          device_model: model || 'Universal',
          variant,
          type: category,
          category,
          subcategory,
          quantity: qty,
          cost_price: cost,
          selling_price: selling,
          low_stock_threshold: lowStock,
          min_stock: lowStock,
          created_at: nowIso,
        }
        MOCK_INVENTORY.unshift(inv)
      }

      savedItems.push({
        id: `sbi-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        inventory_id: inv.id,
        name: cleanedName,
        model,
        variant,
        category,
        subcategory,
        quantity: qty,
        cost_price: cost,
        selling_price: selling,
      })
    }

    const batch = {
      id: batchId,
      supplier,
      supplier_name: supplier,
      date: purchaseDate,
      purchase_date: purchaseDate,
      totalCost,
      total_cost: totalCost,
      totalRevenue,
      total_revenue: totalRevenue,
      created_by: actor?.id || null,
      creatorName: actor?.name || 'Admin',
      items: savedItems,
      created_at: nowIso,
    }
    MOCK_STOCK_BATCHES.unshift(batch)
    pushMockActivity('stock_batch_imported', `Imported stock batch #${batchId} from '${supplier}' (${savedItems.length} items, Total Cost: ₦${totalCost.toLocaleString()})`, null)
    return { message: 'Stock purchase batch saved successfully!', batch }
  }
  if (method === 'post' && /^\/stock-batches\/[^/]+\/rollback$/.test(path)) {
    const id = path.split('/')[2]
    const idx = MOCK_STOCK_BATCHES.findIndex(b => String(b.id) === String(id))
    if (idx === -1) throw apiError(404, 'Stock batch not found.')
    const batch = MOCK_STOCK_BATCHES[idx]
    for (const item of batch.items || []) {
      if (item.inventory_id) {
        const inv = MOCK_INVENTORY.find(i => String(i.id) === String(item.inventory_id))
        if (inv) inv.quantity = Math.max(0, (Number(inv.quantity) || 0) - Math.max(1, Number(item.quantity) || 1))
      }
    }
    MOCK_STOCK_BATCHES.splice(idx, 1)
    pushMockActivity('stock_batch_rolled_back', `Rolled back stock batch #${id} from '${batch.supplier}'`, null)
    return { message: `Stock batch #${id} rolled back and stock quantities adjusted successfully.` }
  }
  if (method === 'patch' && /^\/stock-batches\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const batch = MOCK_STOCK_BATCHES.find(b => String(b.id) === String(id))
    if (!batch) throw apiError(404, 'Stock batch not found.')
    if (body.supplier_name !== undefined || body.supplier !== undefined) {
      batch.supplier = String(body.supplier_name ?? body.supplier ?? 'Unknown Supplier').trim() || 'Unknown Supplier'
      batch.supplier_name = batch.supplier
    }
    if (body.purchase_date || body.date) {
      batch.date = body.purchase_date || body.date
      batch.purchase_date = batch.date
    }
    pushMockActivity('stock_batch_updated', `Updated stock batch #${id} details (Supplier: ${batch.supplier})`, null)
    return { message: 'Stock batch supplier details updated successfully.', batch }
  }
  if (method === 'delete' && /^\/stock-batches\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const idx = MOCK_STOCK_BATCHES.findIndex(b => String(b.id) === String(id))
    if (idx === -1) throw apiError(404, 'Stock batch not found.')
    MOCK_STOCK_BATCHES.splice(idx, 1)
    return { message: 'Stock batch deleted successfully.' }
  }
  if (method === 'post' && path === '/inventory') {
    const rec = {
      id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: body.name || 'Item',
      model: body.model || body.device_model || '',
      device_model: body.model || body.device_model || '',
      variant: body.variant || '',
      category: body.category || 'General',
      subcategory: String(body.subcategory || '').trim(),
      type: body.type || body.category || 'Product',
      quantity: Number(body.quantity ?? body.stock) || 0,
      cost_price: Number(body.cost_price ?? body.cost) || 0,
      selling_price: Number(body.selling_price ?? body.price) || 0,
      low_stock_threshold: Number(body.low_stock_threshold ?? body.min_stock) || 2,
      created_at: new Date().toISOString(),
    }
    MOCK_INVENTORY.unshift(rec)
    return rec
  }
  if ((method === 'put' || method === 'patch') && /^\/inventory\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const inv = MOCK_INVENTORY.find(i => String(i.id) === String(id))
    if (!inv) throw apiError(404, 'Inventory item not found.')
    Object.assign(inv, body)
    if ('subcategory' in body) inv.subcategory = String(body.subcategory || '').trim()
    return inv
  }
  if (method === 'post' && path === '/categories') {
    const name = String(body?.name || body?.category_name || '').trim()
    if (!name) throw apiError(422, 'Category name is required.')
    if (!MOCK_SAVED_CATEGORIES.has(name)) MOCK_SAVED_CATEGORIES.set(name, new Set())
    return { ok: true, message: `Category "${name}" saved.`, category: { name } }
  }
  if (method === 'post' && path === '/subcategories') {
    const cat = String(body?.category || '').trim()
    const names = Array.isArray(body?.names)
      ? body.names
      : String(body?.name || body?.subcategory || '').split(',').map(s => s.trim()).filter(Boolean)
    if (!cat || !names.length) throw apiError(422, 'Category and subcategory name are required.')
    if (!MOCK_SAVED_CATEGORIES.has(cat)) MOCK_SAVED_CATEGORIES.set(cat, new Set())
    const set = MOCK_SAVED_CATEGORIES.get(cat)
    for (const n of names) set.add(n)
    return { ok: true, message: `Added ${names.length} subcategory(s) under "${cat}".`, subcategories: [...set] }
  }
  if (method === 'put' && path === '/subcategories/rename') {
    const cat = String(body?.category || '').trim()
    const oldName = String(body?.old_name || '').trim()
    const newName = String(body?.new_name || '').trim()
    if (!cat || !oldName || !newName) throw apiError(422, 'Category, old name, and new name are required.')
    let updated = 0
    for (const inv of MOCK_INVENTORY) {
      if (String(inv.category || '').trim().toLowerCase() === cat.toLowerCase() && String(inv.subcategory || '').trim().toLowerCase() === oldName.toLowerCase()) {
        inv.subcategory = newName
        updated++
      }
    }
    const saved = MOCK_SAVED_CATEGORIES.get(cat)
    if (saved) { saved.delete(oldName); saved.add(newName) }
    return { message: `Renamed subcategory "${oldName}" to "${newName}" (${updated} items).`, updated_count: updated }
  }
  if (method === 'delete' && path === '/subcategories') {
    const cat = String(body?.category || '').trim()
    const name = String(body?.name || '').trim()
    if (!cat || !name) throw apiError(422, 'Category and subcategory name are required.')
    let updated = 0
    for (const inv of MOCK_INVENTORY) {
      if (String(inv.category || '').trim().toLowerCase() === cat.toLowerCase() && String(inv.subcategory || '').trim().toLowerCase() === name.toLowerCase()) {
        inv.subcategory = ''
        updated++
      }
    }
    const saved = MOCK_SAVED_CATEGORIES.get(cat)
    if (saved) saved.delete(name)
    return { message: `Cleared subcategory "${name}" from ${updated} items.`, updated_count: updated }
  }
  return { ok: true, message: 'Changes saved.', data: body }
}

import { normalizePath as normFbPath } from './firebase/helpers'
import { cleanPartName, buildStockMatchPreview } from './firebase/stockBatchMatcher'
import { handleOrdersAndPayments } from './firebase/ordersPayments'
import { handleCatalogAndOps } from './firebase/catalogOps'

// Only allow mock mode during local development; fail closed in production
const isMockMode = () =>
  Boolean(import.meta.env.DEV) && import.meta.env.VITE_USE_MOCK_API === 'true'

async function dispatchFirebase(method, url, body = {}, config = {}) {
  const path = normFbPath(url)
  const params = config?.params || {}
  const res = await handleOrdersAndPayments(method, path, body, params)
  if (res !== undefined) return res
  return await handleCatalogAndOps(method, path, body, params)
}

const http = {
  async get(url, config) {
    if (!isMockMode()) return { data: await dispatchFirebase('get', url, {}, config) }
    return { data: resolveMockGet(url, config) }
  },
  async post(url, body, config) {
    if (!isMockMode()) return { data: await dispatchFirebase('post', url, body, config) }
    return { data: resolveMockMutation('post', url, body, config) }
  },
  async put(url, body, config) {
    if (!isMockMode()) return { data: await dispatchFirebase('put', url, body, config) }
    return { data: resolveMockMutation('put', url, body, config) }
  },
  async patch(url, body, config) {
    if (!isMockMode()) return { data: await dispatchFirebase('patch', url, body, config) }
    return { data: resolveMockMutation('patch', url, body, config) }
  },
  async delete(url, config) {
    if (!isMockMode()) return { data: await dispatchFirebase('delete', url, config?.data || {}, config) }
    return { data: resolveMockMutation('delete', url, config?.data, config) }
  },
}

const FIREBASE_ERROR_MAP = {
  'auth/invalid-credential': 'Incorrect email or password. Please try again.',
  'auth/wrong-password': 'Incorrect email or password. Please try again.',
  'auth/user-not-found': 'No account was found with that email address.',
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/weak-password': 'Password is too weak. Please choose a stronger password.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network error. Please check your internet connection and try again.',
  'auth/popup-closed-by-user': 'Sign-in was cancelled before completing.',
  'auth/user-disabled': 'This account has been disabled. Please contact an administrator.',
  'permission-denied': 'You do not have permission to perform this action.',
  'unauthenticated': 'Your session has expired. Please sign in again.',
  'not-found': 'The requested record could not be found.',
  'unavailable': 'Service is temporarily unavailable. Please try again shortly.',
  'deadline-exceeded': 'The request timed out. Please try again.',
  'resource-exhausted': 'Service is busy right now. Please try again in a moment.',
}

const TECHNICAL_PATTERNS = [
  /^(TypeError|ReferenceError|SyntaxError|RangeError|URIError|FirebaseError|AxiosError)/i,
  /Cannot read propert(y|ies) of/i,
  /is not a function/i,
  /is not defined/i,
  /Request failed with status code/i,
  /Network Error/i,
  /ECONNREFUSED|ETIMEDOUT|ENOTFOUND|ERR_NETWORK|ERR_BAD_/i,
  /SQLSTATE|PDOException|Undefined index|Undefined array key/i,
  /Firebase:\s*Error/i,
]

function sanitizeMessage(raw, fallback) {
  const text = String(raw || '').trim()
  if (!text) return fallback

  // Check for Firebase error codes embedded in strings like "Firebase: Error (auth/invalid-credential)."
  const codeMatch = text.match(/\(([^)]+)\)/)
  if (codeMatch && FIREBASE_ERROR_MAP[codeMatch[1]]) {
    return FIREBASE_ERROR_MAP[codeMatch[1]]
  }
  if (FIREBASE_ERROR_MAP[text]) {
    return FIREBASE_ERROR_MAP[text]
  }
  if (TECHNICAL_PATTERNS.some((re) => re.test(text))) {
    return fallback
  }
  return text
}

export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err) return fallback

  // Direct Firebase error code
  const code = err?.code && String(err.code).trim()
  if (code && FIREBASE_ERROR_MAP[code]) {
    return FIREBASE_ERROR_MAP[code]
  }

  // Validation field errors
  if (err?.response?.data?.errors && typeof err.response.data.errors === 'object') {
    const fieldErrors = Object.values(err.response.data.errors).flat().filter(Boolean)
    if (fieldErrors.length > 0 && typeof fieldErrors[0] === 'string') {
      return sanitizeMessage(fieldErrors[0], fallback)
    }
  }

  // API / business rule message (422 / 400 / 403 / 404)
  if (err?.response?.data?.message) {
    return sanitizeMessage(err.response.data.message, fallback)
  }
  if (err?.response?.data?.error) {
    return sanitizeMessage(err.response.data.error, fallback)
  }

  // HTTP status-based friendly fallbacks
  const status = err?.response?.status
  if (status === 401) return 'Your session has expired. Please sign in again.'
  if (status === 403) return 'You do not have permission to perform this action.'
  if (status === 404) return 'The requested record could not be found.'
  if (status === 429) return 'Too many requests. Please wait a moment and try again.'
  if (status >= 500) return 'Something went wrong on our end. Please try again.'

  if (typeof err === 'string') return sanitizeMessage(err, fallback)
  if (err?.message) return sanitizeMessage(err.message, fallback)
  return fallback
}

export default http
