<template>
  <div style="min-height:100vh;background:#F1F5F9;padding-bottom:80px;">

    <!-- Header -->
    <div style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:38px;height:38px;border-radius:11px;background:#F0FDF4;display:flex;align-items:center;justify-content:center;">
          <ShieldCheck :size="18" style="color:#16A34A;" />
        </div>
        <div>
          <div style="font-size:14px;font-weight:700;color:#0F172A;line-height:1.2;">Service Warranty & Turnaround Settings</div>
          <div style="font-size:11px;color:#94A3B8;font-weight:500;">Set default warranty duration and repair turnaround time per service</div>
        </div>
      </div>

      <!-- Search -->
      <div style="position:relative;width:240px;">
        <Search :size="14" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none;" />
        <input v-model="search" placeholder="Search services…"
          style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:8px 12px 8px 30px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
      </div>
    </div>

    <!-- Page Loading Spinner -->
    <div v-if="pageLoading" style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:500px;gap:12px;">
      <LoaderCircle :size="32" style="color:#16A34A;animation:spin 1s linear infinite;" />
      <span style="font-size:13px;font-weight:600;color:#64748B;">Loading service settings...</span>
    </div>

    <!-- Page Content -->
    <div v-else style="max-width:900px;margin:0 auto;padding:24px;">

      <!-- Main Tabs: Warranty Settings vs Turnaround Time -->
      <div style="display:flex;gap:10px;margin-bottom:24px;flex-wrap:wrap;">
        <button @click="activeTab='warranty'"
          :style="`flex:1;padding:12px 18px;border-radius:12px;font-size:14px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;border:1.5px solid ${activeTab==='warranty'?'#16A34A':'#E2E8F0'};background:${activeTab==='warranty'?'#F0FDF4':'#fff'};color:${activeTab==='warranty'?'#15803D':'#64748B'};box-shadow:${activeTab==='warranty'?'0 2px 4px rgba(22,163,74,0.12)':'none'}`">
          <ShieldCheck :size="18" />
          <span>Warranty Settings</span>
        </button>

        <button @click="activeTab='turnaround'"
          :style="`flex:1;padding:12px 18px;border-radius:12px;font-size:14px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;border:1.5px solid ${activeTab==='turnaround'?'#7C3AED':'#E2E8F0'};background:${activeTab==='turnaround'?'#F5F3FF':'#fff'};color:${activeTab==='turnaround'?'#7C3AED':'#64748B'};box-shadow:${activeTab==='turnaround'?'0 2px 4px rgba(124,58,237,0.12)':'none'}`">
          <Clock :size="18" />
          <span>Turnaround Time</span>
        </button>

        <button @click="activeTab='products'"
          :style="`flex:1;padding:12px 18px;border-radius:12px;font-size:14px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;border:1.5px solid ${activeTab==='products'?'#EA580C':'#E2E8F0'};background:${activeTab==='products'?'#FFF7ED':'#fff'};color:${activeTab==='products'?'#EA580C':'#64748B'};box-shadow:${activeTab==='products'?'0 2px 4px rgba(234,88,12,0.12)':'none'}`">
          <Package :size="18" />
          <span>Product Warranties</span>
        </button>
      </div>

      <!-- TAB 1: WARRANTY SETTINGS -->
      <template v-if="activeTab==='warranty'">
        <!-- Stats -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin-bottom:24px;">
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;">
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">Total Services</div>
            <div style="font-size:28px;font-weight:900;color:#0F172A;margin-top:6px;">{{ admin.services.length }}</div>
          </div>
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;">
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">Warranty Set</div>
            <div style="font-size:28px;font-weight:900;color:#16A34A;margin-top:6px;">{{ withWarranty }}</div>
          </div>
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;">
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">No Warranty</div>
            <div style="font-size:28px;font-weight:900;color:#94A3B8;margin-top:6px;">{{ noWarranty }}</div>
          </div>
        </div>

        <!-- Unified Clean Services List -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(15,23,42,0.04);">
          <div v-for="(svc, idx) in filtered" :key="svc.id"
            :style="'display:flex;align-items:center;flex-wrap:wrap;gap:16px;padding:14px 18px;' + (idx < filtered.length - 1 ? 'border-bottom:1px solid #F1F5F9;' : '')">

            <!-- Service name & Category -->
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span style="font-size:13px;font-weight:700;color:#0F172A;">{{ svc.name }}</span>
                <span style="font-size:10px;font-weight:700;background:#F1F5F9;color:#64748B;padding:2px 7px;border-radius:5px;border:1px solid #E2E8F0;">
                  {{ svc.category || 'General' }}
                </span>
              </div>
              <div style="font-size:11px;color:#94A3B8;margin-top:2px;">{{ svc.model || 'All device models' }}</div>
            </div>

            <!-- Warranty badge (when not editing) -->
            <div v-if="editingWarranty !== svc.id" style="display:flex;align-items:center;gap:10px;">
              <span v-if="svc.warranty_days > 0"
                style="background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0;font-size:12px;font-weight:700;padding:4px 12px;border-radius:20px;white-space:nowrap;">
                {{ formatDays(svc.warranty_days) }}
              </span>
              <span v-else
                style="background:#F1F5F9;color:#94A3B8;font-size:12px;font-weight:600;padding:4px 12px;border-radius:20px;">
                No warranty
              </span>
              <button @click="startEditWarranty(svc)"
                style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;color:#374151;cursor:pointer;display:flex;align-items:center;gap:5px;">
                <Pencil :size="12" /> Edit
              </button>
            </div>

            <!-- Inline editor -->
            <div v-else style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <!-- Preset chips -->
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button v-for="preset in PRESETS" :key="preset.days" @click="editDays = preset.days"
                  :style="'border-radius:20px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;border:1.5px solid;white-space:nowrap;' + (editDays === preset.days ? 'background:#F0FDF4;border-color:#16A34A;color:#15803D;' : 'background:#F8FAFC;border-color:#E2E8F0;color:#64748B;')">
                  {{ preset.label }}
                </button>
              </div>
              <!-- Custom input -->
              <div style="display:flex;align-items:center;gap:4px;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;background:#fff;">
                <input v-model.number="editDays" type="number" min="0" placeholder="0"
                  style="width:60px;border:none;padding:7px 8px;font-size:13px;outline:none;font-family:inherit;text-align:center;" />
                <span style="padding:7px 8px 7px 0;font-size:12px;color:#64748B;white-space:nowrap;">days</span>
              </div>
              <!-- Save / Cancel -->
              <button @click="saveWarranty(svc)" :disabled="saving"
                style="background:#16A34A;color:#fff;border:none;border-radius:8px;padding:7px 13px;font-size:12px;font-weight:700;cursor:pointer;">
                {{ saving ? '…' : 'Save' }}
              </button>
              <button @click="editingWarranty = null"
                style="background:#F1F5F9;color:#374151;border:none;border-radius:8px;padding:7px 10px;font-size:12px;cursor:pointer;">
                <X :size="14" />
              </button>
            </div>

          </div>
        </div>
      </template>

      <!-- TAB 2: TURNAROUND TIME SETTINGS -->
      <template v-if="activeTab==='turnaround'">
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(15,23,42,0.04);">
          <div v-for="(svc, idx) in filtered" :key="svc.id"
            :style="'display:flex;align-items:center;flex-wrap:wrap;gap:16px;padding:14px 18px;' + (idx < filtered.length - 1 ? 'border-bottom:1px solid #F1F5F9;' : '')">

            <!-- Service name & Category -->
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span style="font-size:13px;font-weight:700;color:#0F172A;">{{ svc.name }}</span>
                <span style="font-size:10px;font-weight:700;background:#F1F5F9;color:#64748B;padding:2px 7px;border-radius:5px;border:1px solid #E2E8F0;">
                  {{ svc.category || 'General' }}
                </span>
              </div>
              <div style="font-size:11px;color:#94A3B8;margin-top:2px;">{{ svc.model || 'All device models' }}</div>
            </div>

            <!-- Turnaround badge (when not editing) -->
            <div v-if="editingTurnaround !== svc.id" style="display:flex;align-items:center;gap:10px;">
              <span style="background:#F5F3FF;color:#7C3AED;border:1px solid #DDD6FE;font-size:12px;font-weight:700;padding:4px 12px;border-radius:20px;white-space:nowrap;">
                {{ svc.turnaround || 'Same day' }}
              </span>
              <button @click="startEditTurnaround(svc)"
                style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;color:#374151;cursor:pointer;display:flex;align-items:center;gap:5px;">
                <Pencil :size="12" /> Edit
              </button>
            </div>

            <!-- Inline editor for turnaround -->
            <div v-else style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <!-- Preset chips -->
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button v-for="preset in ['Same day', '1–2 hrs', '1–3 days', '2–4 days']" :key="preset" @click="editTurnaroundValue = preset"
                  :style="'border-radius:20px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;border:1.5px solid;white-space:nowrap;' + (editTurnaroundValue === preset ? 'background:#F5F3FF;border-color:#7C3AED;color:#6D28D9;' : 'background:#F8FAFC;border-color:#E2E8F0;color:#64748B;')">
                  {{ preset }}
                </button>
              </div>
              <!-- Custom input -->
              <div style="display:flex;align-items:center;gap:4px;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;background:#fff;padding-left:4px">
                <input v-model="editTurnaroundValue" type="text" placeholder="Custom timeframe..."
                  style="width:140px;border:none;padding:7px 8px;font-size:13px;outline:none;font-family:inherit;" />
              </div>
              <!-- Save / Cancel -->
              <button @click="saveTurnaround(svc)" :disabled="saving"
                style="background:#7C3AED;color:#fff;border:none;border-radius:8px;padding:7px 13px;font-size:12px;font-weight:700;cursor:pointer;">
                {{ saving ? '…' : 'Save' }}
              </button>
              <button @click="editingTurnaround = null"
                style="background:#F1F5F9;color:#374151;border:none;border-radius:8px;padding:7px 10px;font-size:12px;cursor:pointer;">
                <X :size="14" />
              </button>
            </div>

          </div>
        </div>
      </template>

      <!-- TAB 3: PRODUCT WARRANTIES -->
      <template v-if="activeTab==='products'">
        <!-- Stats -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin-bottom:24px;">
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;">
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">Total Products</div>
            <div style="font-size:28px;font-weight:900;color:#0F172A;margin-top:6px;">{{ admin.inventory.length }}</div>
          </div>
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;">
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">Warranty Set</div>
            <div style="font-size:28px;font-weight:900;color:#16A34A;margin-top:6px;">{{ productsWithWarranty }}</div>
          </div>
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;">
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">No Warranty</div>
            <div style="font-size:28px;font-weight:900;color:#94A3B8;margin-top:6px;">{{ productsNoWarranty }}</div>
          </div>
        </div>

        <div v-for="(group, cat) in groupedProducts" :key="cat" style="margin-bottom:24px;">
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;overflow:hidden;">
            <div style="display:flex;align-items:center;gap:16px;padding:14px 18px;">

              <!-- Category name -->
              <div style="flex:1;min-width:0;">
                <div style="font-size:14px;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ cat }}</div>
                <div style="font-size:11px;color:#94A3B8;margin-top:2px;">
                  {{ group.length }} product(s)
                </div>
              </div>

              <!-- Warranty badge (when not editing) -->
              <div v-if="editingProductWarranty !== cat" style="display:flex;align-items:center;gap:10px;">
                <span v-if="getCategoryWarranty(group) > 0"
                  style="background:#FFF7ED;color:#C2410C;border:1px solid #FFEDD5;font-size:12px;font-weight:700;padding:4px 12px;border-radius:20px;white-space:nowrap;">
                  {{ formatDays(getCategoryWarranty(group)) }}
                </span>
                <span v-else-if="getCategoryWarranty(group) === 0"
                  style="background:#F1F5F9;color:#94A3B8;font-size:12px;font-weight:600;padding:4px 12px;border-radius:20px;">
                  No warranty
                </span>
                <span v-else
                  style="background:#F1F5F9;color:#64748B;font-size:12px;font-weight:600;padding:4px 12px;border-radius:20px;font-style:italic">
                  Mixed
                </span>
                <button @click="startEditProductWarranty(cat, group)"
                  style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;color:#374151;cursor:pointer;display:flex;align-items:center;gap:5px;">
                  <Pencil :size="12" /> Edit
                </button>
              </div>

              <!-- Inline editor -->
              <div v-else style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <!-- Preset chips -->
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button v-for="preset in PRESETS" :key="preset.days" @click="editProductDays = preset.days"
                    :style="'border-radius:20px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;border:1.5px solid;white-space:nowrap;' + (editProductDays === preset.days ? 'background:#FFF7ED;border-color:#EA580C;color:#C2410C;' : 'background:#F8FAFC;border-color:#E2E8F0;color:#64748B;')">
                    {{ preset.label }}
                  </button>
                </div>
                <!-- Custom input -->
                <div style="display:flex;align-items:center;gap:4px;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;background:#fff;">
                  <input v-model.number="editProductDays" type="number" min="0" placeholder="0"
                    style="width:60px;border:none;padding:7px 8px;font-size:13px;outline:none;font-family:inherit;text-align:center;" />
                  <span style="padding:7px 8px 7px 0;font-size:12px;color:#64748B;white-space:nowrap;">days</span>
                </div>
                <!-- Save / Cancel -->
                <button @click="saveProductWarranty(cat, group)" :disabled="saving"
                  style="background:#EA580C;color:#fff;border:none;border-radius:8px;padding:7px 13px;font-size:12px;font-weight:700;cursor:pointer;">
                  {{ saving ? '…' : 'Save All' }}
                </button>
                <button @click="editingProductWarranty = null"
                  style="background:#F1F5F9;color:#374151;border:none;border-radius:8px;padding:7px 10px;font-size:12px;cursor:pointer;">
                  <X :size="14" />
                </button>
              </div>

            </div>
          </div>
        </div>
      </template>

      <!-- Empty -->
      <div v-if="(activeTab !== 'products' && Object.keys(groupedServices).length === 0) || (activeTab === 'products' && Object.keys(groupedProducts).length === 0)"
        style="text-align:center;padding:60px 20px;color:#94A3B8;">
        <ShieldCheck v-if="activeTab !== 'products'" :size="40" style="margin:0 auto 12px;display:block;opacity:0.3;" />
        <Package v-else :size="40" style="margin:0 auto 12px;display:block;opacity:0.3;" />
        <div style="font-size:14px;font-weight:600;">No {{ activeTab === 'products' ? 'products' : 'services' }} found</div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAdminStore } from '../../stores/adminStore'
