<template>
  <div style="min-height:100vh;background:#F1F5F9;padding-bottom:80px;">

    <!-- Sticky Header -->
    <div style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20;">
      <div style="display:flex;align-items:center;gap:12px;">
        <button @click="goBack" style="width:32px;height:32px;border-radius:9px;background:#F8FAFC;border:1px solid #E2E8F0;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#374151;">
          <ArrowLeft :size="16" />
        </button>
        <template v-if="member">
          <div :style="`width:34px;height:34px;border-radius:50%;background:${member.av[0]};color:${member.av[1]};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;flex-shrink:0;`">
            {{ member.name?.[0]?.toUpperCase() }}
          </div>
          <div>
            <div style="font-size:14px;font-weight:700;color:#0F172A;line-height:1.2;">{{ member.name }}</div>
            <div style="font-size:11px;color:#94A3B8;">{{ roleLabel(member.role) }}</div>
          </div>
        </template>
        <span v-else style="font-size:13px;font-weight:600;color:#94A3B8;">Staff not found</span>
      </div>
      <!-- Status badge -->
      <span v-if="member" :style="`font-size:11px;font-weight:700;padding:4px 10px;border-radius:99px;${member.active ? 'background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0;' : 'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;'}`">
        {{ member.active ? 'Active' : 'Suspended' }}
      </span>
    </div>

    <div v-if="!member" style="padding:80px;text-align:center;color:#94A3B8;font-size:14px;font-weight:600;">
      Staff member not found.
    </div>

    <div v-else style="max-width:860px;margin:0 auto;padding:24px;display:flex;flex-direction:column;gap:16px;">

      <!-- Profile hero -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:18px;padding:24px;display:flex;align-items:center;gap:20px;flex-wrap:wrap;">
        <div :style="`width:72px;height:72px;border-radius:50%;background:${member.av[0]};color:${member.av[1]};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:28px;flex-shrink:0;`">
          {{ member.name?.[0]?.toUpperCase() }}
        </div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:20px;font-weight:900;color:#0F172A;letter-spacing:-0.01em;">{{ member.name }}</div>
          <div style="display:flex;align-items:center;gap:8px;margin-top:6px;flex-wrap:wrap;">
            <span :style="roleBadge(member.role)">{{ roleLabel(member.role) }}</span>
            <span v-if="member.is_technician" style="background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0;font-size:11px;font-weight:700;padding:3px 8px;border-radius:99px;">Technician</span>
            <span style="font-size:12px;color:#94A3B8;">{{ member.email }}</span>
          </div>
        </div>
        <div v-if="member.role !== 'ceo'" style="display:flex;gap:8px;flex-wrap:wrap;">
          <button @click="toggleStatus" :disabled="statusSaving"
            :style="`padding:8px 16px;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;border:none;${member.active ? 'background:#FEF2F2;color:#DC2626;' : 'background:#F0FDF4;color:#16A34A;'}`">
            {{ statusSaving ? 'Saving…' : member.active ? 'Suspend' : 'Activate' }}
          </button>
        </div>
      </div>

      <!-- Stats row -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;">
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:14px;padding:16px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Jobs This Month</div>
          <div style="font-size:28px;font-weight:900;color:#0F172A;margin-top:6px;letter-spacing:-0.02em;">{{ jobsThisMonth }}</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:14px;padding:16px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Total Jobs</div>
          <div style="font-size:28px;font-weight:900;color:#7C3AED;margin-top:6px;letter-spacing:-0.02em;">{{ jobsTotal }}</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:14px;padding:16px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">In Progress</div>
          <div style="font-size:28px;font-weight:900;color:#D97706;margin-top:6px;letter-spacing:-0.02em;">{{ jobsInProgress }}</div>
        </div>
      </div>

      <!-- Details + Edit -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:20px;">
        <div style="font-size:13px;font-weight:800;color:#0F172A;margin-bottom:16px;">Profile Details</div>

        <div style="display:flex;flex-direction:column;gap:0;">

          <!-- Phone -->
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid #F1F5F9;gap:12px;">
            <div style="display:flex;align-items:center;gap:8px;min-width:90px;">
              <Phone :size="13" style="color:#94A3B8;" />
              <span style="font-size:13px;font-weight:600;color:#64748B;">Phone</span>
            </div>
            <span style="font-size:13px;font-weight:600;color:#0F172A;">{{ member.phone || '—' }}</span>
          </div>

          <!-- Email -->
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid #F1F5F9;gap:12px;">
            <div style="display:flex;align-items:center;gap:8px;min-width:90px;">
              <Mail :size="13" style="color:#94A3B8;" />
              <span style="font-size:13px;font-weight:600;color:#64748B;">Email</span>
            </div>
            <span style="font-size:13px;font-weight:600;color:#0F172A;">{{ member.email || '—' }}</span>
          </div>

          <!-- Role -->
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid #F1F5F9;gap:12px;">
            <div style="display:flex;align-items:center;gap:8px;min-width:90px;flex-shrink:0;">
              <Briefcase :size="13" style="color:#94A3B8;" />
              <span style="font-size:13px;font-weight:600;color:#64748B;">Role</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <template v-if="canEditRole">
                <select v-model="editRole"
                  style="border:1px solid #E2E8F0;border-radius:8px;padding:6px 10px;font-size:13px;font-weight:600;color:#0F172A;outline:none;font-family:inherit;background:#fff;cursor:pointer;">
                  <template v-if="admin.roles.length">
                    <option v-for="r in admin.roles" :key="r.slug" :value="r.slug">{{ r.name }}</option>
                  </template>
                  <template v-else>
                    <option value="admin">Admin</option>
                    <option value="secretary">Secretary</option>
                    <option value="content_creator">Content Creator</option>
                    <optgroup label="Technician">
                      <option value="senior">Senior Technician</option>
                      <option value="junior">Junior Technician</option>
                      <option value="technician">Technician</option>
                    </optgroup>
                  </template>
                </select>
                <button v-if="editRole !== member.role" @click="saveRole" :disabled="roleSaving"
                  style="background:#7C3AED;color:#fff;border:none;border-radius:8px;padding:6px 14px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;">
                  {{ roleSaving ? 'Saving…' : 'Save' }}
                </button>
              </template>
              <span v-else :style="roleBadge(member.role)">{{ roleLabel(member.role) }}</span>
            </div>
          </div>

          <!-- Technician toggle -->
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid #F1F5F9;gap:12px;">
            <div style="display:flex;align-items:center;gap:8px;min-width:90px;">
              <Wrench :size="13" style="color:#94A3B8;" />
              <span style="font-size:13px;font-weight:600;color:#64748B;">Technician</span>
            </div>
            <button @click="toggleTechFlag" :disabled="techFlagSaving"
              :style="`position:relative;width:44px;height:24px;border-radius:99px;border:none;cursor:pointer;transition:background .2s;${member.is_technician ? 'background:#7C3AED;' : 'background:#CBD5E1;'}`">
              <span :style="`position:absolute;top:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:left .2s;${member.is_technician ? 'left:23px;' : 'left:3px;'}`"></span>
            </button>
          </div>

          <!-- Joined -->
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 0;gap:12px;">
            <div style="display:flex;align-items:center;gap:8px;min-width:90px;">
              <Calendar :size="13" style="color:#94A3B8;" />
              <span style="font-size:13px;font-weight:600;color:#64748B;">Joined</span>
            </div>
            <span style="font-size:13px;font-weight:600;color:#0F172A;">{{ member.joined }}</span>
          </div>

        </div>
      </div>

      <!-- Recent jobs -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:20px;">
        <div style="font-size:13px;font-weight:800;color:#0F172A;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;">
          <span>Recent Completed Jobs</span>
          <span v-if="jobsTotalCount > 0" style="font-size:11px;color:#64748B;font-weight:600">({{ jobsTotalCount }} total)</span>
        </div>

        <!-- Skeleton Loader -->
        <div v-if="jobsLoading" style="display:flex;flex-direction:column;gap:12px;padding:8px 0;">
          <div v-for="s in 4" :key="s" style="height:36px;background:#F1F5F9;border-radius:8px;animation:pulse 1.5s infinite"></div>
        </div>

        <div v-else-if="recentJobs.length === 0" style="text-align:center;padding:24px;color:#94A3B8;font-size:13px;font-weight:500;">
          No completed jobs yet.
        </div>

        <div v-else style="display:flex;flex-direction:column;gap:0;">
          <div v-for="j in recentJobs" :key="j.svcId"
            style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #F1F5F9;cursor:pointer;"
            @click="router.push('/admin/orders/' + j.ticketId)"
          >
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:700;color:#0F172A;">{{ j.serviceName }}</div>
              <div style="font-size:11px;color:#94A3B8;margin-top:2px;">{{ j.ticketId }} · {{ j.device }}</div>
            </div>
            <span style="font-size:11px;font-weight:700;background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0;padding:3px 8px;border-radius:99px;white-space:nowrap;flex-shrink:0;">
              {{ j.status }}
            </span>
          </div>

          <!-- Pagination Bar for Worker Stat -->
          <div v-if="jobsLastPage > 1" style="margin-top:14px;padding-top:12px;border-top:1px solid #F1F5F9;display:flex;align-items:center;justify-content:space-between;">
            <button @click="fetchUserJobs(jobsPage - 1)" :disabled="jobsPage === 1 || jobsLoading" style="padding:4px 10px;border:1px solid #E2E8F0;border-radius:6px;background:#fff;font-size:11px;font-weight:700;cursor:pointer" :style="jobsPage === 1 ? 'opacity:0.4' : ''">Prev</button>
            <span style="font-size:11px;color:#64748B;font-weight:600">Page {{ jobsPage }} of {{ jobsLastPage }}</span>
            <button @click="fetchUserJobs(jobsPage + 1)" :disabled="jobsPage === jobsLastPage || jobsLoading" style="padding:4px 10px;border:1px solid #E2E8F0;border-radius:6px;background:#fff;font-size:11px;font-weight:700;cursor:pointer" :style="jobsPage === jobsLastPage ? 'opacity:0.4' : ''">Next</button>
          </div>
        </div>
      </div>

    </div>

  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminStore } from '../../stores/adminStore'
