import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

// Minimal browser storage shim for Node unit tests
const _store = new Map()
globalThis.sessionStorage = {
  getItem: (k) => (_store.has(k) ? _store.get(k) : null),
  setItem: (k, v) => _store.set(k, String(v)),
  removeItem: (k) => _store.delete(k),
  clear: () => _store.clear(),
}

// Load pure functions from firebase/helpers.js
const helpersSrc = fs
  .readFileSync(path.resolve('apps/admin/src/api/firebase/helpers.js'), 'utf8')
  .replace(/import[\s\S]*?from ['"]firebase\/firestore['"]\s*/g, '')
  .replace(/import[\s\S]*?from ['"]\.\.\/\.\.\/firebaseConfig['"]\s*/g, '')
const helpersUrl = `data:text/javascript;base64,${Buffer.from(helpersSrc).toString('base64')}`
const { computeOrdersStats, computeOrderTotals, matchesDateFilter, paginate } = await import(helpersUrl)

// Load pure stock batch matcher
const { cleanPartName, buildStockMatchPreview } = await import(
  `file:///${path.resolve('apps/admin/src/api/firebase/stockBatchMatcher.js').replace(/\\/g, '/')}`
)

// Load full offline http.js adapter (stubbing Vite import.meta.glob / env & firebase imports)
const rawHttpSrc = fs.readFileSync(path.resolve('apps/admin/src/api/http.js'), 'utf8')
const testHttpSrc = rawHttpSrc
  .replace(/const _snapModules = import\.meta\.glob\([\s\S]*?\)\s*/, 'const _snapModules = {}\n')
  .replace(/import \{ normalizePath as normFbPath \} from '\.\/firebase\/helpers'\s*/, '')
  .replace(/import \{ cleanPartName, buildStockMatchPreview \} from '\.\/firebase\/stockBatchMatcher'\s*/, '')
  .replace(/import \{ handleOrdersAndPayments \} from '\.\/firebase\/ordersPayments'\s*/, '')
  .replace(/import \{ handleCatalogAndOps \} from '\.\/firebase\/catalogOps'\s*/, '')
  .replace(/Boolean\(import\.meta\.env\.DEV\) && import\.meta\.env\.VITE_USE_MOCK_API === 'true'/g, 'true')
const httpUrl = `data:text/javascript;base64,${Buffer.from(
  `const { cleanPartName, buildStockMatchPreview } = await import('file:///${path.resolve('apps/admin/src/api/firebase/stockBatchMatcher.js').replace(/\\/g, '/')}');\n` + testHttpSrc
).toString('base64')}`
const { default: http, getErrorMessage } = await import(httpUrl)

test('1. Error sanitizer translates Firebase, HTTP, and raw JS errors cleanly', () => {
  assert.equal(getErrorMessage({ code: 'auth/invalid-credential' }), 'Incorrect email or password. Please try again.')
  assert.equal(getErrorMessage({ code: 'permission-denied' }), 'You do not have permission to perform this action.')
  assert.equal(getErrorMessage('Firebase: Error (auth/too-many-requests).'), 'Too many attempts. Please wait a moment and try again.')
  assert.equal(getErrorMessage(new TypeError("Cannot read properties of undefined (reading 'id')")), 'Something went wrong. Please try again.')
  assert.equal(getErrorMessage({ response: { status: 403 } }), 'You do not have permission to perform this action.')
  assert.equal(getErrorMessage({ response: { status: 422, data: { message: 'Select a part used or submit a No-Part reason first.' } } }), 'Select a part used or submit a No-Part reason first.')
})

test('2. Date filter accurately handles today, this_week, this_month, last_month, this_year, and custom bounds', () => {
  const now = new Date()
  const todayIso = now.toISOString()
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 15, 12, 0, 0).toISOString()
  const prevYearDate = new Date(now.getFullYear() - 1, 5, 15, 12, 0, 0).toISOString()

  assert.equal(matchesDateFilter(todayIso, 'today'), true)
  assert.equal(matchesDateFilter(lastMonthDate, 'today'), false)
  assert.equal(matchesDateFilter(lastMonthDate, 'last_month'), true)
  assert.equal(matchesDateFilter(todayIso, 'last_month'), false)
  assert.equal(matchesDateFilter(todayIso, 'this_year'), true)
  assert.equal(matchesDateFilter(prevYearDate, 'this_year'), false)
  assert.equal(matchesDateFilter('2026-06-15T14:30:00', 'custom', '2026-06-15', '2026-06-15'), true)
  assert.equal(matchesDateFilter('2026-06-16T00:01:00', 'custom', '2026-06-15', '2026-06-15'), false)
})

test('3. Order totals exclude voided items and services and compute payment status accurately', () => {
  const totals = computeOrderTotals({
    discount: 5000,
    payments: [{ amount: 30000 }],
    items: [
      {
        type: 'repair',
        services: [
          { cost: 50000, status: 'Completed' },
          { cost: 20000, status: 'Void' },
        ],
      },
      { type: 'product', qty: 2, unit_price: 10000 },
    ],
  })
  assert.equal(totals.subtotal, 70000)
  assert.equal(totals.total_cost, 65000)
  assert.equal(totals.amount_paid, 30000)
  assert.equal(totals.balance, 35000)
  assert.equal(totals.payment_status, 'Part Payment')
})

test('4. Revenue Velocity & Business Intelligence compute all 5 periods + top repairs/sellers/rare repairs', () => {
  const now = new Date()
  const sampleOrders = [
    {
      status: 'Collected',
      payment_status: 'Paid',
      amount_paid: 100000,
      balance: 0,
      created_at: now.toISOString(),
      items: [
        { type: 'repair', collected: true, services: [{ service_name: 'Screen Replacement', status: 'Completed' }, { service_name: 'Face ID Flex', status: 'Completed' }] },
        { type: 'product', name: '20W Charger', qty: 3, unit_price: 10000 },
      ],
    },
    {
      status: 'In Progress',
      payment_status: 'Unpaid',
      amount_paid: 0,
      balance: 50000,
      created_at: now.toISOString(),
      items: [
        { type: 'repair', collected: false, services: [{ service_name: 'Screen Replacement', status: 'In Progress' }] },
        { type: 'product', name: 'OLED Screen', qty: 1, unit_price: 90000 },
      ],
    },
    {
      status: 'Void',
      amount_paid: 999999,
      balance: 0,
      created_at: now.toISOString(),
      items: [{ type: 'product', name: 'Voided Item', qty: 99, unit_price: 99999 }],
    },
  ]

  const st = computeOrdersStats(sampleOrders)
  assert.equal(st.netRevenue, 100000)
  assert.equal(st.unpaidBalance, 50000)
  assert.equal(st.devicesInShop, 1)
  assert.equal(st.velocity.this_week.total, 100000)
  assert.equal(st.velocity.this_month.total, 100000)
  assert.equal(st.velocity.this_year.total, 100000)
  assert.equal(st.velocity.all_time.total, 100000)
  assert.equal(st.topRepairs[0].name, 'Screen Replacement')
  assert.equal(st.topSellersVolume[0].name, '20W Charger')
  assert.equal(st.topSellersRevenue[0].name, 'OLED Screen')
  assert.ok(st.rareRepairs.some((r) => r.name === 'Face ID Flex' && r.count === 1))
})

test('5. Pagination helper handles edge pages and totals accurately', () => {
  const arr = Array.from({ length: 35 }, (_, i) => i + 1)
  const p2 = paginate(arr, { page: 2, per_page: 12 })
  assert.equal(p2.data.length, 12)
  assert.equal(p2.data[0], 13)
  assert.equal(p2.total, 35)
  assert.equal(p2.last_page, 3)
})

test('6. POS Order -> Assign Tech -> Complete Gate -> Log Part -> Complete -> Ready for Pickup -> Collect -> Rework', async () => {
  await http.post('/auth/login', { email: 'admin@farouktechworld.com', password: 'farouk123' })

  // Create order from POS without pre-assigned IDs
  const { data: created } = await http.post('/orders', {
    order_type: 'repair',
    customer_name: 'Test Customer',
    customer_phone: '08011112222',
    items: [
      {
        type: 'repair',
        device_model: 'iPhone 14 Pro',
        services: [{ service_name: 'Screen Replacement', cost: 65000 }],
      },
    ],
  })
  const ticketId = created.ticket_id
  const item = created.order.items[0]
  const svc = item.services[0]
  assert.ok(item.id, 'POS item must get generated ID')
  assert.ok(svc.id, 'POS service must get generated ID')

  // Completing without technician must fail
  await assert.rejects(() => http.patch(`/order-services/${svc.id}`, { status: 'Completed' }), /Assign a technician/i)

  // Assign technician -> auto sets In Progress
  await http.patch(`/order-services/${svc.id}`, { technician_id: 3 })
  let { data: ord } = await http.get(`/orders/${ticketId}`)
  assert.equal(ord.items[0].services[0].technician_id, 3)
  assert.equal(ord.items[0].services[0].status, 'In Progress')

  // Completing without part or no-part justification must fail (v2 gate)
  await assert.rejects(() => http.patch(`/order-services/${svc.id}`, { status: 'Completed' }), /Select a part used or submit a No-Part reason/i)

  // Log part -> deducts stock
  const { data: invBefore } = await http.get('/inventory', { params: { all: '1' } })
  const screenBefore = invBefore.find((i) => i.id === 1).quantity
  const { data: partRes } = await http.post(`/order-items/${item.id}/parts-used`, {
    inventory_id: 1,
    order_service_id: svc.id,
    quantity: 1,
  })
  assert.ok(partRes.part.id)
  const { data: invAfter } = await http.get('/inventory', { params: { all: '1' } })
  assert.equal(invAfter.find((i) => i.id === 1).quantity, screenBefore - 1)

  // Now complete succeeds -> order auto-advances to Ready for Pickup
  await http.patch(`/order-services/${svc.id}`, { status: 'Completed' })
  ;({ data: ord } = await http.get(`/orders/${ticketId}`))
  assert.equal(ord.status, 'Ready for Pickup')

  // Collect item -> stamps collected_at & locks order as Collected
  await http.patch(`/items/${item.id}/collect`)
  ;({ data: ord } = await http.get(`/orders/${ticketId}`))
  assert.equal(ord.status, 'Collected')
  assert.equal(ord.items[0].collected, true)

  // Warranty rework -> uncollects, sets rework_part_required, blocks re-complete until new part/no-part
  await http.patch(`/order-services/${svc.id}/rework`)
  ;({ data: ord } = await http.get(`/orders/${ticketId}`))
  assert.equal(ord.status, 'In Progress')
  assert.equal(ord.items[0].collected, false)
  await assert.rejects(() => http.patch(`/order-services/${svc.id}`, { status: 'Completed' }), /warranty repair/i)
})

test('7. No-Part Justification flow (Technician pending -> Admin approve -> Complete)', async () => {
  // Log in as technician
  await http.post('/auth/login', { email: 'tech@farouktechworld.com', password: 'farouk123' })
  const { data: created } = await http.post('/orders', {
    order_type: 'repair',
    customer_name: 'Software Client',
    items: [{ type: 'repair', device_model: 'Samsung S23', services: [{ service_name: 'Software Flashing', cost: 15000, technician_id: 3 }] }],
  })
  const item = created.order.items[0]
  const svc = item.services[0]

  const { data: npRes } = await http.post(`/order-items/${item.id}/no-part-justification`, {
    order_service_id: svc.id,
    reason: 'Software-only repair, no hardware used',
  })
  assert.equal(npRes.justification.status, 'pending')

  // Duplicate pending must reject
  await assert.rejects(() => http.post(`/order-items/${item.id}/no-part-justification`, {
    order_service_id: svc.id,
    reason: 'Duplicate',
  }), /already pending/i)

  // Admin approves
  await http.post('/auth/login', { email: 'admin@farouktechworld.com', password: 'farouk123' })
  await http.patch(`/no-part-justifications/${npRes.justification.id}/approve`)
  const { data: allJust } = await http.get('/no-part-justifications')
  assert.equal(allJust.find((j) => j.id === npRes.justification.id).status, 'approved')
})

test('8. Spoilt Part + Replacement deducts both stocks and Undo Spoilt restores both', async () => {
  await http.post('/auth/login', { email: 'tech@farouktechworld.com', password: 'farouk123' })
  const { data: created } = await http.post('/orders', {
    order_type: 'repair',
    customer_name: 'Spoilt Test',
    items: [{ type: 'repair', device_model: 'iPhone 13', services: [{ service_name: 'Battery Replacement', cost: 22000, technician_id: 3 }] }],
  })
  const item = created.order.items[0]
  const svc = item.services[0]

  const { data: inv1 } = await http.get('/inventory', { params: { all: '1' } })
  const flexBefore = inv1.find((i) => i.id === 2).quantity

  const { data: spRes } = await http.post(`/order-items/${item.id}/spoilt-parts`, {
    order_service_id: svc.id,
    type: 'shop_part',
    spoilt_items: [{ inventory_id: 2, quantity: 1 }],
    replacement_type: 'inventory',
    replacement_items: [{ inventory_id: 2, quantity: 1 }],
    notes: 'Torn flex during install',
  })
  assert.equal(spRes.spoilt_part.status, 'pending_review')

  const { data: inv2 } = await http.get('/inventory', { params: { all: '1' } })
  assert.equal(inv2.find((i) => i.id === 2).quantity, flexBefore - 2, 'Both spoilt and replacement must deduct stock')

  // Undo spoilt restores BOTH
  await http.delete(`/spoilt-parts/${spRes.spoilt_part.id}`)
  const { data: inv3 } = await http.get('/inventory', { params: { all: '1' } })
  assert.equal(inv3.find((i) => i.id === 2).quantity, flexBefore, 'Undo spoilt must restore both spoilt and replacement stock')
})

test('9. Auth strictly rejects unknown emails, wrong passwords, unauthenticated /auth/me, and offline Google bypass', async () => {
  await assert.rejects(() => http.post('/auth/login', { email: 'randomperson@gmail.com', password: 'farouk123' }), /Incorrect email or password/i)
  await assert.rejects(() => http.post('/auth/login', { email: 'admin@farouktechworld.com', password: 'wrongpassword' }), /Incorrect email or password/i)
  await assert.rejects(() => http.post('/auth/google', {}), /Google Sign-In is available once Live Firebase/i)
  await http.post('/auth/logout')
  await assert.rejects(() => http.get('/auth/me'), /session has expired/i)
})

test('10. Offline snapshot integrity check (real exported Firebase data)', () => {
  const snapPath = path.resolve('apps/admin/src/api/localSnapshot.json')
  if (!fs.existsSync(snapPath)) return
  const snap = JSON.parse(fs.readFileSync(snapPath, 'utf8'))
  assert.ok(snap.orders.length > 8000, 'Expected 8,000+ orders in snapshot')
  assert.ok(snap.inventory.length > 1000, 'Expected 1,000+ inventory items in snapshot')
  assert.ok(snap.users.some((u) => u.role === 'ceo'), 'Expected CEO user in snapshot')
  const st = computeOrdersStats(snap.orders)
  assert.ok(Number.isFinite(st.netRevenue) && st.netRevenue > 0)
  assert.ok(st.velocity.all_time.total > 0)
  assert.equal(st.topRepairs.length, 5)
  assert.equal(st.topSellersVolume.length, 5)
  assert.equal(st.topSellersRevenue.length, 5)
})

test('11. Return flow (uncollected gate, warranty expiry, service/device/product returns, stock restore, totals & logs)', async () => {
  // 11a. Live helpers computeOrderTotals excludes Returned services & is_returned repair items
  const tRes = computeOrderTotals({
    items: [
      {
        type: 'repair',
        services: [
          { cost: 50000, status: 'Completed' },
          { cost: 20000, status: 'Returned' },
        ],
      },
      {
        type: 'repair',
        is_returned: true,
        services: [{ cost: 30000, status: 'Completed' }],
      },
      { type: 'product', qty: 3, returned_qty: 1, unit_price: 10000 },
    ],
    payments: [{ amount: 50000 }],
  })
  assert.equal(tRes.total_cost, 70000, 'Returned service (20k) and returned repair device (30k) must be excluded')
  assert.equal(tRes.balance, 20000)

  // Sign in as CEO for end-to-end return checks
  await http.post('/auth/login', { email: 'admin@farouktechworld.com', password: 'farouk123' })

  // 11b. Create repair order with 2 services (uncollected) -> return must be blocked
  const { data: repCreated } = await http.post('/orders', {
    customer: { name: 'Return Tester', phone: '08090001111' },
    items: [
      {
        type: 'repair',
        device_model: 'iPhone 14',
        services: [
          { service_name: 'Screen Change', cost: 80000 },
          { service_name: 'Battery Change', cost: 20000 },
        ],
      },
    ],
  })
  const repTicket = repCreated.ticket_id
  const repItem = repCreated.order.items[0]
  const [svc1, svc2] = repItem.services

  await assert.rejects(() => http.patch(`/order-services/${svc1.id}/return`), /not been collected/i)
  await assert.rejects(() => http.patch(`/items/${repItem.id}/return`), /not been collected/i)

  // 11c. Collect device -> return svc1 -> total drops 100k -> 20k, duplicate return blocked
  await http.patch(`/items/${repItem.id}/collect`)
  await http.patch(`/order-services/${svc1.id}/return`)
  const { data: afterSvc1 } = await http.get(`/orders/${repTicket}`)
  assert.equal(afterSvc1.total_cost, 20000)
  assert.equal(afterSvc1.items[0].collected, true, 'Device stays collected while svc2 is still active')
  await assert.rejects(() => http.patch(`/order-services/${svc1.id}/return`), /already returned/i)

  // 11d. Return last remaining service (svc2) -> parent device auto-returned & order unlocked
  await http.patch(`/order-services/${svc2.id}/return`)
  const { data: afterSvc2 } = await http.get(`/orders/${repTicket}`)
  assert.equal(afterSvc2.total_cost, 0)
  assert.equal(afterSvc2.items[0].is_returned, true)
  assert.equal(afterSvc2.items[0].collected, false)
  assert.equal(afterSvc2.is_locked, false)

  // 11e. Expired warranty service return blocked
  const { data: svcsList } = await http.get('/services')
  const masterSvc = svcsList[0]
  await http.patch(`/services/${masterSvc.id}`, { warranty_days: 7 })
  const { data: expCreated } = await http.post('/orders', {
    customer: { name: 'Expired Tester', phone: '08090002222' },
    items: [{ type: 'repair', device_model: 'iPhone 12', services: [{ service_name: masterSvc.name, cost: 40000 }] }],
  })
  const expItem = expCreated.order.items[0]
  await http.patch(`/items/${expItem.id}/collect`)
  // Backdate collected_at 15 days ago (> 7-day warranty)
  expItem.collected_at = new Date(Date.now() - 15 * 86400000).toISOString()
  await assert.rejects(() => http.patch(`/order-services/${expItem.services[0].id}/return`), /Warranty Expired/i)
  await assert.rejects(() => http.patch(`/items/${expItem.id}/return`), /Warranty Expired/i)

  // 11f. Whole repair device return (within warranty) cascades to all services & logs item.returned
  await http.patch(`/services/${masterSvc.id}`, { warranty_days: 30 })
  await http.patch(`/items/${expItem.id}/return`)
  const { data: afterWhole } = await http.get(`/orders/${expCreated.ticket_id}`)
  assert.equal(afterWhole.items[0].is_returned, true)
  assert.equal(afterWhole.items[0].services[0].status, 'Returned')
  assert.equal(afterWhole.total_cost, 0)

  // 11g. Retail product partial & full return -> bounds check + stock restoration + activity log
  const { data: invBeforeList } = await http.get('/inventory', { params: { all: '1' } })
  const prodInv = invBeforeList.find((i) => i.quantity >= 5)
  const stockStart = prodInv.quantity
  const { data: prodOrder } = await http.post('/orders', {
    customer: { name: 'Retail Tester', phone: '08090003333' },
    items: [{ type: 'product', inventory_id: prodInv.id, product_name: prodInv.name, qty: 3, unit_price: 5000 }],
  })
  const prodItem = prodOrder.order.items[0]
  await http.patch(`/items/${prodItem.id}/collect`)

  // Over-returning (> 3 units) must fail
  await assert.rejects(() => http.patch(`/items/${prodItem.id}/return`, { return_qty: 4 }), /remaining active units/i)

  // Partial return (1 of 3) -> restores +1 stock, total 15k -> 10k
  await http.patch(`/items/${prodItem.id}/return`, { return_qty: 1 })
  const { data: afterPartial } = await http.get(`/orders/${prodOrder.ticket_id}`)
  assert.equal(afterPartial.total_cost, 10000)
  assert.equal(afterPartial.items[0].is_returned, undefined)
  const { data: invMid } = await http.get('/inventory', { params: { all: '1' } })
  assert.equal(invMid.find((i) => i.id === prodInv.id).quantity, stockStart - 2)

  // Return remaining 2 of 3 -> restores +2 stock (back to stockStart), marks is_returned & unlocks
  await http.patch(`/items/${prodItem.id}/return`, { return_qty: 2 })
  const { data: afterFull } = await http.get(`/orders/${prodOrder.ticket_id}`)
  assert.equal(afterFull.total_cost, 0)
  assert.equal(afterFull.items[0].is_returned, true)
  assert.equal(afterFull.items[0].collected, false)
  assert.equal(afterFull.is_locked, false)
  const { data: invEnd } = await http.get('/inventory', { params: { all: '1' } })
  assert.equal(invEnd.find((i) => i.id === prodInv.id).quantity, stockStart)

  // Activity log recorded both service.returned and item.returned
  const { data: repLogs } = await http.get('/activity-logs', { params: { ticket_id: repTicket } })
  assert.ok((repLogs.data || []).some((l) => l.action === 'service.returned'))
  const { data: prodLogs } = await http.get('/activity-logs', { params: { ticket_id: prodOrder.ticket_id } })
  assert.ok((prodLogs.data || []).some((l) => l.action === 'item.returned'))
})

test('12. Bulk stock batch flow (match-preview -> import existing & new SKU -> rollback restores stock)', async () => {
  await http.post('/auth/login', { email: 'admin@farouktechworld.com', password: 'farouk123' })
  const { data: invStart } = await http.get('/inventory', { params: { all: '1' } })
  const existingItem = invStart[0]
  const qtyBefore = Number(existingItem.quantity) || 0

  // 1. Match preview: 1 existing SKU + 1 brand-new SKU
  const { data: preview } = await http.post('/stock-batches/match-preview', {
    items: [
      { name: existingItem.name, model: existingItem.model || existingItem.device_model || '', variant: existingItem.variant || '', category: existingItem.category || 'Parts', quantity: 4, cost_price: 12000, selling_price: 20000 },
      { name: 'OLED Screen Ultra QA', model: 'iPhone 16 Pro Max', variant: 'Black', category: 'Screen', quantity: 3, cost_price: 55000, selling_price: 90000 },
    ],
  })
  assert.equal(preview.summary.total_rows, 2)
  assert.equal(preview.summary.exact_matches, 1)
  assert.equal(preview.summary.new_items, 1)
  assert.equal(preview.items.length, 2)
  assert.equal(preview.items[0].status, 'exact_match')
  assert.equal(preview.items[0].new_stock, qtyBefore + 4)
  assert.equal(preview.items[1].status, 'new_item')

  // 2. Commit batch
  const { data: saved } = await http.post('/stock-batches', {
    supplier: 'QA HongKong Tech',
    date: '2026-12-22',
    items: preview.items,
  })
  assert.ok(saved.batch?.id)
  assert.equal(saved.batch.supplier, 'QA HongKong Tech')
  assert.equal(saved.batch.totalCost, 4 * 12000 + 3 * 55000)

  const { data: invAfterImport } = await http.get('/inventory', { params: { all: '1' } })
  assert.equal(invAfterImport.find((i) => i.id === existingItem.id).quantity, qtyBefore + 4)
  const createdSku = invAfterImport.find((i) => i.name === 'OLED Screen Ultra QA')
  assert.ok(createdSku && createdSku.quantity === 3)

  // 3. Rollback batch -> deducts stock back & removes batch
  await http.post(`/stock-batches/${saved.batch.id}/rollback`)
  const { data: invAfterRollback } = await http.get('/inventory', { params: { all: '1' } })
  assert.equal(invAfterRollback.find((i) => i.id === existingItem.id).quantity, qtyBefore)
  assert.equal(invAfterRollback.find((i) => i.id === createdSku.id).quantity, 0)
})

test('13. Supplier Proforma Invoice parser (Huade RMB template with metadata, merged banners, model+color, footers)', async () => {
  const { parseStockSpreadsheetRows } = await import('../apps/admin/src/api/firebase/stockSpreadsheetParser.js')

  const huadeRows = [
    ['Huade Technology Co., LTD', 'Huade Technology Co., LTD', '', '', '', ''],
    ['PROFORMA INVOICE', '', '', '', '', ''],
    ['', '', 'Invoice Number', '', 'HD001', ''],
    ['', '', 'Date', '', '22.12.2026', ''],
    ['COMPANY', 'Huade Technology Ltd', 'Contact', 'Vivi', '', ''],
    ['CURRENCY', 'USD', 'Zip', '518000', '', ''],
    ['No.', 'Description of goods', 'Quality', 'QTY', 'Unit price/RMB', 'total account/RMB'],
    // Merged section banner repeated across columns by ExcelJS
    ['BATTERY', 'BATTERY', 'BATTERY', 'BATTERY', 'BATTERY', 'BATTERY'],
    [1, 'XR', 'higher capacity without diagnosis with parking', 20, 31, 620],
    [2, '11P', 'higher capacity without diagnosis with parking', 10, 42, 420],
    [3, '13 MINI', 'Standard Capacity without Dignosis With packing', 5, 28.5, 142.5],
    ['BACK COVER', 'BACK COVER', 'BACK COVER', 'BACK COVER', 'BACK COVER', 'BACK COVER'],
    [38, '14 Midnight', 'backglass with frame+magnet+camara glass (original)', 10, 26, 260],
    [44, '14 PLUS  Midnight', 'backglass with frame+magnet+camara glass (original)', 10, 26, 260],
    [62, '15promax  Natural', 'backglass with frame+magnet+camara glass (original)', 25, 50, 1250],
    [71, '16plus BLACK', 'backglass with frame+magnet+camara glass (original)', 15, 38, 570],
    [78, '17 Mist Blue', 'backglass with frame+magnet+camara glass (original)', 5, 44, 220],
    [81, '17 AIR black', 'backglass with frame+magnet+camara glass (1:1 org )', 10, 265, 2650],
    [85, '17pro ORANGE', 'battery cover with (big hole) (original)', 15, 14, 210],
    ['iphone housing', 'iphone housing', 'iphone housing', 'iphone housing', 'iphone housing', 'iphone housing'],
    ['', '12 PM BLACK', 'Iphone housing', 3, 130, 390],
    [133, '17P SILVER', 'Iphone housing', 7, 135, 945],
    ['', '', '', 1805, 'Freight', 50],
    ['', '', '', '', 'Total', 99967],
    ['Account Number: 79969000753568\nSWITF/BIC code: DHBKHKHH', '', '', '', '', ''],
  ]

  const res = parseStockSpreadsheetRows(huadeRows)
  assert.equal(res.format, 'supplier_pi')
  assert.equal(res.detectedCurrency, 'RMB') // Table header Unit price/RMB overrides metadata CURRENCY: USD
  assert.equal(res.detectedSupplier, 'Huade Technology Ltd')
  assert.equal(res.detectedDate, '2026-12-22')
  assert.equal(res.items.length, 12) // All 12 items, 0 banners, 0 freight/total/bank rows

  assert.equal(res.items[0].model, 'iPhone XR')
  assert.equal(res.items[0].variant, '')
  assert.equal(res.items[0].category, 'Batteries')
  assert.equal(res.items[0].quantity, 20)
  assert.equal(res.items[0].cost_price, 31)

  assert.equal(res.items[1].model, 'iPhone 11 Pro')
  assert.equal(res.items[2].model, 'iPhone 13 mini')

  assert.equal(res.items[3].model, 'iPhone 14')
  assert.equal(res.items[3].variant, 'Midnight')
  assert.equal(res.items[3].category, 'Back glass')

  assert.equal(res.items[4].model, 'iPhone 14 Plus')
  assert.equal(res.items[4].variant, 'Midnight')

  assert.equal(res.items[5].model, 'iPhone 15 Pro Max')
  assert.equal(res.items[5].variant, 'Natural')

  assert.equal(res.items[6].model, 'iPhone 16 Plus')
  assert.equal(res.items[6].variant, 'Black')

  assert.equal(res.items[7].model, 'iPhone 17')
  assert.equal(res.items[7].variant, 'Mist Blue')

  assert.equal(res.items[8].model, 'iPhone 17 Air')
  assert.equal(res.items[8].variant, 'Black')

  assert.equal(res.items[9].model, 'iPhone 17 Pro')
  assert.equal(res.items[9].variant, 'Orange')

  // Blank No. row under iphone housing
  assert.equal(res.items[10].model, 'iPhone 12 Pro Max')
  assert.equal(res.items[10].variant, 'Black')
  assert.equal(res.items[10].category, 'Housing')
  assert.equal(res.items[10].quantity, 3)
  assert.equal(res.items[10].cost_price, 130)

  assert.equal(res.items[11].model, 'iPhone 17 Pro')
  assert.equal(res.items[11].variant, 'Silver')
})

test('14. Optional inventory subcategories (create with/without, filter, nested counts, rename, clear, parser)', async () => {
  await http.post('/auth/login', { email: 'admin@farouktechworld.com', password: 'farouk123' })

  // 1. Create two items in the same category: one WITH subcategory, one WITHOUT
  const { data: withSub } = await http.post('/inventory', {
    name: 'Subcat Test Screen OLED',
    model: 'iPhone 15 Pro',
    category: 'QA_Subcat_Screens',
    subcategory: 'OLED',
    quantity: 5,
    cost_price: 40000,
    selling_price: 75000,
  })
  const { data: withoutSub } = await http.post('/inventory', {
    name: 'Subcat Test Screen Plain',
    model: 'iPhone 14',
    category: 'QA_Subcat_Screens',
    subcategory: '',
    quantity: 3,
    cost_price: 25000,
    selling_price: 50000,
  })
  assert.equal(withSub.subcategory, 'OLED')
  assert.equal(withoutSub.subcategory, '')

  // 2. Filter by category only -> returns both
  const { data: allInCat } = await http.get('/inventory', { params: { all: '1', type: 'QA_Subcat_Screens' } })
  assert.equal(allInCat.length, 2)

  // 3. Filter by subcategory = OLED -> returns only withSub
  const { data: onlyOled } = await http.get('/inventory', { params: { all: '1', type: 'QA_Subcat_Screens', subcategory: 'OLED' } })
  assert.equal(onlyOled.length, 1)
  assert.equal(onlyOled[0].id, withSub.id)

  // 4. Filter by subcategory = __none__ -> returns only withoutSub
  const { data: onlyNone } = await http.get('/inventory', { params: { all: '1', type: 'QA_Subcat_Screens', subcategory: '__none__' } })
  assert.equal(onlyNone.length, 1)
  assert.equal(onlyNone[0].id, withoutSub.id)

  // 5. GET /categories includes nested subcategories with accurate counts
  const { data: catRes } = await http.get('/categories')
  const qaCat = (catRes.categories || []).find(c => c.category_name === 'QA_Subcat_Screens')
  assert.ok(qaCat, 'QA_Subcat_Screens category must exist')
  assert.equal(qaCat.total_skus, 2)
  assert.equal(qaCat.subcategories.length, 1)
  assert.equal(qaCat.subcategories[0].name, 'OLED')
  assert.equal(qaCat.subcategories[0].total_skus, 1)

  // 6. Rename subcategory OLED -> OLED Original
  await http.put('/subcategories/rename', { category: 'QA_Subcat_Screens', old_name: 'OLED', new_name: 'OLED Original' })
  const { data: renamedRes } = await http.get('/inventory', { params: { all: '1', type: 'QA_Subcat_Screens', subcategory: 'OLED Original' } })
  assert.equal(renamedRes.length, 1)
  assert.equal(renamedRes[0].id, withSub.id)

  // 7. Clear subcategory -> item remains in category with subcategory === ''
  await http.delete('/subcategories', { data: { category: 'QA_Subcat_Screens', name: 'OLED Original' } })
  const { data: afterClear } = await http.get('/inventory', { params: { all: '1', type: 'QA_Subcat_Screens', subcategory: '__none__' } })
  assert.equal(afterClear.length, 2)

  // 8. Persisted category & subcategories (0-SKU creation via Manage Categories drawer)
  await http.post('/categories', { name: 'QA_Saved_Cables' })
  await http.post('/subcategories', { category: 'QA_Saved_Cables', name: 'USB-C, Lightning' })
  const { data: catAfterSaved } = await http.get('/categories')
  const savedCat = (catAfterSaved.categories || []).find(c => c.category_name === 'QA_Saved_Cables')
  assert.ok(savedCat, 'QA_Saved_Cables should appear even with 0 SKUs')
  assert.equal(savedCat.total_skus, 0)
  assert.deepEqual(savedCat.subcategories.map(s => s.name), ['Lightning', 'USB-C'])

  // 9. Spreadsheet parser parses optional subcategory column
  const { parseStockSpreadsheetRows } = await import('../apps/admin/src/api/firebase/stockSpreadsheetParser.js')
  const parsed = parseStockSpreadsheetRows([
    ['name', 'model', 'variant', 'category', 'subcategory', 'qty', 'cost_price', 'selling_price'],
    ['OLED Screen', 'iPhone 15 Pro', 'Black', 'Screens', 'OLED', 4, 50000, 90000],
    ['Tempered Glass', 'iPhone 15', '', 'Accessories', '', 10, 1000, 3000],
  ])
  assert.equal(parsed.items.length, 2)
  assert.equal(parsed.items[0].subcategory, 'OLED')
  assert.equal(parsed.items[1].subcategory, '')
})
