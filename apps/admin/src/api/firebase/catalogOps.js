import { where, orderBy } from 'firebase/firestore'
import { cleanPartName, buildStockMatchPreview } from './stockBatchMatcher'
import { normalizeCategory } from './stockSpreadsheetParser'
import {
  listCollection,
  queryCollection,
  getById,
  upsertDoc,
  patchDoc,
  removeDoc,
  adjustInventoryStock,
  commitWriteBatchChunks,
  firestoreIncrement,
  logActivity,
  getCurrentActor,
  paginate,
  matchesDateFilter,
  uid,
} from './helpers'

function inferDeviceGroup(item) {
  const txt = `${item.model || item.device_model || ''} ${item.name || ''}`.toLowerCase()
  if (txt.includes('iphone')) return 'iPhone'
  if (txt.includes('ipad')) return 'iPad'
  if (txt.includes('watch')) return 'Watch'
  if (txt.includes('samsung') || txt.includes('galaxy')) return 'Samsung'
  return 'Other'
}

function filterInventoryItems(allItems, params = {}) {
  let items = allItems
  if (params.search) {
    const q = String(params.search).trim().toLowerCase()
    items = items.filter(
      (i) =>
        String(i.name || '').toLowerCase().includes(q) ||
        String(i.sku || '').toLowerCase().includes(q) ||
        String(i.category || i.type || '').toLowerCase().includes(q) ||
        String(i.subcategory || '').toLowerCase().includes(q) ||
        String(i.model || i.device_model || '').toLowerCase().includes(q) ||
        String(i.variant || '').toLowerCase().includes(q)
    )
  }
  const catFilter = params.type && params.type !== 'all'
    ? params.type
    : (params.category && params.category !== 'all' ? params.category : null)
  if (catFilter) {
    const targetRaw = String(catFilter).trim().toLowerCase()
    const targetNorm = normalizeCategory(catFilter).toLowerCase()
    items = items.filter((i) => {
      const raw = String(i.category || i.type || 'General').trim().toLowerCase()
      const norm = normalizeCategory(i.category || i.type || 'General').toLowerCase()
      return raw === targetRaw || norm === targetNorm
    })
  }
  if (params.subcategory && params.subcategory !== 'all') {
    const subFilter = String(params.subcategory).trim()
    if (subFilter === '__none__') {
      items = items.filter((i) => !String(i.subcategory || '').trim())
    } else {
      const targetSub = subFilter.toLowerCase()
      items = items.filter((i) => String(i.subcategory || '').trim().toLowerCase() === targetSub)
    }
  }
  if (params.stock && params.stock !== 'all') {
    items = items.filter((i) => {
      const qty = Number(i.quantity) || 0
      const min = Number(i.low_stock_threshold ?? i.min_stock ?? 3)
      if (params.stock === 'out') return qty <= 0
      if (params.stock === 'low') return qty > 0 && qty <= min
      if (params.stock === 'in') return qty > min
      return true
    })
  }
  if (params.device && params.device !== 'all') {
    const targetDev = String(params.device).trim().toLowerCase()
    items = items.filter((i) => inferDeviceGroup(i).toLowerCase() === targetDev)
  }
  return items
}

const ROLE_MODULE_CATALOG = [
  { key: 'dashboard', label: 'Dashboard Overview', description: 'View business KPIs, high-level repair charts, and shop overview.', category: 'Core Operations' },
  { key: 'pos', label: 'Point of Sale & Intake', description: 'Create new repair tickets, sell products/parts, and process walk-in intake.', category: 'Core Operations' },
  { key: 'orders', label: 'Orders & Repairs', description: 'Browse all repair orders, assign technicians, track statuses, and view job details.', category: 'Core Operations' },
  { key: 'devices', label: 'Device Manager', description: 'Manage brand catalogs, device models, and device diagnostic checklists.', category: 'Inventory & Catalog' },
  { key: 'store', label: 'Store & Inventory', description: 'Manage parts catalog, retail products, stock adjustments, and reorder levels.', category: 'Inventory & Catalog' },
  { key: 'stock_purchases', label: 'Stock Purchases & Batches', description: 'Track supplier purchases, invoice attachments, and inventory batch intake.', category: 'Inventory & Catalog' },
  { key: 'customers', label: 'Customer Directory', description: 'Browse customer profiles, history, outstanding debt balances, and direct contacts.', category: 'Customer & Debt' },
  { key: 'debt_analysis', label: 'Debt & Receivable Analysis', description: 'Monitor customer outstanding balances, payment collections, and debt aging.', category: 'Customer & Debt' },
  { key: 'performance', label: 'Staff Performance & Metrics', description: 'Track repair turnaround time, jobs completed per technician, and sales leaderboards.', category: 'Reports & Finance' },
  { key: 'payroll', label: 'Payroll & Technician Payouts', description: 'Calculate technician commissions, split labor earnings, and log payment payouts.', category: 'Reports & Finance' },
  { key: 'expenses', label: 'Expense Tracker', description: 'Record shop overheads, utilities, salaries, and miscellaneous operational costs.', category: 'Reports & Finance' },
  { key: 'payments', label: 'Payment Register & Audit', description: 'Cash flow, POS transactions, bank transfers, payment verification, and audit logs.', category: 'Reports & Finance' },
  { key: 'warranties', label: 'Item Warranties', description: 'Product and spare part warranty tracking, expiry dates, and claims.', category: 'Service & Quality' },
  { key: 'service_warranty', label: 'Service Warranties', description: 'Repair craftsmanship warranties, rework tracking, and return logs.', category: 'Service & Quality' },
  { key: 'pending_approvals', label: 'Pending Approvals', description: 'Review pending order modifications, void requests, and new staff signups.', category: 'Service & Quality' },
  { key: 'service_prices', label: 'Service Pricing Rules', description: 'Define standard labor and repair pricing formulas per device brand and model.', category: 'System & Config' },
  { key: 'messages', label: 'Messaging & Notifications', description: 'SMS/WhatsApp customer notifications and automated repair status broadcasts.', category: 'System & Config' },
  { key: 'activity_log', label: 'System Activity Log', description: 'Detailed audit trails of staff actions, deletes, unloggings, and status updates.', category: 'System & Config' },
  { key: 'settings', label: 'Shop Settings', description: 'Company profile, shop details, terms, notification templates, and system configs.', category: 'System & Config' },
  { key: 'workbench', label: 'Technician Workbench', description: 'Direct technician job cards, part logging, justifications, and completion workflows.', category: 'Technician Portal' },
]

function buildRolePerms(writeKeys = [], readKeys = []) {
  const wSet = new Set(writeKeys)
  const rSet = new Set(readKeys)
  const perms = {}
  for (const m of ROLE_MODULE_CATALOG) {
    if (wSet.has('*') || wSet.has(m.key)) {
      perms[m.key] = { view: true, write: true, sidebar: true }
    } else if (rSet.has(m.key)) {
      perms[m.key] = { view: true, write: false, sidebar: true }
    } else {
      perms[m.key] = { view: false, write: false, sidebar: false }
    }
  }
  return perms
}