import { useAuthStore } from '../../stores/authStore'
import { ArrowLeft, Phone, Mail, Briefcase, Wrench, Calendar } from 'lucide-vue-next'
import http from '../../api/http'

const route  = useRoute()
const router = useRouter()
const admin  = useAdminStore()
const auth   = useAuthStore()

function goBack() {
  if (window.history.state && window.history.state.back) {
    router.back()
  } else {
    router.push('/admin/users')
  }
}

const id = String(route.params.id || '')
const member  = computed(() => admin.staff.find(s => String(s.id) === id))

// ── Role edit ──────────────────────────────────────────────────────
const editRole   = ref(member.value?.role || 'technician')
const roleSaving = ref(false)
watch(member, m => { if (m) editRole.value = m.role }, { immediate: true })

// CEO can change anyone (except CEO targets); admin can too — but nobody can change their own role or a CEO's role
const canEditRole = computed(() => {
  if (!member.value) return false
  if (member.value.role === 'ceo') return false          // target is CEO — locked
  if (member.value.id === auth.user?.id) return false   // can't change own role
  return ['admin', 'ceo'].includes(auth.role)            // only admin/ceo can edit
})

async function saveRole() {
  roleSaving.value = true
  try {
    await http.patch(`/users/${id}`, { role: editRole.value })
    await admin.fetchUsers()
    admin.toast('success', 'Role updated')
  } catch {
    admin.toast('error', 'Failed to update role')
  } finally {
    roleSaving.value = false
  }
}

