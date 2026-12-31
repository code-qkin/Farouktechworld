import { where, limit, orderBy } from 'firebase/firestore'
import {
  listCollection,
  queryCollection,
  isCollectionCached,
  warmCollectionInBackground,
  getCollectionCount,
  getById,
  createDocIfAbsent,
  adjustInventoryStock,
  upsertDoc,
  patchDoc,
  removeDoc,
  logActivity,
  getCurrentActor,
  apiErr,
  paginate,
  computeOrderTotals,
  computeOrdersStats,
  matchesDateFilter,
  generateTicketId,
  uid,
} from './helpers'

function sortNewest(arr) {
  return [...arr].sort((a, b) => {
    const ta = a._ts !== undefined ? a._ts : (a.created_at ? new Date(a.created_at).getTime() : 0)
    const tb = b._ts !== undefined ? b._ts : (b.created_at ? new Date(b.created_at).getTime() : 0)
    return tb - ta
  })
}

function filterOrders(orders, params = {}) {
  let list = sortNewest(orders)
  if (params.search) {
    const q = String(params.search).toLowerCase()
    list = list.filter(
      (o) =>
        String(o.ticket_id || o.id).toLowerCase().includes(q) ||
        String(o.customer?.name || '').toLowerCase().includes(q) ||
        String(o.customer?.phone || '').toLowerCase().includes(q) ||
        (o.items || []).some((i) => String(i.device_model || i.deviceModel || '').toLowerCase().includes(q))
    )
  }
  if (params.status && params.status !== 'all') {
    const map = { ready: 'Ready for Pickup', in_progress: 'In Progress', collected: 'Collected', completed: 'Completed', pending: 'Pending', void: 'Void' }
    const target = map[params.status] || params.status
    list = list.filter((o) => o.status === target || String(o.status || '').toLowerCase() === String(params.status).toLowerCase())
  }
  if (params.pay && params.pay !== 'all') {
    const pmap = { paid: 'Paid', part: 'Part Payment', unpaid: 'Unpaid' }
    const target = pmap[params.pay] || params.pay
    list = list.filter((o) => (o.payment_status || o.paymentStatus) === target)
  }
  if (params.payment_status && params.payment_status !== 'all') {
    list = list.filter((o) => (o.payment_status || o.paymentStatus) === params.payment_status)
  }
  if (params.type && params.type !== 'all') {
    const t = String(params.type).toLowerCase()
    list = list.filter((o) => {
      const ot = String(o.order_type || '').toLowerCase()
      if (t === 'product') return ot === 'product' || ot === 'store_sale' || ot === 'sale'
      return ot === t
    })
  }
  if ((params.time && params.time !== 'all') || params.from_date || params.to_date) {
    list = list.filter((o) => matchesDateFilter(o.created_at, params.time, params.from_date, params.to_date))
  }
  return list
}

async function findOrderWithItem(itemId) {
  const orders = await listCollection('Orders')
  for (const o of orders) {
    const idx = (o.items || []).findIndex((i) => String(i.id) === String(itemId))
    if (idx !== -1) return { order: o, itemIdx: idx }
  }
  return null
}

async function findOrderWithService(serviceId) {
  const orders = await listCollection('Orders')
  for (const o of orders) {
    for (let i = 0; i < (o.items || []).length; i++) {
      const svcs = o.items[i].services || []
      const sIdx = svcs.findIndex((s) => String(s.id) === String(serviceId))
      if (sIdx !== -1) return { order: o, itemIdx: i, svcIdx: sIdx }
    }
  }
  return null
}

