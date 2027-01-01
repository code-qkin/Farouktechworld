import { collection, doc, getDoc, getDocs } from 'firebase/firestore'
import { getClientDb } from './firebaseClient'
import { MOCK_PUBLIC_PARTS, MOCK_PUBLIC_SERVICES, MOCK_TRACKING_TICKETS } from './mockData'

export interface ServicePriceRule {
  id: string | number
  model: string
  price: number
}

export interface PublicService {
  id: string | number
  name: string
  category: string
  basePrice: number
  duration: string
  warranty: string
  description: string
  priceRules?: ServicePriceRule[]
}

export interface PublicPart {
  id: string | number
  name: string
  category: string
  subcategory?: string
  model?: string
  price: number
  quantity?: number
  inStock: boolean
}

export interface PublicPartsResponse {
  parts: PublicPart[]
  categories: string[]
  subcategories: string[]
  total: number
  page: number
  perPage: number
  lastPage: number
}

export interface TrackedTicket {
  ticketId: string
  device: string
  customer: string
  status: string
  paymentStatus: string
  totalCost: number
  amountPaid: number
  balance: number
  updatedAt: string
  steps: { label: string; status: string }[]
}

function normalizePriceRules(rawRules: unknown): ServicePriceRule[] {
  if (!Array.isArray(rawRules)) return []
  const byModel = new Map<string, ServicePriceRule>()
  for (const r of rawRules as any[]) {
    const model = String(r?.model_pattern || r?.model || '').trim()
    if (!model) continue
    const price = Number(r?.price)
    const cleanPrice = Number.isFinite(price) && price > 0 ? price : 0
    const rule: ServicePriceRule = {
      id: r?.id || model,
      model,
      price: cleanPrice,
    }
    const key = model.toLowerCase()
    const existing = byModel.get(key)
    if (!existing || cleanPrice > existing.price) {
      byModel.set(key, rule)
    }
  }
  return Array.from(byModel.values())
}

export async function fetchPublicServices(): Promise<PublicService[]> {
  const db = getClientDb()
  if (db) {
    try {
      const snap = await getDocs(collection(db, 'ServicesV2'))
      if (!snap.empty) {
        return snap.docs
          .filter((d) => {
            const n = String(d.data().name || '').trim().toLowerCase()
            return n && n !== 'checking' && n !== 'test'
          })
          .map((d) => {
            const data = d.data()
            return {
              id: d.id,
              name: data.name || 'Repair Service',
              category: data.category || 'Repair',
              basePrice: Number(data.base_price ?? data.price ?? 0),
              duration: data.duration || 'Same Day',
              warranty: Number(data.warranty_days) > 0 ? `${data.warranty_days} Days` : (data.warranty || 'Standard Warranty'),
              description: data.description || '',
              priceRules: normalizePriceRules(data.price_rules),
            }
          })
          .sort((a, b) => a.name.localeCompare(b.name))
      }
    } catch {
      // fall through to local snapshot API
    }
  }

  try {
    const res = await fetch('/api/catalog?type=services')
    if (res.ok) {
      const data = await res.json()
      if (Array.isArray(data.services) && data.services.length > 0) {
        return data.services
      }
    }
  } catch {
    // fallback below
  }
  return MOCK_PUBLIC_SERVICES
}

