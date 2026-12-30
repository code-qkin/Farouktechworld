import fs from 'node:fs'
import path from 'node:path'

export interface CachedService {
  id: string
  name: string
  category: string
  basePrice: number
  duration: string
  warranty: string
  description: string
  priceRules: { id: string; model: string; price: number }[]
}

export interface CachedPart {
  id: string
  name: string
  category: string
  model: string
  price: number
  quantity: number
  inStock: boolean
}

export interface SnapshotIndex {
  services: CachedService[]
  parts: CachedPart[]
  categories: string[]
  ordersByTicket: Map<string, any>
}

// Keep across Next.js dev HMR reloads via globalThis
const globalForSnap = globalThis as unknown as { __ftwSnapshotIndex?: SnapshotIndex }

export function getSnapshotIndex(): SnapshotIndex {
  if (globalForSnap.__ftwSnapshotIndex) return globalForSnap.__ftwSnapshotIndex

  const candidates = [
    path.resolve(process.cwd(), '../admin/src/api/localSnapshot.json'),
    path.resolve(process.cwd(), 'apps/admin/src/api/localSnapshot.json'),
  ]

  let raw: any = null
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      raw = JSON.parse(fs.readFileSync(p, 'utf8'))
      break
    }
  }

  const rawServices: any[] = Array.isArray(raw?.services) ? raw.services : []
  const rawInventory: any[] = Array.isArray(raw?.inventory) ? raw.inventory : []
  const rawOrders: any[] = Array.isArray(raw?.orders) ? raw.orders : []

  const services: CachedService[] = rawServices
    .filter((s) => {
      const n = String(s.name || '').trim().toLowerCase()
      return n && n !== 'checking' && n !== 'test'
    })
    .map((s) => {
      const byModel = new Map<string, { id: string; model: string; price: number }>()
      if (Array.isArray(s.price_rules)) {
        for (const r of s.price_rules) {
          const model = String(r?.model_pattern || r?.model || '').trim()
          if (!model) continue
          const rawPrice = Number(r?.price)
          const price = Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : 0
          const rule = {
            id: String(r?.id || model),
            model,
            price,
          }
          const key = model.toLowerCase()
          const existing = byModel.get(key)
          if (!existing || price > existing.price) {
            byModel.set(key, rule)
          }
        }
      }
      return {
        id: String(s.id),
        name: s.name || 'Repair Service',
        category: s.category || 'Repair',
        basePrice: Number(s.base_price ?? s.price ?? 0),
        duration: s.duration || 'Same Day',
        warranty: Number(s.warranty_days) > 0 ? `${s.warranty_days} Days` : 'Standard Warranty',
        description: s.description || '',
        priceRules: Array.from(byModel.values()),
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))

  const parts: CachedPart[] = rawInventory
    .filter((i) => Number(i.selling_price ?? i.price ?? 0) > 0)
    .map((i) => ({
      id: String(i.id),
      name: i.name || 'Part',
      category: i.category || 'Accessories',
      model: i.device_model || i.model || '',
      price: Number(i.selling_price ?? i.price ?? 0),
      quantity: Number(i.quantity ?? 0),
      inStock: Number(i.quantity ?? 0) > 0,
    }))

  const categories = [...new Set(parts.map((p) => p.category).filter(Boolean))].sort()

  const ordersByTicket = new Map<string, any>()
  for (const o of rawOrders) {
    const key = String(o.ticket_id || o.ticketId || o.id || '').trim().toUpperCase()
    if (key) ordersByTicket.set(key, o)
  }

  const index: SnapshotIndex = { services, parts, categories, ordersByTicket }
  globalForSnap.__ftwSnapshotIndex = index
  return index
}
