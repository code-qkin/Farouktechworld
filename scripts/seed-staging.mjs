/**
 * Seeds the isolated `farouktechworld-staging` Firebase project with your
 * latest real v2-normalized business data (Orders, PublicTracking, Services,
 * Inventory, PublicCatalog, PartsUsed, Payments, Customers, Users, Roles, ActivityLogs)
 * AND creates matching Firebase Auth accounts (password: farouk123) for staging login.
 *
 * SAFETY GUARD: Refuses to run unless the service account's project_id is `farouktechworld-staging`.
 *
 * Usage:
 *   node scripts/seed-staging.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const keyCandidates = [
  process.argv[2],
  path.resolve('serviceAccountKey.staging.json'),
  'C:/Users/HP/OneDrive/Desktop/migration/serviceAccountKey.staging.json',
].filter(Boolean)

const keyPath = keyCandidates.find((p) => fs.existsSync(p))
if (!keyPath) {
  console.error('❌ Missing serviceAccountKey.staging.json in repo root.')
  process.exit(1)
}

const serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'))
if (serviceAccount.project_id !== 'farouktechworld-staging') {
  console.error(`❌ SAFETY BLOCK: Refusing to seed project "${serviceAccount.project_id}". Expected "farouktechworld-staging".`)
  process.exit(1)
}

const snapPath = path.resolve('apps/admin/src/api/localSnapshot.json')
if (!fs.existsSync(snapPath)) {
  console.error('❌ Missing apps/admin/src/api/localSnapshot.json. Run: node scripts/load-migration-snapshot.mjs')
  process.exit(1)
}
const snap = JSON.parse(fs.readFileSync(snapPath, 'utf8'))

function getAdminRequire() {
  const requireHere = createRequire(import.meta.url)
  try {
    requireHere.resolve('firebase-admin/app')
    return requireHere
  } catch {
    return createRequire('C:/Users/HP/OneDrive/Desktop/migration/package.json')
  }
}

const adminReq = getAdminRequire()
const { initializeApp, cert } = adminReq('firebase-admin/app')
const { getFirestore } = adminReq('firebase-admin/firestore')
const { getAuth } = adminReq('firebase-admin/auth')

initializeApp({ credential: cert(serviceAccount) })
const db = getFirestore()
const fbAuth = getAuth()

function maskName(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'Customer'
  if (parts.length === 1) return parts[0]
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`
}

async function commitBatches(ops, label) {
  const CHUNK = 400
  for (let i = 0; i < ops.length; i += CHUNK) {
    const batch = db.batch()
    for (const op of ops.slice(i, i + CHUNK)) {
      batch.set(op.ref, op.data)
    }
    await batch.commit()
    process.stdout.write(`   ${label}: ${Math.min(i + CHUNK, ops.length)}/${ops.length}\r`)
  }
  console.log(`   ✓ ${label}: ${ops.length} docs`)
}

async function seedAuthAndUsers() {
  const ops = []
  let authCreated = 0
  for (const u of snap.users || []) {
    const uid = String(u.uid || u.id)
    const email = String(u.email || '').trim().toLowerCase()
    const isActive = String(u.status || 'active').toLowerCase() === 'active'
    if (email) {
      try {
        await fbAuth.getUser(uid)
      } catch {
        try {
          await fbAuth.createUser({
            uid,
            email,
            password: process.env.STAGING_TEST_PASSWORD || 'farouk123',
            displayName: u.name || email.split('@')[0],
            emailVerified: isActive,
          })
          authCreated++
        } catch (err) {
          console.warn(`   ⚠ Auth skip for ${email}: ${err.message}`)
        }
      }
    }
    ops.push({
      ref: db.collection('Users').doc(uid),
      data: {
        ...u,
        id: uid,
        uid,
        email_verified: isActive,
      },
    })
  }
  await commitBatches(ops, `Users (${authCreated} Auth accounts created)`)
}

async function run() {
  console.log(`\n🚀 Seeding STAGING project: ${serviceAccount.project_id}\n`)

  await seedAuthAndUsers()

  // Default Roles
  const roleDefs = [
    { id: 'ceo', name: 'CEO', slug: 'ceo', has_sidebar: true, default_route: '/admin/dashboard' },
    { id: 'admin', name: 'Admin', slug: 'admin', has_sidebar: true, default_route: '/admin/dashboard' },
    { id: 'secretary', name: 'Secretary', slug: 'secretary', has_sidebar: true, default_route: '/secretary/dashboard' },
    { id: 'technician', name: 'Technician', slug: 'technician', has_sidebar: true, default_route: '/technician/dashboard' },
    { id: 'manager', name: 'Manager', slug: 'manager', has_sidebar: true, default_route: '/admin/workspace' },
    { id: 'content_creator', name: 'Content Creator', slug: 'content_creator', has_sidebar: true, default_route: '/admin/workspace' },
  ]
  await commitBatches(
    roleDefs.map((r) => ({ ref: db.collection('Roles').doc(r.id), data: r })),
    'Roles'
  )

  // Services
  await commitBatches(
    (snap.services || []).map((s) => ({ ref: db.collection('Services').doc(String(s.id)), data: s })),
    'Services'
  )

  // Inventory + PublicCatalog
  const invOps = []
  const catOps = []
  for (const item of snap.inventory || []) {
    const id = String(item.id)
    invOps.push({ ref: db.collection('Inventory').doc(id), data: item })
    const sell = Number(item.selling_price ?? item.price ?? 0)
    if (sell > 0) {
      catOps.push({
        ref: db.collection('PublicCatalog').doc(id),
        data: {
          id,
          name: item.name || 'Part',
          category: item.category || 'Accessories',
          device_model: item.device_model || item.model || '',
          selling_price: sell,
          inStock: Number(item.quantity ?? 0) > 0,
        },
      })
    }
  }
  await commitBatches(invOps, 'Inventory')
  await commitBatches(catOps, 'PublicCatalog')

  // Customers
  await commitBatches(
    (snap.customers || []).map((c) => ({ ref: db.collection('Customers').doc(String(c.id)), data: c })),
    'Customers'
  )

  // Orders + PublicTracking + Payments
  const orderOps = []
  const trackOps = []
  const payOps = []
  for (const o of snap.orders || []) {
    const id = String(o.ticket_id || o.id)
    orderOps.push({ ref: db.collection('Orders').doc(id), data: o })
    const firstItem = (o.items || [])[0] || null
    const steps = (o.items || []).flatMap((it) =>
      (it.services || []).map((s) => ({ label: s.service_name || 'Repair Task', status: s.status || 'Pending' }))
    )
    trackOps.push({
      ref: db.collection('PublicTracking').doc(id.toUpperCase()),
      data: {
        ticketId: id.toUpperCase(),
        device: firstItem?.device_model || firstItem?.name || 'Device',
        customer: maskName(o.customer?.name || o.customer_name),
        status: o.status || 'Pending',
        paymentStatus: o.payment_status || 'Unpaid',
        totalCost: Number(o.total_cost ?? 0),
        amountPaid: Number(o.amount_paid ?? 0),
        balance: Number(o.balance ?? 0),
        updatedAt: o.created_at || new Date().toISOString(),
        steps: steps.length > 0 ? steps : [{ label: 'Diagnostics & Repair', status: o.status || 'Pending' }],
      },
    })
    for (const p of o.payments || []) {
      if (Number(p.amount) > 0) {
        payOps.push({ ref: db.collection('Payments').doc(String(p.id)), data: p })
      }
    }
  }
  await commitBatches(orderOps, 'Orders')
  await commitBatches(trackOps, 'PublicTracking')
  await commitBatches(payOps, 'Payments')

  // PartsUsed
  await commitBatches(
    (snap.partsUsed || []).map((p) => ({ ref: db.collection('PartsUsed').doc(String(p.id)), data: p })),
    'PartsUsed'
  )

  // Recent ActivityLogs
  await commitBatches(
    (snap.activityLogs || []).map((l) => ({ ref: db.collection('ActivityLogs').doc(String(l.id)), data: l })),
    'ActivityLogs'
  )

  console.log('\n✅ Staging seed complete! You can now sign in with any real staff email + password "farouk123".\n')
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Staging seed failed:', err.message || err)
  process.exit(1)
})