export async function fetchPublicParts(params: {
  search?: string
  category?: string
  subcategory?: string
  inStockOnly?: boolean
  page?: number
  perPage?: number
} = {}): Promise<PublicPartsResponse> {
  const { search = '', category = 'all', subcategory = 'all', inStockOnly = false, page = 1, perPage = 24 } = params
  const db = getClientDb()

  if (db) {
    try {
      const snap = await getDocs(collection(db, 'PublicCatalog'))
      if (!snap.empty) {
        const all: PublicPart[] = snap.docs
          .map((d) => {
            const data = d.data()
            return {
              id: d.id,
              name: data.name || 'Part',
              category: data.category || 'Accessories',
              subcategory: String(data.subcategory || '').trim(),
              model: data.device_model || data.model || '',
              price: Number(data.selling_price ?? data.price ?? 0),
              inStock: Boolean(data.inStock),
            }
          })
          .filter((p) => p.price > 0)
        const categories = [...new Set(all.map((p) => p.category).filter(Boolean))].sort()
        let filtered = all
        if (category !== 'all') filtered = filtered.filter((p) => p.category.toLowerCase() === category.toLowerCase())
        const subcategories = category !== 'all'
          ? [...new Set(filtered.map((p) => p.subcategory || '').filter(Boolean))].sort()
          : []
        if (subcategory !== 'all') {
          filtered = filtered.filter((p) => (p.subcategory || '').toLowerCase() === subcategory.toLowerCase())
        }
        if (inStockOnly) filtered = filtered.filter((p) => p.inStock)
        if (search.trim()) {
          const q = search.trim().toLowerCase()
          filtered = filtered.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.category.toLowerCase().includes(q) ||
              (p.subcategory || '').toLowerCase().includes(q) ||
              (p.model || '').toLowerCase().includes(q)
          )
        }
        const start = (page - 1) * perPage
        return {
          parts: filtered.slice(start, start + perPage),
          categories,
          subcategories,
          total: filtered.length,
          page,
          perPage,
          lastPage: Math.max(1, Math.ceil(filtered.length / perPage)),
        }
      }
    } catch {
      // fall through
    }
  }

  try {
    const qs = new URLSearchParams({
      type: 'parts',
      page: String(page),
      per_page: String(perPage),
      category,
    })
    if (subcategory !== 'all') qs.set('subcategory', subcategory)
    if (search.trim()) qs.set('search', search.trim())
    if (inStockOnly) qs.set('in_stock', '1')
    const res = await fetch(`/api/catalog?${qs.toString()}`)
    if (res.ok) {
      const data = await res.json()
      if (Array.isArray(data.parts)) {
        return { subcategories: [], ...data }
      }
    }
  } catch {
    // fallback
  }

  return {
    parts: MOCK_PUBLIC_PARTS,
    categories: [...new Set(MOCK_PUBLIC_PARTS.map((p) => p.category))],
    subcategories: [],
    total: MOCK_PUBLIC_PARTS.length,
    page: 1,
    perPage,
    lastPage: 1,
  }
}

function mapFirestoreOrderToTracked(id: string, data: Record<string, any>): TrackedTicket {
  const firstItem = Array.isArray(data.items) && data.items.length > 0 ? data.items[0] : null
  const steps = (data.items || []).flatMap((it: any) =>
    (it.services || []).map((s: any) => ({
      label: s.service_name || s.service || 'Repair Task',
      status: s.status || 'Pending',
    }))
  )

  return {
    ticketId: data.ticket_id || data.ticketId || id,
    device: firstItem?.device_model || firstItem?.deviceModel || 'Device',
    customer: data.customer?.name || 'Customer',
    status: data.status || 'In Progress',
    paymentStatus: data.payment_status || data.paymentStatus || 'Unpaid',
    totalCost: Number(data.total_cost ?? data.totalCost ?? 0),
    amountPaid: Number(data.amount_paid ?? data.amountPaid ?? 0),
    balance: Number(data.balance ?? 0),
    updatedAt: data.updated_at ? new Date(data.updated_at).toLocaleString() : 'Recently',
    steps: steps.length > 0 ? steps : [{ label: 'Diagnostics & Repair', status: data.status || 'Pending' }],
  }
}

export async function trackOrderByTicketId(rawTicketId: string): Promise<TrackedTicket | null> {
  const key = rawTicketId.trim().toUpperCase()
  if (!key) return null

  const db = getClientDb()
  if (db) {
    try {
      // Read ONLY sanitized PublicTracking doc by exact ticket ID (no list queries, no PII)
      const direct = await getDoc(doc(db, 'PublicTracking', key))
      if (direct.exists()) {
        const data = direct.data()
        return {
          ticketId: data.ticketId || key,
          device: data.device || 'Device',
          customer: data.customer || 'Customer',
          status: data.status || 'Pending',
          paymentStatus: data.paymentStatus || 'Unpaid',
          totalCost: Number(data.totalCost ?? 0),
          amountPaid: Number(data.amountPaid ?? 0),
          balance: Number(data.balance ?? 0),
          updatedAt: data.updatedAt
            ? new Date(data.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
            : 'Recently',
          steps: Array.isArray(data.steps) && data.steps.length > 0
            ? data.steps
            : [{ label: 'Diagnostics & Repair', status: data.status || 'Pending' }],
        }
      }
      return null
    } catch {
      // fall through
    }
  }

  try {
    const res = await fetch(`/api/track/${encodeURIComponent(key)}`)
    if (res.ok) {
      const data = await res.json()
      if (data.ticket) return data.ticket
    }
  } catch {
    // fallback
  }

  return MOCK_TRACKING_TICKETS[key] || null
}
