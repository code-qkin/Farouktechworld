<template>
  <div style="min-height:100vh;background:#F1F5F9;padding-bottom:80px;">

    <!-- Header -->
    <div style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:32px;height:32px;border-radius:9px;background:#F5F3FF;display:flex;align-items:center;justify-content:center;">
          <Users :size="16" style="color:#7C3AED;" />
        </div>
        <div>
          <div style="font-size:14px;font-weight:700;color:#0F172A;line-height:1.2;">Staff</div>
          <div style="font-size:11px;color:#94A3B8;font-weight:500;">Team directory</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <router-link to="/admin/roles"
          style="display:flex;align-items:center;gap:6px;background:#F5F3FF;color:#7C3AED;border:1px solid #DDD6FE;border-radius:10px;padding:7px 13px;font-size:12px;font-weight:700;text-decoration:none;">
          <Shield :size="13" /> Manage Roles
        </router-link>
        <router-link to="/admin/pending-approvals"
          style="display:flex;align-items:center;gap:6px;background:#FFFBEB;color:#B45309;border:1px solid #FDE68A;border-radius:10px;padding:7px 13px;font-size:12px;font-weight:700;text-decoration:none;">
          <Clock :size="13" /> Pending Approvals
        </router-link>
      </div>
    </div>

    <div style="max-width:1200px;margin:0 auto;padding:24px;display:flex;flex-direction:column;gap:20px;">

      <!-- Stat Cards -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;">
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Total Staff</div>
          <div style="font-size:30px;font-weight:900;letter-spacing:-0.02em;color:#0F172A;margin-top:8px;">{{ admin.staff.length }}</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Active</div>
          <div style="font-size:30px;font-weight:900;letter-spacing:-0.02em;color:#16A34A;margin-top:8px;">{{ admin.staff.filter(s => s.active).length }}</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Suspended</div>
          <div style="font-size:30px;font-weight:900;letter-spacing:-0.02em;color:#DC2626;margin-top:8px;">{{ admin.staff.filter(s => !s.active).length }}</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Technicians</div>
          <div style="font-size:30px;font-weight:900;letter-spacing:-0.02em;color:#7C3AED;margin-top:8px;">{{ admin.staff.filter(s => s.is_technician).length }}</div>
        </div>
      </div>

      <!-- Search + Filter -->
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
        <div style="position:relative;flex:1;min-width:200px;max-width:340px;">
          <Search :size="14" style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none;" />
          <input v-model="search" placeholder="Search by name, email or phone…"
            style="width:100%;padding:9px 12px 9px 32px;border:1px solid #E2E8F0;border-radius:10px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;background:#fff;" />
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button v-for="f in ROLE_FILTERS" :key="f.value" @click="roleFilter = f.value"
            :style="'padding:7px 13px;border-radius:99px;font-size:12px;font-weight:700;cursor:pointer;border:1.5px solid;' + (roleFilter === f.value ? 'background:#7C3AED;border-color:#7C3AED;color:#fff;' : 'background:#fff;border-color:#E2E8F0;color:#64748B;')">
            {{ f.label }}
          </button>
        </div>
      </div>

      <!-- Loading Skeletons -->
      <div v-if="loading" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;">
        <div v-for="i in 6" :key="i" style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:14px;animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:46px;height:46px;border-radius:50%;background:#F1F5F9;flex-shrink:0;"></div>
            <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
              <div style="height:14px;background:#F1F5F9;border-radius:4px;width:60%;"></div>
              <div style="height:10px;background:#F1F5F9;border-radius:4px;width:40%;"></div>
            </div>
          </div>
          <div style="height:20px;background:#F1F5F9;border-radius:99px;width:30%;"></div>
          <div style="display:flex;flex-direction:column;gap:8px;border-top:1px solid #F1F5F9;padding-top:12px;">
            <div style="height:12px;background:#F1F5F9;border-radius:4px;width:40%;"></div>
            <div style="height:12px;background:#F1F5F9;border-radius:4px;width:50%;"></div>
          </div>
          <div style="height:36px;background:#F1F5F9;border-radius:10px;width:100%;"></div>
        </div>
      </div>

      <!-- Empty -->
      <div v-else-if="filtered.length === 0"
        style="background:#fff;border-radius:16px;border:1px solid #E2E8F0;padding:60px;text-align:center;">
        <Users :size="36" style="color:#CBD5E1;margin-bottom:10px;" />
        <div style="font-size:13px;color:#94A3B8;font-weight:600;">No staff match your filter</div>
      </div>

      <!-- Staff Grid -->
      <div v-if="!loading && filtered.length > 0" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;">
        <div v-for="s in filtered" :key="s.id"
          style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:14px;">

          <!-- Top row -->
          <div style="display:flex;align-items:center;gap:12px;">
            <div :style="`width:46px;height:46px;border-radius:50%;background:${s.av[0]};color:${s.av[1]};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:17px;flex-shrink:0;`">
              {{ s.name?.[0]?.toUpperCase() }}
            </div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:14px;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ s.name }}</div>
              <div style="font-size:11px;color:#94A3B8;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ s.email }}</div>
            </div>
            <!-- Status dot -->
            <div style="flex-shrink:0;">
              <span :style="`display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;padding:3px 9px;border-radius:99px;${s.active ? 'background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0;' : 'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;'}`">
                <span :style="`width:6px;height:6px;border-radius:50%;background:${s.active ? '#16A34A' : '#DC2626'};display:inline-block;`"></span>
                {{ s.active ? 'Active' : 'Suspended' }}
              </span>
            </div>
          </div>

          <!-- Role + tech badge -->
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <span :style="roleBadge(s.role)">{{ roleLabel(s.role) }}</span>
            <span v-if="s.is_technician" style="background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0;font-size:11px;font-weight:700;padding:3px 8px;border-radius:99px;">Technician</span>
          </div>

          <!-- Meta -->
          <div style="display:flex;flex-direction:column;gap:5px;border-top:1px solid #F1F5F9;padding-top:12px;">
            <div style="display:flex;align-items:center;gap:7px;font-size:12px;color:#64748B;">
              <Phone :size="12" style="flex-shrink:0;" /> {{ s.phone || '—' }}
            </div>
            <div style="display:flex;align-items:center;gap:7px;font-size:12px;color:#64748B;">
              <Calendar :size="12" style="flex-shrink:0;" /> Joined {{ s.joined }}
            </div>
          </div>

          <!-- Action -->
          <button @click="$router.push('/admin/staff/' + s.id)"
            style="width:100%;background:#F5F3FF;color:#7C3AED;border:none;border-radius:10px;padding:9px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">
            <ChevronRight :size="14" /> View Profile
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAdminStore } from '../../stores/adminStore'
import { Users, Search, Phone, Calendar, ChevronRight, Clock, LoaderCircle, Shield } from 'lucide-vue-next'

const admin = useAdminStore()
const loading = ref(true)

onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      admin.fetchUsers(),
      admin.fetchRoles(),
    ])
  } finally {
    loading.value = false
  }
})

const search = ref('')
const roleFilter = ref('all')

const ROLE_FILTERS = computed(() => {
  const list = [{ value: 'all', label: 'All' }]
  if (admin.roles.length) {
    admin.roles.forEach(r => {
      list.push({ value: r.slug, label: r.name })
    })
  } else {
    list.push(
      { value: 'technician',      label: 'Technician' },
      { value: 'senior',          label: 'Senior' },
      { value: 'junior',          label: 'Junior' },
      { value: 'admin',           label: 'Admin' },
      { value: 'secretary',       label: 'Secretary' },
      { value: 'content_creator', label: 'Content Creator' }
    )
  }
  return list
})

const filtered = computed(() => {
  const q = search.value.toLowerCase()
  return admin.staff.filter(s => {
    const matchRole = roleFilter.value === 'all' || s.role === roleFilter.value
    const matchSearch = !q || s.name?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q) || s.phone?.includes(q)
    return matchRole && matchSearch
  })
})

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

<style scoped>
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
</style>
