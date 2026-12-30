/**
 * Converts C:\Users\HP\OneDrive\Desktop\migration\firebase_export.json + auth_users.json
 * into a clean v2-normalized offline snapshot at apps/admin/src/api/localSnapshot.json
 * for 100% offline testing with your real production data (ZERO Firebase writes).
 */
import fs from 'fs'
import path from 'path'

const exportPath = process.argv[2] || 'C:/Users/HP/OneDrive/Desktop/migration/firebase_export.json'
const authPath = process.argv[3] || 'C:/Users/HP/OneDrive/Desktop/migration/auth_users.json'

if (!fs.existsSync(exportPath)) {
  console.error('❌ Export file not found:', exportPath)
  process.exit(1)
}

const raw = JSON.parse(fs.readFileSync(exportPath, 'utf8'))
const authUsers = fs.existsSync(authPath) ? JSON.parse(fs.readFileSync(authPath, 'utf8')) : []

function toIso(v) {
  if (!v) return new Date().toISOString()
  if (typeof v === 'string') return v
  if (v._seconds) return new Date(v._seconds * 1000).toISOString()
  if (v.seconds) return new Date(v.seconds * 1000).toISOString()
  return new Date().toISOString()
}

function cleanStr(v) {
  const s = String(v ?? '').trim()
  if (!s || /^null+$/i.test(s) || /^undefined$/i.test(s) || s === 'N/A' || s === '-') return ''
  return s
}

// 1. Users (merge Firestore Users + Auth users)
const authByUid = new Map((Array.isArray(authUsers) ? authUsers : []).map((a) => [a.uid, a]))
const users = (raw.Users || []).map((u) => {
  const authMatch = authByUid.get(u.uid || u._id)
  const rawRole = String(u.role || 'technician').toLowerCase().trim().replace(/\s+/g, '_')
  const role = rawRole === 'worker' ? 'technician' : rawRole
  return {
    id: u.uid || u._id,
    uid: u.uid || u._id,
    name: cleanStr(u.name) || authMatch?.email?.split('@')[0] || 'Staff',
    email: cleanStr(u.email) || authMatch?.email || '',
    phone: cleanStr(u.phone),
    role,
    status: String(u.status || 'active').toLowerCase(),
    is_technician: Boolean(u.isTechnician ?? u.is_technician ?? role === 'technician'),
    created_at: toIso(u.createdAt),
  }
})

// 2. Services (group 856 model-specific rows into clean v2 Services + price_rules)
const svcMap = new Map()
for (const s of raw.Services || []) {
  const name = cleanStr(s.service || s.name) || 'Repair Service'
  const price = Number(s.price ?? s.base_price ?? 0)
  if (!svcMap.has(name)) {
    svcMap.set(name, {
      id: `svc-${svcMap.size + 1}`,
      name,
      category: 'Repair',
      base_price: price,
      duration: '45 mins',
      price_rules: [],
    })
  }
  const entry = svcMap.get(name)
  if (cleanStr(s.model)) {
    entry.price_rules.push({
      id: s._id || `pr-${entry.price_rules.length + 1}`,
      model_pattern: cleanStr(s.model),
      price,
    })
  }
  if (price > 0 && (entry.base_price === 0 || price < entry.base_price)) {
    entry.base_price = price
  }
}
const services = Array.from(svcMap.values())

// 3. Inventory
const inventory = (raw.Inventory || []).map((i) => ({
  id: i._id || i.id,
  name: cleanStr(i.name) || 'Part',
  sku: cleanStr(i.sku) || i._id || '',
  category: cleanStr(i.category) || 'Parts',
  device_model: cleanStr(i.model || i.device_model) || 'Universal',
  model: cleanStr(i.model || i.device_model) || 'Universal',
  type: cleanStr(i.type) || 'part',
  color: cleanStr(i.color),
  quantity: Number(i.stock ?? i.quantity ?? 0),
  min_stock: Number(i.minStock ?? i.min_stock ?? 3),
  low_stock_threshold: Number(i.minStock ?? i.min_stock ?? 3),
  cost_price: Number(i.costPrice ?? i.cost_price ?? 0),
  selling_price: Number(i.price ?? i.selling_price ?? 0),
}))
const invById = new Map(inventory.map((i) => [String(i.id), i]))

