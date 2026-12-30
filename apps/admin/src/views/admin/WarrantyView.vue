<template>
  <div style="min-height:100vh;background:#F1F5F9;font-family:'Inter',system-ui,sans-serif;padding-bottom:60px">
    <!-- Header bar -->
    <div style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20">
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:36px;height:36px;border-radius:10px;background:#F0FDF4;display:flex;align-items:center;justify-content:center;flex-shrink:0">
          <Shield :size="18" style="color:#16A34A" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:700;color:#0F172A;line-height:1.2">Warranty Tracking</div>
          <div style="font-size:11px;color:#94A3B8;font-weight:500">Per-service warranty status calculated from collection date</div>
        </div>
      </div>
      <RouterLink to="/admin/service-warranty"
        style="background:#F8FAFC;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;text-decoration:none;display:flex;align-items:center;gap:6px">
        <Settings :size="14" /> Warranty Settings
      </RouterLink>
    </div>

    <!-- Page Loading Skeletons -->
    <div v-if="pageLoading" style="padding:24px;max-width:1100px;margin:0 auto">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-bottom:20px;">
        <div v-for="i in 4" :key="i" style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;height:104px;animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;box-sizing:border-box;">
          <div style="height:12px;width:60%;background:#F1F5F9;border-radius:4px;margin-bottom:12px"></div>
          <div style="height:28px;width:30%;background:#F1F5F9;border-radius:8px;margin-bottom:10px"></div>
          <div style="height:12px;width:80%;background:#F1F5F9;border-radius:4px;"></div>
        </div>
      </div>
      
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;">
        <div style="height:20px;width:200px;background:#F1F5F9;border-radius:6px;margin-bottom:24px;animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;"></div>
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div v-for="i in 6" :key="`row-${i}`" style="height:52px;background:#F1F5F9;border-radius:8px;animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;"></div>
        </div>
      </div>
    </div>

    <!-- Page content -->
    <div v-else style="padding:24px;max-width:1100px;margin:0 auto">

      <!-- Stat cards -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">
        <!-- Active -->
        <div @click="selectedStatus = selectedStatus === 'active' ? 'all' : 'active'"
          :style="selectedStatus === 'active' ? 'border-color:#16A34A;background:#F0FDF4;' : ''"
          style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;cursor:pointer;transition:all 0.15s">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px">Active Warranties</div>
          <div style="font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#16A34A">{{ activeCount }}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:4px">Services with > 7 days remaining</div>
        </div>

        <!-- Expiring -->
        <div @click="selectedStatus = selectedStatus === 'expiring' ? 'all' : 'expiring'"
          :style="selectedStatus === 'expiring' ? 'border-color:#D97706;background:#FFFBEB;' : ''"
          style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;cursor:pointer;transition:all 0.15s">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px">Expiring Soon</div>
          <div style="font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#D97706">{{ expiringCount }}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:4px">7 days or fewer remaining</div>
        </div>

        <!-- Expired -->
        <div @click="selectedStatus = selectedStatus === 'expired' ? 'all' : 'expired'"
          :style="selectedStatus === 'expired' ? 'border-color:#DC2626;background:#FEF2F2;' : ''"
          style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;cursor:pointer;transition:all 0.15s">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px">Expired Warranties</div>
          <div style="font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#DC2626">{{ expiredCount }}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:4px">Warranty period completed</div>
        </div>

        <!-- Pending Collection -->
        <div @click="selectedStatus = selectedStatus === 'pending' ? 'all' : 'pending'"
          :style="selectedStatus === 'pending' ? 'border-color:#94A3B8;background:#F8FAFC;' : ''"
          style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;cursor:pointer;transition:all 0.15s">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px">Pending Collection</div>
          <div style="font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#475569">{{ pendingCount }}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:4px">Awaiting pickup to start</div>
        </div>
      </div>

      <!-- Filter and Search controls -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:14px 18px;margin-top:20px;display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between">
        <div style="position:relative;flex:1;min-width:240px">
          <Search style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#94A3B8;" :size="15" />
          <input v-model="searchQuery" @input="currentPage = 1" placeholder="Search by ticket ID, customer, phone, or device..."
            style="width:100%;padding:8px 12px 8px 36px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
        </div>

        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <select v-model="selectedStatus" @change="currentPage = 1"
            style="border:1px solid #E2E8F0;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:700;color:#475569;outline:none;background:#fff;cursor:pointer">
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="expiring">Expiring Soon</option>
            <option value="expired">Expired Only</option>
            <option value="pending">Pending Collection</option>
          </select>

          <select v-model.number="perPage" @change="currentPage = 1"
            style="border:1px solid #E2E8F0;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:700;color:#475569;outline:none;background:#fff;cursor:pointer">
            <option :value="10">10 per page</option>
            <option :value="15">15 per page</option>
            <option :value="25">25 per page</option>
            <option :value="50">50 per page</option>
          </select>
        </div>
      </div>

      <!-- Warranty table -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;margin-top:16px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
          <div style="font-size:13px;font-weight:700;color:#0F172A">Orders & Service Warranties</div>
          <div v-if="totalFiltered > 0" style="font-size:12px;color:#64748B;font-weight:500">
            Showing {{ startIndex + 1 }}–{{ Math.min(endIndex, totalFiltered) }} of {{ totalFiltered }} warranties
          </div>
        </div>

        <!-- Empty state -->
        <div v-if="filteredWarranties.length === 0" style="text-align:center;padding:48px 20px;color:#94A3B8">
          <Shield :size="36" style="margin:0 auto 10px;display:block;opacity:0.35" />
          <div style="font-size:14px;font-weight:600;color:#64748B">No repair warranties found</div>
          <div style="font-size:12px;margin-top:4px">Try adjusting your search query or status filter</div>
        </div>

        <div v-else style="overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;font-size:13px">
            <thead>
              <tr style="border-bottom:1px solid #E2E8F0">
                <th style="width:36px;padding:0 0 10px 0;"></th>
                <th style="text-align:left;padding:0 12px 10px 0;font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;white-space:nowrap">Ticket ID</th>
                <th style="text-align:left;padding:0 12px 10px 0;font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;white-space:nowrap">Customer</th>
                <th style="text-align:left;padding:0 12px 10px 0;font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;white-space:nowrap">Order Date</th>
                <th style="text-align:left;padding:0 12px 10px 0;font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;white-space:nowrap">Services Count</th>
                <th style="text-align:right;padding:0 12px 10px 0;font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;white-space:nowrap">Warranty Overview</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="w in paginatedWarranties" :key="w.orderId">
                <!-- Main Order Row -->
                <tr @click="toggleExpand(w.orderId)" style="border-bottom:1px solid #F1F5F9;cursor:pointer;background:#fff;" :style="expandedOrders[w.orderId] ? 'background:#F8FAFC;' : ''">
                  <!-- Expand Chevron -->
                  <td style="padding:12px 6px 12px 12px;text-align:center;">
                    <component :is="expandedOrders[w.orderId] ? ChevronDown : ChevronRight" :size="16" style="color:#64748B" />
                  </td>

                  <!-- Ticket ID -->
                  <td style="padding:12px 12px 12px 0">
                    <RouterLink :to="`/admin/orders/${w.orderId}`" @click.stop
                      style="font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;color:#7C3AED;text-decoration:none;background:#F5F3FF;padding:3px 8px;border-radius:6px;white-space:nowrap">
                      {{ w.orderId }}
                    </RouterLink>
                  </td>

                  <!-- Customer -->
                  <td style="padding:12px 12px 12px 0;color:#0F172A;font-weight:600;white-space:nowrap">
                    {{ w.customer?.name || 'Walk-in Customer' }}
                    <span v-if="w.customer?.phone" style="font-size:11px;color:#94A3B8;display:block;font-weight:400">{{ w.customer.phone }}</span>
                  </td>

                  <!-- Order Date -->
                  <td style="padding:12px 12px 12px 0;color:#64748B;white-space:nowrap">{{ w.orderDate }}</td>

                  <!-- Services count -->
                  <td style="padding:12px 12px 12px 0;color:#374151;font-weight:600;white-space:nowrap">
                    {{ w.services.length }} repair service{{ w.services.length > 1 ? 's' : '' }}
                  </td>

                  <!-- Warranty Overview Badges -->
                  <td style="padding:12px 12px 12px 0;text-align:right;">
                    <div style="display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-wrap:wrap">
                      <span v-if="w.activeCount > 0" style="padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0">
                        {{ w.activeCount }} Active
                      </span>
                      <span v-if="w.expiringCount > 0" style="padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;background:#FFFBEB;color:#B45309;border:1px solid #FDE68A">
                        {{ w.expiringCount }} Expiring Soon
                      </span>
                      <span v-if="w.expiredCount > 0" style="padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA">
                        {{ w.expiredCount }} Expired
                      </span>
                      <span v-if="w.pendingCount > 0" style="padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;background:#F1F5F9;color:#475569;border:1px solid #CBD5E1">
                        {{ w.pendingCount }} Pending
                      </span>
                      <span v-if="w.noWarrantyCount > 0 && !w.activeCount && !w.expiringCount && !w.expiredCount && !w.pendingCount" style="padding:3px 8px;border-radius:6px;font-size:11px;font-weight:600;background:#F1F5F9;color:#94A3B8;border:1px solid #CBD5E1">
                        No Warranty
                      </span>
                    </div>
                  </td>
                </tr>

                <!-- Expanded Per-Service Breakdown -->
                <tr v-if="expandedOrders[w.orderId]" :key="`${w.orderId}-expanded`" style="background:#F8FAFC;">
                  <td colspan="6" style="padding:12px 16px 18px 48px;border-bottom:1px solid #E2E8F0;">
                    <div style="background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:14px;box-shadow:0 1px 3px rgba(0,0,0,0.02)">
                      <div style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:10px">
                        Per-Service Warranty Details
                      </div>
                      <div style="overflow-x:auto;">
                        <table style="width:100%;border-collapse:collapse;font-size:12px;min-width:600px;">
                        <thead>
                          <tr style="border-bottom:1px solid #F1F5F9;text-align:left;color:#94A3B8;font-size:10px;font-weight:700;text-transform:uppercase;">
                            <th style="padding:6px 8px">Device</th>
                            <th style="padding:6px 8px">Service</th>
                            <th style="padding:6px 8px">Collected Date</th>
                            <th style="padding:6px 8px">Duration</th>
                            <th style="padding:6px 8px">Expiration Date</th>
                            <th style="padding:6px 8px;text-align:right">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="svc in w.services" :key="svc.serviceId" style="border-bottom:1px solid #F8FAFC">
                            <td style="padding:8px;font-weight:700;color:#0F172A">{{ svc.device }}</td>
                            <td style="padding:8px;color:#374151;font-weight:600">{{ svc.serviceName }}</td>
                            <td style="padding:8px;color:#64748B">{{ svc.collectedDate }}</td>
                            <td style="padding:8px;color:#64748B">{{ svc.warrantyDays > 0 ? svc.warrantyDays + ' days' : 'None' }}</td>
                            <td style="padding:8px;color:#64748B">{{ svc.expiryDate }}</td>
                            <td style="padding:8px;text-align:right">
                              <span v-if="svc.status === 'active'" style="padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0">
                                Active &middot; {{ svc.daysRemaining }}d left
                              </span>
                              <span v-else-if="svc.status === 'expiring'" style="padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;background:#FFFBEB;color:#B45309;border:1px solid #FDE68A">
                                Expiring &middot; {{ svc.daysRemaining }}d left
                              </span>
                              <span v-else-if="svc.status === 'expired'" style="padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA">
                                Expired
                              </span>
                              <span v-else-if="svc.status === 'pending'" style="padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;background:#F1F5F9;color:#475569;border:1px solid #CBD5E1">
                                Pending Collection
                              </span>
                              <span v-else style="padding:3px 8px;border-radius:6px;font-size:11px;font-weight:600;background:#F1F5F9;color:#94A3B8">
                                No Warranty
                              </span>
                            </td>
                          </tr>
                        </tbody>
                        </table>
                      </div>
                    </div>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>

        <!-- Pagination Controls -->
        <div v-if="totalPages > 1" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-top:20px;padding-top:16px;border-top:1px solid #F1F5F9;">
          <div style="font-size:12px;color:#64748B;font-weight:500;">
            Page <strong style="color:#0F172A;">{{ currentPage }}</strong> of <strong style="color:#0F172A;">{{ totalPages }}</strong>
          </div>

          <div style="display:flex;align-items:center;gap:6px;">
            <button
              @click="goToPage(currentPage - 1)"
              :disabled="currentPage <= 1"
              style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:8px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;"
              :style="currentPage <= 1 ? 'opacity:0.4;cursor:not-allowed;' : ''"
            >
              Previous
            </button>

            <!-- Page Number Pills -->
            <button
              v-for="p in visiblePages"
              :key="p"
              @click="goToPage(p)"
              :style="p === currentPage
                ? 'background:#7C3AED;color:#fff;border-color:#7C3AED;'
                : 'background:#fff;color:#475569;border-color:#E2E8F0;'"
              style="border:1px solid;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;"
            >
              {{ p }}
            </button>

            <button
              @click="goToPage(currentPage + 1)"
              :disabled="currentPage >= totalPages"
              style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:8px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;"
              :style="currentPage >= totalPages ? 'opacity:0.4;cursor:not-allowed;' : ''"
            >
              Next
            </button>
          </div>
        </div>

      </div>

    </div>
  </div>
