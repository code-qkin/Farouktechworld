import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  runTransaction,
  writeBatch,
  increment,
  getCountFromServer,
} from 'firebase/firestore'
import { db, auth } from '../../firebaseConfig'

export function firestoreIncrement(n) {
  return increment(n)
}

/**
 * Commits an array of Firestore write operations using atomic writeBatch() chunks.
 * Each op: { type: 'set' | 'update' | 'delete', col: string, id: string, data?: object, merge?: boolean }
 * Reports real chunk-by-chunk progress via onProgress({ completed, total, pct }).
 */
export async function commitWriteBatchChunks(ops, { chunkSize = 200, onProgress } = {}) {
  if (!Array.isArray(ops) || ops.length === 0) {
    onProgress?.({ completed: 0, total: 0, pct: 100 })
    return
  }
  const safeChunk = Math.max(1, Math.min(400, Number(chunkSize) || 200))
  const touchedCols = new Set()
  let completed = 0
  const total = ops.length

  for (let i = 0; i < total; i += safeChunk) {
    const slice = ops.slice(i, i + safeChunk)
    const batch = writeBatch(db)
    for (const op of slice) {
      const ref = doc(db, op.col, String(op.id))
      touchedCols.add(op.col)
      if (op.type === 'delete') {
        batch.delete(ref)
      } else if (op.type === 'update') {
        batch.update(ref, op.data)
      } else {
        batch.set(ref, op.data, op.merge ? { merge: true } : undefined)
      }
    }
    await batch.commit()
    completed = Math.min(total, i + slice.length)
    onProgress?.({
      completed,
      total,
      pct: Math.round((completed / total) * 100),
    })
  }

  for (const col of touchedCols) {
    invalidateCollection(col)
  }
}

// In-memory collection cache (5-minute fresh TTL + Stale-While-Revalidate + O(1) byId lookup)
// Write operations apply surgical write-through updates instead of nuking the entire 8,700+ doc cache
const COLLECTION_TTL_MS = 5 * 60_000
const collectionCache = new Map()
const inflightRequests = new Map()

function stampTs(rec) {
  if (!rec || typeof rec !== 'object') return rec
  const raw = rec.created_at || rec.date || rec.timestamp
  const ts = raw ? new Date(raw).getTime() : 0
  rec._ts = Number.isFinite(ts) ? ts : 0
  return rec
}

function cacheUpsert(name, record) {
  if (!record || record.id === undefined) return
  const entry = collectionCache.get(name)
  if (!entry) return
  const key = String(record.id)
  const stamped = stampTs({ ...record })
  const prev = entry.byId.get(key)
  if (prev) {
    const idx = entry.data.indexOf(prev)
    if (idx !== -1) entry.data[idx] = stamped
    else entry.data.unshift(stamped)
  } else {
    entry.data.unshift(stamped)
  }
  entry.byId.set(key, stamped)
}

function cacheRemove(name, id) {
  const entry = collectionCache.get(name)
  if (!entry) return
  const key = String(id)
  const prev = entry.byId.get(key)
  if (prev) {
    const idx = entry.data.indexOf(prev)
    if (idx !== -1) entry.data.splice(idx, 1)
    entry.byId.delete(key)
  }
}

export function invalidateCollection(name) {
  collectionCache.delete(name)
  inflightRequests.delete(name)
}