// 4. Orders + extracted v1 PartsUsed + Payments (sorted newest first)
const partsUsed = []
const customerAgg = new Map()

const orders = (raw.Orders || [])
  .map((o) => {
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

    const custName = cleanStr(o.customer?.name) || 'Walk-in Customer'
    const custPhone = cleanStr(o.customer?.phone)
    const custEmail = cleanStr(o.customer?.email)
    const ticketId = o.ticketId || o._id

    const items = nonPartItems.map((item, idx) => {
      const isRepair = item.type === 'repair' || (Array.isArray(item.services) && item.services.length > 0)
      const dev = cleanStr(item.deviceModel || item.device_model || item.device || item.name)
      const itemId = item.id || `item-${o._id}-${idx}`
      const qty = Math.max(1, Number(item.qty ?? item.quantity ?? 1))
      const unitPrice = Number(item.price ?? item.total ?? 0)
      return {
        id: itemId,
        _origIdx: item._origIdx,
        type: isRepair ? 'repair' : 'product',
        kind: isRepair ? 'repair' : 'product',
        name: cleanStr(item.name) || dev || 'Item',
        device_model: dev,
        deviceModel: dev,
        device_color: cleanStr(item.deviceColor),
        color: cleanStr(item.deviceColor),
        imei: cleanStr(item.imei),
        passcode: cleanStr(item.passcode),
        condition: cleanStr(item.condition),
        qty,
        quantity: qty,
        price: unitPrice,
        unit_price: unitPrice,
        cost: Number(item.cost ?? 0),
        collected: Boolean(item.collected),
        services: (item.services || []).map((s, sIdx) => ({
          id: s.id || `osvc-${o._id}-${idx}-${sIdx}`,
          order_item_id: itemId,
          service: cleanStr(s.service || s.name) || 'Repair',
          service_name: cleanStr(s.service || s.name) || 'Repair',
          cost: Number(s.cost ?? s.price ?? 0),
          status: s.status || 'Pending',
          technician_name: cleanStr(s.worker),
          completed_at: s.completedAt ? toIso(s.completedAt) : null,
        })),
      }
    })

    // Link v1 sibling part items to their target repair item & service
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
      const usedAt = toIso(p.usedAt || o.createdAt)

      partsUsed.push({
        id: p.id || `pu-${o._id}-${p._origIdx}`,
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
        customer_name: custName,
        created_at: usedAt,
        inventory: { name: partName, model: invMatch?.model || '', selling_price: unitPrice, cost_price: Number(p.cost ?? invMatch?.cost_price ?? 0) },
        user: { name: workerName },
        order_item: {
          id: targetItem.id,
          device_model: targetItem.device_model,
          order: { id: ticketId, ticket_id: ticketId, customer_name: custName },
        },
      })
    }

    const hasRepair = items.some((i) => i.type === 'repair')
    const hasProduct = items.some((i) => i.type !== 'repair')
    const createdAt = toIso(o.createdAt)
    const rawPayments =
      Array.isArray(o.paymentHistory) && o.paymentHistory.length
        ? o.paymentHistory
        : Array.isArray(o.payments)
        ? o.payments
        : []

    const mappedPayments = rawPayments.map((p, pIdx) => ({
      id: p.id || `pay-${o._id}-${pIdx}`,
      order_id: ticketId,
      ticket_id: ticketId,
      amount: Number(p.amount) || 0,
      method: cleanStr(p.method || o.paymentMethod) || 'Cash',
      note: cleanStr(p.note || p.reason),
      sender_name: cleanStr(p.senderName || custName),
      recorded_by: cleanStr(p.recordedBy || p.user),
      transaction_reference: cleanStr(p.reference || p.id) || `PAY-${String(o._id).slice(-6)}`,
      created_at: toIso(p.date || p.timestamp || p.created_at || o.createdAt),
      order: { id: ticketId, ticket_id: ticketId, customer_name: custName, customer_phone: custPhone },
    }))

    // Aggregate customer stats across all non-Void orders
    if (String(o.status || '').toLowerCase() !== 'void') {
      const cKey = custPhone || custName.toLowerCase()
      const cur = customerAgg.get(cKey) || { orders: 0, spent: 0, outstanding: 0, lastVisit: '' }
      cur.orders += 1
      cur.spent += Number(o.amountPaid ?? 0)
      if (!['Paid', 'Voided', 'Void'].includes(o.paymentStatus)) {
        cur.outstanding += Math.max(0, Number(o.balance ?? 0))
      }
      if (!cur.lastVisit || new Date(createdAt) > new Date(cur.lastVisit)) cur.lastVisit = createdAt
      customerAgg.set(cKey, cur)
    }

    return {
      id: ticketId,
      ticket_id: ticketId,
      ticketId,
      order_type: o.orderType || (hasRepair && hasProduct ? 'mixed' : hasRepair ? 'repair' : 'product'),
      status: o.status || 'Pending',
      payment_status: o.paymentStatus || 'Unpaid',
      paymentStatus: o.paymentStatus || 'Unpaid',
      subtotal: Number(o.subtotal ?? o.totalCost ?? 0),
      total_cost: Number(o.totalCost ?? 0),
      totalCost: Number(o.totalCost ?? 0),
      amount_paid: Number(o.amountPaid ?? 0),
      amountPaid: Number(o.amountPaid ?? 0),
      balance: Number(o.balance ?? 0),
      discount: Number(o.discount ?? 0),
      created_at: createdAt,
      customer_name: custName,
      customer_phone: custPhone,
      customer_email: custEmail,
      customer: { name: custName, phone: custPhone, email: custEmail },
      items,
      payments: mappedPayments,
    }
  })
  .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