// ── Status toggle ──────────────────────────────────────────────────
const statusSaving = ref(false)
async function toggleStatus() {
  statusSaving.value = true
  try {
    const newStatus = member.value.active ? 'suspended' : 'active'
    await http.patch(`/users/${id}`, { status: newStatus })
    await admin.fetchUsers()
    admin.toast('success', `${member.value.name} ${newStatus === 'active' ? 'activated' : 'suspended'}`)
  } catch {
    admin.toast('error', 'Failed to update status')
  } finally {
    statusSaving.value = false
  }
}

// ── Technician flag toggle ─────────────────────────────────────────
const techFlagSaving = ref(false)
async function toggleTechFlag() {
  techFlagSaving.value = true
  try {
    await http.patch(`/users/${id}`, { is_technician: !member.value.is_technician })
    await admin.fetchUsers()
    await admin.fetchTechnicians()
    if (String(id) === String(auth.user?.id)) await auth.init()
  } catch {
    admin.toast('error', 'Failed to update technician flag')
  } finally {
    techFlagSaving.value = false
  }
}

// ── Jobs stats from API ─────────────────────────────────────────────
const userJobs       = ref([])
const jobsPage       = ref(Number(route.query.page) || 1)
const jobsLastPage   = ref(1)
const jobsTotalCount = ref(0)
const jobStats       = ref({
  total_jobs: 0,
  completed_jobs: 0,
  in_progress: 0,
  jobs_this_month: 0,
})
const jobsLoading    = ref(false)

