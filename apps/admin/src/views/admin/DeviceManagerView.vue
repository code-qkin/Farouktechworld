<template>
  <div style="min-height:100vh;background:#F8FAFC;font-family:'Inter',system-ui,sans-serif;padding-bottom:80px">

    <!-- HEADER -->
    <header style="min-height:70px;height:auto;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:12px 24px;position:sticky;top:0;z-index:20;flex-wrap:wrap;gap:16px">
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%);color:#2563EB;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 1px 1px rgba(255,255,255,0.8)">
          <Smartphone :size="20" />
        </div>
        <div>
          <div style="font-size:17px;font-weight:700;color:#0F172A;letter-spacing:-0.01em">Devices In Shop</div>
          <div style="font-size:12px;color:#64748B;font-weight:500;margin-top:1px">Live bench tracker</div>
        </div>
      </div>
      
      <!-- CONTROLS -->
      <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
        <div style="position:relative;width:280px;max-width:100%">
          <Search :size="16" style="position:absolute;left:14px;top:50%;transform:translateY(-50%);color:#94A3B8" />
          <input type="text" v-model="searchQuery" @input="debouncedSearch" placeholder="Search ticket, model or imei..."
            style="width:100%;background:#F1F5F9;border:1px solid transparent;border-radius:10px;padding:9px 16px 9px 38px;font-size:13px;color:#0F172A;outline:none;transition:all 0.2s;box-sizing:border-box"
            onfocus="this.style.background='#fff';this.style.borderColor='#CBD5E1';this.style.boxShadow='0 0 0 3px rgba(241,245,249,1)'"
            onblur="this.style.background='#F1F5F9';this.style.borderColor='transparent';this.style.boxShadow='none'">
        </div>
        
        <div style="display:flex;background:#F1F5F9;padding:4px;border-radius:10px;gap:2px;flex-wrap:wrap">
          <button v-for="t in ['all', 'in_progress', 'ready', 'collected']" :key="t"
            @click="setStatusFilter(t)"
            :style="statusFilter === t 
              ? 'background:#fff;color:#0F172A;box-shadow:0 1px 2px rgba(15,23,42,0.06);' 
              : 'background:transparent;color:#64748B;'"
            style="padding:6px 14px;border-radius:8px;border:none;font-size:13px;font-weight:600;cursor:pointer;text-transform:capitalize;transition:all 0.2s;white-space:nowrap">
            {{ t.replace('_', ' ') }}
          </button>
        </div>
      </div>
    </header>

    <main style="padding:28px 24px;max-width:1400px;margin:0 auto;display:flex;flex-direction:column;gap:24px">

      <!-- STAT CARDS -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:20px">
        <div v-for="(stat, idx) in statsData" :key="idx" 
          style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:22px;position:relative;overflow:hidden;box-shadow:0 2px 4px rgba(15,23,42,0.02)">
          <div :style="`position:absolute;top:0;right:0;width:120px;height:120px;background:radial-gradient(circle at top right, ${stat.bg}, transparent 70%);opacity:0.6;pointer-events:none`"></div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
            <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#64748B">{{ stat.label }}</div>
            <div :style="`width:32px;height:32px;border-radius:8px;background:${stat.iconBg};color:${stat.iconColor};display:flex;align-items:center;justify-content:center`">
              <component :is="stat.icon" :size="16" stroke-width="2.5" />
            </div>
          </div>
          <div v-if="admin.devicesLoading" style="height:36px;width:60px;background:#F1F5F9;border-radius:8px;animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;"></div>
          <div v-else style="font-size:36px;font-weight:800;letter-spacing:-0.03em;color:#0F172A;line-height:1">{{ stat.value }}</div>
        </div>
      </div>

      <!-- DEVICES TABLE -->
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;box-shadow:0 4px 6px -1px rgba(15,23,42,0.03), 0 2px 4px -2px rgba(15,23,42,0.03);overflow:hidden">
        
        <div v-if="admin.devicesLoading" style="padding:20px;display:flex;flex-direction:column;gap:12px">
          <div v-for="i in 5" :key="i" style="height:72px;background:#F1F5F9;border-radius:12px;animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;"></div>
        </div>
        
        <div v-else-if="admin.devicesInShopList.length === 0" style="padding:80px 20px;text-align:center">
          <div style="width:64px;height:64px;border-radius:20px;background:#F8FAFC;border:1px solid #E2E8F0;color:#94A3B8;display:flex;align-items:center;justify-content:center;margin:0 auto 16px">
            <Smartphone :size="28" stroke-width="1.5" />
          </div>
          <div style="font-size:16px;font-weight:700;color:#0F172A;margin-bottom:4px">No devices found</div>
          <div style="font-size:14px;color:#64748B">No devices match your current filters.</div>
        </div>

        <div v-else style="overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;min-width:800px;table-layout:fixed">
            <thead>
              <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0">
                <th style="padding:14px 20px;text-align:left;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.08em;width:120px">Ticket ID</th>
                <th style="padding:14px 20px;text-align:left;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.08em;width:250px">Device & Customer</th>
                <th style="padding:14px 20px;text-align:left;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.08em;width:180px">Status</th>
                <th style="padding:14px 20px;text-align:left;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.08em">Technician</th>
                <th style="padding:14px 20px;text-align:right;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.08em;width:120px">Date In</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in admin.devicesInShopList" :key="d.orderId + d.device"
                @click="openOrder(d.orderId)"
                style="border-bottom:1px solid #F1F5F9;transition:all 0.15s ease;cursor:pointer"
                onmouseover="this.style.background='#F8FAFC'"
                onmouseout="this.style.background=''">
                
                <td style="padding:16px 20px;vertical-align:middle">
                  <div style="display:inline-flex;align-items:center;background:#F1F5F9;color:#475569;padding:4px 10px;border-radius:8px;font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;border:1px solid #E2E8F0">
                    {{ d.orderId }}
                  </div>
                </td>
                
                <td style="padding:16px 20px;vertical-align:middle">
                  <div style="display:flex;align-items:center;gap:14px">
                    <div style="width:42px;height:42px;border-radius:10px;background:#F8FAFC;border:1px solid #E2E8F0;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#64748B">
                      <Smartphone :size="20" stroke-width="1.5" />
                    </div>
                    <div>
                      <div style="font-size:14px;font-weight:700;color:#0F172A;line-height:1.2;margin-bottom:4px">{{ d.device }}</div>
                      <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:#64748B">
                        <span style="font-weight:600">{{ d.customer }}</span>
                        <span style="color:#CBD5E1">•</span>
                        <span>{{ d.phone || 'No phone' }}</span>
                      </div>
                    </div>
                  </div>
                </td>
                
                <td style="padding:16px 20px;vertical-align:middle">
                  <span :style="statusBadge(d.status)">
                    <component :is="statusIcon(d.status)" :size="12" style="margin-right:6px;opacity:0.8" />
                    {{ admin.statusLabel(d.status) }}
                  </span>
                </td>
                
                <td style="padding:16px 20px;vertical-align:middle">
                  <div v-if="d.worker" style="display:flex;align-items:center;gap:8px;min-width:0">
                    <div style="width:26px;height:26px;min-width:26px;min-height:26px;flex-shrink:0;border-radius:50%;background:#E2E8F0;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;line-height:1;color:#475569;overflow:hidden">
                      {{ String(d.worker).trim().charAt(0).toUpperCase() }}
                    </div>
                    <span style="font-size:13px;font-weight:600;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{ d.worker }}</span>
                  </div>
                  <div v-else style="font-size:13px;font-weight:500;color:#94A3B8;font-style:italic">Unassigned</div>
                </td>
                
                <td style="padding:16px 20px;vertical-align:middle;text-align:right">
                  <div style="font-size:13px;font-weight:600;color:#334155">{{ d.date }}</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- PAGINATION -->
      <div v-if="admin.devicesMeta.last_page > 1 && !admin.devicesLoading" style="display:flex;align-items:center;justify-content:space-between;padding:16px 20px;background:#fff;border:1px solid #E2E8F0;border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.02);">
        <div style="font-size:13px;color:#64748B;font-weight:500;">
          Showing <strong style="color:#0F172A">{{ (currentPage - 1) * admin.devicesMeta.per_page + 1 }}</strong> to <strong style="color:#0F172A">{{ Math.min(currentPage * admin.devicesMeta.per_page, admin.devicesMeta.total) }}</strong> of <strong style="color:#0F172A">{{ admin.devicesMeta.total }}</strong> devices
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <button @click="goToPage(currentPage - 1)" :disabled="currentPage === 1"
            style="padding:8px 16px;border-radius:10px;border:1px solid #E2E8F0;background:#fff;font-size:13px;font-weight:600;color:#334155;cursor:pointer;transition:all 0.2s"
            onmouseover="if(!this.disabled)this.style.background='#F8FAFC'" onmouseout="if(!this.disabled)this.style.background='#fff'"
            :style="currentPage === 1 ? 'opacity:0.4;cursor:not-allowed' : ''">
            Previous
          </button>
          
          <button @click="goToPage(currentPage + 1)" :disabled="currentPage === admin.devicesMeta.last_page"
            style="padding:8px 16px;border-radius:10px;border:1px solid #E2E8F0;background:#fff;font-size:13px;font-weight:600;color:#334155;cursor:pointer;transition:all 0.2s"
            onmouseover="if(!this.disabled)this.style.background='#F8FAFC'" onmouseout="if(!this.disabled)this.style.background='#fff'"
            :style="currentPage === admin.devicesMeta.last_page ? 'opacity:0.4;cursor:not-allowed' : ''">
            Next
          </button>
        </div>
      </div>

    </main>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Smartphone, Clock, Wrench, CheckCircle, Search, Layers, CircleDashed, LogOut, Award } from 'lucide-vue-next'
