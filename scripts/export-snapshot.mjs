/**
 * 100% READ-ONLY Offline Snapshot Exporter
 *
 * Reads existing Firestore collections (Orders, Inventory, Customers, Services, Users)
 * from your root .env Firebase project and saves a normalized v2 JSON snapshot to:
 *   apps/admin/src/api/localSnapshot.json (gitignored)
 *
 * ZERO writes are made to Firebase.
 *
 * Usage:
 *   node scripts/export-snapshot.mjs
 *   (If your Firestore rules require login, set FB_EMAIL and FB_PASSWORD env vars.)
 */
import fs from 'fs'
import path from 'path'
import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirestore, collection, getDocs } from 'firebase/firestore'

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return {}
  const out = {}
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const idx = t.indexOf('=')
    if (idx > 0) out[t.slice(0, idx).trim()] = t.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
  }
  return out
}

const env = loadEnv(path.resolve('.env'))
if (!env.VITE_FIREBASE_API_KEY) {
  console.error('❌ Missing VITE_FIREBASE_API_KEY in root .env')
  process.exit(1)
}

const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
})

const auth = getAuth(app)
const db = getFirestore(app)

function toIso(val) {
  if (!val) return new Date().toISOString()
  if (typeof val === 'string') return val
  if (typeof val.toDate === 'function') return val.toDate().toISOString()
  if (val.seconds) return new Date(val.seconds * 1000).toISOString()
  return new Date().toISOString()
}

async function run() {
  if (process.env.FB_EMAIL && process.env.FB_PASSWORD) {
    console.log(`🔐 Signing in as ${process.env.FB_EMAIL} (read-only)...`)
    await signInWithEmailAndPassword(auth, process.env.FB_EMAIL, process.env.FB_PASSWORD)
  }

  console.log(`📥 Reading snapshot from Firebase project: ${env.VITE_FIREBASE_PROJECT_ID} (READ-ONLY)...`)
  const collections = ['Orders', 'Inventory', 'Customers', 'Services', 'Users']
  const raw = {}

  for (const col of collections) {
    const snap = await getDocs(collection(db, col))
    raw[col] = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    console.log(`   • ${col}: ${raw[col].length} docs`)
  }

  // Normalize into v2 schema for offline testing
  const orders = raw.Orders.map((o) => {
    const items = (o.items || []).map((item, idx) => ({
      id: item.id || `item-${o.id}-${idx}`,
      type: item.type || (item.services?.length ? 'repair' : 'product'),
      device_model: item.device_model || item.deviceModel || item.device || '',
      deviceModel: item.device_model || item.deviceModel || item.device || '',
      collected: Boolean(item.collected),
      ...item,
      services: (item.services || []).map((s, sIdx) => ({
        id: s.id || `osvc-${o.id}-${idx}-${sIdx}`,
        service_name: s.service_name || s.service || s.name || 'Repair Service',
        service: s.service || s.service_name || s.name || 'Repair Service',
        cost: Number(s.cost ?? s.price ?? 0),
        status: s.status || 'Pending',
        ...s,
      })),
    }))
    const hasRepair = items.some((i) => i.type === 'repair')
    const hasProduct = items.some((i) => i.type !== 'repair')
    return {
      ...o,
      ticket_id: o.ticket_id || o.ticketId || o.id,
      ticketId: o.ticket_id || o.ticketId || o.id,
      order_type: o.order_type || (hasRepair && hasProduct ? 'mixed' : hasRepair ? 'repair' : 'product'),
      total_cost: Number(o.total_cost ?? o.totalCost ?? 0),
      totalCost: Number(o.total_cost ?? o.totalCost ?? 0),
      amount_paid: Number(o.amount_paid ?? o.amountPaid ?? 0),
      amountPaid: Number(o.amount_paid ?? o.amountPaid ?? 0),
      balance: Number(o.balance ?? 0),
      payment_status: o.payment_status || o.paymentStatus || 'Unpaid',
      created_at: toIso(o.created_at || o.createdAt),
      items,
      payments: (o.payments || []).map((p, pIdx) => ({
        id: p.id || `pay-${o.id}-${pIdx}`,
        amount: Number(p.amount) || 0,
        method: p.method || 'Cash',
        created_at: toIso(p.created_at || p.date),
        ...p,
      })),
    }
  })

  const inventory = raw.Inventory.map((i) => ({
    ...i,
    cost_price: Number(i.cost_price ?? i.costPrice ?? 0),
    selling_price: Number(i.selling_price ?? i.sellingPrice ?? i.price ?? 0),
    quantity: Number(i.quantity ?? i.stock ?? 0),
    min_stock: Number(i.min_stock ?? i.minStock ?? 3),
    low_stock_threshold: Number(i.low_stock_threshold ?? i.min_stock ?? i.minStock ?? 3),
    device_model: i.device_model || i.deviceModel || 'Universal',
    model: i.model || i.device_model || i.deviceModel || 'Universal',
    type: i.type || 'part',
  }))

  const services = raw.Services.map((s) => ({
    ...s,
    base_price: Number(s.base_price ?? s.price ?? 0),
    price_rules: Array.isArray(s.price_rules) ? s.price_rules : [],
  }))

  const users = raw.Users.map((u) => {
    const rawRole = String(u.role || 'technician').toLowerCase()
    const role = rawRole === 'worker' ? 'technician' : rawRole
    return {
      ...u,
      role,
      status: u.status || 'active',
      is_technician: u.is_technician ?? role === 'technician',
    }
  })

  const outPath = path.resolve('apps/admin/src/api/localSnapshot.json')
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        projectId: env.VITE_FIREBASE_PROJECT_ID,
        orders,
        inventory,
        customers: raw.Customers,
        services,
        users,
      },
      null,
      2
    ),
    'utf8'
  )

  console.log(`\n✅ Offline snapshot saved to ${outPath}`)
  process.exit(0)
}

run().catch((err) => {
  console.error('\n❌ Export failed:', err.message || err)
  if (String(err.message || '').includes('permission')) {
    console.error('ℹ️  Your Firestore rules require sign-in. Run with: $env:FB_EMAIL="..."; $env:FB_PASSWORD="..."; node scripts/export-snapshot.mjs')
  }
  process.exit(1)
})
