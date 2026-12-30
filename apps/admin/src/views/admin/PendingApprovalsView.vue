<template>
  <div style="min-height:100vh;background:#F1F5F9;padding-bottom:80px;">

    <!-- Header -->
    <div style="min-min-height:56px;height:auto;flex-wrap:wrap;gap:10px;height:auto;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 16px;position:sticky;top:0;z-index:20;flex-wrap:wrap;gap:10px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:32px;height:32px;border-radius:9px;background:#FFFBEB;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <ClipboardCheck :size="16" style="color:#D97706;" />
        </div>
        <div>
          <div style="font-size:14px;font-weight:700;color:#0F172A;line-height:1.2;">Pending Approvals</div>
          <div style="font-size:11px;color:#94A3B8;font-weight:500;">Review and action required items</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <span v-if="totalPending > 0" style="background:#DC2626;color:#fff;font-size:11px;font-weight:800;padding:3px 9px;border-radius:99px;">{{ totalPending }} pending</span>
        <button @click="loadAll" :disabled="loading"
          style="background:#F1F5F9;border:1px solid #E2E8F0;border-radius:9px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer;color:#374151;display:flex;align-items:center;gap:5px;">
          <RefreshCw :size="12" :style="loading ? 'animation:spin 1s linear infinite;' : ''" /> Refresh
        </button>
      </div>
    </div>

    <!-- Tabs -->
    <div style="background:#fff;border-bottom:1px solid #E2E8F0;padding:0 16px;display:flex;gap:2px;overflow-x:auto;">
      <button v-for="t in tabs" :key="t.key" @click="activeTab = t.key"
        :style="'padding:12px 16px;font-size:13px;font-weight:700;border:none;background:none;cursor:pointer;border-bottom:2px solid;white-space:nowrap;display:flex;align-items:center;gap:6px;' + (activeTab === t.key ? 'color:#7C3AED;border-color:#7C3AED;' : 'color:#94A3B8;border-color:transparent;')">
        {{ t.label }}
        <span v-if="t.count > 0" :style="'font-size:10px;font-weight:800;padding:1px 6px;border-radius:99px;' + (activeTab === t.key ? 'background:#7C3AED;color:#fff;' : 'background:#E2E8F0;color:#64748B;')">{{ t.count }}</span>
      </button>
    </div>

    <div style="max-width:900px;margin:0 auto;padding:16px;display:flex;flex-direction:column;gap:12px;">

      <!-- Loading -->
      <div v-if="loading" style="text-align:center;padding:60px;color:#94A3B8;font-size:13px;font-weight:600;">Loading…</div>

      <!-- ── New Staff ─────────────────────────────────────────────── -->
      <template v-else-if="activeTab === 'staff'">
        <div v-if="pendingUsers.length === 0"
          style="background:#fff;border-radius:16px;border:1px solid #E2E8F0;padding:48px;display:flex;flex-direction:column;align-items:center;gap:10px;">
          <CheckCircle :size="32" style="color:#CBD5E1;display:block;" />
          <div style="font-size:13px;color:#94A3B8;font-weight:600;">No pending registrations</div>
        </div>
        <div v-for="u in pendingUsers" :key="u.id"
          style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:20px;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
            <div style="width:44px;height:44px;border-radius:50%;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:17px;flex-shrink:0;">
              {{ u.name?.[0]?.toUpperCase() }}
            </div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:14px;font-weight:700;color:#0F172A;">{{ u.name }}</div>
              <div style="font-size:12px;color:#64748B;margin-top:1px;">{{ u.email }}{{ u.phone ? ' · ' + u.phone : '' }}</div>
            </div>
            <div style="font-size:11px;color:#94A3B8;flex-shrink:0;">{{ fmtDate(u.created_at) }}</div>
          </div>

          <!-- Role + tech -->
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px;">
            <label style="font-size:12px;font-weight:600;color:#64748B;white-space:nowrap;">Assign role</label>
            <select v-model="approveRole[u.id]" @change="handleRoleSelect(u.id)"
              style="flex:1;min-width:160px;border:1px solid #E2E8F0;border-radius:9px;padding:8px 10px;font-size:13px;font-weight:600;outline:none;font-family:inherit;background:#fff;cursor:pointer;">
              <option value="admin">Admin</option>
              <option value="secretary">Secretary</option>
              <option value="content_creator">Content Creator</option>
              <optgroup label="Technician">
                <option value="senior">Senior Technician</option>
                <option value="junior">Junior Technician</option>
              </optgroup>
            </select>
            <label style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:#374151;cursor:pointer;white-space:nowrap;background:#F5F3FF;border:1px solid #DDD6FE;padding:7px 12px;border-radius:9px;">
              <input type="checkbox" v-model="approveTech[u.id]" style="width:14px;height:14px;accent-color:#7C3AED;" />
              Technician Access
            </label>
          </div>

          <div style="display:flex;gap:8px;">
            <button @click="rejectUser(u)" :disabled="actionId === u.id"
              style="flex:1;background:#F1F5F9;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:10px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;">
              <X :size="14" /> Reject
            </button>
            <button @click="approveUser(u)" :disabled="actionId === u.id"
              style="flex:1;background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:10px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;">
              <CheckCircle :size="14" /> Approve
            </button>
          </div>
        </div>
      </template>

      <!-- ── Edit Requests ─────────────────────────────────────────── -->
      <template v-else-if="activeTab === 'edit'">
        <div v-if="pendingEdits.length === 0"
          style="background:#fff;border-radius:16px;border:1px solid #E2E8F0;padding:48px;display:flex;flex-direction:column;align-items:center;gap:10px;">
          <CheckCircle :size="32" style="color:#CBD5E1;display:block;" />
          <div style="font-size:13px;color:#94A3B8;font-weight:600;">No pending edit requests</div>
        </div>
        <div v-for="r in pendingEdits" :key="r.id"
          style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:20px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:6px;">
                <code style="font-size:11px;font-weight:700;background:#F8FAFC;border:1px solid #E2E8F0;color:#6366F1;padding:2px 7px;border-radius:6px;">{{ r.order?.ticket_id }}</code>
                <span :style="reqTypeBadge(r.request_type || 'edit')">{{ reqTypeLabel(r.request_type || 'edit') }}</span>
                <span v-if="r.target_type" style="font-size:11px;font-weight:600;color:#64748B;background:#F1F5F9;padding:2px 7px;border-radius:6px;">{{ r.target_type }}</span>
              </div>
              <div style="font-size:13px;font-weight:700;color:#0F172A;">{{ r.requester?.name }}</div>
              <div style="font-size:11px;color:#94A3B8;margin-top:2px;">{{ fmtDate(r.created_at) }}</div>
            </div>
            <span :style="statusBadge(r.status)" style="flex-shrink:0;">{{ r.status }}</span>
          </div>
          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:9px;padding:10px 14px;font-size:13px;color:#374151;font-style:italic;margin-bottom:14px;">
            "{{ r.reason }}"
          </div>
          <div style="display:flex;gap:8px;">
            <button @click="rejectEdit(r)" :disabled="actionId === r.id"
              style="flex:1;background:#F1F5F9;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:10px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;">
              <X :size="14" /> Reject
            </button>
            <button @click="approveEdit(r)" :disabled="actionId === r.id"
              style="flex:1;background:#0F172A;color:#fff;border:none;border-radius:10px;padding:10px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;">
              <CheckCircle :size="14" /> Approve
            </button>
          </div>
        </div>
      </template>

      <!-- ── No-Part Justifications ─────────────────────────────────── -->
      <template v-else-if="activeTab === 'nopart'">
        <div v-if="pendingJusts.length === 0"
          style="background:#fff;border-radius:16px;border:1px solid #E2E8F0;padding:48px;display:flex;flex-direction:column;align-items:center;gap:10px;">
          <CheckCircle :size="32" style="color:#CBD5E1;display:block;" />
          <div style="font-size:13px;color:#94A3B8;font-weight:600;">No pending justifications</div>
        </div>
        <div v-for="j in pendingJusts" :key="j.id"
          style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:20px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:700;color:#0F172A;margin-bottom:2px;">{{ j.requester?.name }}</div>
              <div style="font-size:11px;color:#64748B;">Order item #{{ j.order_item_id }} · {{ fmtDate(j.created_at) }}</div>
            </div>
            <span :style="statusBadge(j.status)" style="flex-shrink:0;">{{ j.status }}</span>
          </div>
          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:9px;padding:10px 14px;font-size:13px;color:#374151;font-style:italic;margin-bottom:14px;">
            "{{ j.reason }}"
          </div>
          <div style="display:flex;gap:8px;">
            <button @click="rejectJust(j)" :disabled="actionId === j.id"
              style="flex:1;background:#F1F5F9;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:10px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;">
              <X :size="14" /> Reject
            </button>
            <button @click="approveJust(j)" :disabled="actionId === j.id"
              style="flex:1;background:#0F172A;color:#fff;border:none;border-radius:10px;padding:10px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;">
              <CheckCircle :size="14" /> Approve
            </button>
          </div>
        </div>
      </template>

      <!-- ── History ───────────────────────────────────────────────── -->
      <template v-else-if="activeTab === 'history'">

        <!-- Filters -->
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <div style="display:flex;gap:4px;flex-wrap:wrap;">
            <button v-for="f in TYPE_FILTERS" :key="f.value" @click="histTypeFilter = f.value"
              :style="'padding:6px 13px;border-radius:99px;font-size:12px;font-weight:700;cursor:pointer;border:1.5px solid;' + (histTypeFilter === f.value ? 'background:#7C3AED;border-color:#7C3AED;color:#fff;' : 'background:#fff;border-color:#E2E8F0;color:#64748B;')">
              {{ f.label }}
            </button>
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;margin-left:auto;">
            <button v-for="f in STATUS_FILTERS" :key="f.value" @click="histStatusFilter = f.value"
              :style="'padding:6px 13px;border-radius:99px;font-size:12px;font-weight:700;cursor:pointer;border:1.5px solid;' + (histStatusFilter === f.value ? 'background:#0F172A;border-color:#0F172A;color:#fff;' : 'background:#fff;border-color:#E2E8F0;color:#64748B;')">
              {{ f.label }}
            </button>
          </div>
        </div>

        <div v-if="historyRows.length === 0"
          style="background:#fff;border-radius:16px;border:1px solid #E2E8F0;padding:48px;display:flex;flex-direction:column;align-items:center;gap:10px;">
          <ClipboardCheck :size="32" style="color:#CBD5E1;display:block;" />
          <div style="font-size:13px;color:#94A3B8;font-weight:600;">No history found</div>
        </div>

        <div v-for="row in historyRows" :key="row._key"
          style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px 20px;display:flex;align-items:flex-start;gap:14px;">
          <!-- Type icon pill -->
          <div :style="`width:36px;height:36px;border-radius:10px;flex-shrink:0;display:flex;align-items:center;justify-content:center;${typeIconStyle(row._type)}`">
            <component :is="typeIcon(row._type)" :size="16" />
          </div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:4px;">
              <span style="font-size:12px;font-weight:700;color:#0F172A;">{{ row._label }}</span>
              <span v-if="row._ref" style="font-size:11px;font-weight:700;background:#F8FAFC;border:1px solid #E2E8F0;color:#6366F1;padding:1px 7px;border-radius:6px;">{{ row._ref }}</span>
            </div>
            <div style="font-size:12px;color:#64748B;margin-bottom:3px;">{{ row._by }}</div>
            <div v-if="row._note" style="font-size:12px;color:#94A3B8;font-style:italic;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">"{{ row._note }}"</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0;">
            <span :style="statusBadge(row._status)">{{ statusLabel(row._status) }}</span>
            <div style="font-size:11px;color:#94A3B8;">{{ fmtDate(row._date) }}</div>
          </div>
        </div>

      </template>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { useAdminStore } from '../../stores/adminStore'
