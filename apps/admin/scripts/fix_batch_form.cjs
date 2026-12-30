const fs = require('fs');
const path = require('path');

const filePath = 'c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src/views/admin/StoreInventoryView.vue';
let content = fs.readFileSync(filePath, 'utf-8');

// Replace the old batch edit script with the new batchForm and saveBatchEdit
const oldBatchScriptRegex = /\/\/ ── Batch Edit Modal ──────────────────────────────────────────────────────────[\s\S]*?\/\/ ── Restock Modal ─────────────────────────────────────────────────────────────/;

const newBatchScript = `// ── Batch Edit Drawer ──────────────────────────────────────────────────────────
const batchEditOpen    = ref(false)
const batchEditLoading = ref(false)
const batchEditRows    = ref([])
const batchForm        = reactive({ category:'', variant:'', low_stock_threshold:'', cost_price:'', selling_price:'' })

function openBatchEdit() {
  batchEditRows.value = selectedIds.value
  // Reset the form
  batchForm.category = ''
  batchForm.variant = ''
  batchForm.low_stock_threshold = ''
  batchForm.cost_price = ''
  batchForm.selling_price = ''
  batchEditOpen.value = true
}

async function saveBatchEdit() {
  batchEditLoading.value = true
  try {
    // Build update payload for each selected ID based on batchForm
    const itemsToUpdate = batchEditRows.value.map(id => {
      const existing = admin.inventory.find(i => i.id === id)
      if (!existing) return null
      
      const payload = { id }
      if (batchForm.category) payload.category = batchForm.category
      if (batchForm.variant) payload.variant = batchForm.variant
      if (batchForm.low_stock_threshold !== '') payload.low_stock_threshold = Number(batchForm.low_stock_threshold)
      if (batchForm.cost_price !== '') payload.cost_price = Number(batchForm.cost_price)
      if (batchForm.selling_price !== '') payload.selling_price = Number(batchForm.selling_price)
      
      return payload
    }).filter(Boolean)

    if (itemsToUpdate.length > 0) {
      await admin.batchUpdateInventory(itemsToUpdate)
    }
    batchEditOpen.value = false
    selectedIds.value   = []
  } catch (err) {
    admin.toast('error', err.response?.data?.message || 'Batch update failed')
  } finally { batchEditLoading.value = false }
}

async function bulkDelete() {
  if (!confirm(\`Delete \${selectedIds.value.length} items? This cannot be undone.\`)) return
  try { await admin.batchDeleteInventory(selectedIds.value); selectedIds.value = [] }
  catch (err) { admin.toast('error', err.response?.data?.message || 'Batch delete failed') }
}

// ── Restock Modal ─────────────────────────────────────────────────────────────`;

content = content.replace(oldBatchScriptRegex, newBatchScript);

fs.writeFileSync(filePath, content);
console.log('Fixed batchForm and saveBatchEdit');