const SYSTEM_ROLE_SLUGS = new Set(['ceo', 'admin', 'secretary', 'technician'])
const SYSTEM_ROLE_ORDER = { ceo: 0, admin: 1, secretary: 2, technician: 3 }
const SYSTEM_ROLE_DEFAULTS = {
  ceo: {
    name: 'CEO',
    slug: 'ceo',
    is_system: true,
    has_sidebar: true,
    default_route: '/admin/dashboard',
    description: 'Full unrestricted executive access to all modules, finances, and system controls.',
    permissions: buildRolePerms(['*']),
  },
  admin: {
    name: 'Admin',
    slug: 'admin',
    is_system: true,
    has_sidebar: true,
    default_route: '/admin/dashboard',
    description: 'Workshop administrator with full operational, inventory, and financial access.',
    permissions: buildRolePerms(['*']),
  },
  secretary: {
    name: 'Secretary',
    slug: 'secretary',
    is_system: true,
    has_sidebar: true,
    default_route: '/secretary/dashboard',
    description: 'Front-desk intake, customer directory, ticket creation, and payment collection.',
    permissions: buildRolePerms(
      ['dashboard', 'pos', 'orders', 'customers', 'payments', 'messages'],
      ['devices', 'debt_analysis', 'warranties', 'service_warranty', 'service_prices']
    ),
  },
  technician: {
    name: 'Technician',
    slug: 'technician',
    is_system: true,
    has_sidebar: true,
    default_route: '/technician/dashboard',
    description: 'Workshop technician workbench for assigned repairs, diagnostics, and part logging.',
    permissions: buildRolePerms(['workbench'], ['devices', 'store']),
  },
}

