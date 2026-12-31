import fs from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const admin = require('C:/Users/HP/OneDrive/Desktop/migration/node_modules/firebase-admin')

async function flushBatches(db, ops, label) {
  let done = 0
  for (let i = 0; i < ops.length; i += 400) {
    const slice = ops.slice(i, i + 400)
    const batch = db.batch()
    for (const op of slice) {
      if (op.type === 'delete') batch.delete(op.ref)
      else batch.set(op.ref, op.data)
    }
    await batch.commit()
    done += slice.length
    console.log(`  ${label}: ${done}/${ops.length}`)
  }
}

async function runForProject(keyPath, restoreV1FromBackup) {
  const sa = JSON.parse(fs.readFileSync(keyPath, 'utf8'))
  const app = admin.initializeApp({ credential: admin.credential.cert(sa) }, sa.project_id)
  const db = app.firestore()
  console.log(`\n=== ${sa.project_id} ===`)

  // 1. Copy grouped v2 Services -> ServicesV2
  const curSnap = await db.collection('Services').get()
  const v2Docs = curSnap.docs.filter((d) => Array.isArray(d.data().price_rules))
  if (v2Docs.length > 0) {
    await flushBatches(
      db,
      v2Docs.map((d) => ({ type: 'set', ref: db.collection('ServicesV2').doc(d.id), data: d.data() })),
      'Copy Services -> ServicesV2'
    )
  } else {
    console.log('  Services already in v1 format (skipping copy to ServicesV2)')
  }

  // 2. Restore original 899 flat v1 rows from Services_v1_backup -> Services
  if (restoreV1FromBackup) {
    const backupSnap = await db.collection('Services_v1_backup').get()
    if (backupSnap.size > 0) {
      if (v2Docs.length > 0) {
        await flushBatches(
          db,
          v2Docs.map((d) => ({ type: 'delete', ref: db.collection('Services').doc(d.id) })),
          'Remove v2 docs from Services'
        )
      }
      await flushBatches(
        db,
        backupSnap.docs.map((d) => ({ type: 'set', ref: db.collection('Services').doc(d.id), data: d.data() })),
        'Restore Services_v1_backup -> Services'
      )
    } else {
      console.log('  No Services_v1_backup found')
    }
  }

  await app.delete()
}

await runForProject('C:/Users/HP/OneDrive/Desktop/migration/serviceAccountKey.json', true)
await runForProject('serviceAccountKey.staging.json', false)
console.log('\n✅ Services (v1) and ServicesV2 (v2) split complete!')
process.exit(0)