import { ClipboardCheck, CheckCircle, X, RefreshCw, UserCheck, FileEdit, Wrench, AlertTriangle } from 'lucide-vue-next'
import http from '../../api/http'

const admin = useAdminStore()

const loading   = ref(false)
const actionId  = ref(null)
const activeTab = ref('staff')

// ── Data ────────────────────────────────────────────────────────────
const pendingUsers   = ref([])
const editRequests   = ref([])
const justifications = ref([])
const spoiltParts    = ref([])

// ── Pending subsets ─────────────────────────────────────────────────
const pendingEdits = computed(() => editRequests.value.filter(r => r.status === 'pending'))
const pendingJusts = computed(() => justifications.value.filter(j => j.status === 'pending'))

// ── Tabs ─────────────────────────────────────────────────────────────
const tabs = computed(() => [
  { key: 'staff',   label: 'New Staff',            count: pendingUsers.value.length },
  { key: 'edit',    label: 'Edit Requests',         count: pendingEdits.value.length },
  { key: 'nopart',  label: 'No-Part',               count: pendingJusts.value.length },
  { key: 'history', label: 'History',               count: 0 },
])

const totalPending = computed(() => tabs.value.slice(0, 3).reduce((a, t) => a + t.count, 0))

// ── Load ─────────────────────────────────────────────────────────────
async function loadAll() {
  loading.value = true
  try {
    const [users, edits, justs, spoilts] = await Promise.allSettled([
      http.get('/users'),
      http.get('/edit-requests'),
      http.get('/no-part-justifications'),
      http.get('/spoilt-parts?all=1'),
    ])
    if (users.status === 'fulfilled') {
      const list = (users.value.data.users ?? users.value.data).filter(u => u.status === 'pending')
      pendingUsers.value = list
      list.forEach(u => {
        if (!approveRole[u.id]) approveRole[u.id] = 'junior'
        if (approveTech[u.id] === undefined) approveTech[u.id] = true
      })
    }
    const toArr = (v) => (Array.isArray(v) ? v : Array.isArray(v?.data) ? v.data : [])
    if (edits.status === 'fulfilled')    editRequests.value   = toArr(edits.value.data)
    if (justs.status === 'fulfilled')    justifications.value = toArr(justs.value.data)
    if (spoilts.status === 'fulfilled')  spoiltParts.value    = toArr(spoilts.value.data)
  } finally {
    loading.value = false
  }
}