</template>

<script setup>
import { watch,  ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Shield, Settings, Search, ChevronRight, ChevronDown, LoaderCircle } from 'lucide-vue-next'
import { useAdminStore } from '../../stores/adminStore'

const admin = useAdminStore()
const route = useRoute()
const router = useRouter()
const expandedOrders = ref({})
const pageLoading = ref(true)

// Pagination & Filtering state
const searchQuery = ref(route.query.q || '')
const selectedStatus = ref('all')
const currentPage = ref(Number(route.query.page) || 1)
const perPage = ref(15)





watch([searchQuery, currentPage], () => {
  router.replace({
    query: {
      ...route.query,
      q: searchQuery.value || undefined,
      page: currentPage.value > 1 ? currentPage.value : undefined
    }
  })
}, { deep: true })

onMounted(async () => {
  pageLoading.value = true
  try {
    const promises = []
    if (!admin.orders.length) promises.push(admin.fetchOrders({ perPage: 250, fetchStats: false }))
    if (!admin.services.length) promises.push(admin.fetchServices())
    if (promises.length) await Promise.allSettled(promises)
  } finally {
    pageLoading.value = false
  }
})

function toggleExpand(orderId) {
  expandedOrders.value[orderId] = !expandedOrders.value[orderId]
}

const activeCount = computed(() => admin.warranties.reduce((sum, w) => sum + w.activeCount, 0))
const expiringCount = computed(() => admin.warranties.reduce((sum, w) => sum + w.expiringCount, 0))
const expiredCount = computed(() => admin.warranties.reduce((sum, w) => sum + w.expiredCount, 0))
const pendingCount = computed(() => admin.warranties.reduce((sum, w) => sum + w.pendingCount, 0))

