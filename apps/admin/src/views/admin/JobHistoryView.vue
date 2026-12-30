<template>
  <div style="min-height:100vh;background:#F8FAFC;font-family:'Inter',system-ui,sans-serif;padding-bottom:80px">

    <PageHeader title="Job History" subtitle="Completed repair services and log" :icon="History" />

    <main style="max-width:1200px;margin:24px auto;padding:0 20px" class="space-y-6">

      <!-- ── TOP STAT CARDS ────────────────────────────────────────────────── -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px">
        
        <!-- Total Completed -->
        <div style="background:#fff;border-radius:16px;padding:20px;border:1px solid #E2E8F0;box-shadow:0 1px 3px rgba(15,23,42,0.05);display:flex;align-items:center;justify-content:space-between">
          <div>
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em">Total Completed Jobs</div>
            <div style="font-size:26px;font-weight:800;color:#0F172A;margin-top:4px">{{ stats.total.toLocaleString() }}</div>
            <div style="font-size:11px;color:#16A34A;margin-top:2px;font-weight:600">All time logged repairs</div>
          </div>
          <div style="width:44px;height:44px;border-radius:12px;background:#F0FDF4;color:#16A34A;display:flex;align-items:center;justify-content:center">
            <CheckCircle2 :size="22" />
          </div>
        </div>

        <!-- Revenue / Value -->
        <div style="background:#fff;border-radius:16px;padding:20px;border:1px solid #E2E8F0;box-shadow:0 1px 3px rgba(15,23,42,0.05);display:flex;align-items:center;justify-content:space-between">
          <div>
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em">Total Completed Revenue</div>
            <div style="font-size:24px;font-weight:800;color:#0F172A;margin-top:4px">{{ admin.money(stats.revenue) }}</div>
            <div style="font-size:11px;color:#64748B;margin-top:2px;font-weight:600">Revenue from completed repairs</div>
          </div>
          <div style="width:44px;height:44px;border-radius:12px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center">
            <Wrench :size="22" />
          </div>
        </div>

        <!-- This Month -->
        <div style="background:linear-gradient(135deg,#1E293B,#0F172A);border-radius:16px;padding:20px;color:#fff;box-shadow:0 4px 16px rgba(15,23,42,0.18);display:flex;align-items:center;justify-content:space-between">
          <div>
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em">Completed This Month</div>
            <div style="font-size:26px;font-weight:800;margin-top:4px">{{ stats.thisMonth.toLocaleString() }}</div>
            <div style="font-size:11px;color:#A78BFA;margin-top:2px;font-weight:600">Monthly repair throughput</div>
          </div>
          <div style="width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,0.1);color:#A78BFA;display:flex;align-items:center;justify-content:center">
            <Calendar :size="22" />
          </div>
        </div>

      </div>

      <!-- ── SEARCH & CONTROLS ─────────────────────────────────────────────── -->
      <div style="background:#fff;border-radius:16px;border:1px solid #E2E8F0;padding:16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
        <!-- Search bar -->
        <div style="position:relative;flex:1;min-width:280px">
          <Search :size="16" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#94A3B8" />
          <input
            v-model="search"
            @input="onSearchInput"
            placeholder="Search by ticket ID, customer name, phone..."
            style="width:100%;padding:10px 14px 10px 38px;border:1px solid #E2E8F0;border-radius:10px;font-size:13px;color:#0F172A;outline:none;background:#F8FAFC;box-sizing:border-box"
          />
        </div>

        <!-- Per Page selector -->
        <div style="display:flex;align-items:center;gap:8px">
          <label style="font-size:12px;font-weight:600;color:#64748B">Show per page:</label>
          <select v-model="perPage" @change="fetchJobs(1)" style="border:1px solid #E2E8F0;border-radius:8px;padding:6px 10px;font-size:12px;color:#0F172A;outline:none;background:#fff">
            <option :value="15">15</option>
            <option :value="30">30</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
          </select>
        </div>
      </div>

      <!-- ── JOBS TABLE & SKELETON LOADER ─────────────────────────────────── -->
      <div style="background:#fff;border-radius:18px;border:1px solid #E2E8F0;box-shadow:0 1px 3px rgba(15,23,42,0.05);overflow:hidden">
        
        <!-- Skeleton Loader -->
        <div v-if="loading" style="padding:20px;display:flex;flex-direction:column;gap:16px">
          <div v-for="i in 6" :key="i" style="display:flex;align-items:center;gap:16px;animation:pulse 1.5s infinite">
            <div style="width:120px;height:24px;background:#F1F5F9;border-radius:6px"></div>
            <div style="width:180px;height:18px;background:#F1F5F9;border-radius:6px"></div>
            <div style="width:140px;height:18px;background:#F1F5F9;border-radius:6px"></div>
            <div style="flex:1;height:24px;background:#F1F5F9;border-radius:6px"></div>
            <div style="width:90px;height:20px;background:#F1F5F9;border-radius:6px"></div>
          </div>
        </div>

        <!-- Table -->
        <div v-else style="overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;text-align:left;font-size:13px;white-space:nowrap">
            <thead>
              <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0">
                <th style="padding:12px 18px;font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em">Ticket ID</th>
                <th style="padding:12px 18px;font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em">Customer</th>
                <th style="padding:12px 18px;font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em">Device Model</th>
                <th style="padding:12px 18px;font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em">Repair Services</th>
                <th style="padding:12px 18px;font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;text-align:right">Total Cost</th>
                <th style="padding:12px 18px;font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;text-align:center">Status</th>
                <th style="padding:12px 18px;font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em">Date</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="jobs.length === 0">
                <td colspan="7" style="padding:48px;text-align:center;color:#94A3B8;font-size:14px;font-weight:500">
                  No completed jobs found matching your criteria.
                </td>
              </tr>
              <tr
                v-for="j in jobs"
                :key="j.id"
                style="border-bottom:1px solid #F1F5F9;cursor:pointer;transition:background 0.12s"
                @mouseenter="e => e.currentTarget.style.background='#F5F3FF'"
                @mouseleave="e => e.currentTarget.style.background=''"
                @click="router.push('/admin/orders/' + j.ticket_id)"
              >
                <td style="padding:12px 18px">
                  <code style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:800;color:#7C3AED;background:#F5F3FF;border:1px solid #DDD6FE;padding:3px 8px;border-radius:6px">
                    {{ j.ticket_id }}
                  </code>
                </td>

                <td style="padding:12px 18px">
                  <div style="font-weight:700;color:#0F172A">{{ j.customer_name || 'Unknown' }}</div>
                  <div style="font-size:11px;color:#94A3B8;margin-top:1px">{{ j.customer_phone || '—' }}</div>
                </td>

                <td style="padding:12px 18px;color:#475569;font-weight:600">
                  {{ extractDevice(j) }}
                </td>

                <td style="padding:12px 18px">
                  <div style="display:flex;flex-wrap:wrap;gap:4px">
                    <span
                      v-for="(svc, idx) in extractServices(j)"
                      :key="idx"
                      style="font-size:10px;font-weight:700;background:#F5F3FF;color:#7C3AED;border:1px solid #DDD6FE;padding:2px 7px;border-radius:6px"
                    >
                      {{ svc }}
                    </span>
                  </div>
                </td>

                <td style="padding:12px 18px;text-align:right;font-weight:800;color:#0F172A">
                  {{ admin.money(j.total_cost) }}
                </td>

                <td style="padding:12px 18px;text-align:center">
                  <span
                    style="font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:99px"
                    :style="j.status === 'Completed' ? 'background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0' : 'background:#F0F9FF;color:#0369A1;border:1px solid #BAE6FD'"
                  >
                    {{ j.status }}
                  </span>
                </td>

                <td style="padding:12px 18px;font-size:11px;color:#64748B">
                  {{ formatDate(j.created_at) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- ── PAGINATION BAR ─────────────────────────────────────────────── -->
        <div v-if="meta.total > 0" style="background:#F8FAFC;border-top:1px solid #E2E8F0;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
          <div style="font-size:12px;color:#64748B">
            Showing <strong>{{ pageStart }}</strong>–<strong>{{ pageEnd }}</strong> of <strong>{{ meta.total.toLocaleString() }}</strong> completed jobs
          </div>

          <div style="display:flex;align-items:center;gap:6px">
            <button
              @click="fetchJobs(meta.current_page - 1)"
              :disabled="meta.current_page === 1 || loading"
              style="padding:6px 12px;border:1px solid #E2E8F0;border-radius:8px;background:#fff;font-size:12px;font-weight:600;color:#374151;cursor:pointer;display:flex;align-items:center;gap:4px"
              :style="meta.current_page === 1 ? 'opacity:0.4;cursor:not-allowed' : ''"
            >
              <ChevronLeft :size="14" /> Prev
            </button>

            <span style="font-size:12px;font-weight:700;color:#374151;background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:5px 14px">
              Page {{ meta.current_page }} of {{ meta.last_page }}
            </span>

            <button
              @click="fetchJobs(meta.current_page + 1)"
              :disabled="meta.current_page === meta.last_page || loading"
              style="padding:6px 12px;border:1px solid #E2E8F0;border-radius:8px;background:#fff;font-size:12px;font-weight:600;color:#374151;cursor:pointer;display:flex;align-items:center;gap:4px"
              :style="meta.current_page === meta.last_page ? 'opacity:0.4;cursor:not-allowed' : ''"
            >
              Next <ChevronRight :size="14" />
            </button>
          </div>
        </div>

      </div>

    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import PageHeader from '../../components/admin/PageHeader.vue'
import { History, Search, CheckCircle2, Wrench, Calendar, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useAdminStore } from '../../stores/adminStore'
import http, { getErrorMessage } from '../../api/http'

const router = useRouter()
const admin  = useAdminStore()

const jobs      = ref([])
const loading   = ref(true)
const search    = ref('')
const perPage   = ref(20)
const meta      = ref({ current_page: 1, last_page: 1, total: 0 })
const stats     = ref({ total: 0, revenue: 0, thisMonth: 0 })

let searchTimeout = null

async function fetchJobs(page = 1) {
  loading.value = true
  try {
    const { data } = await http.get('/orders', {
      params: {
        status: 'completed',
        page,
        per_page: perPage.value,
        search: search.value,
      }
    })

    jobs.value = data.data ?? data ?? []
    meta.value = {
      current_page: data.current_page || 1,
      last_page:    data.last_page || 1,
      total:        data.total || jobs.value.length,
    }

    // Update stats from response if available
    stats.value.total     = meta.value.total
    stats.value.revenue   = jobs.value.reduce((s, j) => s + (Number(j.total_cost) || 0), 0)
    stats.value.thisMonth = jobs.value.filter(j => {
      const d = new Date(j.created_at)
      const now = new Date()
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    }).length

  } catch (err) {
    admin.toast('error', getErrorMessage(err, 'Failed to load completed jobs.'))
  } finally {
    loading.value = false
  }
}

function onSearchInput() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    fetchJobs(1)
  }, 350)
}

const pageStart = computed(() => (meta.value.current_page - 1) * perPage.value + 1)
const pageEnd   = computed(() => Math.min(meta.value.current_page * perPage.value, meta.value.total))

function extractDevice(j) {
  const item = j.items?.[0]
  if (!item) return '—'
  return [item.device_model, item.device_color].filter(Boolean).join(' - ') || 'Device'
}

function extractServices(j) {
  const list = []
  for (const item of (j.items || [])) {
    for (const s of (item.services || [])) {
      if (s.service_name) list.push(s.service_name)
    }
  }
  return list.length ? list : ['Repair']
}

function formatDate(v) {
  if (!v) return '—'
  const d = new Date(v)
  return isNaN(d) ? '—' : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

onMounted(() => {
  fetchJobs(1)
})
</script>

<style scoped>
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
</style>