import { useAdminStore } from '../../stores/adminStore'

const router = useRouter()
const route = useRoute()
const admin = useAdminStore()

const currentPage = ref(Number(route.query.page) || 1)
const searchQuery = ref(route.query.search || '')
const statusFilter = ref(route.query.status || 'all')
let searchTimeout = null

function updateRoute() {
  router.replace({
    query: {
      page: currentPage.value > 1 ? currentPage.value : undefined,
      search: searchQuery.value || undefined,
      status: statusFilter.value === 'all' ? undefined : statusFilter.value
    }
  })
}

watch(() => route.query, (newQ) => {
  const p = Number(newQ.page) || 1
  const s = newQ.search || ''
  const st = newQ.status || 'all'
  
  if (currentPage.value !== p) currentPage.value = p
  if (searchQuery.value !== s) searchQuery.value = s
  if (statusFilter.value !== st) statusFilter.value = st

  admin.fetchDevicesInShop({ 
    page: currentPage.value, 
    search: searchQuery.value, 
    status: statusFilter.value 
  })
}, { immediate: true })

function openOrder(id) {
  router.push('/admin/orders/' + id)
}

function debouncedSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    updateRoute()
  }, 400)
}

function setStatusFilter(s) {
  statusFilter.value = s
  currentPage.value = 1
  updateRoute()
}