onMounted(loadAll)

// ── History ───────────────────────────────────────────────────────────
const TYPE_FILTERS   = [
  { value: 'all',    label: 'All' },
  { value: 'edit',   label: 'Edit Requests' },
  { value: 'nopart', label: 'No-Part' },
  { value: 'spoilt', label: 'Spoilt Parts' },
]
const STATUS_FILTERS = [
  { value: 'all',      label: 'All' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
]

const histTypeFilter   = ref('all')
const histStatusFilter = ref('all')

const historyRows = computed(() => {
  const rows = []

  // Edit requests (non-pending)
  if (histTypeFilter.value === 'all' || histTypeFilter.value === 'edit') {
    editRequests.value
      .filter(r => r.status !== 'pending')
      .forEach(r => rows.push({
        _key:    'edit-' + r.id,
        _type:   'edit',
        _label:  reqTypeLabel(r.request_type || 'edit'),
        _ref:    r.order?.ticket_id,
        _by:     r.requester?.name || '—',
        _note:   r.reason,
        _status: r.status,
        _date:   r.reviewed_at || r.created_at,
      }))
  }

  // No-part justifications (non-pending)
  if (histTypeFilter.value === 'all' || histTypeFilter.value === 'nopart') {
    justifications.value
      .filter(j => j.status !== 'pending')
      .forEach(j => rows.push({
        _key:    'just-' + j.id,
        _type:   'nopart',
        _label:  'No-Part Justification',
        _ref:    null,
        _by:     j.requester?.name || '—',
        _note:   j.reason,
        _status: j.status,
        _date:   j.updated_at || j.created_at,
      }))
  }

  // Spoilt parts (reviewed)
  if (histTypeFilter.value === 'all' || histTypeFilter.value === 'spoilt') {
    spoiltParts.value
      .filter(s => s.status !== 'pending_review')
      .forEach(s => rows.push({
        _key:    'spoilt-' + s.id,
        _type:   'spoilt',
        _label:  spoiltTypeLabel(s.type),
        _ref:    s.order?.ticket_id,
        _by:     s.reporter?.name || '—',
        _note:   (s.part_name || s.spoilt_inventory?.name || 'Unknown part') + ' · qty ' + s.quantity,
        _status: s.responsibility === 'technician' ? 'technician_fault' : 'company_absorbed',
        _date:   s.reviewed_at || s.created_at,
      }))
  }

  // Status filter
  const sf = histStatusFilter.value
  const filtered = sf === 'all' ? rows : rows.filter(r => {
    if (sf === 'approved') return ['approved', 'reviewed', 'company_absorbed'].includes(r._status)
    if (sf === 'rejected') return ['rejected', 'technician_fault'].includes(r._status)
    return true
  })

  return filtered.sort((a, b) => new Date(b._date) - new Date(a._date))
})

// ── Approve role defaults per user ────────────────────────────────────
const approveRole = reactive({})
const approveTech = reactive({})

function handleRoleSelect(userId) {
  const role = approveRole[userId]
  if (role === 'senior' || role === 'junior' || role === 'technician') {
    approveTech[userId] = true
  } else {
    approveTech[userId] = false
  }
}

// ── Staff actions ─────────────────────────────────────────────────────
async function approveUser(u) {
  actionId.value = u.id
  try {
    const isTech = approveTech[u.id] !== undefined
      ? approveTech[u.id]
      : (approveRole[u.id] === 'senior' || approveRole[u.id] === 'junior' || approveRole[u.id] === 'technician')

    await http.post(`/users/${u.id}/approve`, {
      role: approveRole[u.id] || 'junior',
      is_technician: isTech,
    })
    admin.toast('success', `${u.name} approved`)
    await Promise.all([admin.fetchUsers(), admin.fetchTechnicians(), loadAll()])
  } catch (e) {
    admin.toast('error', e.response?.data?.message || 'Failed to approve')
  } finally {
    actionId.value = null
  }
}

async function rejectUser(u) {
  actionId.value = u.id
  try {
    await http.delete(`/users/${u.id}`)
    admin.toast('success', `${u.name} rejected and removed`)
    await Promise.all([admin.fetchUsers(), loadAll()])
  } catch (e) {
    admin.toast('error', e.response?.data?.message || 'Failed to reject')
  } finally {
    actionId.value = null
  }
}

// ── Edit request actions ──────────────────────────────────────────────
async function approveEdit(r) {
  actionId.value = r.id
  try {
    await http.patch(`/edit-requests/${r.id}/approve`)
    admin.toast('success', 'Request approved')
    await loadAll()
  } catch (e) {
    admin.toast('error', e.response?.data?.message || 'Failed')
  } finally {
    actionId.value = null
  }
}

async function rejectEdit(r) {
  actionId.value = r.id
  try {
    await http.patch(`/edit-requests/${r.id}/reject`)
    admin.toast('success', 'Request rejected')
    await loadAll()
  } catch (e) {
    admin.toast('error', e.response?.data?.message || 'Failed')
  } finally {
    actionId.value = null
  }
}

// ── No-part justification actions ────────────────────────────────────
async function approveJust(j) {
  actionId.value = j.id
  try {
    await http.patch(`/no-part-justifications/${j.id}/approve`)
    admin.toast('success', 'Justification approved')
    await loadAll()
  } catch (e) {
    admin.toast('error', e.response?.data?.message || 'Failed')
  } finally {
    actionId.value = null
  }
}

async function rejectJust(j) {
  actionId.value = j.id
  try {
    await http.patch(`/no-part-justifications/${j.id}/reject`)
    admin.toast('success', 'Justification rejected')
    await loadAll()
  } catch (e) {
    admin.toast('error', e.response?.data?.message || 'Failed')
  } finally {
    actionId.value = null
  }
}

// ── Helpers ───────────────────────────────────────────────────────────
function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
}