export async function handleCatalogAndOps(method, path, body = {}, params = {}) {
  // ── INVENTORY & CATEGORIES ──
  if (method === 'get' && path === '/inventory/stats') {
    const allItems = await listCollection('Inventory')
    const categories = [...new Set(allItems.map((i) => i.category || i.type).filter(Boolean))].sort()
    const subMap = new Map()
    for (const i of allItems) {
      const cat = String(i.category || i.type || 'General').trim() || 'General'
      const sub = String(i.subcategory || '').trim()
      if (!sub) continue
      if (!subMap.has(cat)) subMap.set(cat, new Set())
      subMap.get(cat).add(sub)
    }
    const subcategories_by_category = {}
    for (const [cat, set] of subMap.entries()) {
      subcategories_by_category[cat] = [...set].sort((a, b) => a.localeCompare(b))
    }
    const items = filterInventoryItems(allItems, params)
    let total_stock = 0, cost_value = 0, selling_value = 0, low_stock = 0, out_of_stock = 0
    for (const i of items) {
      const qty = Number(i.quantity) || 0
      const min = Number(i.low_stock_threshold ?? i.min_stock ?? 3)
      total_stock += qty
      cost_value += qty * (Number(i.cost_price) || 0)
      selling_value += qty * (Number(i.selling_price) || 0)
      if (qty <= 0) out_of_stock += 1
      else if (qty <= min) low_stock += 1
    }
    return { total_skus: items.length, total_stock, cost_value, selling_value, low_stock, out_of_stock, categories, subcategories_by_category }
  }

  if (method === 'get' && (path === '/inventory' || path === '/inventory/public')) {
    const allItems = await listCollection('Inventory')
    const items = filterInventoryItems(allItems, params)
    const normalized = items.map((i) => ({
      ...i,
      category: i.category || i.type || 'General',
      subcategory: String(i.subcategory || '').trim(),
      low_stock_threshold: i.low_stock_threshold ?? i.min_stock ?? 3,
      model: i.model || i.device_model || 'Universal',
    }))
    if (params.all === '1' || params.all === true) return normalized
    return paginate(normalized, params)
  }

  if (method === 'post' && path === '/inventory') {
    const id = uid('inv')
    const created = await upsertDoc('Inventory', id, { ...body, created_at: new Date().toISOString() })
    await logActivity('inventory.created', `Added inventory item ${body.name}`)
    return created
  }

  if (method === 'patch' && path === '/inventory/batch') {
    const items = body.items || []
    for (const item of items) {
      if (item.id) await patchDoc('Inventory', item.id, item)
    }
    await logActivity('inventory.batch_updated', `Batch-updated ${items.length} inventory item(s)`, { entity_type: 'inventory' })
    return { ok: true }
  }

  if (method === 'delete' && path === '/inventory/batch') {
    const ids = body.ids || []
    for (const id of ids) await removeDoc('Inventory', id)
    await logActivity('inventory.batch_deleted', `Batch-deleted ${ids.length} inventory item(s)`, { entity_type: 'inventory' })
    return { ok: true }
  }

  if (method === 'get' && /^\/inventory\/[^/]+$/.test(path) && !path.includes('factory-defects')) {
    return await getById('Inventory', path.split('/')[2])
  }

  if (method === 'patch' && /^\/inventory\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const updated = await patchDoc('Inventory', id, { ...body, updated_at: new Date().toISOString() })
    await logActivity('inventory.updated', `Updated inventory item "${updated.name || id}"`, { entity_type: 'inventory', entity_id: id })
    return updated
  }

  if (method === 'delete' && /^\/inventory\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const existing = await getById('Inventory', id)
    const res = await removeDoc('Inventory', id)
    await logActivity('inventory.deleted', `Deleted inventory item "${existing?.name || id}"`, { entity_type: 'inventory', entity_id: id })
    return res
  }

  if (method === 'get' && path === '/inventory/public/categories') {
    const inv = await listCollection('Inventory')
    return [...new Set(inv.map((i) => i.category || i.type).filter(Boolean))].sort()
  }
  if (method === 'get' && path === '/categories') {
    const [inv, savedCats] = await Promise.all([
      listCollection('Inventory'),
      listCollection('Categories').catch(() => []),
    ])
    const map = new Map()
    const ensureCat = (catName) => {
      const cat = String(catName || 'General').trim() || 'General'
      if (!map.has(cat)) {
        map.set(cat, {
          category_name: cat,
          total_skus: 0,
          total_stock: 0,
          total_units: 0,
          low_stock: 0,
          low_stock_skus: 0,
          out_of_stock: 0,
          cost_value: 0,
          selling_value: 0,
          total_value: 0,
          _subMap: new Map(),
        })
      }
      return map.get(cat)
    }

    // Seed saved categories & subcategories first (so 0-SKU entries appear immediately)
    for (const sc of savedCats || []) {
      const catName = String(sc.name || sc.category_name || '').trim()
      if (!catName) continue
      const entry = ensureCat(catName)
      for (const subRaw of (Array.isArray(sc.subcategories) ? sc.subcategories : [])) {
        const sub = String(subRaw || '').trim()
        if (sub && !entry._subMap.has(sub)) {
          entry._subMap.set(sub, { name: sub, total_skus: 0, total_stock: 0 })
        }
      }
    }

    for (const i of inv) {
      const cat = String(i.category || i.type || 'General').trim() || 'General'
      const sub = String(i.subcategory || '').trim()
      const entry = ensureCat(cat)
      const qty = Number(i.quantity) || 0
      const min = Number(i.low_stock_threshold ?? i.min_stock ?? 3)
      entry.total_skus += 1
      entry.total_stock += qty
      entry.total_units += qty
      entry.cost_value += qty * (Number(i.cost_price) || 0)
      entry.selling_value += qty * (Number(i.selling_price) || 0)
      entry.total_value = entry.selling_value
      if (qty <= 0) entry.out_of_stock += 1
      else if (qty <= min) {
        entry.low_stock += 1
        entry.low_stock_skus += 1
      }
      if (sub) {
        if (!entry._subMap.has(sub)) {
          entry._subMap.set(sub, { name: sub, total_skus: 0, total_stock: 0 })
        }
        const se = entry._subMap.get(sub)
        se.total_skus += 1
        se.total_stock += qty
      }
    }
    const categories = Array.from(map.values())
      .map(({ _subMap, ...rest }) => ({
        ...rest,
        subcategories: Array.from(_subMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
      }))
      .sort((a, b) => a.category_name.localeCompare(b.category_name))
    return { categories }
  }
  if (method === 'post' && path === '/categories') {
    const name = String(body?.name || body?.category_name || '').trim()
    if (!name) throw httpError(422, 'Category name is required.')
    const savedCats = await listCollection('Categories').catch(() => [])
    const existing = savedCats.find((c) => String(c.name || '').trim().toLowerCase() === name.toLowerCase())
    if (!existing) {
      const id = uid('cat')
      await upsertDoc('Categories', id, { name, subcategories: [], created_at: new Date().toISOString() })
      await logActivity('category.created', `Created inventory category "${name}"`)
    }
    return { ok: true, message: `Category "${name}" saved.`, category: { name } }
  }
  if (method === 'post' && path === '/subcategories') {
    const category = String(body?.category || '').trim()
    const rawNames = Array.isArray(body?.names)
      ? body.names
      : String(body?.name || body?.subcategory || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
    if (!category || !rawNames.length) throw httpError(422, 'Category and subcategory name are required.')
    const savedCats = await listCollection('Categories').catch(() => [])
    const existing = savedCats.find((c) => String(c.name || '').trim().toLowerCase() === category.toLowerCase())
    const currentSubs = Array.isArray(existing?.subcategories) ? [...existing.subcategories] : []
    const lowerSet = new Set(currentSubs.map((s) => String(s).trim().toLowerCase()))
    const added = []
    for (const n of rawNames) {
      const clean = String(n || '').trim()
      if (clean && !lowerSet.has(clean.toLowerCase())) {
        currentSubs.push(clean)
        lowerSet.add(clean.toLowerCase())
        added.push(clean)
      }
    }
    if (existing) {
      await patchDoc('Categories', existing.id, { subcategories: currentSubs, updated_at: new Date().toISOString() })
    } else {
      await upsertDoc('Categories', uid('cat'), {
        name: category,
        subcategories: currentSubs,
        created_at: new Date().toISOString(),
      })
    }
    if (added.length) {
      await logActivity('subcategory.created', `Added subcategory "${added.join(', ')}" under "${category}"`)
    }
    return { ok: true, message: `Added ${added.length || rawNames.length} subcategory(s) under "${category}".`, subcategories: currentSubs }
  }
  if (method === 'put' && path === '/subcategories/rename') {
    const category = String(body?.category || '').trim()
    const from = String(body?.old_name || body?.from || '').trim()
    const to = String(body?.new_name || body?.to || '').trim()
    if (category && from && to && from !== to) {
      const [inv, savedCats] = await Promise.all([
        listCollection('Inventory'),
        listCollection('Categories').catch(() => []),
      ])
      const matches = inv.filter(
        (i) =>
          (i.category || i.type || 'General') === category &&
          String(i.subcategory || '').trim().toLowerCase() === from.toLowerCase()
      )
      await Promise.all(matches.map((i) => patchDoc('Inventory', i.id, { subcategory: to })))
      const catDoc = savedCats.find((c) => String(c.name || '').trim().toLowerCase() === category.toLowerCase())
      if (catDoc) {
        const nextSubs = [...new Set((catDoc.subcategories || []).map((s) =>
          String(s).trim().toLowerCase() === from.toLowerCase() ? to : s
        ))]
        await patchDoc('Categories', catDoc.id, { subcategories: nextSubs, updated_at: new Date().toISOString() })
      }
      await logActivity('subcategory.renamed', `Renamed subcategory "${category} › ${from}" to "${to}" (${matches.length} items)`)
      return { ok: true, message: `Renamed subcategory "${from}" to "${to}" (${matches.length} items).` }
    }
    return { ok: true, message: 'No items changed.' }
  }
  if (method === 'delete' && path === '/subcategories') {
    const category = String(body?.category || params?.category || '').trim()
    const name = String(body?.name || body?.subcategory || params?.name || '').trim()
    if (category && name) {
      const [inv, savedCats] = await Promise.all([
        listCollection('Inventory'),
        listCollection('Categories').catch(() => []),
      ])
      const matches = inv.filter(
        (i) =>
          (i.category || i.type || 'General') === category &&
          String(i.subcategory || '').trim().toLowerCase() === name.toLowerCase()
      )
      await Promise.all(matches.map((i) => patchDoc('Inventory', i.id, { subcategory: '' })))
      const catDoc = savedCats.find((c) => String(c.name || '').trim().toLowerCase() === category.toLowerCase())
      if (catDoc) {
        const nextSubs = (catDoc.subcategories || []).filter(
          (s) => String(s).trim().toLowerCase() !== name.toLowerCase()
        )
        await patchDoc('Categories', catDoc.id, { subcategories: nextSubs, updated_at: new Date().toISOString() })
      }
      await logActivity('subcategory.cleared', `Removed subcategory "${category} › ${name}" (${matches.length} items updated)`)
      return { ok: true, message: `Removed subcategory "${name}" (${matches.length} item(s) updated).` }
    }
    return { ok: true, message: 'No items changed.' }
  }
  if (method === 'post' && path === '/categories/merge') {
    const source = body?.source_category || body?.source
    const target = body?.target_category || body?.target
    if (source && target && source !== target) {
      const [inv, savedCats] = await Promise.all([
        listCollection('Inventory'),
        listCollection('Categories').catch(() => []),
      ])
      const matches = inv.filter((i) => (i.category || i.type || 'General') === source)
      await Promise.all(
        matches.map((i) => patchDoc('Inventory', i.id, { category: target, type: target }))
      )
      const srcDoc = savedCats.find((c) => String(c.name || '').trim().toLowerCase() === String(source).toLowerCase())
      const tgtDoc = savedCats.find((c) => String(c.name || '').trim().toLowerCase() === String(target).toLowerCase())
      if (srcDoc) {
        const mergedSubs = [...new Set([...(tgtDoc?.subcategories || []), ...(srcDoc.subcategories || [])])]
        if (tgtDoc) await patchDoc('Categories', tgtDoc.id, { subcategories: mergedSubs, updated_at: new Date().toISOString() })
        else if (mergedSubs.length) await upsertDoc('Categories', uid('cat'), { name: target, subcategories: mergedSubs, created_at: new Date().toISOString() })
        await removeDoc('Categories', srcDoc.id)
      }
      await logActivity('category.merged', `Merged category "${source}" into "${target}" (${matches.length} items)`)
      return { ok: true, message: `Merged "${source}" into "${target}" (${matches.length} items).` }
    }
    return { ok: true, message: 'No items changed.' }
  }
  if (method === 'put' && path === '/categories/rename') {
    const from = body?.old_name || body?.from || body?.source
    const to = body?.new_name || body?.to || body?.target
    if (from && to && from !== to) {
      const [inv, savedCats] = await Promise.all([
        listCollection('Inventory'),
        listCollection('Categories').catch(() => []),
      ])
      const matches = inv.filter((i) => (i.category || i.type || 'General') === from)
      await Promise.all(
        matches.map((i) => patchDoc('Inventory', i.id, { category: to, type: to }))
      )
      const srcDoc = savedCats.find((c) => String(c.name || '').trim().toLowerCase() === String(from).toLowerCase())
      if (srcDoc) await patchDoc('Categories', srcDoc.id, { name: to, updated_at: new Date().toISOString() })
      await logActivity('category.renamed', `Renamed category "${from}" to "${to}" (${matches.length} items)`)
      return { ok: true, message: `Renamed "${from}" to "${to}" (${matches.length} items).` }
    }
    return { ok: true, message: 'No items changed.' }
  }
  if (method === 'delete' && path === '/categories') {
    const name = body?.category || body?.name || params?.name
    const reassignTo = body?.reassign_to || 'General'
    if (name) {
      const [inv, savedCats] = await Promise.all([
        listCollection('Inventory'),
        listCollection('Categories').catch(() => []),
      ])
      const matches = inv.filter((i) => (i.category || i.type || 'General') === name)
      await Promise.all(
        matches.map((i) => patchDoc('Inventory', i.id, { category: reassignTo, type: reassignTo }))
      )
      const srcDoc = savedCats.find((c) => String(c.name || '').trim().toLowerCase() === String(name).toLowerCase())
      if (srcDoc) await removeDoc('Categories', srcDoc.id)
      await logActivity('category.deleted', `Removed category "${name}" (${matches.length} items reassigned to "${reassignTo}")`)
      return { ok: true, message: `Category "${name}" removed (${matches.length} items moved to "${reassignTo}").` }
    }
    return { ok: true, message: 'No items changed.' }
  }

  // ── STOCK BATCHES (Full v2 StockBatchController parity) ──
  if (method === 'get' && path === '/stock-batches') {
    const batches = (await listCollection('StockBatches')).sort(
      (a, b) => new Date(b.date || b.purchase_date || b.created_at || 0) - new Date(a.date || a.purchase_date || a.created_at || 0)
    )
    if (params.page || params.per_page) return paginate(batches, params)
    return batches
  }
  if (method === 'post' && path === '/stock-batches/match-preview') {
    const rawItems = Array.isArray(body?.items) ? body.items : []
    if (rawItems.length === 0) {
      const err = new Error('Please add at least one item to preview.')
      err.response = { status: 422, data: { message: 'Please add at least one item to preview.' } }
      throw err
    }
    const allInventory = await listCollection('Inventory')
    return buildStockMatchPreview(rawItems, allInventory)
  }
  if (method === 'post' && path === '/stock-batches') {
    const rawItems = Array.isArray(body?.items) ? body.items : []
    const onProgress = typeof body?._onProgress === 'function' ? body._onProgress : null
    if (rawItems.length === 0) {
      const err = new Error('Please add at least one item to import.')
      err.response = { status: 422, data: { message: 'Please add at least one item to import.' } }
      throw err
    }
    const actor = getCurrentActor()
    const batchId = uid('batch')
    const nowIso = new Date().toISOString()
    const supplier = String(body.supplier || body.supplier_name || 'Unknown Supplier').trim() || 'Unknown Supplier'
    const purchaseDate = body.date || body.purchase_date || nowIso.split('T')[0]

    onProgress?.({ pct: 5, processed: 0, total: rawItems.length, stage: 'Loading current inventory catalog…' })

    let totalCost = 0
    let totalRevenue = 0
    const savedItems = []
    const allInventory = await listCollection('Inventory')
    const invById = new Map(allInventory.map((i) => [String(i.id), i]))
    const invByKey = new Map()
    for (const i of allInventory) {
      const k = `${cleanPartName(i.name || '', i.model || i.device_model || '').toLowerCase()}|${String(i.model || i.device_model || '').trim().toLowerCase()}|${String(i.variant || '').trim().toLowerCase()}`
      if (!invByKey.has(k)) invByKey.set(k, i)
    }

    onProgress?.({ pct: 12, processed: 0, total: rawItems.length, stage: `Preparing ${rawItems.length} items for batch commit…` })

    const batchOps = []

    // 1. Optional catalog rename migrations (added to same batch ops)
    const migrations = new Map()
    for (const row of rawItems) {
      if (row.rename_sku && row.match_name && row.name) {
        const oldClean = cleanPartName(row.match_name).toLowerCase()
        const newClean = cleanPartName(row.name)
        if (oldClean && newClean.toLowerCase() !== oldClean) migrations.set(oldClean, newClean)
      }
    }
    if (migrations.size > 0) {
      for (const invRec of allInventory) {
        const invClean = cleanPartName(invRec.name || '', invRec.model || invRec.device_model || '').toLowerCase()
        if (migrations.has(invClean)) {
          const renamed = cleanPartName(migrations.get(invClean), invRec.model || invRec.device_model || '')
          batchOps.push({ type: 'set', col: 'Inventory', id: invRec.id, data: { name: renamed, updated_at: nowIso }, merge: true })
          invRec.name = renamed
        }
      }
    }

    // 2. Build all Inventory + PublicCatalog write operations in memory (O(1) lookups, zero sequential reads)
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

      let inv = row.inventory_id ? invById.get(String(row.inventory_id)) || null : null
      const lookupKey = `${cleanedName.toLowerCase()}|${model.toLowerCase()}|${variant.toLowerCase()}`
      if (!inv) {
        inv = invByKey.get(lookupKey) || null
      }

      let invId
      let finalSelling = selling
      let finalCategory = category
      let finalSubcategory = subcategory
      let finalModel = model || 'Universal'

      if (inv) {
        invId = inv.id
        finalSelling = selling > 0 ? selling : Number(inv.selling_price || 0)
        finalCategory = inv.category || category
        finalSubcategory = subcategory || String(inv.subcategory || '').trim()
        finalModel = inv.model || inv.device_model || finalModel
        const updatePayload = {
          quantity: firestoreIncrement(qty),
          updated_at: nowIso,
        }
        if (cost > 0) updatePayload.cost_price = cost
        if (selling > 0) updatePayload.selling_price = selling
        if (category && !inv.category) {
          updatePayload.category = category
          updatePayload.type = category
        }
        if (subcategory) updatePayload.subcategory = subcategory
        if (cleanedName) updatePayload.name = cleanedName
        batchOps.push({ type: 'set', col: 'Inventory', id: invId, data: updatePayload, merge: true })
      } else {
        invId = uid('inv')
        const createdPayload = {
          id: invId,
          name: cleanedName,
          model: finalModel,
          device_model: finalModel,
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
          updated_at: nowIso,
        }
        batchOps.push({ type: 'set', col: 'Inventory', id: invId, data: createdPayload, merge: true })
        invById.set(invId, createdPayload)
        invByKey.set(lookupKey, createdPayload)
      }

      // Mirror sanitized PublicCatalog entry in the same Firestore batch
      if (finalSelling > 0) {
        batchOps.push({
          type: 'set',
          col: 'PublicCatalog',
          id: invId,
          data: {
            id: String(invId),
            name: cleanedName || 'Part',
            category: finalCategory || 'Accessories',
            subcategory: finalSubcategory,
            device_model: finalModel,
            selling_price: finalSelling,
            inStock: true,
          },
        })
      }

      savedItems.push({
        id: uid('sbi'),
        inventory_id: invId,
        name: cleanedName,
        model,
        variant,
        category,
        subcategory: finalSubcategory,
        quantity: qty,
        cost_price: cost,
        selling_price: selling,
      })
    }

    // 3. Commit in atomic Firestore writeBatch() chunks (80 ops ≈ 40 items per commit) with real 15% -> 92% progress
    await commitWriteBatchChunks(batchOps, {
      chunkSize: 80,
      onProgress: ({ completed, total }) => {
        const ratio = total > 0 ? completed / total : 1
        const pct = Math.min(92, Math.max(15, Math.round(15 + ratio * 77)))
        const processedItems = Math.min(rawItems.length, Math.round(ratio * rawItems.length))
        onProgress?.({
          pct,
          processed: processedItems,
          total: rawItems.length,
          stage: `Batch-committing ${processedItems} / ${rawItems.length} items…`,
        })
      },
    })

    onProgress?.({ pct: 96, processed: rawItems.length, total: rawItems.length, stage: 'Saving batch receipt & audit log…' })

    const batch = await upsertDoc('StockBatches', batchId, {
      supplier,
      supplier_name: supplier,
      date: purchaseDate,
      purchase_date: purchaseDate,
      totalCost,
      total_cost: totalCost,
      totalRevenue,
      total_revenue: totalRevenue,
      created_by: actor.id,
      creatorName: actor.name,
      items: savedItems,
      created_at: nowIso,
    })

    await logActivity(
      'stock_batch_imported',
      `Imported stock batch #${batchId} from '${supplier}' (${savedItems.length} items, Total Cost: ₦${totalCost.toLocaleString()})`,
      { entity_type: 'stock_batch', entity_id: batchId }
    )

    onProgress?.({ pct: 100, processed: rawItems.length, total: rawItems.length, stage: 'Batch import complete!' })
    return { message: 'Stock purchase batch saved successfully!', batch }
  }
  if (method === 'post' && /^\/stock-batches\/[^/]+\/rollback$/.test(path)) {
    const id = path.split('/')[2]
    const onProgress = typeof body?._onProgress === 'function' ? body._onProgress : null
    onProgress?.({ pct: 8, processed: 0, total: 0, stage: 'Loading batch details…' })
    const batch = await getById('StockBatches', id)
    if (!batch) {
      const err = new Error('Stock batch not found.')
      err.response = { status: 404, data: { message: 'Stock batch not found.' } }
      throw err
    }
    const nowIso = new Date().toISOString()
    const batchItems = (batch.items || []).filter((item) => item.inventory_id)
    onProgress?.({ pct: 15, processed: 0, total: batchItems.length, stage: `Preparing rollback for ${batchItems.length} items…` })
    const rollbackOps = batchItems.map((item) => ({
      type: 'set',
      col: 'Inventory',
      id: item.inventory_id,
      data: { quantity: firestoreIncrement(-Math.max(1, Number(item.quantity) || 1)), updated_at: nowIso },
      merge: true,
    }))
    await commitWriteBatchChunks(rollbackOps, {
      chunkSize: 80,
      onProgress: ({ completed, total }) => {
        const ratio = total > 0 ? completed / total : 1
        const pct = Math.min(88, Math.max(18, Math.round(18 + ratio * 70)))
        onProgress?.({
          pct,
          processed: completed,
          total,
          stage: `Reversing stock for ${completed} / ${total} items…`,
        })
      },
    })
    onProgress?.({ pct: 94, processed: batchItems.length, total: batchItems.length, stage: 'Removing batch record & logging audit…' })
    await removeDoc('StockBatches', id)
    await logActivity(
      'stock_batch_rolled_back',
      `Rolled back stock batch #${id} from '${batch.supplier || 'Supplier'}' (Deducted stock for ${(batch.items || []).length} items)`,
      { entity_type: 'stock_batch', entity_id: id }
    )
    onProgress?.({ pct: 100, processed: batchItems.length, total: batchItems.length, stage: 'Batch rollback complete!' })
    return { message: `Stock batch #${id} rolled back and stock quantities adjusted successfully.` }
  }
  if (method === 'patch' && /^\/stock-batches\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const patch = { updated_at: new Date().toISOString() }
    if (body.supplier_name !== undefined || body.supplier !== undefined) {
      const sup = String(body.supplier_name ?? body.supplier ?? 'Unknown Supplier').trim() || 'Unknown Supplier'
      patch.supplier = sup
      patch.supplier_name = sup
    }
    if (body.purchase_date || body.date) {
      patch.date = body.purchase_date || body.date
      patch.purchase_date = patch.date
    }
    if (body.notes !== undefined) patch.notes = body.notes
    const updated = await patchDoc('StockBatches', id, patch)
    await logActivity('stock_batch_updated', `Updated stock batch #${id} details (Supplier: ${updated.supplier || ''})`, { entity_type: 'stock_batch', entity_id: id })
    return { message: 'Stock batch supplier details updated successfully.', batch: updated }
  }
  if (method === 'delete' && /^\/stock-batches\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    await removeDoc('StockBatches', id)
    await logActivity('stock_batch_deleted', `Deleted stock batch #${id}`, { entity_type: 'stock_batch', entity_id: id })
    return { message: 'Stock batch deleted successfully.' }
  }

  // ── SERVICES & CATEGORIES ──
  if (method === 'get' && (path === '/services' || path === '/services/public')) {
    return await listCollection('ServicesV2')
  }
  if (method === 'post' && path === '/services') {
    const id = uid('svc')
    return await upsertDoc('ServicesV2', id, { price_rules: [], ...body })
  }
  if (method === 'patch' && /^\/services\/[^/]+$/.test(path)) {
    return await patchDoc('ServicesV2', path.split('/')[2], body)
  }
  if (method === 'delete' && /^\/services\/[^/]+$/.test(path)) {
    return await removeDoc('ServicesV2', path.split('/')[2])
  }
  if (method === 'post' && /^\/services\/[^/]+\/price-rules$/.test(path)) {
    const svcId = path.split('/')[2]
    const svc = await getById('ServicesV2', svcId)
    const rule = { id: uid('pr'), ...body }
    const rules = [...(svc?.price_rules || []), rule]
    await patchDoc('ServicesV2', svcId, { price_rules: rules })
    return rule
  }
  if (method === 'get' && path === '/service-categories') {
    const svcs = await listCollection('ServicesV2')
    const saved = await listCollection('ServiceCategories').catch(() => [])
    return [...new Set([...svcs.map((s) => s.category), ...saved.map((c) => c.name)].filter(Boolean))].sort()
  }
  if (method === 'post' && path === '/service-categories') {
    const name = String(body?.name || '').trim()
    if (!name) return { ok: false }
    return await upsertDoc('ServiceCategories', name.toLowerCase().replace(/\s+/g, '-'), { name })
  }
  if (method === 'put' && path === '/service-categories/rename') {
    const from = body?.old_name || body?.from || body?.source
    const to = body?.new_name || body?.to || body?.target
    if (from && to && from !== to) {
      const svcs = await listCollection('ServicesV2')
      await Promise.all(svcs.filter((s) => s.category === from).map((s) => patchDoc('ServicesV2', s.id, { category: to })))
    }
    return { ok: true }
  }
  if (method === 'post' && path === '/service-categories/merge') {
    const { source, target } = body || {}
    if (source && target && source !== target) {
      const svcs = await listCollection('ServicesV2')
      await Promise.all(svcs.filter((s) => s.category === source).map((s) => patchDoc('ServicesV2', s.id, { category: target })))
    }
    return { ok: true }
  }
  if (method === 'delete' && path === '/service-categories') {
    const name = body?.name || params?.name
    if (name) {
      const svcs = await listCollection('ServicesV2')
      await Promise.all(svcs.filter((s) => s.category === name).map((s) => patchDoc('ServicesV2', s.id, { category: 'Repair' })))
    }
    return { ok: true }
  }

  // ── CUSTOMERS ──
  if (method === 'get' && path === '/customers') return await listCollection('Customers')
  if (method === 'post' && path === '/customers') {
    const id = body.phone ? `cust-${String(body.phone).replace(/\D/g, '')}` : uid('cust')
    return await upsertDoc('Customers', id, { ...body, created_at: new Date().toISOString() })
  }
  if (method === 'get' && /^\/customers\/[^/]+$/.test(path)) {
    const key = decodeURIComponent(path.split('/')[2])
    const all = await listCollection('Customers')
    const cust = all.find((c) => String(c.id) === key || String(c.phone) === key) || null
    if (!cust) return null
    const orders = cust.phone
      ? await queryCollection('Orders', [where('customer.phone', '==', cust.phone), orderBy('created_at', 'desc')])
      : []
    return { ...cust, orders }
  }
  if (method === 'patch' && /^\/customers\/[^/]+$/.test(path)) {
    return await patchDoc('Customers', path.split('/')[2], body)
  }
  if (method === 'delete' && /^\/customers\/[^/]+$/.test(path)) {
    return await removeDoc('Customers', path.split('/')[2])
  }

  // ── USERS & ROLES ──
  if (method === 'get' && path === '/users') return await listCollection('Users')
  if (method === 'get' && path === '/technicians') {
    const users = await listCollection('Users')
    return users.filter((u) => u.is_technician || ['technician', 'senior', 'junior'].includes(String(u.role || '').toLowerCase()))
  }
  if ((method === 'post' || method === 'patch') && /^\/users\/[^/]+\/approve$/.test(path)) {
    const id = path.split('/')[2]
    const updated = await patchDoc('Users', id, { status: 'active', email_verified: true, ...body })
    const actor = getCurrentActor()
    await logActivity('user.approved', `${actor.name} approved staff account "${updated.name || updated.email || id}"`, { entity_type: 'user', entity_id: id })
    return updated
  }
  if (method === 'patch' && /^\/users\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const target = await getById('Users', id)
    if (target && String(target.role || '').toLowerCase() === 'ceo' && body.status && body.status !== 'active') {
      const err = new Error('The CEO account cannot be suspended.')
      err.response = { status: 403, data: { message: 'The CEO account cannot be suspended.' } }
      throw err
    }
    const updated = await patchDoc('Users', id, body)
    const actor = getCurrentActor()
    const action = body.status === 'suspended' ? 'user.suspended' : body.status === 'active' && target?.status === 'suspended' ? 'user.activated' : 'user.updated'
    const verb = action === 'user.suspended' ? 'suspended' : action === 'user.activated' ? 'reactivated' : 'updated'
    await logActivity(action, `${actor.name} ${verb} user "${updated.name || updated.email || id}"`, { entity_type: 'user', entity_id: id })
    return updated
  }
  if (method === 'delete' && /^\/users\/[^/]+$/.test(path)) {
    const err = new Error('Users cannot be deleted. Suspend the account instead.')
    err.response = { status: 403, data: { message: 'Users cannot be deleted. Suspend the account instead.' } }
    throw err
  }
  if (method === 'get' && /^\/users\/[^/]+$/.test(path)) {
    return await getById('Users', path.split('/')[2])
  }

  if (method === 'get' && path === '/roles/modules') {
    return ROLE_MODULE_CATALOG
  }
  if (method === 'get' && path === '/roles') {
    const [rawRoles, users] = await Promise.all([
      listCollection('Roles'),
      listCollection('Users'),
    ])
    const countBySlug = new Map()
    for (const u of users) {
      const slug = String(u.role || '').trim().toLowerCase()
      if (!slug) continue
      countBySlug.set(slug, (countBySlug.get(slug) || 0) + 1)
    }

    const normalized = rawRoles.map((r) => {
      const slug = String(r.slug || r.id || r.name || '').trim().toLowerCase().replace(/\s+/g, '_')
      const sysDefault = SYSTEM_ROLE_DEFAULTS[slug] || null
      const isSystem = r.is_system !== undefined ? Boolean(r.is_system) : SYSTEM_ROLE_SLUGS.has(slug)
      const hasValidPerms = r.permissions && typeof r.permissions === 'object' && !Array.isArray(r.permissions) && Object.keys(r.permissions).length > 0
      return {
        ...r,
        id: r.id || slug,
        name: r.name || sysDefault?.name || slug,
        slug,
        is_system: isSystem,
        description: r.description || sysDefault?.description || '',
        has_sidebar: r.has_sidebar !== undefined ? Boolean(r.has_sidebar) : (sysDefault?.has_sidebar ?? true),
        default_route: r.default_route || sysDefault?.default_route || '/admin/workspace',
        permissions: hasValidPerms ? r.permissions : (sysDefault?.permissions || buildRolePerms([])),
        users_count: countBySlug.get(slug) || 0,
      }
    })

    return normalized.sort((a, b) => {
      const oa = SYSTEM_ROLE_ORDER[a.slug] ?? (a.is_system ? 10 : 100)
      const ob = SYSTEM_ROLE_ORDER[b.slug] ?? (b.is_system ? 10 : 100)
      if (oa !== ob) return oa - ob
      return String(a.name || '').localeCompare(String(b.name || ''))
    })
  }
  if (method === 'post' && path === '/roles') {
    const name = String(body.name || '').trim()
    if (!name) {
      const err = new Error('Role name is required.')
      err.response = { status: 422, data: { message: 'Role name is required.' } }
      throw err
    }
    const slug = String(body.slug || name)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || uid('role')
    const existing = await getById('Roles', slug)
    if (existing) {
      const err = new Error(`A role with slug "${slug}" already exists.`)
      err.response = { status: 422, data: { message: `A role with slug "${slug}" already exists.` } }
      throw err
    }
    const nowIso = new Date().toISOString()
    const created = await upsertDoc('Roles', slug, {
      name,
      slug,
      description: String(body.description || '').trim(),
      is_system: false,
      has_sidebar: body.has_sidebar !== undefined ? Boolean(body.has_sidebar) : true,
      default_route: body.default_route || '/admin/workspace',
      permissions: body.permissions && typeof body.permissions === 'object' ? body.permissions : buildRolePerms([]),
      created_at: nowIso,
      updated_at: nowIso,
    })
    const actor = getCurrentActor()
    await logActivity('role.created', `${actor.name} created role "${name}"`, { entity_type: 'role', entity_id: slug })
    return { role: created, message: `Role "${name}" created successfully.` }
  }
  if (method === 'put' && /^\/roles\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const existing = await getById('Roles', id)
    const slug = String(existing?.slug || id).toLowerCase()
    if (slug === 'ceo') {
      const err = new Error('The CEO role cannot be modified.')
      err.response = { status: 403, data: { message: 'The CEO role cannot be modified.' } }
      throw err
    }
    const isSystem = existing?.is_system !== undefined ? Boolean(existing.is_system) : SYSTEM_ROLE_SLUGS.has(slug)
    const name = String(body.name || existing?.name || id).trim()
    const nextSlug = isSystem ? slug : (String(body.slug || slug).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || slug)
    const updated = await patchDoc('Roles', id, {
      name,
      slug: nextSlug,
      is_system: isSystem,
      description: String(body.description ?? existing?.description ?? '').trim(),
      has_sidebar: body.has_sidebar !== undefined ? Boolean(body.has_sidebar) : (existing?.has_sidebar ?? true),
      default_route: body.default_route || existing?.default_route || '/admin/workspace',
      permissions: body.permissions && typeof body.permissions === 'object' ? body.permissions : (existing?.permissions || buildRolePerms([])),
      updated_at: new Date().toISOString(),
    })
    const actor = getCurrentActor()
    await logActivity('role.updated', `${actor.name} updated role "${name}"`, { entity_type: 'role', entity_id: id })
    return { role: updated, message: `Role "${name}" updated successfully.` }
  }
  if (method === 'delete' && /^\/roles\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const existing = await getById('Roles', id)
    const slug = String(existing?.slug || id).toLowerCase()
    if (SYSTEM_ROLE_SLUGS.has(slug) || existing?.is_system) {
      const err = new Error('System roles cannot be deleted.')
      err.response = { status: 403, data: { message: 'System roles cannot be deleted.' } }
      throw err
    }
    const users = await listCollection('Users')
    const assigned = users.filter((u) => String(u.role || '').trim().toLowerCase() === slug)
    const reassignToId = params.reassign_to || body?.reassign_to || null
    if (assigned.length > 0) {
      if (!reassignToId) {
        const err = new Error('Please select a replacement role for assigned staff before deleting.')
        err.response = { status: 422, data: { message: 'Please select a replacement role for assigned staff before deleting.' } }
        throw err
      }
      const targetRole = await getById('Roles', String(reassignToId))
      const targetSlug = String(targetRole?.slug || reassignToId).trim().toLowerCase()
      await Promise.all(
        assigned.map((u) => patchDoc('Users', u.id, { role: targetSlug, updated_at: new Date().toISOString() }))
      )
    }
    await removeDoc('Roles', id)
    const actor = getCurrentActor()
    await logActivity('role.deleted', `${actor.name} deleted role "${existing?.name || id}"`, { entity_type: 'role', entity_id: id })
    return { ok: true, message: `Role "${existing?.name || id}" deleted successfully.` }
  }

  // ── PARTS USED, SPOILT PARTS, JUSTIFICATIONS, ACTIVITY LOGS ──
  if (method === 'get' && path === '/parts-used') return paginate(await listCollection('PartsUsed'), params)
  if (method === 'post' && /^\/order-items\/[^/]+\/parts-used$/.test(path)) {
    const itemId = path.split('/')[2]
    const id = uid('pu')
    const qty = Math.max(1, Number(body.qty ?? body.quantity) || 1)
    let partName = String(body.part_name || '').trim() || 'Part'
    if (body.inventory_id) {
      const updatedInv = await adjustInventoryStock(body.inventory_id, -qty)
      if (updatedInv?.name) partName = updatedInv.name
    }
    const created = await upsertDoc('PartsUsed', id, {
      ...body,
      order_item_id: itemId,
      order_service_id: body.order_service_id || body.service_id || null,
      part_name: partName,
      part_type: body.part_type || 'normal',
      quantity: qty,
      qty,
      created_at: new Date().toISOString(),
    })
    await logActivity('part.logged', `Logged ${qty}× "${partName}" on ${body.ticket_id || itemId}`, { ticket_id: body.ticket_id || null, entity_type: 'part_used', entity_id: id })
    return created
  }
  if (method === 'delete' && /^\/parts-used\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const existing = await getById('PartsUsed', id)
    if (existing?.inventory_id) {
      const qty = Math.max(1, Number(existing.qty ?? existing.quantity) || 1)
      await adjustInventoryStock(existing.inventory_id, qty)
    }
    const res = await removeDoc('PartsUsed', id)
    await logActivity('part.unlogged', `Unlogged part "${existing?.part_name || id}" and restored stock`, { ticket_id: existing?.ticket_id || null, entity_type: 'part_used', entity_id: id })
    return res
  }

  if (method === 'get' && (path === '/spoilt-parts' || path === '/inventory/factory-defects')) {
    let list = await listCollection('SpoiltParts')
    if (params.type === 'factory_defect' || path === '/inventory/factory-defects') {
      list = list.filter((s) => s.type === 'factory_defect')
    }
    return paginate(list, params)
  }
  if (method === 'post' && (/^\/order-items\/[^/]+\/spoilt-parts$/.test(path) || path === '/inventory/factory-defects')) {
    const id = uid('sp')
    const isDefect = path === '/inventory/factory-defects'
    const qty = Math.max(1, Number(body.qty ?? body.quantity) || 1)
    let partName = body.part_name || 'Part'
    if (body.inventory_id) {
      const updatedInv = await adjustInventoryStock(body.inventory_id, -qty)
      if (updatedInv?.name) partName = updatedInv.name
    }
    const created = await upsertDoc('SpoiltParts', id, {
      type: isDefect ? 'factory_defect' : (body.type || 'shop_part'),
      part_name: partName,
      quantity: qty,
      status: 'pending',
      ...body,
      created_at: new Date().toISOString(),
    })
    const actor = getCurrentActor()
    await logActivity('spoilt.reported', `${actor.name} reported ${isDefect ? 'factory defect' : 'spoilt part'}: ${qty}× "${partName}"`, { ticket_id: body.ticket_id || null, entity_type: 'spoilt_part', entity_id: id })
    return created
  }
  if (method === 'get' && path === '/spoilt-parts/period-deductions') {
    const list = await listCollection('SpoiltParts')
    const byTech = {}
    for (const sp of list) {
      if (sp.is_factory_defect) continue
      const st = String(sp.status || '').toLowerCase()
      if (st !== 'approved' && st !== 'deducted' && st !== 'technician_fault') continue
      if (params.from_date || params.to_date || (params.period && params.period !== 'all')) {
        if (!matchesDateFilter(sp.created_at, params.period, params.from_date, params.to_date)) continue
      }
      const tid = String(sp.technician_id || sp.user_id || '')
      if (!tid) continue
      const amt = Number(sp.deduction_amount ?? sp.cost_price ?? sp.cost ?? 0) * (Number(sp.quantity) || 1)
      byTech[tid] = (byTech[tid] || 0) + amt
    }
    return { deductions: byTech }
  }
  if (method === 'patch' && /^\/spoilt-parts\/[^/]+\/(review|undo-review)$/.test(path)) {
    const [, , id, action] = path.split('/')
    const updated = await patchDoc('SpoiltParts', id, { status: action === 'review' ? (body.status || 'approved') : 'pending', ...body })
    const actor = getCurrentActor()
    await logActivity(action === 'review' ? 'spoilt.reviewed' : 'spoilt.review_undone', `${actor.name} ${action === 'review' ? 'reviewed' : 'undid review on'} spoilt part "${updated.part_name || id}"`, { ticket_id: updated.ticket_id || null, entity_type: 'spoilt_part', entity_id: id })
    return updated
  }
  if (method === 'delete' && /^\/spoilt-parts\/[^/]+$/.test(path)) {
    const id = path.split('/')[2]
    const existing = await getById('SpoiltParts', id)
    if (existing?.inventory_id) {
      const qty = Math.max(1, Number(existing.qty ?? existing.quantity) || 1)
      await adjustInventoryStock(existing.inventory_id, qty)
    }
    const res = await removeDoc('SpoiltParts', id)
    const actor = getCurrentActor()
    await logActivity('spoilt.undone', `${actor.name} undid spoilt part "${existing?.part_name || id}" and restored stock`, { ticket_id: existing?.ticket_id || null, entity_type: 'spoilt_part', entity_id: id })
    return res
  }

  if (method === 'get' && path === '/no-part-justifications') return await listCollection('NoPartJustifications')
  if (method === 'post' && /^\/order-items\/[^/]+\/no-part-justification$/.test(path)) {
    const id = uid('npj')
    const actor = getCurrentActor()
    const autoApprove = ['ceo', 'admin'].includes(String(actor.role || '').toLowerCase())
    const justification = await upsertDoc('NoPartJustifications', id, {
      order_item_id: path.split('/')[2],
      requested_by: actor.id,
      requester: { id: actor.id, name: actor.name, role: actor.role },
      status: autoApprove ? 'approved' : 'pending',
      ...body,
      created_at: new Date().toISOString(),
    })
    await logActivity('justification.submitted', `${actor.name} submitted no-part justification: "${body.reason || ''}"`, { ticket_id: body.ticket_id || null, entity_type: 'justification', entity_id: id })
    return { justification }
  }
  if (method === 'delete' && /^\/order-services\/[^/]+\/no-part-justification$/.test(path)) {
    const svcId = path.split('/')[2]
    const all = await listCollection('NoPartJustifications')
    for (const j of all.filter((x) => String(x.order_service_id) === String(svcId))) {
      await removeDoc('NoPartJustifications', j.id)
      await logActivity('justification.undone', `Removed no-part justification on service ${svcId}`, { ticket_id: j.ticket_id || null, entity_type: 'justification', entity_id: j.id })
    }
    return { ok: true }
  }
  if (method === 'patch' && /^\/no-part-justifications\/[^/]+\/(approve|reject)$/.test(path)) {
    const [, , id, action] = path.split('/')
    const updated = await patchDoc('NoPartJustifications', id, { status: action === 'approve' ? 'approved' : 'rejected' })
    const actor = getCurrentActor()
    await logActivity(action === 'approve' ? 'justification.approved' : 'justification.rejected', `${actor.name} ${action}d no-part justification`, { ticket_id: updated.ticket_id || null, entity_type: 'justification', entity_id: id })
    return updated
  }

  if (method === 'get' && path === '/activity-logs') {
    let logs = (await listCollection('ActivityLogs'))
      .map((l) => ({
        ...l,
        user: l.user && l.user.name ? l.user : { id: l.user_id || null, name: l.user_name || l.user || 'Staff', role: l.role || '' },
      }))
      .sort((a, b) => new Date(b.created_at || b.timestamp || 0) - new Date(a.created_at || a.timestamp || 0))
    if (params.ticket_id) {
      const tq = String(params.ticket_id).trim().toLowerCase()
      logs = logs.filter((l) => String(l.ticket_id || l.ticketId || '').toLowerCase().includes(tq))
    }
    if (params.user_id) {
      logs = logs.filter((l) => String(l.user_id || l.user?.id || '') === String(params.user_id))
    }
    if (params.search) {
      const q = String(params.search).toLowerCase()
      logs = logs.filter((l) => String(l.description || '').toLowerCase().includes(q) || String(l.ticket_id || '').toLowerCase().includes(q))
    }
    if (params.action && params.action !== 'all') {
      logs = logs.filter((l) => String(l.action || '').toLowerCase().includes(String(params.action).toLowerCase()))
    }
    if (params.from || params.to || params.from_date || params.to_date) {
      logs = logs.filter((l) => matchesDateFilter(l.created_at, 'custom', params.from || params.from_date, params.to || params.to_date))
    }
    const pageRes = paginate(logs, params)
    return { ...pageRes, meta: { total: pageRes.total, current_page: pageRes.current_page, last_page: pageRes.last_page, per_page: pageRes.per_page } }
  }

  // ── PAYROLL ──
  if (method === 'get' && path === '/payroll/configs') return await listCollection('PayrollConfigs')
  if (method === 'post' && /^\/payroll\/configs\/[^/]+$/.test(path)) return await upsertDoc('PayrollConfigs', path.split('/')[3], body)
  if (method === 'get' && path === '/payroll/technician-rates') return await listCollection('TechnicianRates')
  if (method === 'post' && /^\/payroll\/technician-rates\/[^/]+$/.test(path)) return await upsertDoc('TechnicianRates', path.split('/')[3], body)
  if (method === 'get' && (path === '/payroll/payouts' || path === '/payroll/history')) return await listCollection('PayrollPayouts')
  if (method === 'post' && path === '/payroll/payouts/mark-paid') {
    const id = uid('payr')
    const res = await upsertDoc('PayrollPayouts', id, { ...body, paid_at: new Date().toISOString() })
    await logActivity('payroll.paid', `Marked payroll payout as paid (₦${(Number(body.amount) || 0).toLocaleString()})`, { entity_type: 'payroll', entity_id: id })
    return res
  }

  // ── REPORTS ──
  if (method === 'get' && path === '/reports/debts') {
    const orders = await listCollection('Orders')
    const q = String(params.search || '').trim().toLowerCase()
    const now = Date.now()
    let total_debt = 0
    let largest_debt = null
    const buckets = [0, 0, 0]
    const debts = []
    const period = params.period || 'all'
    const bucketFilter = params.aging || params.bucket || 'all'
    for (const o of orders) {
      if (o.status === 'Void') continue
      if (['Paid', 'Voided', 'Void'].includes(o.payment_status || o.paymentStatus)) continue
      if (period !== 'all' && !matchesDateFilter(o.created_at, period, params.from_date, params.to_date)) continue
      const bal = Math.max(0, Number(o.balance) || 0)
      if (bal <= 0) continue
      const cust = o.customer?.name || o.customer_name || 'Walk-in Customer'
      const phone = o.customer?.phone || o.customer_phone || ''
      if (q && !`${o.ticket_id || o.id} ${cust} ${phone}`.toLowerCase().includes(q)) continue
      const ageDays = Math.floor((now - new Date(o.created_at || now).getTime()) / 86400000)
      const bucketKey = ageDays <= 2 ? '0_2_days' : ageDays <= 4 ? '3_4_days' : '5_plus_days'
      total_debt += bal
      if (!largest_debt || bal > largest_debt.balance) largest_debt = { balance: bal, customer: cust, ticket_id: o.ticket_id || o.id }
      if (ageDays <= 2) buckets[0] += bal
      else if (ageDays <= 4) buckets[1] += bal
      else buckets[2] += bal
      if (bucketFilter !== 'all' && bucketKey !== bucketFilter) continue
      debts.push({
        id: o.ticket_id || o.id,
        ticket_id: o.ticket_id || o.id,
        customer: cust,
        customer_name: cust,
        customer_phone: phone,
        phone,
        total: Number(o.total_cost ?? o.totalCost) || 0,
        paid: Number(o.amount_paid ?? o.amountPaid) || 0,
        balance: bal,
        status: o.status,
        age_days: Math.max(0, ageDays),
        date: o.created_at,
        created_at: o.created_at,
      })
    }
    const pageRes = paginate(debts, { page: params.page || 1, per_page: params.per_page || 20 })
    return {
      data: pageRes.data,
      meta: { total: pageRes.total, current_page: pageRes.current_page, last_page: pageRes.last_page, per_page: pageRes.per_page },
      summary: { total_debt, largest_debt, buckets },
    }
  }

  if (method === 'get' && path.startsWith('/reports/')) {
    const orders = await listCollection('Orders')
    let valid = orders.filter((o) => o.status !== 'Void')
    if (params.search) {
      const q = String(params.search).trim().toLowerCase()
      valid = valid.filter((o) =>
        String(o.ticket_id || o.id).toLowerCase().includes(q) ||
        String(o.customer?.name || o.customer_name || '').toLowerCase().includes(q) ||
        String(o.customer?.phone || o.customer_phone || '').toLowerCase().includes(q)
      )
    }
    if ((params.period && params.period !== 'all') || params.from_date || params.to_date) {
      valid = valid.filter((o) => matchesDateFilter(o.created_at, params.period, params.from_date, params.to_date))
    }
    if (params.type && params.type !== 'all') {
      const t = String(params.type).toLowerCase()
      valid = valid.filter((o) => {
        const ot = String(o.order_type || '').toLowerCase()
        if (t === 'product') return ot === 'product' || ot === 'store_sale' || ot === 'sale'
        return ot === t
      })
    }
    let total_revenue = 0, total_cost = 0, repairs_profit = 0, products_profit = 0
    const rows = valid.map((o) => {
      const rev = Math.max(0, (Number(o.total_cost ?? o.totalCost) || 0) - (Number(o.discount) || 0))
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
        id: o.ticket_id || o.id,
        ticket_id: o.ticket_id || o.id,
        customer: o.customer?.name || o.customer_name || 'Walk-in Customer',
        customer_name: o.customer?.name || o.customer_name || 'Walk-in Customer',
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
    const total_profit = total_revenue - total_cost
    const avg_margin = total_revenue > 0 ? Math.round((total_profit / total_revenue) * 100) : 0
    const pageRes = paginate(rows, { page: params.page || 1, per_page: params.per_page || 25 })
    return {
      data: pageRes.data,
      rows: pageRes.data,
      meta: { total: pageRes.total, current_page: pageRes.current_page, last_page: pageRes.last_page, per_page: pageRes.per_page },
      summary: { total_revenue, total_cost, total_profit, avg_margin, total_orders: valid.length, repairs_profit, products_profit, staff_payroll: 0, expenses_spoilage: 0 },
    }
  }

  return {}
}