function goToPage(p) {
  if (p < 1 || p > admin.devicesMeta.last_page) return
  currentPage.value = p
  updateRoute()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const statsData = computed(() => [
  { label: 'Total on Bench', value: admin.devicesStats?.total || 0, icon: Layers, bg: 'rgba(239,246,255,1)', iconBg: '#EFF6FF', iconColor: '#2563EB' },
  { label: 'Total Repaired', value: admin.devicesStats?.total_repaired || 0, icon: Award, bg: 'rgba(254,243,199,1)', iconBg: '#FEF3C7', iconColor: '#D97706' },
  { label: 'In Progress', value: admin.devicesStats?.in_progress || 0, icon: Wrench, bg: 'rgba(243,232,255,1)', iconBg: '#F3E8FF', iconColor: '#9333EA' },
  { label: 'Ready / Done', value: admin.devicesStats?.ready || 0, icon: CheckCircle, bg: 'rgba(220,252,231,1)', iconBg: '#DCFCE7', iconColor: '#16A34A' },
  { label: 'Collected', value: admin.devicesStats?.collected || 0, icon: LogOut, bg: 'rgba(241,245,249,1)', iconBg: '#F1F5F9', iconColor: '#475569' },
])

function statusIcon(s) {
  if (s === 'pending') return Clock
  if (s === 'in_progress') return CircleDashed
  if (s === 'ready' || s === 'completed') return CheckCircle
  if (s === 'collected') return LogOut
  return CircleDashed
}

function statusBadge(s) {
  const m = {
    pending:     'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
    in_progress: 'background:#FAF5FF;color:#7E22CE;border:1px solid #E9D5FF',
    ready:       'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
    completed:   'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
    collected:   'background:#F1F5F9;color:#475569;border:1px solid #CBD5E1',
    void:        'background:#F1F5F9;color:#94A3B8;border:1px solid #E2E8F0',
  }
  return (m[s] || m.void) + ';display:inline-flex;align-items:center;padding:5px 10px;border-radius:8px;font-size:12px;font-weight:600'
}
</script>

<style scoped>
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: .5; }
}
</style>