watch(jobsPage, (val) => {
  router.replace({
    query: {
      ...route.query,
      page: val > 1 ? val : undefined,
    }
  })
})

async function fetchUserJobs(page = 1) {
  jobsLoading.value = true
  try {
    const { data } = await http.get(`/users/${id}/jobs`, { params: { page, per_page: 15 } })
    userJobs.value = data.jobs || []
    if (data.meta) {
      jobsPage.value       = data.meta.current_page || 1
      jobsLastPage.value   = data.meta.last_page || 1
      jobsTotalCount.value = data.meta.total || 0
    }
    if (data.stats) {
      jobStats.value = data.stats
    }
  } catch (err) {
    console.error('Error fetching technician jobs:', err)
  } finally {
    jobsLoading.value = false
  }
}

onMounted(async () => {
  if (!admin.staff.length) await admin.fetchUsers()
  fetchUserJobs(jobsPage.value)
  admin.fetchRoles()
})

const jobsThisMonth  = computed(() => jobStats.value.jobs_this_month || 0)
const jobsTotal      = computed(() => jobStats.value.completed_jobs || jobStats.value.total_jobs || 0)
const jobsInProgress = computed(() => jobStats.value.in_progress || 0)
const recentJobs     = computed(() =>
  userJobs.value.map(j => ({
    svcId:       j.service_id,
    serviceName: j.service_name || 'Repair Service',
    status:      j.service_status || 'Completed',
    ticketId:    j.ticket_id || '—',
    device:      [j.device_model, j.device_color].filter(Boolean).join(' - ') || 'Device',
    createdAt:   j.created_at,
  }))
)

// ── Helpers ────────────────────────────────────────────────────────
function roleLabel(r) {
  const match = admin.roles.find(role => role.slug === r)
  if (match) return match.name
  const map = { technician: 'Technician', senior: 'Senior Tech', junior: 'Junior Tech', admin: 'Admin', secretary: 'Secretary', content_creator: 'Content Creator', ceo: 'CEO' }
  return map[r] || r
}
function roleBadge(r) {
  const base = 'font-size:11px;font-weight:700;padding:3px 9px;border-radius:99px;'
  if (r === 'senior')          return base + 'background:#F5F3FF;color:#6D28D9;border:1px solid #DDD6FE;'
  if (r === 'junior')          return base + 'background:#E0F2FE;color:#0369A1;border:1px solid #BAE6FD;'
  if (r === 'admin')           return base + 'background:#FEF3C7;color:#92400E;border:1px solid #FDE68A;'
  if (r === 'ceo')             return base + 'background:#FEE2E2;color:#991B1B;border:1px solid #FECACA;'
  if (r === 'secretary')       return base + 'background:#ECFDF5;color:#065F46;border:1px solid #A7F3D0;'
  if (r === 'content_creator') return base + 'background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0;'
  return base + 'background:#F1F5F9;color:#475569;border:1px solid #E2E8F0;'
}
</script>
