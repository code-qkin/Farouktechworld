<template>
  <div style="min-height:100vh;background:#F1F5F9;font-family:'Inter',system-ui,sans-serif;padding-bottom:60px">

    <!-- Header -->
    <header style="min-min-height:56px;height:auto;flex-wrap:wrap;gap:10px;height:auto;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 16px;position:sticky;top:0;z-index:20;flex-wrap:wrap;gap:10px">
      <div style="display:flex;align-items:center;gap:10px">
        <button @click="$router.back()"
          style="background:#F1F5F9;border:none;border-radius:10px;padding:8px;color:#475569;cursor:pointer;display:flex;align-items:center;justify-content:center">
          <ArrowLeft :size="18" />
        </button>
        <div style="width:34px;height:34px;border-radius:10px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;flex-shrink:0">
          <ClipboardList :size="16" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:700;color:#0F172A">Activity Log</div>
          <div style="font-size:11px;color:#94A3B8">All actions across the system</div>
        </div>
      </div>
      <button @click="load" :disabled="loading"
        style="background:#F1F5F9;color:#475569;border:none;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
        <RefreshCw :size="14" :style="loading ? 'animation:spin 1s linear infinite' : ''" /> Refresh
      </button>
    </header>

    <div style="max-width:1100px;margin:0 auto;padding:16px">

      <!-- Filters -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:16px;margin-bottom:16px;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end">
        <div style="flex:1;min-width:140px">
          <label style="font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">Ticket ID</label>
          <input v-model="filters.ticket_id" placeholder="FTW-..." @keyup.enter="load"
            style="width:100%;border:1px solid #E2E8F0;border-radius:9px;padding:8px 12px;font-size:13px;font-family:'JetBrains Mono',monospace;font-weight:600;outline:none;box-sizing:border-box" />
        </div>
        <div style="flex:1;min-width:140px">
          <label style="font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">Action</label>
          <select v-model="filters.action" @change="load"
            style="width:100%;border:1px solid #E2E8F0;border-radius:9px;padding:8px 12px;font-size:13px;font-weight:600;color:#374151;outline:none;background:#fff;box-sizing:border-box">
            <option value="">All Actions</option>
            <option value="order.created">Order Created</option>
            <option value="order.edited">Order Edited</option>
            <option value="order.full_edit">Order Full Edit</option>
            <option value="payment.added">Payment Added</option>
            <option value="service.voided">Service Voided</option>
            <option value="service.returned">Service Returned</option>
            <option value="item.voided">Device Voided</option>
            <option value="item.returned">Item Returned</option>
            <option value="part.logged">Part Logged</option>
          </select>
        </div>
        <div style="flex:1;min-width:130px">
          <label style="font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">From</label>
          <input v-model="filters.from" type="date" @change="load"
            style="width:100%;border:1px solid #E2E8F0;border-radius:9px;padding:8px 12px;font-size:13px;font-weight:600;outline:none;box-sizing:border-box" />
        </div>
        <div style="flex:1;min-width:130px">
          <label style="font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">To</label>
          <input v-model="filters.to" type="date" @change="load"
            style="width:100%;border:1px solid #E2E8F0;border-radius:9px;padding:8px 12px;font-size:13px;font-weight:600;outline:none;box-sizing:border-box" />
        </div>
        <button @click="load"
          style="background:#7C3AED;color:#fff;border:none;border-radius:9px;padding:9px 18px;font-size:13px;font-weight:700;cursor:pointer">
          Search
        </button>
        <button @click="clearFilters"
          style="background:#F1F5F9;color:#64748B;border:none;border-radius:9px;padding:9px 14px;font-size:13px;font-weight:600;cursor:pointer">
          Clear
        </button>
      </div>

      <!-- Stats bar -->
      <div style="display:flex;gap:12px;margin-bottom:20px;flex-wrap:wrap">
        <div v-for="s in stats" :key="s.label"
          style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:12px;padding:12px 18px;display:flex;align-items:center;gap:10px;flex:1;min-width:130px">
          <div :style="`width:32px;height:32px;border-radius:9px;background:${s.bg};color:${s.color};display:flex;align-items:center;justify-content:center;flex-shrink:0`">
            <component :is="s.icon" :size="15" />
          </div>
          <div>
            <div style="font-size:18px;font-weight:800;color:#0F172A">{{ s.count }}</div>
            <div style="font-size:11px;color:#94A3B8;font-weight:500">{{ s.label }}</div>
          </div>
        </div>
      </div>

      <!-- Log table -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;overflow-x:auto">
        <div style="min-width:650px">

          <!-- Loading -->
          <div v-if="loading" style="padding:48px;text-align:center;color:#94A3B8;font-size:14px">Loading…</div>

          <!-- Empty -->
          <div v-else-if="!logs.length" style="padding:48px;text-align:center;color:#94A3B8;font-size:14px">No activity found.</div>

          <!-- Rows -->
          <template v-else>
            <div style="display:grid;grid-template-columns:160px 1fr 120px 160px;padding:10px 18px;background:#F8FAFC;font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;border-bottom:1px solid #F1F5F9">
              <div>Action</div>
              <div>Description</div>
              <div>By</div>
              <div>Time</div>
            </div>

          <div v-for="log in logs" :key="log.id"
            style="display:grid;grid-template-columns:160px 1fr 120px 160px;padding:12px 18px;border-bottom:1px solid #F1F5F9;align-items:start"
            :style="{ background: log.id % 2 === 0 ? '#fff' : '#FAFAFA' }">

            <!-- Action badge -->
            <div>
              <span :style="actionBadge(log.action)" style="font-size:11px;font-weight:700;padding:3px 9px;border-radius:6px;display:inline-block">
                {{ actionLabel(log.action) }}
              </span>
              <div v-if="log.ticket_id" style="margin-top:5px">
                <router-link :to="'/admin/orders/' + log.ticket_id"
                  style="font-size:10px;font-family:'JetBrains Mono',monospace;color:#7C3AED;font-weight:600;text-decoration:none">
                  {{ log.ticket_id }}
                </router-link>
              </div>
            </div>

            <!-- Description + meta -->
            <div>
              <div style="font-size:13px;font-weight:500;color:#1E293B;line-height:1.5">{{ log.description }}</div>

              <!-- Simple meta chips (skip the structured `changes` key, rendered separately below) -->
              <div v-if="simpleMeta(log.meta)" style="margin-top:4px;display:flex;flex-wrap:wrap;gap:5px">
                <span v-for="(val, key) in simpleMeta(log.meta)" :key="key"
                  style="font-size:10px;background:#F1F5F9;color:#64748B;padding:2px 7px;border-radius:5px;font-weight:600">
                  {{ key }}: {{ val }}
                </span>
              </div>

              <!-- Old → New change dropdown -->
              <template v-if="log.meta && log.meta.changes && log.meta.changes.length">
                <button @click="toggleChanges(log.id)"
                  style="margin-top:6px;display:inline-flex;align-items:center;gap:4px;background:#F5F3FF;color:#6D28D9;border:1px solid #DDD6FE;border-radius:6px;padding:3px 9px;font-size:10.5px;font-weight:700;cursor:pointer">
                  <ChevronDown :size="12" :style="expandedChanges.has(log.id) ? 'transform:rotate(180deg);transition:.2s' : 'transition:.2s'" />
                  {{ expandedChanges.has(log.id) ? 'Hide changes' : `View ${log.meta.changes.length} change${log.meta.changes.length > 1 ? 's' : ''}` }}
                </button>

                <div v-if="expandedChanges.has(log.id)" style="margin-top:6px;border:1px solid #EDE9FE;border-radius:8px;overflow:hidden">
                  <div v-for="(chg, i) in log.meta.changes" :key="i"
                    style="padding:7px 10px;border-bottom:1px solid #F5F3FF;background:#FCFBFF"
                    :style="{ borderBottom: i === log.meta.changes.length - 1 ? 'none' : '1px solid #F5F3FF' }">
                    <div style="font-size:10.5px;font-weight:700;color:#7C3AED;margin-bottom:3px">{{ chg.label }}</div>
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                      <span style="font-size:11px;font-weight:600;color:#B91C1C;background:#FEF2F2;border:1px solid #FECACA;padding:2px 7px;border-radius:5px;text-decoration:line-through">{{ chg.old === '' ? '(empty)' : chg.old }}</span>
                      <span style="font-size:11px;color:#94A3B8">→</span>
                      <span style="font-size:11px;font-weight:600;color:#15803D;background:#F0FDF4;border:1px solid #BBF7D0;padding:2px 7px;border-radius:5px">{{ chg.new === '' ? '(empty)' : chg.new }}</span>
                    </div>
                  </div>
                </div>
              </template>
            </div>


            <!-- User -->
            <div>
              <div style="font-size:12px;font-weight:600;color:#374151">{{ log.user?.name || '—' }}</div>
              <div style="font-size:11px;color:#94A3B8;text-transform:capitalize">{{ log.user?.role || '' }}</div>
            </div>

            <!-- Time -->
            <div style="font-size:12px;color:#64748B;font-weight:500">
              {{ formatDate(log.created_at) }}
            </div>
          </div>
        </template>
        </div>
      </div>

      <!-- ── PAGINATION BAR ────────────────────────────────────────────────── -->
      <div v-if="meta.total > 0" style="margin-top:16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:14px;padding:12px 16px">
        <div style="font-size:12px;color:#64748B;font-weight:600">
          Showing <span style="color:#0F172A;font-weight:800">{{ ((meta.current_page - 1) * meta.per_page) + 1 }}</span>
          to <span style="color:#0F172A;font-weight:800">{{ Math.min(meta.current_page * meta.per_page, meta.total) }}</span>
          of <span style="color:#0F172A;font-weight:800">{{ meta.total.toLocaleString() }}</span> entries
        </div>

        <div style="display:flex;align-items:center;gap:12px">
          <!-- Per Page selector -->
          <div style="display:flex;align-items:center;gap:6px">
            <span style="font-size:12px;color:#64748B;font-weight:600">Show:</span>
            <select v-model="perPage" @change="load(1)" style="border:1px solid #E2E8F0;border-radius:8px;padding:5px 8px;font-size:12px;font-weight:700;color:#0F172A;outline:none;background:#fff;cursor:pointer">
              <option :value="15">15</option>
              <option :value="30">30</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
            </select>
          </div>

          <!-- Page controls -->
          <div style="display:flex;align-items:center;gap:6px">
            <button @click="load(meta.current_page - 1)" :disabled="meta.current_page <= 1 || loading"
              style="padding:6px 10px;border:1px solid #E2E8F0;border-radius:8px;background:#fff;font-size:12px;font-weight:600;color:#374151;cursor:pointer;display:flex;align-items:center;gap:4px"
              :style="meta.current_page <= 1 ? 'opacity:0.4;cursor:not-allowed' : ''">
              <ChevronLeft :size="14" /> Prev
            </button>

            <span style="font-size:12px;font-weight:700;color:#374151;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:5px 12px">
              {{ meta.current_page }} / {{ meta.last_page }}
            </span>

            <button @click="load(meta.current_page + 1)" :disabled="meta.current_page >= meta.last_page || loading"
              style="padding:6px 10px;border:1px solid #E2E8F0;border-radius:8px;background:#fff;font-size:12px;font-weight:600;color:#374151;cursor:pointer;display:flex;align-items:center;gap:4px"
              :style="meta.current_page >= meta.last_page ? 'opacity:0.4;cursor:not-allowed' : ''">
              Next <ChevronRight :size="14" />
            </button>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
