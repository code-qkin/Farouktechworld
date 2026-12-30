/**
 * Safe Seed Script for Emulator or Staging Firebase Project.
 * Usage:
 *   node scripts/seed-firebase.mjs --emulator
 *   node scripts/seed-firebase.mjs --staging   (reads apps/admin/.env.local)
 *
 * Refuses to run unless --emulator or --staging is explicitly passed,
 * protecting live production Firestore from accidental writes.
 */
import fs from 'fs'
import path from 'path'
import { initializeApp } from 'firebase/app'
import { getFirestore, connectFirestoreEmulator, doc, setDoc, collection } from 'firebase/firestore'

const args = process.argv.slice(2)
const useEmulator = args.includes('--emulator')
const useStaging = args.includes('--staging')

if (!useEmulator && !useStaging) {
  console.error('❌ Safety Guard: Pass --emulator or --staging to seed a test database.')
  process.exit(1)
}

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return {}
  const out = {}
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx > 0) out[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
  }
  return out
}

const env = useStaging
  ? loadEnv(path.resolve('apps/admin/.env.local'))
  : {
      VITE_FIREBASE_API_KEY: 'demo-api-key',
      VITE_FIREBASE_AUTH_DOMAIN: 'demo-ftw.firebaseapp.com',
      VITE_FIREBASE_PROJECT_ID: 'demo-ftw',
    }

const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
})

const db = getFirestore(app)
if (useEmulator) {
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
  console.log('🔌 Connected to Firestore Emulator at 127.0.0.1:8080')
} else {
  console.log(`☁️  Connected to Staging project: ${env.VITE_FIREBASE_PROJECT_ID}`)
}

const ALL_MODULES = [
  'dashboard', 'pos', 'orders', 'devices', 'store', 'customers', 'performance',
  'payroll', 'debt_analysis', 'roles', 'users', 'messages', 'stock_purchases',
  'service_prices', 'expenses', 'warranties', 'settings', 'payments',
  'activity_log', 'part_usage', 'service_warranty', 'spoilt_parts', 'pending_approvals',
]

const fullPerms = Object.fromEntries(ALL_MODULES.map((m) => [m, { view: true, write: true, sidebar: true }]))

const ROLES = [
  { id: 'ceo', slug: 'ceo', name: 'CEO / Owner', is_system: true, has_sidebar: true, permissions: fullPerms },
  { id: 'admin', slug: 'admin', name: 'Administrator', is_system: true, has_sidebar: true, permissions: fullPerms },
  {
    id: 'secretary',
    slug: 'secretary',
    name: 'Front Desk / Secretary',
    is_system: true,
    has_sidebar: true,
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
    id: 'technician',
    slug: 'technician',
    name: 'Technician',
    is_system: true,
    has_sidebar: false,
    permissions: { dashboard: { view: true, write: true, sidebar: true } },
  },
]

const SERVICES = [
  { id: 'svc-screen', name: 'Screen Replacement', category: 'Display', base_price: 35000, duration: '45 mins', price_rules: [{ id: 'pr-1', model_pattern: 'iPhone 14', price: 65000 }] },
  { id: 'svc-battery', name: 'Battery Replacement', category: 'Power', base_price: 15000, duration: '30 mins', price_rules: [] },
  { id: 'svc-charging', name: 'Charging Port Repair', category: 'Hardware', base_price: 18000, duration: '45 mins', price_rules: [] },
  { id: 'svc-water', name: 'Water Damage Treatment', category: 'Board', base_price: 40000, duration: '24 hrs', price_rules: [] },
  { id: 'svc-software', name: 'Software Unlocking & Flashing', category: 'Software', base_price: 12000, duration: '1 hr', price_rules: [] },
]

const INVENTORY = [
  { id: 'inv-1', name: 'iPhone 14 Pro OLED Screen', sku: 'SCR-IP14P', category: 'Screens', device_model: 'iPhone 14 Pro', quantity: 8, min_stock: 3, cost_price: 52000, selling_price: 75000, type: 'part' },
  { id: 'inv-2', name: 'Samsung S23 Charging Flex', sku: 'CHG-SS23', category: 'Charging Ports', device_model: 'Samsung Galaxy S23', quantity: 14, min_stock: 5, cost_price: 6500, selling_price: 15000, type: 'part' },
  { id: 'inv-3', name: 'iPhone 13 Original Battery', sku: 'BAT-IP13', category: 'Batteries', device_model: 'iPhone 13', quantity: 4, min_stock: 4, cost_price: 12000, selling_price: 22000, type: 'part' },
  { id: 'inv-4', name: '20W USB-C Fast Charger', sku: 'ACC-20W', category: 'Accessories', device_model: 'Universal', quantity: 25, min_stock: 5, cost_price: 5000, selling_price: 9500, type: 'product' },
]

async function run() {
  for (const r of ROLES) {
    await setDoc(doc(collection(db, 'Roles'), r.id), r)
  }
  for (const s of SERVICES) {
    await setDoc(doc(collection(db, 'Services'), s.id), s)
  }
  for (const i of INVENTORY) {
    await setDoc(doc(collection(db, 'Inventory'), i.id), i)
  }
  await setDoc(doc(collection(db, 'Customers'), 'cust-08031234567'), {
    id: 'cust-08031234567',
    name: 'Aminu Bello',
    phone: '08031234567',
    email: 'aminu@gmail.com',
    created_at: new Date().toISOString(),
  })
  await setDoc(doc(collection(db, 'Orders'), 'FTW-202612-A1B2'), {
    id: 'FTW-202612-A1B2',
    ticket_id: 'FTW-202612-A1B2',
    status: 'In Progress',
    payment_status: 'Part Payment',
    total_cost: 45000,
    amount_paid: 20000,
    balance: 25000,
    discount: 0,
    created_at: new Date().toISOString(),
    customer: { name: 'Aminu Bello', phone: '08031234567', email: 'aminu@gmail.com' },
    items: [
      {
        id: 'item-101',
        type: 'repair',
        device_model: 'iPhone 14 Pro',
        imei: '352809000123456',
        condition: 'Cracked screen, powers on',
        collected: false,
        services: [
          { id: 'osvc-201', service: 'Screen Replacement', service_name: 'Screen Replacement', cost: 35000, status: 'In Progress' },
          { id: 'osvc-202', service: 'Battery Replacement', service_name: 'Battery Replacement', cost: 10000, status: 'Pending' },
        ],
      },
    ],
    payments: [
      { id: 'pay-301', amount: 20000, method: 'Transfer', reference: 'TRF-8821', created_at: new Date().toISOString(), recorded_by: 'Farouk Admin' },
    ],
  })
  console.log('✅ Seed complete (Roles, Services, Inventory, Customers, Orders).')
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Seed failed:', err)
  process.exit(1)
})