export function normalizePath(url) {
  return String(url || '').split('?')[0].replace(/^\/+/, '/')
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function generateTicketId() {
  const now = new Date()
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let rand = ''
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(8)
    crypto.getRandomValues(bytes)
    for (const b of bytes) rand += alphabet[b % alphabet.length]
  } else {
    for (let i = 0; i < 8; i++) rand += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return `FTW-${ym}-${rand}`
}

function maskCustomerName(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'Customer'
  if (parts.length === 1) return parts[0]
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`
}

export async function syncPublicTracking(order) {
  if (!order) return
  const key = String(order.ticket_id || order.ticketId || order.id || '').trim().toUpperCase()
  if (!key) return
  try {
    const items = Array.isArray(order.items) ? order.items : []
    const firstItem = items[0] || null
    const steps = items.flatMap((it) =>
      (it.services || []).map((s) => ({
        label: s.service_name || s.service || 'Repair Task',
        status: s.status || 'Pending',
      }))
    )
    await setDoc(doc(db, 'PublicTracking', key), {
      ticketId: key,
      device: firstItem?.device_model || firstItem?.deviceModel || firstItem?.name || 'Device',
      customer: maskCustomerName(order.customer?.name || order.customer_name),
      status: order.status || 'Pending',
      paymentStatus: order.payment_status || order.paymentStatus || 'Unpaid',
      totalCost: Number(order.total_cost ?? order.totalCost ?? 0),
      amountPaid: Number(order.amount_paid ?? order.amountPaid ?? 0),
      balance: Number(order.balance ?? 0),
      updatedAt: order.created_at || new Date().toISOString(),
      steps: steps.length > 0 ? steps : [{ label: 'Diagnostics & Repair', status: order.status || 'Pending' }],
    })
  } catch {
    // Non-blocking sanitized mirror sync
  }
}

export async function syncPublicCatalogItem(item) {
  if (!item || !item.id) return
  try {
    const price = Number(item.selling_price ?? item.price ?? 0)
    if (price <= 0) {
      await deleteDoc(doc(db, 'PublicCatalog', String(item.id))).catch(() => {})
      return
    }
    await setDoc(doc(db, 'PublicCatalog', String(item.id)), {
      id: String(item.id),
      name: item.name || 'Part',
      category: item.category || 'Accessories',
      subcategory: String(item.subcategory || '').trim(),
      device_model: item.device_model || item.model || '',
      selling_price: price,
      inStock: Number(item.quantity ?? 0) > 0,
    })
  } catch {
    // Non-blocking sanitized mirror sync
  }
}

export async function removePublicCatalogItem(id) {
  if (!id) return
  try {
    await deleteDoc(doc(db, 'PublicCatalog', String(id)))
  } catch {
    // Non-blocking
  }
}

function fetchCollectionFromNetwork(name) {
  if (inflightRequests.has(name)) return inflightRequests.get(name)
  const req = getDocs(collection(db, name))
    .then((snap) => {
      const byId = new Map()
      const data = snap.docs.map((d) => {
        const rec = stampTs({ id: d.id, ...d.data() })
        byId.set(String(d.id), rec)
        return rec
      })
      collectionCache.set(name, { data, byId, ts: Date.now() })
      inflightRequests.delete(name)
      return data
    })
    .catch((err) => {
      inflightRequests.delete(name)
      throw err
    })
  inflightRequests.set(name, req)
  return req
}

export function isCollectionCached(name) {
  const cached = collectionCache.get(name)
  return Boolean(cached && cached.data && cached.data.length >= 0)
}

export function warmCollectionInBackground(name) {
  if (collectionCache.has(name) || inflightRequests.has(name)) return
  fetchCollectionFromNetwork(name).catch(() => {})
}

export async function getCollectionCount(name) {
  const cached = collectionCache.get(name)
  if (cached && Date.now() - cached.ts < COLLECTION_TTL_MS) {
    return cached.data.length
  }
  try {
    const snap = await getCountFromServer(collection(db, name))
    return snap.data().count
  } catch {
    return 0
  }
}

export async function listCollection(name, { force = false } = {}) {
  const now = Date.now()
  if (!force) {
    const cached = collectionCache.get(name)
    if (cached) {
      // Fresh cache: instant 0ms return
      if (now - cached.ts < COLLECTION_TTL_MS) {
        return cached.data
      }
      // Stale-While-Revalidate: return cached data instantly & refresh silently in background
      fetchCollectionFromNetwork(name).catch(() => {})
      return cached.data
    }
    if (inflightRequests.has(name)) {
      return inflightRequests.get(name)
    }
  }
  return fetchCollectionFromNetwork(name)
}

export async function queryCollection(name, constraints = []) {
  const q = query(collection(db, name), ...constraints)
  const snap = await getDocs(q)
  return snap.docs.map((d) => stampTs({ id: d.id, ...d.data() }))
}

export async function getById(name, id) {
  const key = String(id)
  const cached = collectionCache.get(name)
  if (cached && Date.now() - cached.ts < COLLECTION_TTL_MS) {
    const hit = cached.byId.get(key)
    if (hit) return hit
  }
  const snap = await getDoc(doc(db, name, key))
  if (!snap.exists()) return null
  const rec = stampTs({ id: snap.id, ...snap.data() })
  cacheUpsert(name, rec)
  return rec
}

export async function createDocIfAbsent(name, id, data) {
  const ref = doc(db, name, String(id))
  const record = { id: String(id), ...data }
  await runTransaction(db, async (tx) => {
    const existing = await tx.get(ref)
    if (existing.exists()) {
      const err = new Error('A record with this ID already exists. Please try again.')
      err.code = 'already-exists'
      throw err
    }
    tx.set(ref, record)
  })
  cacheUpsert(name, record)
  if (name === 'Orders') syncPublicTracking(record)
  if (name === 'Inventory') syncPublicCatalogItem(record)
  return record
}

export async function adjustInventoryStock(inventoryId, delta) {
  if (!inventoryId || !Number.isFinite(delta) || delta === 0) return null
  const ref = doc(db, 'Inventory', String(inventoryId))
  let updated = null
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref)
    if (!snap.exists()) return
    const cur = snap.data()
    const nextQty = Math.max(0, (Number(cur.quantity) || 0) + delta)
    tx.update(ref, { quantity: nextQty })
    updated = { id: snap.id, ...cur, quantity: nextQty }
  })
  if (updated) {
    cacheUpsert('Inventory', updated)
    syncPublicCatalogItem(updated)
  }
  return updated
}

export async function upsertDoc(name, id, data) {
  const ref = doc(db, name, String(id))
  const record = { id: String(id), ...data }
  await setDoc(ref, record, { merge: true })
  const prev = collectionCache.get(name)?.byId.get(String(id))
  const merged = prev ? { ...prev, ...record } : record
  cacheUpsert(name, merged)
  if (name === 'Orders') syncPublicTracking(merged)
  if (name === 'Inventory') syncPublicCatalogItem(merged)
  return merged
}

export async function patchDoc(name, id, data) {
  const ref = doc(db, name, String(id))
  await updateDoc(ref, data)
  const prev = collectionCache.get(name)?.byId.get(String(id))
  let updated
  if (prev) {
    updated = { ...prev, ...data, id: String(id) }
  } else {
    const snap = await getDoc(ref)
    updated = snap.exists() ? { id: snap.id, ...snap.data() } : { id: String(id), ...data }
  }
  cacheUpsert(name, updated)
  if (name === 'Orders') syncPublicTracking(updated)
  if (name === 'Inventory') syncPublicCatalogItem(updated)
  return updated
}

export async function removeDoc(name, id) {
  await deleteDoc(doc(db, name, String(id)))
  cacheRemove(name, id)
  if (name === 'Inventory') removePublicCatalogItem(id)
  if (name === 'Orders') deleteDoc(doc(db, 'PublicTracking', String(id).toUpperCase())).catch(() => {})
  return { ok: true }
}

export function apiErr(status, message) {
  const err = new Error(message)
  err.response = { status, data: { message } }
  return err
}

export function getCurrentActor() {
  const fbUser = auth?.currentUser
  let cached = null
  try {
    if (typeof sessionStorage !== 'undefined') {
      const raw = sessionStorage.getItem('ftw_user')
      if (raw) {
        const parsed = JSON.parse(raw)
        if (!fbUser || String(parsed?.uid || parsed?.id) === String(fbUser.uid)) {
          cached = parsed
        }
      }
    }
  } catch {
    // ignore storage errors
  }
  const id = fbUser?.uid || cached?.uid || cached?.id || null
  const name = cached?.name || fbUser?.displayName || fbUser?.email?.split('@')[0] || 'Staff'
  const email = fbUser?.email || cached?.email || ''
  const role = cached?.role || ''
  return { id, name, email, role }
}

export async function logActivity(action, description, options = {}) {
  try {
    const actor = getCurrentActor()
    const ticketId = options?.ticket_id || options?.meta?.ticket_id || null
    const entityType = options?.entity_type || null
    const entityId = options?.entity_id || null
    // Only store explicit user-facing metadata — never leak internal entity_type/entity_id/ticket_id into meta chips
    const rawMeta = options?.meta && typeof options.meta === 'object' ? options.meta : null
    await addDoc(collection(db, 'ActivityLogs'), {
      action,
      description,
      ticket_id: ticketId,
      entity_type: entityType,
      entity_id: entityId,
      meta: rawMeta && Object.keys(rawMeta).length > 0 ? rawMeta : null,
      user_id: actor.id,
      user_email: actor.email || 'system',
      user_name: actor.name,
      role: actor.role,
      user: { id: actor.id, name: actor.name, role: actor.role },
      created_at: new Date().toISOString(),
    })
    invalidateCollection('ActivityLogs')
  } catch {
    // Non-blocking audit log
  }
}

export function paginate(items, params = {}) {
  if (params.all === '1' || params.all === true) {
    return {
      data: items,
      total: items.length,
      current_page: 1,
      last_page: 1,
      per_page: items.length || 50,
    }
  }
  const page = Math.max(1, Number(params.page) || 1)
  const perPage = Math.max(1, Number(params.per_page) || 50)
  const start = (page - 1) * perPage
  const slice = items.slice(start, start + perPage)
  return {
    data: slice,
    total: items.length,
    current_page: page,
    last_page: Math.max(1, Math.ceil(items.length / perPage)),
    per_page: perPage,
  }
}

export function computeOrderTotals(order) {
  const items = Array.isArray(order.items) ? order.items : []
  let subtotal = 0
  for (const item of items) {
    if (item.voided || item.status === 'Void') continue
    if (item.type === 'repair') {
      if (item.is_returned) continue
      const svcs = Array.isArray(item.services) ? item.services : []
      for (const s of svcs) {
        if (s.voided || ['Void', 'Voided', 'Returned'].includes(s.status)) continue
        subtotal += Math.max(0, (Number(s.cost ?? s.price) || 0) - (Number(s.discount) || 0))
      }
    } else {
      const qty = Math.max(0, (Number(item.qty ?? item.quantity) || 1) - (Number(item.returned_qty) || 0))
      const unit = Number(item.unit_price ?? item.price ?? item.selling_price) || 0
      subtotal += Math.max(0, qty * unit - (Number(item.discount) || 0))
    }
  }
  const orderDiscount = Number(order.discount) || 0
  const totalCost = Math.max(0, subtotal - orderDiscount)
  const payments = Array.isArray(order.payments) ? order.payments : []
  const amountPaid = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0)
  const balance = Math.max(0, totalCost - amountPaid)
  const paymentStatus =
    balance <= 0 && totalCost > 0
      ? 'Paid'
      : amountPaid > 0
      ? 'Part Payment'
      : totalCost === 0
      ? 'Paid'
      : 'Unpaid'

  return {
    subtotal,
    total_cost: totalCost,
    totalCost,
    amount_paid: amountPaid,
    amountPaid,
    balance,
    payment_status: paymentStatus,
    paymentStatus,
  }
}

export function parseLocalDayBound(str, endOfDay = false) {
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

export function matchesDateFilter(dateStr, period, fromDate, toDate) {
  const p = String(period || 'all').toLowerCase().trim()
  if ((p === 'all' || p === '') && !fromDate && !toDate) return true
  const ts = new Date(dateStr || 0).getTime()
  if (!ts || Number.isNaN(ts)) return false
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const dayOfWeekIso = now.getDay() === 0 ? 7 : now.getDay()

  if (p === 'today') return ts >= startOfToday
  if (p === 'yesterday') return ts >= startOfToday - 86400000 && ts < startOfToday
  if (p === 'week' || p === 'this_week' || p === 'this week') {
    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (dayOfWeekIso - 1)).getTime()
    return ts >= startOfWeek
  }
  if (p === '7d') return ts >= startOfToday - 7 * 86400000
  if (p === '30d') return ts >= startOfToday - 30 * 86400000
  if (p === 'month' || p === 'this_month' || p === 'this month') {
    return ts >= new Date(now.getFullYear(), now.getMonth(), 1).getTime()
  }
  if (p === 'last_month' || p === 'last month') {
    const startLast = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime()
    const startThis = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
    return ts >= startLast && ts < startThis
  }
  if (p === 'year' || p === 'this_year' || p === 'this year') {
    return ts >= new Date(now.getFullYear(), 0, 1).getTime()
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

export function computeOrdersStats(orders = []) {
  let netRevenue = 0
  let activeTickets = 0
  let devicesInShop = 0
  let pendingCount = 0
  let inProgressCount = 0
  let readyCount = 0
  let completedCount = 0
  let collectedCount = 0
  let unpaidBalance = 0

  const now = new Date()
  const dayOfWeekIso = now.getDay() === 0 ? 7 : now.getDay()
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

  const repairCounts = new Map()
  const sellerMap = new Map()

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
  }
}