// Filtered warranties based on search and status filter
const filteredWarranties = computed(() => {
  let list = admin.warranties || []

  // Status Filter
  if (selectedStatus.value === 'active') {
    list = list.filter(w => w.activeCount > 0)
  } else if (selectedStatus.value === 'expiring') {
    list = list.filter(w => w.expiringCount > 0)
  } else if (selectedStatus.value === 'expired') {
    list = list.filter(w => w.expiredCount > 0)
  } else if (selectedStatus.value === 'pending') {
    list = list.filter(w => w.pendingCount > 0)
  }

  // Search Query
  const q = searchQuery.value.trim().toLowerCase()
  if (q) {
    list = list.filter(w => {
      const matchOrder = w.orderId?.toLowerCase().includes(q)
      const matchCust = w.customer?.name?.toLowerCase().includes(q) || w.customer?.phone?.includes(q)
      const matchService = w.services?.some(s => s.serviceName?.toLowerCase().includes(q) || s.device?.toLowerCase().includes(q))
      return matchOrder || matchCust || matchService
    })
  }

  return list
})

const totalFiltered = computed(() => filteredWarranties.value.length)
const totalPages = computed(() => Math.ceil(totalFiltered.value / perPage.value) || 1)
const startIndex = computed(() => (currentPage.value - 1) * perPage.value)
const endIndex = computed(() => startIndex.value + perPage.value)

const paginatedWarranties = computed(() => {
  return filteredWarranties.value.slice(startIndex.value, endIndex.value)
})

const visiblePages = computed(() => {
  const pages = []
  const maxVisible = 5
  let start = Math.max(1, currentPage.value - 2)
  let end = Math.min(totalPages.value, start + maxVisible - 1)

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

function goToPage(page) {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
</script>

<style scoped>
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
</style>