import { ShieldCheck, Clock, Search, Pencil, X, LoaderCircle, Package } from 'lucide-vue-next'

const admin = useAdminStore()
const pageLoading = ref(true)
const activeTab = ref('warranty') // 'warranty' | 'turnaround'

onMounted(async () => {
  pageLoading.value = true
  try {
    await Promise.all([
      admin.fetchServices(),
      admin.fetchAllInventory()
    ])
  } finally {
    pageLoading.value = false
  }
})

const search  = ref('')

// Warranty inline editor state
const editingWarranty = ref(null)
const editDays = ref(0)

const editingTurnaround = ref(null)
const editTurnaroundValue = ref('Same day')

// Product Warranty editor state
const editingProductWarranty = ref(null)
const editProductDays = ref(0)

const saving  = ref(false)

const PRESETS = [
  { label: 'None',     days: 0   },
  { label: '7 days',  days: 7   },
  { label: '1 month', days: 30  },
  { label: '3 months',days: 90  },
  { label: '6 months',days: 180 },
  { label: '1 year',  days: 365 },
]

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return admin.services
  return admin.services.filter(s =>
    s.name.toLowerCase().includes(q) || (s.category || '').toLowerCase().includes(q)
  )
})

const groupedServices = computed(() => {
  const groups = {}
  filtered.value.forEach(s => {
    const cat = s.category || 'General'
    if (!groups[cat]) groups[cat] = []
    groups[cat].push(s)
  })
  return groups
})