function statusLabel(s) {
  if (s === 'approved')         return 'Approved'
  if (s === 'rejected')         return 'Rejected'
  if (s === 'reviewed')         return 'Reviewed'
  if (s === 'company_absorbed') return 'Company Absorbed'
  if (s === 'technician_fault') return 'Tech Fault'
  if (s === 'pending' || s === 'pending_review') return 'Pending'
  return s
}

function statusBadge(s) {
  const base = 'font-size:10px;font-weight:700;padding:3px 9px;border-radius:99px;white-space:nowrap;flex-shrink:0;'
  if (s === 'pending' || s === 'pending_review') return base + 'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A;'
  if (s === 'approved' || s === 'reviewed' || s === 'company_absorbed') return base + 'background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0;'
  if (s === 'rejected' || s === 'technician_fault') return base + 'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;'
  return base + 'background:#F1F5F9;color:#64748B;border:1px solid #E2E8F0;'
}

function reqTypeLabel(t) {
  return t === 'void' ? 'Void Request' : 'Edit Request'
}

function reqTypeBadge(t) {
  const base = 'font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;'
  return t === 'void'
    ? base + 'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;'
    : base + 'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE;'
}

function spoiltTypeLabel(t) {
  return t === 'shop_part' ? 'Shop Part' : t === 'customer_part' ? 'Customer Part' : 'Factory Defect'
}

function typeIcon(t) {
  if (t === 'edit')   return FileEdit
  if (t === 'nopart') return Wrench
  if (t === 'spoilt') return AlertTriangle
  return UserCheck
}

function typeIconStyle(t) {
  if (t === 'edit')   return 'background:#EFF6FF;color:#1D4ED8;'
  if (t === 'nopart') return 'background:#F5F3FF;color:#7C3AED;'
  if (t === 'spoilt') return 'background:#FEF2F2;color:#DC2626;'
  return 'background:#F0FDF4;color:#16A34A;'
}
</script>

<style scoped>
@keyframes spin { to { transform: rotate(360deg); } }
</style>