@keyframes spin { to { transform: rotate(360deg) } }
</style>

<script setup>
import { watch,  ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminStore } from '../../stores/adminStore'
import { ArrowLeft, ClipboardList, RefreshCw, CreditCard, Pencil, XCircle, RotateCcw, Package, Plus, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-vue-next'

const admin = useAdminStore()
const route = useRoute()
const router = useRouter()

const loading = ref(false)
const logs    = ref([])
const perPage = ref(30)
const meta    = ref({ current_page: Number(route.query.page) || 1, last_page: 1, total: 0, per_page: 30 })




// Tracks which log rows have their old→new change list expanded
const expandedChanges = ref(new Set())
function toggleChanges(id) {
  const s = new Set(expandedChanges.value)
  s.has(id) ? s.delete(id) : s.add(id)
  expandedChanges.value = s
}

// Returns meta chips excluding internal keys and the structured `changes` array
const HIDDEN_META_KEYS = new Set(['changes', 'entity_type', 'entity_id', 'ticket_id'])
function simpleMeta(m) {
  if (!m || typeof m !== 'object') return null
  const entries = Object.entries(m).filter(([k, v]) => !HIDDEN_META_KEYS.has(k) && v !== null && v !== undefined && v !== '')
  return entries.length ? Object.fromEntries(entries) : null
}


const filters = reactive({ ticket_id: '', action: '', from: '', to: '' })


watch(() => meta.value.current_page, (newPage) => {
  router.replace({
    query: {
      ...route.query,
      page: newPage > 1 ? newPage : undefined
    }
  })
}, { deep: true })

async function load(page = 1) {
  loading.value = true
  const params = {
    page,
    per_page: perPage.value,
  }
  if (filters.ticket_id) params.ticket_id = filters.ticket_id.trim()
  if (filters.action)    params.action = filters.action
  if (filters.from)      params.from = filters.from
  if (filters.to)        params.to = filters.to

  const res = await admin.fetchActivityLogs(params)
  
  if (res && res.data) {
    logs.value = res.data
    meta.value = {
      current_page: res.current_page || 1,
      last_page:    res.last_page || 1,
      total:        res.total || 0,
      per_page:     res.per_page || perPage.value,
    }
  } else {
    logs.value = Array.isArray(res) ? res : []
    meta.value = { current_page: 1, last_page: 1, total: logs.value.length, per_page: perPage.value }
  }
  loading.value = false
}

function clearFilters() {
  filters.ticket_id = ''
  filters.action = ''
  filters.from = ''
  filters.to = ''
  load()
}




onMounted(load)

// Stats derived from current log list (supports both v2 lowercase and legacy v1 uppercase actions)
const stats = computed(() => {
  const act = (l) => String(l.action || '').toLowerCase()
  return [
    { label: 'Edits',      count: logs.value.filter(l => act(l).includes('edit') || act(l).includes('update')).length, bg: '#F5F3FF', color: '#7C3AED', icon: Pencil },
    { label: 'Payments',   count: logs.value.filter(l => act(l).includes('payment') && !act(l).includes('delete') && !act(l).includes('reset')).length, bg: '#F0FDF4', color: '#15803D', icon: CreditCard },
    { label: 'Voids',      count: logs.value.filter(l => act(l).includes('void')).length,    bg: '#FEF2F2', color: '#DC2626', icon: XCircle },
    { label: 'Returns',    count: logs.value.filter(l => act(l).includes('return')).length,  bg: '#EFF6FF', color: '#1D4ED8', icon: RotateCcw },
    { label: 'Parts',      count: logs.value.filter(l => act(l).includes('part')).length,    bg: '#FFFBEB', color: '#B45309', icon: Package },
    { label: 'New Orders', count: logs.value.filter(l => act(l).includes('order') && act(l).includes('create')).length, bg: '#F0FDF4', color: '#15803D', icon: Plus },
  ]
})

const ACTION_MAP = {
  'order.created':   { label: 'Order Created',    bg: '#F0FDF4', color: '#15803D', border: '#BBF7D0' },
  'order.edited':    { label: 'Order Edited',     bg: '#F5F3FF', color: '#6D28D9', border: '#DDD6FE' },
  'order.full_edit': { label: 'Full Edit',        bg: '#F5F3FF', color: '#6D28D9', border: '#DDD6FE' },
  'payment.added':   { label: 'Payment',          bg: '#F0FDF4', color: '#15803D', border: '#BBF7D0' },
  'service.voided':  { label: 'Svc Voided',       bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' },
  'service.returned':{ label: 'Svc Returned',     bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' },
  'item.voided':     { label: 'Device Voided',    bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' },
  'item.returned':   { label: 'Item Returned',    bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' },
  'part.logged':     { label: 'Part Logged',      bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' },
}

function actionBadge(action) {
  const m = ACTION_MAP[action] || { bg: '#F1F5F9', color: '#64748B', border: '#E2E8F0' }
  return `background:${m.bg};color:${m.color};border:1px solid ${m.border}`
}

function actionLabel(action) {
  return ACTION_MAP[action]?.label || action
}

function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' })
    + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}
</script>
