/**
 * Full Idempotent v1 -> v2 Firestore Data Migration Script (Admin SDK)
 *
 * Defaults to DRY-RUN (100% READ-ONLY) so live data is never modified accidentally!
 *
 * What it does on --apply:
 *   1. Users: normalize roles/status, hydrate is_technician, auto-verify existing active staff.
 *   2. Services: if flat v1 docs exist (e.g. 856 model rows), backs them up to `Services_v1_backup`,
 *      writes grouped v2 Services with `price_rules`, and removes old flat docs.
 *   3. Inventory: normalize v2 fields + populate sanitized `PublicCatalog` (no cost_price/quantity).
 *   4. Orders: normalize v2 fields + extract v1 sibling part items -> `PartsUsed`,
 *      extract `paymentHistory` -> `Payments`, and populate sanitized `PublicTracking` (no PII).
 *   5. Customers: enrich with aggregated order counts, total spent, and outstanding balance.
 *
 * Usage:
 *   node scripts/migrate-v1-to-v2.mjs --prod --dry-run
 *   node scripts/migrate-v1-to-v2.mjs --prod --apply
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const args = process.argv.slice(2)
const apply = args.includes('--apply')
const keyFlagIdx = args.indexOf('--key')
const keyCandidates = [
  keyFlagIdx !== -1 ? args[keyFlagIdx + 1] : null,
  process.env.GOOGLE_APPLICATION_CREDENTIALS,
  path.resolve('serviceAccountKey.json'),
  'C:/Users/HP/OneDrive/Desktop/migration/serviceAccountKey.json',
].filter(Boolean)

const keyPath = keyCandidates.find((p) => fs.existsSync(p))
if (!keyPath) {
  console.error('❌ Could not find serviceAccountKey.json. Pass --key <path> or set GOOGLE_APPLICATION_CREDENTIALS.')
  process.exit(1)
}

function getAdminRequire() {
  const requireHere = createRequire(import.meta.url)
  try {
    requireHere.resolve('firebase-admin/app')
    return requireHere
  } catch {
    const migrationPkg = 'C:/Users/HP/OneDrive/Desktop/migration/package.json'
    if (fs.existsSync(migrationPkg)) return createRequire(migrationPkg)
    throw new Error('firebase-admin is not installed.')
  }
}

const adminReq = getAdminRequire()
const { initializeApp, cert } = adminReq('firebase-admin/app')
const { getFirestore } = adminReq('firebase-admin/firestore')
const serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'))

initializeApp({ credential: cert(serviceAccount) })
const db = getFirestore()

function toIso(val) {
  if (!val) return new Date().toISOString()
  if (typeof val === 'string') return val
  if (typeof val.toDate === 'function') return val.toDate().toISOString()
  if (val._seconds) return new Date(val._seconds * 1000).toISOString()
  if (val.seconds) return new Date(val.seconds * 1000).toISOString()
  return new Date().toISOString()
}

function cleanStr(v) {
  const s = String(v ?? '').trim()
  if (!s || /^null+$/i.test(s) || /^undefined$/i.test(s) || s === 'N/A' || s === '-') return ''
  return s
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
}

function maskName(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'Customer'
  if (parts.length === 1) return parts[0]
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`
}

async function flushOps(ops, label = '') {
  if (!apply || ops.length === 0) return
  const CHUNK = 400
  for (let i = 0; i < ops.length; i += CHUNK) {
    const batch = db.batch()
    for (const op of ops.slice(i, i + CHUNK)) {
      if (op.type === 'delete') batch.delete(op.ref)
      else batch.set(op.ref, op.data, op.merge ? { merge: true } : undefined)
    }
    await batch.commit()
    if (label && ops.length > CHUNK) {
      process.stdout.write(`   ${label}: ${Math.min(i + CHUNK, ops.length)}/${ops.length}\r`)
    }
  }
  if (label && ops.length > CHUNK) process.stdout.write('\n')
}

async function migrateUsers() {
  const snap = await db.collection('Users').get()
  const ops = []
  const userByName = new Map()
  let autoVerified = 0

  for (const d of snap.docs) {
    const u = d.data()
    const rawRole = String(u.role || 'pending').toLowerCase().trim().replace(/\s+/g, '_')
    const role = rawRole === 'worker' ? 'technician' : rawRole
    const status = String(u.status || 'active').toLowerCase().trim()
    const isTech = Boolean(u.isTechnician ?? u.is_technician ?? role === 'technician')
    const emailVerified = u.email_verified ?? (status === 'active')
    if (emailVerified) autoVerified++

    const name = cleanStr(u.name) || cleanStr(u.email).split('@')[0] || 'Staff'
    if (name) userByName.set(name.toLowerCase(), { id: d.id, name })

    ops.push({
      ref: db.collection('Users').doc(d.id),
      data: {
        id: d.id,
        uid: u.uid || d.id,
        name,
        email: cleanStr(u.email),
        phone: cleanStr(u.phone),
        role,
        status,
        is_technician: isTech,
        email_verified: emailVerified,
        created_at: toIso(u.created_at || u.createdAt),
      },
      merge: true,
    })
  }

  await flushOps(ops, 'Users')
  return { total: snap.size, autoVerified, userByName }
}

async function migrateServices() {
  const snap = await db.collection('Services').get()
  const flatDocs = snap.docs.filter((d) => !Array.isArray(d.data().price_rules) && !d.id.startsWith('svc-'))

  if (flatDocs.length === 0) {
    return { total: snap.size, grouped: snap.size, backedUp: 0, alreadyGrouped: true }
  }

  const backupOps = []
  const svcMap = new Map()

  for (const d of flatDocs) {
    const s = d.data()
    backupOps.push({ ref: db.collection('Services_v1_backup').doc(d.id), data: s, merge: false })

    const name = cleanStr(s.service || s.name) || 'Repair Service'
    const price = Number(s.price ?? s.base_price ?? 0)
    const id = `svc-${slugify(name) || svcMap.size + 1}`

    if (!svcMap.has(name)) {
      svcMap.set(name, {
        id,
        name,
        category: cleanStr(s.category) || 'Repair',
        base_price: price > 0 ? price : 0,
        duration: cleanStr(s.duration) || 'Same Day',
        warranty_days: Number(s.warranty_days ?? 0),
        price_rules: [],
      })
    }
    const entry = svcMap.get(name)
    const model = cleanStr(s.model)
    if (model) {
      entry.price_rules.push({
        id: d.id,
        model_pattern: model,
        price,
      })
    }
    if (price > 0 && (entry.base_price === 0 || price < entry.base_price)) {
      entry.base_price = price
    }
  }

  // 1. Commit lossless backup first
  await flushOps(backupOps, 'Services backup')

  // 2. Write grouped v2 Services
  const writeOps = Array.from(svcMap.values()).map((svc) => ({
    ref: db.collection('Services').doc(svc.id),
    data: svc,
    merge: false,
  }))
  await flushOps(writeOps, 'Services grouped')

  // 3. Delete old flat v1 docs only after backup & new docs succeeded
  const deleteOps = flatDocs.map((d) => ({ type: 'delete', ref: db.collection('Services').doc(d.id) }))
  await flushOps(deleteOps, 'Services cleanup')

  return { total: snap.size, grouped: svcMap.size, backedUp: flatDocs.length, alreadyGrouped: false }
}

async function migrateInventory() {
  const snap = await db.collection('Inventory').get()
  const ops = []
  const invById = new Map()
  let publicCatalogCount = 0

  for (const d of snap.docs) {
    const i = d.data()
    const name = cleanStr(i.name) || 'Part'
    const model = cleanStr(i.model || i.device_model) || 'Universal'
    const qty = Number(i.quantity ?? i.stock ?? 0)
    const cost = Number(i.cost_price ?? i.costPrice ?? 0)
    const sell = Number(i.selling_price ?? i.sellingPrice ?? i.price ?? 0)
    const minStock = Number(i.min_stock ?? i.minStock ?? 3)
    const category = cleanStr(i.category) || 'Parts'

    invById.set(d.id, { id: d.id, name, model, category, cost_price: cost, selling_price: sell })

    ops.push({
      ref: db.collection('Inventory').doc(d.id),
      data: {
        id: d.id,
        name,
        category,
        device_model: model,
        model,
        type: cleanStr(i.type) || 'part',
        quantity: qty,
        min_stock: minStock,
        low_stock_threshold: minStock,
        cost_price: cost,
        selling_price: sell,
      },
      merge: true,
    })

    if (sell > 0) {
      ops.push({
        ref: db.collection('PublicCatalog').doc(d.id),
        data: {
          id: d.id,
          name,
          category,
          device_model: model,
          selling_price: sell,
          inStock: qty > 0,
        },
        merge: false,
      })
      publicCatalogCount++
    }
  }

  await flushOps(ops, 'Inventory + PublicCatalog')
  return { total: snap.size, publicCatalogCount, invById }
}

async function migrateOrders(invById, userByName) {
  const snap = await db.collection('Orders').get()
  const orderOps = []
  const trackingOps = []
  const partOps = []
  const paymentOps = []
  const customerAgg = new Map()

  for (const d of snap.docs) {
    const o = d.data()
    const rawItems = Array.isArray(o.items) ? o.items : []
    const partItems = []
    const nonPartItems = []

    rawItems.forEach((item, idx) => {
      const isUsedPart =
        item.type === 'part' ||
        item.type === 'part_used' ||
        Boolean(item.partId) ||
        item.targetItemIndex !== undefined
      if (isUsedPart) partItems.push({ ...item, _origIdx: idx })
      else nonPartItems.push({ ...item, _origIdx: idx })
    })

    const custName = cleanStr(o.customer?.name || o.customer_name) || 'Walk-in Customer'
    const custPhone = cleanStr(o.customer?.phone || o.customer_phone)
    const custEmail = cleanStr(o.customer?.email || o.customer_email)
    const ticketId = cleanStr(o.ticket_id || o.ticketId || d.id)
    const createdAt = toIso(o.created_at || o.createdAt)

    const items = nonPartItems.map((item, idx) => {
      const isRepair = item.type === 'repair' || (Array.isArray(item.services) && item.services.length > 0)
      const dev = cleanStr(item.device_model || item.deviceModel || item.device || item.name)
      const itemId = item.id || `item-${d.id}-${idx}`
      const qty = Math.max(1, Number(item.qty ?? item.quantity ?? 1))
      const unitPrice = Number(item.unit_price ?? item.price ?? item.total ?? 0)
      return {
        ...item,
        id: itemId,
        type: isRepair ? 'repair' : 'product',
        kind: isRepair ? 'repair' : 'product',
        name: cleanStr(item.name) || dev || 'Item',
        device_model: dev,
        deviceModel: dev,
        qty,
        quantity: qty,
        price: unitPrice,
        unit_price: unitPrice,
        collected: Boolean(item.collected),
        services: (item.services || []).map((s, sIdx) => {
          const workerName = cleanStr(s.technician_name || s.worker)
          const matchedUser = workerName ? userByName.get(workerName.toLowerCase()) : null
          return {
            ...s,
            id: s.id || `osvc-${d.id}-${idx}-${sIdx}`,
            order_item_id: itemId,
            service: cleanStr(s.service || s.service_name || s.name) || 'Repair',
            service_name: cleanStr(s.service_name || s.service || s.name) || 'Repair',
            cost: Number(s.cost ?? s.price ?? 0),
            status: s.status || 'Pending',
            technician_name: workerName,
            technician_id: s.technician_id || matchedUser?.id || null,
            completed_at: s.completed_at || (s.completedAt ? toIso(s.completedAt) : null),
          }
        }),
      }
    })

    // Extract v1 sibling part items -> PartsUsed collection
    for (const p of partItems) {
      const targetItem =
        items.find((it) => it._origIdx === p.targetItemIndex) ||
        items.find((it) => it.type === 'repair') ||
        items[0]
      if (!targetItem) continue
      const targetSvc =
        (targetItem.services || []).find(
          (s) => p.worker && String(s.technician_name || '').toLowerCase() === String(p.worker).toLowerCase()
        ) || (targetItem.services || [])[0]
      const qty = Math.max(1, Number(p.qty ?? p.quantity ?? 1))
      const invMatch = invById.get(String(p.partId || p.productId || ''))
      const unitPrice = Number(p.price ?? p.cost ?? invMatch?.selling_price ?? invMatch?.cost_price ?? 0)
      const partName = cleanStr(p.name) || invMatch?.name || 'Part'
      const workerName = cleanStr(p.worker) || targetSvc?.technician_name || 'Unassigned'
      const matchedUser = workerName ? userByName.get(workerName.toLowerCase()) : null
      const puId = p.id || `pu-${d.id}-${p._origIdx}`

      partOps.push({
        ref: db.collection('PartsUsed').doc(String(puId)),
        data: {
          id: String(puId),
          ticket_id: ticketId,
          order_item_id: targetItem.id,
          order_service_id: targetSvc?.id || null,
          inventory_id: p.partId || p.productId || null,
          part_name: partName,
          model: cleanStr(p.deviceModel) || targetItem.device_model || invMatch?.model || '',
          category: cleanStr(p.category) || invMatch?.category || '',
          part_type: 'used',
          qty,
          quantity: qty,
          unit_price: unitPrice,
          cost_price: Number(p.cost ?? invMatch?.cost_price ?? unitPrice),
          total_price: unitPrice * qty,
          worker: workerName,
          technician_id: matchedUser?.id || null,
          customer_name: custName,
          created_at: toIso(p.usedAt || o.createdAt || o.created_at),
        },
        merge: true,
      })
    }

    // Strip internal _origIdx before saving order
    const cleanItems = items.map(({ _origIdx, ...rest }) => rest)

    // Extract paymentHistory -> Payments collection
    const rawPayments =
      Array.isArray(o.paymentHistory) && o.paymentHistory.length
        ? o.paymentHistory
        : Array.isArray(o.payments)
        ? o.payments
        : []

    const mappedPayments = rawPayments
      .map((p, pIdx) => ({
        id: String(p.id || `pay-${d.id}-${pIdx}`),
        order_id: ticketId,
        ticket_id: ticketId,
        customer_name: custName,
        amount: Number(p.amount) || 0,
        method: cleanStr(p.method || o.paymentMethod) || 'Cash',
        note: cleanStr(p.note || p.reason),
        reference: cleanStr(p.reference || p.id) || `PAY-${String(d.id).slice(-6)}`,
        created_at: toIso(p.date || p.timestamp || p.created_at || o.createdAt || o.created_at),
      }))
      .filter((p) => p.amount > 0)

    for (const pay of mappedPayments) {
      paymentOps.push({
        ref: db.collection('Payments').doc(pay.id),
        data: pay,
        merge: true,
      })
    }

    const hasRepair = cleanItems.some((i) => i.type === 'repair')
    const hasProduct = cleanItems.some((i) => i.type !== 'repair')
    const totalCost = Number(o.total_cost ?? o.totalCost ?? 0)
    const amountPaid = Number(o.amount_paid ?? o.amountPaid ?? 0)
    const balance = Number(o.balance ?? Math.max(0, totalCost - amountPaid))
    const paymentStatus = o.payment_status || o.paymentStatus || (balance <= 0 && totalCost > 0 ? 'Paid' : amountPaid > 0 ? 'Part Payment' : 'Unpaid')

    if (String(o.status || '').toLowerCase() !== 'void') {
      const cKey = custPhone || custName.toLowerCase()
      const cur = customerAgg.get(cKey) || { orders: 0, spent: 0, outstanding: 0, lastVisit: '' }
      cur.orders += 1
      cur.spent += amountPaid
      if (!['Paid', 'Voided', 'Void'].includes(paymentStatus)) cur.outstanding += Math.max(0, balance)
      if (!cur.lastVisit || new Date(createdAt) > new Date(cur.lastVisit)) cur.lastVisit = createdAt
      customerAgg.set(cKey, cur)
    }

    orderOps.push({
      ref: db.collection('Orders').doc(d.id),
      data: {
        ticket_id: ticketId,
        order_type: o.order_type || o.orderType || (hasRepair && hasProduct ? 'mixed' : hasRepair ? 'repair' : 'product'),
        payment_status: paymentStatus,
        total_cost: totalCost,
        amount_paid: amountPaid,
        balance,
        discount: Number(o.discount ?? 0),
        created_at: createdAt,
        customer_name: custName,
        customer_phone: custPhone,
        customer_email: custEmail,
        customer: { name: custName, phone: custPhone, email: custEmail },
        items: cleanItems,
        payments: mappedPayments,
      },
      merge: true,
    })

    // Sanitized PublicTracking mirror (NO phone, email, IMEI, or internal notes)
    const trackKey = ticketId.toUpperCase()
    const firstItem = cleanItems[0] || null
    const steps = cleanItems.flatMap((it) =>
      (it.services || []).map((s) => ({
        label: s.service_name || 'Repair Task',
        status: s.status || 'Pending',
      }))
    )
    trackingOps.push({
      ref: db.collection('PublicTracking').doc(trackKey),
      data: {
        ticketId: trackKey,
        device: firstItem?.device_model || firstItem?.name || 'Device',
        customer: maskName(custName),
        status: o.status || 'Pending',
        paymentStatus,
        totalCost,
        amountPaid,
        balance,
        updatedAt: createdAt,
        steps: steps.length > 0 ? steps : [{ label: 'Diagnostics & Repair', status: o.status || 'Pending' }],
      },
      merge: false,
    })
  }

  await flushOps(orderOps, 'Orders')
  await flushOps(trackingOps, 'PublicTracking')
  await flushOps(partOps, 'PartsUsed')
  await flushOps(paymentOps, 'Payments')

  return {
    total: snap.size,
    publicTracking: trackingOps.length,
    partsUsed: partOps.length,
    payments: paymentOps.length,
    customerAgg,
  }
}

async function migrateCustomers(customerAgg) {
  const snap = await db.collection('Customers').get()
  const ops = []
  for (const d of snap.docs) {
    const c = d.data()
    const phone = cleanStr(c.phone)
    const name = cleanStr(c.name) || 'Customer'
    const agg = customerAgg.get(phone) || customerAgg.get(name.toLowerCase()) || { orders: 0, spent: 0, outstanding: 0, lastVisit: '' }
    ops.push({
      ref: db.collection('Customers').doc(d.id),
      data: {
        id: d.id,
        name,
        phone,
        email: cleanStr(c.email),
        orders_count: agg.orders || Number(c.ticketCount ?? 0),
        total_orders: agg.orders || Number(c.ticketCount ?? 0),
        total_spent: agg.spent || Number(c.totalSpent ?? 0),
        outstanding: agg.outstanding,
        balance: agg.outstanding,
        last_visit: agg.lastVisit || toIso(c.created_at || c.createdAt),
        created_at: toIso(c.created_at || c.createdAt),
      },
      merge: true,
    })
  }
  await flushOps(ops, 'Customers')
  return { total: snap.size }
}

async function seedRoles() {
  const ALL_KEYS = [
    'dashboard', 'pos', 'orders', 'devices', 'store', 'stock_purchases',
    'customers', 'debt_analysis', 'performance', 'payroll', 'expenses',
    'payments', 'warranties', 'service_warranty', 'pending_approvals',
    'service_prices', 'messages', 'activity_log', 'settings', 'workbench',
  ]
  const mkPerms = (writeKeys = [], readKeys = []) => {
    const w = new Set(writeKeys)
    const r = new Set(readKeys)
    const out = {}
    for (const k of ALL_KEYS) {
      if (w.has('*') || w.has(k)) out[k] = { view: true, write: true, sidebar: true }
      else if (r.has(k)) out[k] = { view: true, write: false, sidebar: true }
      else out[k] = { view: false, write: false, sidebar: false }
    }
    return out
  }

  const nowIso = new Date().toISOString()
  const roleDefs = [
    { id: 'ceo', name: 'CEO', slug: 'ceo', is_system: true, has_sidebar: true, default_route: '/admin/dashboard', description: 'Full unrestricted executive access to all modules, finances, and system controls.', permissions: mkPerms(['*']), created_at: nowIso },
    { id: 'admin', name: 'Admin', slug: 'admin', is_system: true, has_sidebar: true, default_route: '/admin/dashboard', description: 'Workshop administrator with full operational, inventory, and financial access.', permissions: mkPerms(['*']), created_at: nowIso },
    { id: 'secretary', name: 'Secretary', slug: 'secretary', is_system: true, has_sidebar: true, default_route: '/secretary/dashboard', description: 'Front-desk intake, customer directory, ticket creation, and payment collection.', permissions: mkPerms(['dashboard', 'pos', 'orders', 'customers', 'payments', 'messages'], ['devices', 'debt_analysis', 'warranties', 'service_warranty', 'service_prices']), created_at: nowIso },
    { id: 'technician', name: 'Technician', slug: 'technician', is_system: true, has_sidebar: true, default_route: '/technician/dashboard', description: 'Workshop technician workbench for assigned repairs, diagnostics, and part logging.', permissions: mkPerms(['workbench'], ['devices', 'store']), created_at: nowIso },
    { id: 'manager', name: 'Manager', slug: 'manager', is_system: false, has_sidebar: true, default_route: '/admin/workspace', description: 'Operations manager with oversight across orders, inventory, and staff.', permissions: mkPerms(['dashboard', 'orders', 'devices', 'store', 'customers', 'performance'], ['payments', 'debt_analysis']), created_at: nowIso },
    { id: 'content_creator', name: 'Content Creator', slug: 'content_creator', is_system: false, has_sidebar: true, default_route: '/admin/workspace', description: 'Catalog and customer messaging support.', permissions: mkPerms(['messages'], ['store', 'service_prices']), created_at: nowIso },
  ]

  const existingSnap = await db.collection('Roles').get()
  const existingIds = new Set(existingSnap.docs.map((d) => d.id))
  const ops = roleDefs
    .filter((r) => !existingIds.has(r.id))
    .map((r) => ({ ref: db.collection('Roles').doc(r.id), data: r, merge: true }))

  await flushOps(ops, 'Roles')
  return { total: roleDefs.length, seeded: ops.length }
}

async function migrateApprovalRequests() {
  const snap = await db.collection('ApprovalRequests').get()
  const editOps = []
  const noPartOps = []

  for (const d of snap.docs) {
    const a = d.data() || {}
    const type = String(a.type || '').toLowerCase()
    const status = String(a.status || 'pending').toLowerCase()
    const createdAt = toIso(a.createdAt || a.created_at)
    const ticketId = cleanStr(a.ticketId || a.ticket_id)

    if (type === 'no_part_needed') {
      noPartOps.push({
        ref: db.collection('NoPartJustifications').doc(d.id),
        data: {
          id: d.id,
          ticket_id: ticketId,
          order_id: ticketId,
          service_id: cleanStr(a.serviceId || a.service_id) || null,
          service_name: cleanStr(a.serviceName || a.service_name) || 'Repair Service',
          device_model: cleanStr(a.deviceModel || a.device_model),
          technician_id: cleanStr(a.requestedBy || a.technician_id) || null,
          technician_name: cleanStr(a.requestedByName || a.technician_name) || 'Technician',
          reason: cleanStr(a.reason) || 'No part required',
          status,
          reviewed_by: cleanStr(a.reviewedBy || a.reviewed_by) || null,
          reviewed_at: a.reviewedAt || a.reviewed_at ? toIso(a.reviewedAt || a.reviewed_at) : null,
          created_at: createdAt,
        },
        merge: true,
      })
    } else {
      const reqType = type.includes('void') ? 'void_order' : 'edit_order'
      editOps.push({
        ref: db.collection('EditRequests').doc(d.id),
        data: {
          id: d.id,
          type: reqType,
          ticket_id: ticketId,
          order_id: ticketId,
          requested_by: cleanStr(a.requestedBy || a.requested_by) || null,
          requested_by_name: cleanStr(a.requestedByName || a.requested_by_name) || 'Staff',
          reason: cleanStr(a.reason) || (reqType === 'void_order' ? 'Void request' : 'Edit request'),
          status,
          reviewed_by: cleanStr(a.reviewedBy || a.reviewed_by) || null,
          reviewed_at: a.reviewedAt || a.reviewed_at ? toIso(a.reviewedAt || a.reviewed_at) : null,
          created_at: createdAt,
        },
        merge: true,
      })
    }
  }

  await flushOps(editOps, 'EditRequests')
  await flushOps(noPartOps, 'NoPartJustifications')
  return { total: snap.size, editRequests: editOps.length, noPart: noPartOps.length }
}

async function run() {
  console.log(`\n🚀 v1 -> v2 Migration | Project: ${serviceAccount.project_id} | Mode: ${apply ? 'APPLY (WRITING)' : 'DRY-RUN (READ-ONLY)'}\n`)
  const users = await migrateUsers()
  const roles = await seedRoles()
  const services = await migrateServices()
  const inv = await migrateInventory()
  const orders = await migrateOrders(inv.invById, users.userByName)
  const customers = await migrateCustomers(orders.customerAgg)
  const approvals = await migrateApprovalRequests()

  console.table([
    { Collection: 'Users', Scanned: users.total, Result: `Normalize (${users.autoVerified} active staff auto-verified)` },
    { Collection: 'Roles', Scanned: roles.total, Result: `Seed ${roles.seeded} missing default roles` },
    {
      Collection: 'Services',
      Scanned: services.total,
      Result: services.alreadyGrouped
        ? 'Already grouped (no-op)'
        : `Backup ${services.backedUp} -> Services_v1_backup, group into ${services.grouped} v2 services`,
    },
    { Collection: 'Inventory', Scanned: inv.total, Result: `Normalize + ${inv.publicCatalogCount} PublicCatalog docs` },
    {
      Collection: 'Orders',
      Scanned: orders.total,
      Result: `Normalize + ${orders.publicTracking} PublicTracking + ${orders.partsUsed} PartsUsed + ${orders.payments} Payments`,
    },
    { Collection: 'Customers', Scanned: customers.total, Result: 'Enrich with aggregated order/spend/balance totals' },
    { Collection: 'ApprovalRequests', Scanned: approvals.total, Result: `${approvals.editRequests} EditRequests + ${approvals.noPart} NoPartJustifications` },
  ])

  if (!apply) {
    console.log('\nℹ️  Dry-run complete. ZERO documents were modified. Pass --apply to write changes.')
  } else {
    console.log('\n✅ Migration applied successfully!')
  }
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Migration failed:', err.message || err)
  process.exit(1)
})