export async function handleOrdersAndPayments(method, path, body = {}, params = {}) {
  // ── PUBLIC TRACKING ──
  if (method === 'get' && path.startsWith('/track/')) {
    const ticketId = decodeURIComponent(path.split('/')[2] || '').trim()
    if (!ticketId) return null
    const direct = await getById('Orders', ticketId)
    if (direct) return direct
    const byTicket = await queryCollection('Orders', [where('ticket_id', '==', ticketId), limit(1)])
    return byTicket[0] || null
  }

  // ── ORDERS ──
  if (method === 'get' && path === '/orders/stats') {
    const orders = filterOrders(await listCollection('Orders'), params)
    return computeOrdersStats(orders)
  }

  if (method === 'get' && path === '/orders/devices-in-shop') {
    const needFull = params.status === 'collected' || Boolean(params.search)
    let orders
    if (!needFull && !isCollectionCached('Orders')) {
      orders = sortNewest(
        await queryCollection('Orders', [
          where('status', 'in', ['Pending', 'In Progress', 'Ready for Pickup']),
        ])
      )
      warmCollectionInBackground('Orders')
    } else {
      orders = sortNewest(await listCollection('Orders'))
    }
    const statusMap = {
      'Ready for Pickup': 'ready',
      'In Progress': 'in_progress',
      'Collected': 'collected',
      'Completed': 'ready',
      'Pending': 'in_progress',
    }
    const allDevices = []
    for (const o of orders) {
      if (o.status === 'Void') continue
      for (const item of o.items || []) {
        if (item.type !== 'repair' || item.voided) continue
        const st = item.collected ? 'collected' : (statusMap[o.status] || 'in_progress')
        const worker = (item.services || []).find((s) => s.technician_name)?.technician_name || o.worker_name || ''
        allDevices.push({
          orderId: o.ticket_id || o.id,
          device: item.device_model || item.deviceModel || item.device || 'Device',
          customer: o.customer?.name || o.customer_name || 'Walk-in Customer',
          phone: o.customer?.phone || o.customer_phone || '',
          imei: item.imei || '',
          status: st,
          worker,
          date: o.created_at
            ? new Date(o.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
            : '',
        })
      }
    }
    const stats = {
      total: allDevices.filter((d) => d.status !== 'collected').length,
      total_repaired: allDevices.filter((d) => d.status === 'ready' || d.status === 'collected').length,
      in_progress: allDevices.filter((d) => d.status === 'in_progress').length,
      ready: allDevices.filter((d) => d.status === 'ready').length,
      collected: allDevices.filter((d) => d.status === 'collected').length,
    }
    let filtered = allDevices
    if (params.status && params.status !== 'all') {
      filtered = filtered.filter((d) => d.status === params.status)
    }
    if (params.search) {
      const q = String(params.search).toLowerCase()
      filtered = filtered.filter(
        (d) =>
          d.orderId.toLowerCase().includes(q) ||
          d.device.toLowerCase().includes(q) ||
          d.customer.toLowerCase().includes(q) ||
          d.phone.toLowerCase().includes(q) ||
          d.imei.toLowerCase().includes(q)
      )
    }
    return { ...paginate(filtered, params), stats }
  }

  if (method === 'get' && path === '/orders') {
    const isDefaultUnfiltered =
      !params.search &&
      (!params.status || params.status === 'all') &&
      (!params.pay || params.pay === 'all') &&
      (!params.payment_status || params.payment_status === 'all') &&
      (!params.type || params.type === 'all') &&
      (!params.time || params.time === 'all') &&
      !params.from_date &&
      !params.to_date

    const page = Math.max(1, Number(params.page) || 1)
    const perPage = Math.max(1, Math.min(200, Number(params.per_page) || 30))

    // Fast path: when full 8,800+ Orders cache isn't warm yet, fetch ONLY the requested page via indexed query (< 300ms)
    if (isDefaultUnfiltered && !isCollectionCached('Orders') && page <= 5) {
      const [recent, totalCount] = await Promise.all([
        queryCollection('Orders', [orderBy('created_at', 'desc'), limit(page * perPage)]),
        getCollectionCount('Orders'),
      ])
      warmCollectionInBackground('Orders')
      const slice = recent.slice((page - 1) * perPage, page * perPage)
      const total = Math.max(totalCount || recent.length, recent.length)
      return {
        data: slice,
        current_page: page,
        per_page: perPage,
        total,
        last_page: Math.max(1, Math.ceil(total / perPage)),
        stats: computeOrdersStats(recent),
      }
    }

    const filtered = filterOrders(await listCollection('Orders'), params)
    return { ...paginate(filtered, params), stats: computeOrdersStats(filtered) }
  }

  if (method === 'post' && path === '/orders') {
    const ticketId = generateTicketId()
    const items = (body.items || []).map((item) => ({
      id: item.id || uid('item'),
      collected: false,
      ...item,
      services: (item.services || []).map((s) => ({
        id: s.id || uid('osvc'),
        status: s.status || 'Pending',
        ...s,
      })),
    }))

    const hasRepair = items.some((i) => i.type === 'repair')
    const hasProduct = items.some((i) => i.type !== 'repair')
    const orderType = body.order_type || (hasRepair && hasProduct ? 'mixed' : hasRepair ? 'repair' : 'product')

    const orderDraft = {
      id: ticketId,
      ticket_id: ticketId,
      ticketId,
      order_type: orderType,
      status: body.status || 'Pending',
      discount: Number(body.discount) || 0,
      notes: body.notes || '',
      customer: body.customer || { name: 'Walk-in Customer', phone: '' },
      items,
      payments: [],
      created_at: new Date().toISOString(),
    }
    const totals = computeOrderTotals(orderDraft)
    const created = await createDocIfAbsent('Orders', ticketId, { ...orderDraft, ...totals })

    // Upsert Customer record if phone provided
    if (orderDraft.customer?.phone) {
      const custId = `cust-${String(orderDraft.customer.phone).replace(/\D/g, '')}`
      await upsertDoc('Customers', custId, {
        name: orderDraft.customer.name || 'Customer',
        phone: orderDraft.customer.phone,
        email: orderDraft.customer.email || '',
        updated_at: new Date().toISOString(),
      })
    }

    // Atomically deduct sold product inventory quantities (fixes qty/quantity mismatch & race condition)
    for (const item of items) {
      if (item.type !== 'repair' && item.inventory_id) {
        const qty = Math.max(1, Number(item.qty ?? item.quantity) || 1)
        await adjustInventoryStock(item.inventory_id, -qty)
      }
    }

    await logActivity('order.created', `Order ${ticketId} created for ${orderDraft.customer?.name || 'Walk-in Customer'}`, {
      ticket_id: ticketId,
      entity_type: 'order',
      entity_id: ticketId,
    })
    return { order: created, ticket_id: ticketId }
  }

  if (method === 'get' && /^\/orders\/[^/]+$/.test(path)) {
    const ticketId = decodeURIComponent(path.split('/')[2])
    return await getById('Orders', ticketId)
  }

  if ((method === 'put' || method === 'patch') && /^\/orders\/[^/]+$/.test(path)) {
    const ticketId = decodeURIComponent(path.split('/')[2])
    const existing = await getById('Orders', ticketId)
    if (!existing) throw new Error('Order not found')
    const merged = { ...existing, ...body, updated_at: new Date().toISOString() }
    const totals = computeOrderTotals(merged)
    const updated = await upsertDoc('Orders', ticketId, { ...merged, ...totals })
    const actor = getCurrentActor()
    await logActivity(
      method === 'put' ? 'order.full_edit' : 'order.edited',
      `Order ${ticketId} ${method === 'put' ? 'fully edited' : 'updated'} by ${actor.name}`,
      { ticket_id: ticketId, entity_type: 'order', entity_id: ticketId }
    )
    return updated
  }

  if (method === 'patch' && /^\/orders\/[^/]+\/(collect|uncollect|unlock)$/.test(path)) {
    const [, , rawId, action] = path.split('/')
    const ticketId = decodeURIComponent(rawId)
    const existing = await getById('Orders', ticketId)
    if (!existing) throw new Error('Order not found')
    const items = (existing.items || []).map((i) =>
      action === 'collect'
        ? { ...i, collected: true }
        : action === 'uncollect'
        ? { ...i, collected: false }
        : i
    )
    const status =
      action === 'collect' ? 'Collected' : action === 'uncollect' ? 'Ready for Pickup' : existing.status
    const nowIso = new Date().toISOString()
    const isLocked = action === 'unlock' ? false : action === 'collect' ? true : action === 'uncollect' ? false : Boolean(existing.is_locked ?? existing.locked)
    const updated = await patchDoc('Orders', ticketId, {
      items,
      status,
      is_locked: isLocked,
      locked: isLocked,
      updated_at: nowIso,
    })
    const actor = getCurrentActor()
    if (action === 'collect') {
      await logActivity('order.collected', `All items collected — Order ${ticketId} marked as Collected`, { ticket_id: ticketId, entity_type: 'order', entity_id: ticketId })
    } else if (action === 'uncollect') {
      await logActivity('order.uncollected', `Collection undone for all items on Order ${ticketId} by ${actor.name}`, { ticket_id: ticketId, entity_type: 'order', entity_id: ticketId })
    } else if (action === 'unlock') {
      await logActivity('order.unlocked', `Order ${ticketId} unlocked by ${actor.name}`, { ticket_id: ticketId, entity_type: 'order', entity_id: ticketId })
    }
    return updated
  }

  // ── ORDER ITEMS & SERVICES ──
  if (path.startsWith('/items/')) {
    const [, , itemId, action] = path.split('/')
    const found = await findOrderWithItem(itemId)
    if (!found) throw new Error('Order item not found')
    const { order, itemIdx } = found
    const items = [...order.items]
    const item = { ...items[itemIdx] }
    const nowIso = new Date().toISOString()

    if (!action && method === 'patch') Object.assign(item, body)
    else if (action === 'collect') {
      item.collected = true
      item.collected_at = nowIso
      item.services = (item.services || []).map((s) =>
        ['Void', 'Voided', 'Returned', 'Completed'].includes(s.status) ? s : { ...s, status: 'Completed', completed_at: nowIso }
      )
    }
    else if (action === 'uncollect') { item.collected = false; item.collected_at = null }
    else if (action === 'void') {
      item.voided = true
      item.status = 'Void'
      item.services = (item.services || []).map((s) => ({ ...s, voided: true, status: 'Void' }))
    }
    else if (action === 'return') {
      if (!item.collected) {
        throw apiErr(422, 'Cannot return an item or device that has not been collected by the customer.')
      }
      const isRepairItem = item.type === 'repair' || item.kind === 'repair' || item.type === 'device' || item.kind === 'device'
      const startDate = new Date(item.collected_at || order.created_at || nowIso)
      const nowMs = Date.now()

      if (isRepairItem) {
        const masterServices = await listCollection('ServicesV2')
        const activeSvcs = (item.services || []).filter((s) => !['Returned', 'Void', 'Voided'].includes(s.status))
        if (activeSvcs.length > 0) {
          let hasActiveWarranty = false
          for (const s of activeSvcs) {
            const sName = String(s.service_name || s.service || '').trim().toLowerCase()
            const master = masterServices.find(
              (m) => (s.service_id && String(m.id) === String(s.service_id)) || String(m.name || '').trim().toLowerCase() === sName
            )
            const wDays = master && master.warranty_days !== undefined ? Number(master.warranty_days) : 0
            if (wDays > 0) {
              const expiryMs = startDate.getTime() + wDays * 86400000
              if (nowMs <= expiryMs) hasActiveWarranty = true
            } else {
              hasActiveWarranty = true
            }
          }
          if (!hasActiveWarranty) {
            throw apiErr(422, `Warranty Expired! The warranty period for services on "${item.device_model || item.name || 'Device'}" has expired. Returns or refunds cannot be processed.`)
          }
        }
        item.services = (item.services || []).map((s) =>
          ['Returned', 'Void', 'Voided'].includes(s.status) ? s : { ...s, status: 'Returned' }
        )
        item.returned_qty = Number(item.qty ?? item.quantity) || 1
        item.is_returned = true
        item.collected = false
      } else {
        // Retail product return: check inventory warranty_days & quantity bounds
        if (item.inventory_id && item.collected_at) {
          const inv = await getById('Inventory', item.inventory_id)
          const prodWarrantyDays = Number(inv?.warranty_days) || 0
          if (prodWarrantyDays > 0) {
            const expiry = new Date(startDate.getTime() + prodWarrantyDays * 86400000)
            if (nowMs > expiry.getTime()) {
              const daysExpired = Math.max(1, Math.floor((nowMs - expiry.getTime()) / 86400000))
              const formatted = expiry.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
              throw apiErr(422, `Warranty Expired! The ${prodWarrantyDays}-day warranty for "${item.product_name || item.name || 'Product'}" expired ${daysExpired} days ago on ${formatted}.`)
            }
          }
        }
        const totalQty = Number(item.qty ?? item.quantity) || 1
        const alreadyReturned = Number(item.returned_qty) || 0
        const remainingActive = totalQty - alreadyReturned
        if (remainingActive <= 0) {
          throw apiErr(422, 'All units for this product item have already been returned.')
        }
        const returnQty = Math.max(1, Number(body.return_qty) || 1)
        if (returnQty > remainingActive) {
          throw apiErr(422, `Cannot return more than remaining active units (${remainingActive}).`)
        }
        item.returned_qty = alreadyReturned + returnQty
        const fullyReturned = item.returned_qty >= totalQty
        item.is_returned = fullyReturned
        if (fullyReturned) item.collected = false

        // Atomically restore inventory stock for retail product
        if (item.inventory_id) {
          await adjustInventoryStock(item.inventory_id, returnQty)
        }
      }
    }
    else if (action === 'mark-paid') item.paid = true

    items[itemIdx] = item
    const totals = computeOrderTotals({ ...order, items })
    const allCollected = items.every((i) => i.collected || i.voided || i.is_returned)
    const anyStillCollected = items.some((i) => i.collected && !i.voided && !i.is_returned)
    const uncollectedActive = items.some((i) => !i.voided && !i.is_returned && !i.collected)
    let nextOrderStatus = order.status
    if (action === 'collect' && allCollected) nextOrderStatus = 'Collected'
    else if (action === 'uncollect' && order.status === 'Collected') nextOrderStatus = 'Ready for Pickup'
    else if (action === 'return' && order.status === 'Collected' && uncollectedActive) nextOrderStatus = 'Ready for Pickup'
    const nextLocked = action === 'return' ? anyStillCollected : (nextOrderStatus === 'Collected')
    const updatedOrder = await patchDoc('Orders', order.id, { items, ...totals, status: nextOrderStatus, is_locked: nextLocked, locked: nextLocked, updated_at: nowIso })
    const itemLabel = item.device_model || item.name || 'Item'
    const tId = order.ticket_id || order.id
    const actor = getCurrentActor()
    if (action === 'collect') await logActivity('order.collected', `Item "${itemLabel}" collected on Order ${tId}`, { ticket_id: tId, entity_type: 'item', entity_id: item.id })
    else if (action === 'uncollect') await logActivity('item.uncollected', `Collection undone for "${itemLabel}" on Order ${tId} by ${actor.name}`, { ticket_id: tId, entity_type: 'item', entity_id: item.id })
    else if (action === 'void') await logActivity('item.voided', `Item "${itemLabel}" voided on Order ${tId}`, { ticket_id: tId, entity_type: 'item', entity_id: item.id })
    else if (action === 'return') await logActivity('item.returned', `Item "${itemLabel}" returned on Order ${tId}`, { ticket_id: tId, entity_type: 'item', entity_id: item.id })
    else if (action === 'mark-paid') await logActivity('item.paid', `Marked "${itemLabel}" as Paid on Order ${tId}`, { ticket_id: tId, entity_type: 'item', entity_id: item.id })
    else await logActivity('order.edited', `Updated item "${itemLabel}" on Order ${tId}`, { ticket_id: tId, entity_type: 'item', entity_id: item.id })
    return updatedOrder
  }

  if (path.startsWith('/order-services/')) {
    const [, , serviceId, action] = path.split('/')
    const found = await findOrderWithService(serviceId)
    if (!found) throw new Error('Order service not found')
    const { order, itemIdx, svcIdx } = found
    const items = [...order.items]
    const svcs = [...(items[itemIdx].services || [])]
    const svc = { ...svcs[svcIdx] }
    const nowIso = new Date().toISOString()

    const fbError = (msg) => { const e = new Error(msg); e.response = { status: 422, data: { message: msg } }; return e }

    if (!action && method === 'patch') {
      if (items[itemIdx].collected) throw fbError('This device is already collected. Undo collection first.')
      if (body.status === 'Completed') {
        if (!svc.technician_id && !svc.technician_name && !body.technician_id) {
          throw fbError('Assign a technician before completing this service.')
        }
        if (svc.rework_part_required) {
          throw fbError('Log a part or No-Part reason for this warranty repair first.')
        }
        const [partsUsed, justifications] = await Promise.all([
          listCollection('PartsUsed'),
          listCollection('NoPartJustifications'),
        ])
        const hasParts = partsUsed.some((p) => String(p.order_service_id) === String(svc.id))
        const hasJust = justifications.some((j) => String(j.order_service_id) === String(svc.id) && ['approved', 'pending'].includes(j.status))
        if (!hasParts && !hasJust) {
          throw fbError('Select a part used or submit a No-Part reason first.')
        }
        svc.completed_at = nowIso
      }
      Object.assign(svc, body)
      if ('technician_id' in body && body.technician_id) {
        svc.assigned_at = nowIso
        if (svc.status === 'Pending') svc.status = 'In Progress'
      }
    }
    else if (action === 'void') { svc.voided = true; svc.status = 'Void' }
    else if (action === 'return') {
      if (!items[itemIdx].collected) {
        throw apiErr(422, 'Cannot return a service for a device that has not been collected by the customer.')
      }
      if (svc.status === 'Returned') {
        throw apiErr(422, 'Service already returned.')
      }
      // Check service warranty expiration against collected_at + warranty_days
      const masterServices = await listCollection('ServicesV2')
      const sName = String(svc.service_name || svc.service || '').trim().toLowerCase()
      const master = masterServices.find(
        (m) => (svc.service_id && String(m.id) === String(svc.service_id)) || String(m.name || '').trim().toLowerCase() === sName
      )
      const warrantyDays = master && master.warranty_days !== undefined ? Number(master.warranty_days) : 0
      if (warrantyDays > 0) {
        const startDate = new Date(items[itemIdx].collected_at || order.created_at || nowIso)
        const expiry = new Date(startDate.getTime() + warrantyDays * 86400000)
        if (Date.now() > expiry.getTime()) {
          const daysExpired = Math.max(1, Math.floor((Date.now() - expiry.getTime()) / 86400000))
          const formatted = expiry.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          throw apiErr(422, `Warranty Expired! The ${warrantyDays}-day warranty for "${svc.service_name || svc.service}" expired ${daysExpired} days ago on ${formatted}.`)
        }
      }
      svc.status = 'Returned'
    }
    else if (action === 'rework') {
      svc.status = 'In Progress'
      svc.completed_at = null
      svc.rework_part_required = true
      items[itemIdx] = { ...items[itemIdx], collected: false, collected_at: null }
    }

    svcs[svcIdx] = svc
    items[itemIdx] = { ...items[itemIdx], services: svcs }
    if (action === 'return') {
      const remainingActiveSvcs = svcs.filter((s) => !['Returned', 'Void', 'Voided'].includes(s.status))
      if (remainingActiveSvcs.length === 0) {
        items[itemIdx] = {
          ...items[itemIdx],
          is_returned: true,
          returned_qty: Number(items[itemIdx].qty ?? items[itemIdx].quantity) || 1,
          collected: false,
        }
      }
    }
    const totals = computeOrderTotals({ ...order, items })
    const allActiveSvcs = items.flatMap((i) => i.voided ? [] : (i.services || []).filter((s) => !['Void', 'Voided', 'Returned'].includes(s.status)))
    let nextOrderStatus = order.status
    if (allActiveSvcs.length > 0 && order.status !== 'Void') {
      if (allActiveSvcs.every((s) => s.status === 'Completed')) {
        if (!['Completed', 'Collected'].includes(order.status)) nextOrderStatus = 'Ready for Pickup'
      } else if (['Ready for Pickup', 'Completed', 'Collected'].includes(order.status)) {
        nextOrderStatus = 'In Progress'
      }
    }
    const anyStillCollected = items.some((i) => i.collected && !i.voided && !i.is_returned)
    const lockPatch = action === 'return' ? { is_locked: anyStillCollected, locked: anyStillCollected } : {}
    const updatedOrder = await patchDoc('Orders', order.id, { items, ...totals, status: nextOrderStatus, ...lockPatch, updated_at: nowIso })
    const svcLabel = svc.service_name || svc.service || 'Service'
    const tId = order.ticket_id || order.id
    const actor = getCurrentActor()
    if (action === 'void') await logActivity('service.voided', `Service "${svcLabel}" voided on Order ${tId}`, { ticket_id: tId, entity_type: 'service', entity_id: svc.id })
    else if (action === 'return') await logActivity('service.returned', `Service "${svcLabel}" returned on Order ${tId}`, { ticket_id: tId, entity_type: 'service', entity_id: svc.id })
    else if (action === 'rework') await logActivity('service.warranty_rework', `Warranty rework initiated for "${svcLabel}" on Order ${tId}`, { ticket_id: tId, entity_type: 'service', entity_id: svc.id })
    else if (body.status === 'Completed') await logActivity('service.completed', `Service "${svcLabel}" completed by ${svc.technician_name || actor.name}`, { ticket_id: tId, entity_type: 'service', entity_id: svc.id })
    else if (body.status && body.status !== 'Completed' && !action) await logActivity('service.updated', `Service "${svcLabel}" updated to ${body.status} on Order ${tId}`, { ticket_id: tId, entity_type: 'service', entity_id: svc.id })
    else if ('technician_id' in body) await logActivity('service.assigned', `Assigned "${svcLabel}" to ${svc.technician_name || 'technician'} on Order ${tId}`, { ticket_id: tId, entity_type: 'service', entity_id: svc.id })
    return updatedOrder
  }

  // ── PAYMENTS ──
  const filterPaymentsList = (payments, p = {}) => {
    let all = [...payments]
    if (p.search) {
      const q = String(p.search).toLowerCase()
      all = all.filter((x) =>
        String(x.ticket_id || '').toLowerCase().includes(q) ||
        String(x.customer_name || '').toLowerCase().includes(q) ||
        String(x.sender_name || '').toLowerCase().includes(q) ||
        String(x.note || '').toLowerCase().includes(q) ||
        String(x.reference || x.transaction_reference || '').toLowerCase().includes(q) ||
        String(x.method || '').toLowerCase().includes(q)
      )
    }
    if ((p.period && p.period !== 'all') || p.from_date || p.to_date) {
      all = all.filter((x) => matchesDateFilter(x.created_at, p.period, p.from_date, p.to_date))
    }
    if (p.gateway && p.gateway !== 'All' && p.gateway !== 'all') {
      const g = String(p.gateway).toLowerCase()
      all = all.filter((x) => String(x.method || '').toLowerCase().includes(g) || String(x.gateway || '').toLowerCase().includes(g))
    }
    if (p.unlinked === '1' || p.unlinked === 1) all = all.filter((x) => !x.order_id && !x.ticket_id)
    else if (p.unlinked === '0' || p.unlinked === 0) all = all.filter((x) => Boolean(x.order_id || x.ticket_id))
    if (p.min_amount) {
      const min = Number(p.min_amount) || 0
      all = all.filter((x) => (Number(x.amount) || 0) >= min)
    }
    const sortBy = p.sort_by || 'date_desc'
    all.sort((a, b) => {
      if (sortBy === 'date_asc') return new Date(a.created_at || 0) - new Date(b.created_at || 0)
      if (sortBy === 'amount_desc') return (Number(b.amount) || 0) - (Number(a.amount) || 0)
      if (sortBy === 'amount_asc') return (Number(a.amount) || 0) - (Number(b.amount) || 0)
      return new Date(b.created_at || 0) - new Date(a.created_at || 0)
    })
    return all
  }

  const buildUnifiedPayments = async () => {
    const [rawPayments, orders] = await Promise.all([listCollection('Payments'), listCollection('Orders')])
    const orderByKey = new Map()
    for (const o of orders) {
      if (o.id) orderByKey.set(String(o.id), o)
      if (o.ticket_id) orderByKey.set(String(o.ticket_id), o)
    }

    const byId = new Map()
    for (const p of rawPayments) {
      const tId = p.ticket_id || p.order_id || null
      const ord = tId ? orderByKey.get(String(tId)) : null
      if (ord && String(ord.status || '').toLowerCase() === 'void') continue
      const amount = Number(p.amount) || 0
      if (amount <= 0) continue
      byId.set(String(p.id), {
        ...p,
        order_id: tId,
        ticket_id: tId,
        amount,
        method: p.method || 'Cash',
        customer_name: p.customer_name || ord?.customer?.name || ord?.customer_name || 'Customer',
        order: ord ? { id: ord.id, ticket_id: ord.ticket_id || ord.id, customer_name: ord.customer?.name || ord.customer_name || 'Customer', customer_phone: ord.customer?.phone || ord.customer_phone || '' } : p.order || null,
      })
    }

    // Merge embedded order payments (and synthesize fallback for legacy v1 orders with amount_paid > 0)
    for (const o of orders) {
      if (String(o.status || '').toLowerCase() === 'void') continue
      const tId = o.ticket_id || o.id
      const custName = o.customer?.name || o.customer_name || 'Walk-in Customer'
      const custPhone = o.customer?.phone || o.customer_phone || ''
      const orderRef = { id: o.id, ticket_id: tId, customer_name: custName, customer_phone: custPhone }
      const embedded = Array.isArray(o.payments) && o.payments.length > 0 ? o.payments : []

      if (embedded.length > 0) {
        embedded.forEach((p, idx) => {
          const pid = String(p.id || `pay-${o.id}-${idx}`)
          const amt = Number(p.amount) || 0
          if (amt <= 0 || byId.has(pid)) return
          byId.set(pid, {
            ...p,
            id: pid,
            order_id: tId,
            ticket_id: tId,
            amount: amt,
            method: p.method || 'Cash',
            customer_name: custName,
            created_at: p.created_at || o.created_at,
            order: orderRef,
          })
        })
      } else {
        const paid = Number(o.amount_paid ?? o.amountPaid) || 0
        if (paid > 0) {
          const pid = `legacy-pay-${o.id}`
          if (!byId.has(pid)) {
            byId.set(pid, {
              id: pid,
              order_id: tId,
              ticket_id: tId,
              amount: paid,
              method: o.payment_method || o.paymentMethod || 'Cash',
              note: '',
              customer_name: custName,
              created_at: o.created_at,
              order: orderRef,
            })
          }
        }
      }
    }

    return { payments: Array.from(byId.values()), orders }
  }

  if (method === 'get' && path === '/payments/stats') {
    const { payments, orders } = await buildUnifiedPayments()
    const filtered = filterPaymentsList(payments, params)
    let total_received = 0, unlinked_count = 0, unlinked_amount = 0, overpaid_amount = 0
    for (const p of filtered) {
      const amt = Number(p.amount) || 0
      total_received += amt
      if (!p.order_id && !p.ticket_id) { unlinked_count++; unlinked_amount += amt }
    }
    for (const o of orders) {
      if (String(o.status || '').toLowerCase() === 'void') continue
      const paid = Number(o.amount_paid ?? o.amountPaid) || 0
      const total = Number(o.total_cost ?? o.totalCost) || 0
      if (paid > total && total > 0) overpaid_amount += (paid - total)
    }
    return { total_received, unlinked_count, unlinked_amount, overpaid_amount }
  }

  if (method === 'get' && path === '/payments') {
    const { payments } = await buildUnifiedPayments()
    const filtered = filterPaymentsList(payments, params)
    return paginate(filtered, { page: params.page || 1, per_page: params.perPage || params.per_page || 15 })
  }

  if (method === 'post' && /^\/orders\/[^/]+\/payments$/.test(path)) {
    const ticketId = decodeURIComponent(path.split('/')[2])
    const amount = Number(body.amount) || 0
    if (amount <= 0) {
      const err = new Error('Payment amount must be greater than zero.')
      err.response = { status: 422, data: { message: 'Payment amount must be greater than zero.' } }
      throw err
    }
    const order = await getById('Orders', ticketId)
    if (!order) throw new Error('Order not found')
    const payId = uid('pay')
    const payment = {
      id: payId,
      ticket_id: ticketId,
      customer_name: order.customer?.name || 'Customer',
      amount,
      method: body.method || 'Cash',
      note: body.note || '',
      reference: body.reference || payId.toUpperCase(),
      created_at: new Date().toISOString(),
    }
    await upsertDoc('Payments', payId, payment)
    const payments = [...(order.payments || []), payment]
    const totals = computeOrderTotals({ ...order, payments })
    const updated = await patchDoc('Orders', ticketId, { payments, ...totals, updated_at: new Date().toISOString() })
    await logActivity('payment.added', `₦${payment.amount.toLocaleString()} payment via ${payment.method} recorded on Order ${ticketId}`, {
      ticket_id: ticketId,
      entity_type: 'payment',
      entity_id: payId,
    })
    return { payment, order: updated }
  }

  if (method === 'delete' && /^\/payments\/[^/]+$/.test(path)) {
    const payId = path.split('/')[2]
    const payment = await getById('Payments', payId)
    await removeDoc('Payments', payId)
    if (payment?.ticket_id) {
      const order = await getById('Orders', payment.ticket_id)
      if (order) {
        const payments = (order.payments || []).filter((p) => String(p.id) !== String(payId))
        const totals = computeOrderTotals({ ...order, payments })
        await patchDoc('Orders', order.id, { payments, ...totals })
      }
    }
    if (payment) {
      const actor = getCurrentActor()
      await logActivity('payment.deleted', `₦${(Number(payment.amount) || 0).toLocaleString()} ${payment.method || ''} payment deleted by ${actor.name}`, {
        ticket_id: payment.ticket_id || null,
        entity_type: 'payment',
        entity_id: payId,
      })
    }
    return { ok: true }
  }

  if (method === 'post' && /^\/orders\/[^/]+\/reset-payments$/.test(path)) {
    const ticketId = decodeURIComponent(path.split('/')[2])
    const order = await getById('Orders', ticketId)
    if (!order) throw new Error('Order not found')
    const prevPaid = Number(order.amount_paid ?? order.amountPaid) || 0
    for (const p of order.payments || []) {
      await removeDoc('Payments', p.id)
    }
    const totals = computeOrderTotals({ ...order, payments: [] })
    const updated = await patchDoc('Orders', ticketId, { payments: [], ...totals })
    const actor = getCurrentActor()
    await logActivity('payment.reset', `All payments (₦${prevPaid.toLocaleString()}) on Order ${ticketId} reset by ${actor.name}`, {
      ticket_id: ticketId,
      entity_type: 'order',
      entity_id: ticketId,
    })
    return updated
  }

  if (method === 'patch' && /^\/payments\/[^/]+\/link$/.test(path)) {
    const payId = path.split('/')[2]
    const updated = await patchDoc('Payments', payId, { ticket_id: body.ticket_id, order_id: body.ticket_id })
    await logActivity('payment.linked', `₦${(Number(updated.amount) || 0).toLocaleString()} payment linked to Order ${body.ticket_id}`, {
      ticket_id: body.ticket_id,
      entity_type: 'payment',
      entity_id: payId,
    })
    return updated
  }

  // ── STAFF PROFILE JOBS ──
  if (method === 'get' && /^\/users\/[^/]+\/jobs$/.test(path)) {
    const targetId = path.split('/')[2]
    const [orders, user] = await Promise.all([listCollection('Orders'), getById('Users', targetId)])
    const uName = String(user?.name || '').trim().toLowerCase()
    const now = new Date()
    const thisMonth = now.getMonth()
    const thisYear = now.getFullYear()
    const allJobs = []
    let jobsThisMonth = 0, completedJobs = 0, inProgressJobs = 0

    for (const o of sortNewest(orders)) {
      if (o.status === 'Void') continue
      const isClosed = o.status === 'Collected' || o.status === 'Completed'
      for (const item of o.items || []) {
        if (item.type !== 'repair' || item.voided) continue
        for (const s of item.services || []) {
          if (['Void', 'Voided'].includes(s.status)) continue
          const matchById = s.technician_id && String(s.technician_id) === String(targetId)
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
            ticket_id: o.ticket_id || o.id,
            device_model: item.device_model || item.deviceModel || 'Device',
            device_color: item.device_color || '',
            created_at: s.completed_at || o.created_at,
          })
        }
      }
    }
    const pageRes = paginate(allJobs, { page: params.page || 1, per_page: params.per_page || 15 })
    return {
      jobs: pageRes.data,
      meta: { current_page: pageRes.current_page, last_page: pageRes.last_page, total: pageRes.total, per_page: pageRes.per_page },
      stats: { jobs_this_month: jobsThisMonth, completed_jobs: completedJobs, total_jobs: allJobs.length, in_progress: inProgressJobs },
    }
  }

  // ── TECHNICIAN WORKBENCH ──
  if (method === 'get' && (path === '/my-jobs' || path === '/my-history')) {
    const useActiveFastPath = path === '/my-jobs' && !isCollectionCached('Orders')
    const [orders, partsUsed, spoiltParts, justifications] = await Promise.all([
      useActiveFastPath
        ? queryCollection('Orders', [where('status', 'in', ['Pending', 'In Progress', 'Ready for Pickup'])])
        : listCollection('Orders'),
      useActiveFastPath && !isCollectionCached('PartsUsed')
        ? queryCollection('PartsUsed', [orderBy('created_at', 'desc'), limit(250)])
        : listCollection('PartsUsed'),
      listCollection('SpoiltParts'),
      listCollection('NoPartJustifications'),
    ])
    if (useActiveFastPath) {
      warmCollectionInBackground('Orders')
      warmCollectionInBackground('PartsUsed')
    }
    const cachedUser = (() => { try { return JSON.parse(sessionStorage.getItem('ftw_user') || 'null') } catch { return null } })()
    const myId = cachedUser?.id ? String(cachedUser.id) : ''
    const myName = String(cachedUser?.name || '').trim().toLowerCase()
    const matchesTech = (s) => {
      if (myId && s.technician_id && String(s.technician_id) === myId) return true
      const w = String(s.technician_name || s.worker || '').trim().toLowerCase()
      if (!w || !myName) return false
      return w === myName || w.includes(myName) || myName.includes(w)
    }

    const sorted = sortNewest(orders)
    const q = String(params.search || '').trim().toLowerCase()
    const now = new Date()
    const thisMonth = now.getMonth()
    const thisYear = now.getFullYear()
    let completedTotal = 0
    let completedThisMonth = 0
    const items = []
    const historyTickets = []

    // O(1) lookup maps (eliminates 8,800 x 11,800 = 104M inner-loop iterations)
    const partsByServiceId = new Map()
    const partsByItemId = new Map()
    for (const p of partsUsed) {
      const sid = p.order_service_id || p.service_id
      if (sid) {
        const k = String(sid)
        if (!partsByServiceId.has(k)) partsByServiceId.set(k, [])
        partsByServiceId.get(k).push(p)
      } else if (p.order_item_id) {
        const k = String(p.order_item_id)
        if (!partsByItemId.has(k)) partsByItemId.set(k, [])
        partsByItemId.get(k).push(p)
      }
    }
    const spoiltByServiceId = new Map()
    for (const sp of spoiltParts) {
      const sid = sp.order_service_id || sp.service_id
      if (!sid) continue
      const k = String(sid)
      if (!spoiltByServiceId.has(k)) spoiltByServiceId.set(k, [])
      spoiltByServiceId.get(k).push(sp)
    }
    const justsByServiceId = new Map()
    for (const j of justifications) {
      const sid = j.order_service_id || j.service_id
      if (!sid) continue
      const k = String(sid)
      if (!justsByServiceId.has(k)) justsByServiceId.set(k, [])
      justsByServiceId.get(k).push(j)
    }

    const getPartsForService = (s, item) => {
      const seen = new Set()
      const merged = []
      const pushPart = (p) => {
        if (!p) return
        const name = p.part_name || p.partName || p.name || 'Part'
        const qty = Number(p.qty ?? p.quantity ?? 1) || 1
        const dedupKey = p.id ? `id:${p.id}` : `nk:${String(name).toLowerCase()}|${qty}`
        if (seen.has(dedupKey)) return
        seen.add(dedupKey)
        merged.push({
          ...p,
          part_name: name,
          qty,
          quantity: qty,
          part_type: p.part_type || 'normal',
        })
      }
      for (const p of partsByServiceId.get(String(s.id)) || []) pushPart(p)
      for (const p of partsByItemId.get(String(item.id)) || []) pushPart(p)
      if (Array.isArray(s.parts_used)) s.parts_used.forEach(pushPart)
      if (Array.isArray(s.partsUsed)) s.partsUsed.forEach(pushPart)
      if (Array.isArray(item.parts_used)) item.parts_used.forEach(pushPart)
      if (Array.isArray(item.partsUsed)) item.partsUsed.forEach(pushPart)
      return merged
    }

    for (const o of sorted) {
      if (o.status === 'Void') continue
      const isOrderClosed = o.status === 'Collected' || o.status === 'Completed'
      const custName = o.customer?.name || o.customer_name || 'Customer'
      const matchedHistoryItems = []

      for (const item of o.items || []) {
        if (item.type !== 'repair' || item.voided) continue
        const svcs = (item.services || []).filter(matchesTech)
        if (!svcs.length) continue
        const deviceName = item.device_model || item.deviceModel || item.device || 'Device'

        if (path === '/my-jobs') {
          for (const s of svcs) {
            if (s.status === 'Completed' || s.status === 'Done' || item.collected || isOrderClosed) {
              completedTotal++
              const dt = new Date(s.completed_at || o.created_at || 0)
              if (dt.getMonth() === thisMonth && dt.getFullYear() === thisYear) completedThisMonth++
            }
          }
          if (isOrderClosed || item.collected) continue
          const pendingSvcs = svcs.filter((s) => s.status !== 'Completed' && s.status !== 'Done' && !s.voided)
          if (!pendingSvcs.length) continue
          if (items.length < 100) {
            items.push({
              ...item,
              ticket_id: o.ticket_id || o.id,
              status: o.status,
              created_at: o.created_at,
              customer_name: custName,
              customer_phone: o.customer?.phone || o.customer_phone || '',
              device: deviceName,
              color: item.device_color || '',
              services: pendingSvcs.map((s) => {
                const justs = justsByServiceId.get(String(s.id)) || []
                const approvedJust = justs.find((j) => j.status === 'approved') || null
                const pendingJust = justs.find((j) => j.status === 'pending') || null
                return {
                  ...s,
                  order_item_id: item.id,
                  device_model: deviceName,
                  device_color: item.device_color || '',
                  passcode: item.passcode || '',
                  condition: item.condition || '',
                  created_at: o.created_at,
                  updated_at: s.completed_at || o.created_at,
                  parts_used: getPartsForService(s, item),
                  spoilt_parts: spoiltByServiceId.get(String(s.id)) || [],
                  no_part_justification: approvedJust || pendingJust || null,
                  has_approved_justification: Boolean(approvedJust),
                  has_pending_justification: Boolean(pendingJust),
                  pending_reason: pendingJust?.reason || '',
                }
              }),
            })
          }
        } else {
          const doneSvcs = svcs.filter((s) => s.status === 'Completed' || s.status === 'Done' || item.collected || isOrderClosed)
          if (doneSvcs.length) matchedHistoryItems.push({ item, doneSvcs, deviceName })
        }
      }

      if (path === '/my-history' && matchedHistoryItems.length) {
        if (q) {
          const devNames = matchedHistoryItems.map((m) => m.deviceName).join(' ')
          const svcNames = matchedHistoryItems.flatMap((m) => m.doneSvcs.map((s) => s.service_name || s.service || '')).join(' ')
          const hay = `${o.ticket_id || o.id} ${devNames} ${svcNames} ${custName} ${o.customer?.phone || ''}`.toLowerCase()
          if (!hay.includes(q)) continue
        }
        const first = matchedHistoryItems[0]
        historyTickets.push({
          id: o.id,
          ticket_id: o.ticket_id || o.id,
          status: o.status,
          created_at: o.created_at,
          customer_name: custName,
          customer_phone: o.customer?.phone || o.customer_phone || '',
          device: first.deviceName,
          color: first.item.device_color || '',
          services: matchedHistoryItems.flatMap(({ item, doneSvcs, deviceName }) =>
            doneSvcs.map((s) => {
              const loggedParts = getPartsForService(s, item)
              const just = (justsByServiceId.get(String(s.id)) || [])[0] || null
              return {
                ...s,
                status: 'Completed',
                item_collected: Boolean(item.collected || o.status === 'Collected'),
                order_item_id: item.id,
                device_model: deviceName,
                created_at: o.created_at,
                updated_at: s.completed_at || o.created_at,
                parts_used: loggedParts,
                no_part_justification: just,
                has_approved_justification: just?.status === 'approved',
                has_pending_justification: just?.status === 'pending',
              }
            })
          ),
        })
      }
    }
    if (path === '/my-jobs') {
      return {
        jobs: items,
        stats: { completed_total: completedTotal, completed_this_month: completedThisMonth },
      }
    }
    return paginate(historyTickets, { page: params.page || 1, per_page: params.per_page || 12 })
  }

  // ── EDIT / VOID REQUESTS (Full v2 EditRequestController parity) ──
  if (method === 'get' && path === '/edit-requests') {
    const [reqs, orders, users] = await Promise.all([
      listCollection('EditRequests'),
      listCollection('Orders'),
      listCollection('Users'),
    ])
    const orderByKey = new Map()
    for (const o of orders) {
      if (o.id) orderByKey.set(String(o.id), o)
      if (o.ticket_id) orderByKey.set(String(o.ticket_id), o)
    }
    const userById = new Map(users.map((u) => [String(u.id), u]))
    return sortNewest(reqs).map((r) => {
      const reqType = r.request_type || r.type || 'edit'
      const order = orderByKey.get(String(r.ticket_id || r.order_id || '')) || r.order || null
      const requester = userById.get(String(r.requested_by || '')) || r.requester || null
      const reviewer = userById.get(String(r.reviewed_by || '')) || r.reviewer || null
      return {
        ...r,
        request_type: reqType,
        type: reqType,
        order,
        requester: requester ? { id: requester.id, name: requester.name, role: requester.role } : null,
        reviewer: reviewer ? { id: reviewer.id, name: reviewer.name, role: reviewer.role } : null,
      }
    })
  }

  if (method === 'post' && /^\/orders\/[^/]+\/(edit-requests|void-requests)$/.test(path)) {
    const [, , rawId, kind] = path.split('/')
    const ticketId = decodeURIComponent(rawId)
    const isVoid = kind === 'void-requests'
    const reason = String(body?.reason || '').trim()
    if (!reason) throw apiErr(422, 'Please provide a reason for this request.')

    let order = await getById('Orders', ticketId)
    if (!order) {
      const found = await queryCollection('Orders', [where('ticket_id', '==', ticketId), limit(1)])
      order = found[0] || null
    }
    if (!order) throw apiErr(404, 'Order not found.')

    const targetType = isVoid ? String(body?.target_type || 'order').toLowerCase() : null
    const targetId = isVoid && body?.target_id !== undefined && body?.target_id !== null ? String(body.target_id) : null
    if (isVoid && !['order', 'item', 'service'].includes(targetType)) {
      throw apiErr(422, 'Invalid void target type.')
    }

    const existingReqs = await listCollection('EditRequests')
    const duplicate = existingReqs.find((r) => {
      if (r.status !== 'pending') return false
      const sameOrder = String(r.ticket_id || r.order_id) === String(order.ticket_id || order.id)
      if (!sameOrder) return false
      if (!isVoid) return (r.request_type || r.type || 'edit') === 'edit'
      return (r.request_type || r.type) === 'void' &&
        String(r.target_type || 'order') === targetType &&
        String(r.target_id ?? '') === String(targetId ?? '')
    })
    if (duplicate) {
      throw apiErr(422, isVoid ? 'A void request for this target is already pending.' : 'An edit request is already pending for this order.')
    }

    const actor = getCurrentActor()
    const reqId = uid('req')
    const nowIso = new Date().toISOString()
    const record = await upsertDoc('EditRequests', reqId, {
      order_id: order.id,
      ticket_id: order.ticket_id || order.id,
      requested_by: actor.id,
      requester: { id: actor.id, name: actor.name, role: actor.role },
      reason,
      status: 'pending',
      request_type: isVoid ? 'void' : 'edit',
      type: isVoid ? 'void' : 'edit',
      target_type: targetType,
      target_id: targetId,
      created_at: nowIso,
    })

    if (!isVoid) {
      // Lock the order while the edit request is pending (matches v2 EditRequestController)
      await patchDoc('Orders', order.id, { is_locked: true, locked: true, updated_at: nowIso })
      await logActivity('edit_request.created', `${actor.name} requested to edit Order ${order.ticket_id || order.id}: "${reason}"`, {
        ticket_id: order.ticket_id || order.id,
        entity_type: 'edit_request',
        entity_id: reqId,
      })
      return { message: 'Edit request submitted. Waiting for admin approval.', edit_request: record }
    }

    await logActivity('void_request.created', `${actor.name} requested to void ${targetType} on Order ${order.ticket_id || order.id}: "${reason}"`, {
      ticket_id: order.ticket_id || order.id,
      entity_type: 'edit_request',
      entity_id: reqId,
    })
    return { message: 'Void request submitted. Awaiting admin approval.', request: record }
  }

  if (method === 'patch' && /^\/edit-requests\/[^/]+\/(approve|reject)$/.test(path)) {
    const [, , reqId, action] = path.split('/')
    const actor = getCurrentActor()
    if (!['admin', 'ceo'].includes(String(actor.role || '').toLowerCase())) {
      throw apiErr(403, 'Only admin or CEO can approve or reject requests.')
    }

    const req = await getById('EditRequests', reqId)
    if (!req) throw apiErr(404, 'Request not found.')

    const nowIso = new Date().toISOString()
    const isVoid = (req.request_type || req.type) === 'void'
    const ticketId = req.ticket_id || req.order_id

    if (action === 'reject') {
      await patchDoc('EditRequests', reqId, {
        status: 'rejected',
        reviewed_by: actor.id,
        reviewed_at: nowIso,
      })
      await logActivity(
        isVoid ? 'void_request.rejected' : 'edit_request.rejected',
        `${actor.name} rejected ${isVoid ? 'void' : 'edit'} request on Order ${ticketId}`,
        { ticket_id: ticketId, entity_type: 'edit_request', entity_id: reqId }
      )
      return { message: `${isVoid ? 'Void' : 'Edit'} request rejected.` }
    }

    // Approve request
    await patchDoc('EditRequests', reqId, {
      status: 'approved',
      reviewed_by: actor.id,
      reviewed_at: nowIso,
    })

    let order = req.order_id ? await getById('Orders', req.order_id) : null
    if (!order && ticketId) {
      order = await getById('Orders', ticketId)
      if (!order) {
        const found = await queryCollection('Orders', [where('ticket_id', '==', ticketId), limit(1)])
        order = found[0] || null
      }
    }

    if (isVoid && order) {
      const targetType = req.target_type || 'order'
      const targetId = String(req.target_id ?? '')
      let items = [...(order.items || [])]
      let nextStatus = order.status

      if (targetType === 'service' && targetId) {
        items = items.map((it) => ({
          ...it,
          services: (it.services || []).map((s) =>
            String(s.id) === targetId ? { ...s, status: 'Void', voided: true } : s
          ),
        }))
        await logActivity('service.voided', `Service voided on Order ${ticketId} (approved by ${actor.name})`, { ticket_id: ticketId, entity_type: 'service', entity_id: targetId })
      } else if (targetType === 'item' && targetId) {
        items = items.map((it) =>
          String(it.id) === targetId
            ? { ...it, voided: true, status: 'Void', services: (it.services || []).map((s) => ({ ...s, status: 'Void', voided: true })) }
            : it
        )
        await logActivity('item.voided', `Item and its services voided on Order ${ticketId} (approved by ${actor.name})`, { ticket_id: ticketId, entity_type: 'item', entity_id: targetId })
      } else {
        nextStatus = 'Void'
        await logActivity('order.voided', `Order ${ticketId} voided (approved by ${actor.name})`, { ticket_id: ticketId, entity_type: 'order', entity_id: order.id })
      }

      const totals = computeOrderTotals({ ...order, items, status: nextStatus })
      await patchDoc('Orders', order.id, { items, status: nextStatus, ...totals, updated_at: nowIso })
      await logActivity('void_request.approved', `${actor.name} approved and executed void request (${targetType}) on Order ${ticketId}`, {
        ticket_id: ticketId,
        entity_type: 'edit_request',
        entity_id: reqId,
      })
      return { message: 'Void request approved and executed.' }
    }

    // Default: unlock order for editing
    if (order) {
      await patchDoc('Orders', order.id, { is_locked: false, locked: false, updated_at: nowIso })
    }
    await logActivity('edit_request.approved', `${actor.name} approved edit request — Order ${ticketId} unlocked`, {
      ticket_id: ticketId,
      entity_type: 'edit_request',
      entity_id: reqId,
    })
    return { message: 'Edit request approved. Order is now unlocked.' }
  }

  return undefined
}