const withWarranty = computed(() => admin.services.filter(s => s.warranty_days > 0).length)
const noWarranty   = computed(() => admin.services.filter(s => !s.warranty_days).length)

const filteredProducts = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return admin.inventory
  return admin.inventory.filter(p =>
    p.name?.toLowerCase().includes(q) || (p.type || '').toLowerCase().includes(q)
  )
})

const groupedProducts = computed(() => {
  const groups = {}
  filteredProducts.value.forEach(p => {
    const key = p.type || 'General'
    if (!groups[key]) groups[key] = []
    groups[key].push(p)
  })
  return groups
})

const productsWithWarranty = computed(() => admin.inventory.filter(p => p.warranty_days > 0).length)
const productsNoWarranty   = computed(() => admin.inventory.filter(p => !p.warranty_days).length)

function formatDays(days) {
  if (days >= 365 && days % 365 === 0) return `${days / 365} year${days / 365 > 1 ? 's' : ''}`
  if (days >= 30  && days % 30  === 0) return `${days / 30} month${days / 30 > 1 ? 's' : ''}`
  return `${days} day${days !== 1 ? 's' : ''}`
}

function startEditWarranty(svc) {
  editingWarranty.value = svc.id
  editDays.value = svc.warranty_days || 0
}

async function saveWarranty(svc) {
  saving.value = true
  try {
    await admin.updateServiceDefinition(svc.id, { warranty_days: editDays.value })
    admin.toast('success', `Warranty updated: ${svc.name} → ${formatDays(editDays.value) || 'none'}`)
    editingWarranty.value = null
  } catch {
    admin.toast('error', 'Failed to save warranty')
  } finally {
    saving.value = false
  }
}