// 5. Customers (enriched with real aggregated order counts, spent, outstanding, last_visit)
const customers = (raw.Customers || []).map((c) => {
  const phone = cleanStr(c.phone)
  const name = cleanStr(c.name) || 'Customer'
  const agg = customerAgg.get(phone) || customerAgg.get(name.toLowerCase()) || { orders: 0, spent: 0, outstanding: 0, lastVisit: '' }
  return {
    id: c._id || c.id,
    name,
    phone,
    email: cleanStr(c.email),
    notes: cleanStr(c.notes),
    orders_count: agg.orders || Number(c.ticketCount ?? 0),
    total_orders: agg.orders || Number(c.ticketCount ?? 0),
    total_spent: agg.spent || Number(c.totalSpent ?? 0),
    outstanding: agg.outstanding,
    balance: agg.outstanding,
    last_visit: agg.lastVisit || toIso(c.createdAt),
    created_at: toIso(c.createdAt),
  }
})

// 6. Activity Logs (latest 300 with nested user object for ActivityLogView)
const activityLogs = (raw.ActivityLogs || [])
  .map((l) => {
    const userName = cleanStr(l.user) || 'Staff'
    const userRole = cleanStr(l.role)
    return {
      id: l._id,
      action: l.action || 'activity',
      ticket_id: cleanStr(l.ticketId),
      user_name: userName,
      role: userRole,
      user: { name: userName, role: userRole },
      description: typeof l.details === 'string' ? l.details : JSON.stringify(l.details || ''),
      meta: typeof l.details === 'object' && l.details ? l.details : {},
      created_at: toIso(l.timestamp),
    }
  })
  .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  .slice(0, 300)

const outPath = path.resolve('apps/admin/src/api/localSnapshot.json')
fs.writeFileSync(
  outPath,
  JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      source: exportPath,
      users,
      services,
      inventory,
      customers,
      orders,
      partsUsed,
      activityLogs,
    },
    null,
    2
  ),
  'utf8'
)

console.log('✅ Built clean offline v2 snapshot:')
console.table([
  { Entity: 'Users', Count: users.length },
  { Entity: 'Services (grouped)', Count: services.length },
  { Entity: 'Inventory', Count: inventory.length },
  { Entity: 'Customers', Count: customers.length },
  { Entity: 'Orders', Count: orders.length },
  { Entity: 'PartsUsed (extracted)', Count: partsUsed.length },
  { Entity: 'ActivityLogs (recent)', Count: activityLogs.length },
])