function getCategoryWarranty(group) {
  if (!group || !group.length) return 0
  const first = group[0].warranty_days || 0
  const allSame = group.every(p => (p.warranty_days || 0) === first)
  return allSame ? first : -1 // -1 means mixed
}

function startEditProductWarranty(cat, group) {
  editingProductWarranty.value = cat
  const w = getCategoryWarranty(group)
  editProductDays.value = w >= 0 ? w : 0
}

async function saveProductWarranty(cat, group) {
  saving.value = true
  try {
    const payloadItems = group.map(p => ({
      id: p.id,
      warranty_days: editProductDays.value
    }))
    await admin.batchUpdateInventory(payloadItems, true)
    admin.toast('success', `Warranty updated for all ${group.length} items in ${cat} → ${formatDays(editProductDays.value) || 'none'}`)
    editingProductWarranty.value = null
  } catch {
    admin.toast('error', 'Failed to save product warranty')
  } finally {
    saving.value = false
  }
}

function startEditTurnaround(svc) {
  editingTurnaround.value = svc.id
  editTurnaroundValue.value = svc.turnaround || 'Same day'
}

async function saveTurnaround(svc) {
  saving.value = true
  try {
    await admin.updateServiceDefinition(svc.id, { turnaround: editTurnaroundValue.value })
    admin.toast('success', `Turnaround updated: ${svc.name} → ${editTurnaroundValue.value}`)
    editingTurnaround.value = null
  } catch {
    admin.toast('error', 'Failed to save turnaround time')
  } finally {
    saving.value = false
  }
}
</script>
