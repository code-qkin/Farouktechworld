<template>
  <div class="min-h-screen bg-[#fafafa] pb-20">
    <PageHeader title="Part Usage & Sales" subtitle="Detailed history of inventory consumption & direct sales" :icon="History">
      <button @click="exportCsv" class="btn btn-outline btn-sm hidden sm:inline-flex"><Download :size="14" /> Export</button>
    </PageHeader>

    <main class="p-6 max-w-[1600px] mx-auto space-y-6">
      <div class="flex gap-4 border-b border-gray-200">
        <button v-for="tab in TABS" :key="tab.id" @click="activeTab = tab.id"
          :class="['pb-4 px-2 text-sm font-black flex items-center gap-2 border-b-2 transition', activeTab === tab.id ? 'border-purple-600 text-purple-700' : 'border-transparent text-slate-500 hover:text-slate-700']">
          <component :is="tab.icon" :size="18" /> {{ tab.label }}
          <span class="text-xs px-2 py-0.5 rounded-full" :class="activeTab === tab.id ? 'bg-purple-100 text-purple-700 font-bold' : 'bg-slate-100 text-slate-500 font-medium'">
            {{ tab.id === 'part_usage' ? partsUsedTotal : directSalesTotal }}
          </span>
        </button>
      </div>

      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div class="p-4 border-b border-gray-100 flex flex-col md:flex-row gap-4 bg-gray-50/50">
          <div class="relative flex-1">
            <Search class="absolute left-3 top-3 text-gray-400" :size="18" />
            <input v-model="search" class="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-purple-500 outline-none" placeholder="Search ticket, part, technician, customer..." />
          </div>
          <select v-model="timeFilter" class="pl-4 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-slate-600 outline-none">
            <option value="All">All Time</option>
            <option value="Today">Today</option>
            <option value="This Week">This Week</option>
            <option value="This Month">This Month</option>
          </select>
        </div>

        <div v-if="loading" class="p-16 flex flex-col items-center justify-center gap-3 text-slate-400">
          <LoaderCircle :size="28" class="animate-spin text-purple-600" />
          <span class="text-xs font-bold text-slate-500">Loading records...</span>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-sm whitespace-nowrap">
            <thead class="bg-white text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-gray-100">
              <tr>
                <th class="px-6 py-4">Date & Ticket</th>
                <th class="px-6 py-4">Item / Part</th>
                <th class="px-6 py-4">{{ activeTab === 'part_usage' ? 'Technician' : 'Seller' }}</th>
                <th class="px-6 py-4">Customer / Device</th>
                <th class="px-6 py-4 text-center">Qty</th>
                <th class="px-6 py-4 text-right">Unit Price</th>
                <th class="px-6 py-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-50">
              <tr v-if="paginated.length === 0">
                <td colspan="7" class="p-12 text-center text-slate-400 font-medium">No records found.</td>
              </tr>
              <tr v-for="item in paginated" :key="item.id" class="hover:bg-purple-50/50 transition cursor-pointer" @click="goToOrder(item.ticketId)">
                <td class="px-6 py-4">
                  <span class="font-mono text-xs font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded border border-purple-200">{{ item.ticketId || '—' }}</span>
                  <div class="text-[10px] text-slate-400 mt-1">{{ item.date }}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="font-bold text-slate-800">{{ item.itemName }}</div>
                  <div class="text-xs text-slate-500 mt-0.5">{{ item.category }}</div>
                </td>
                <td class="px-6 py-4 font-bold text-slate-700">
                  <span class="inline-flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full bg-purple-500"></span>
                    {{ activeTab === 'part_usage' ? item.technician : item.seller }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div class="font-bold text-slate-800">{{ item.customerName }}</div>
                  <div v-if="item.deviceModel" class="text-xs text-slate-400 mt-0.5">{{ item.deviceModel }}</div>
                </td>
                <td class="px-6 py-4 text-center">
                  <span class="bg-slate-100 text-slate-700 font-bold text-xs px-2.5 py-0.5 rounded-lg border border-slate-200">x{{ item.qty }}</span>
                </td>
                <td class="px-6 py-4 text-right text-slate-500 font-mono">
                  ₦{{ (item.price || 0).toLocaleString() }}
                </td>
                <td class="px-6 py-4 text-right">
                  <span class="font-mono font-black text-sm text-green-700 bg-green-50 px-2.5 py-1 rounded-lg border border-green-100">
                    ₦{{ (item.total || 0).toLocaleString() }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1 && !loading" class="p-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
          <span class="text-xs font-bold text-slate-500">
            {{ (page - 1) * PER_PAGE + 1 }}–{{ Math.min(page * PER_PAGE, totalCount) }} of {{ totalCount }}
          </span>
          <div class="flex gap-1">
            <button @click="page = Math.max(1, page - 1)" :disabled="page === 1" class="px-3 py-1.5 text-xs font-bold bg-white border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 cursor-pointer">
              ← Prev
            </button>
            <span class="px-3 py-1.5 text-xs font-black bg-white border border-gray-200 rounded-lg">{{ page }} / {{ totalPages }}</span>
            <button @click="page = Math.min(totalPages, page + 1)" :disabled="page === totalPages" class="px-3 py-1.5 text-xs font-bold bg-white border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 cursor-pointer">
              Next →
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import PageHeader from '../../components/admin/PageHeader.vue'
import { History, Search, Download, Wrench, ShoppingCart, LoaderCircle } from 'lucide-vue-next'
import { useAdminStore } from '../../stores/adminStore'
import http from '../../api/http'

const router = useRouter()
const route = useRoute()
const admin = useAdminStore()

const TABS = [
  { id: 'part_usage', label: 'Part Usage', icon: Wrench },
  { id: 'direct_sales', label: 'Direct Sales', icon: ShoppingCart }
]

const activeTab = ref(route.query.tab || 'part_usage')
const search = ref(route.query.search || '')
const timeFilter = ref(route.query.time || 'All')
const page = ref(Number(route.query.page) || 1)
const PER_PAGE = 25

const loading = ref(false)
const rawPartsUsed = ref([])
const partsUsedTotal = ref(0)

async function fetchPartsUsed() {
  loading.value = true
  try {
    const res = await http.get('/parts-used', {
      params: {
        per_page: 500,
        search: search.value || undefined,
        time: timeFilter.value !== 'All' ? timeFilter.value : undefined
      }
    })
    const data = res.data
    if (data && data.data) {
      rawPartsUsed.value = data.data
      partsUsedTotal.value = data.total || data.data.length
    } else if (Array.isArray(data)) {
      rawPartsUsed.value = data
      partsUsedTotal.value = data.length
    }
  } catch (e) {
    console.error('Failed to fetch parts used', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchPartsUsed()
  if (!admin.liveOrders || !admin.liveOrders.length) {
    admin.fetchOrders()
  }
})

function updateRoute() {
  router.replace({
    query: {
      tab: activeTab.value !== 'part_usage' ? activeTab.value : undefined,
      search: search.value || undefined,
      time: timeFilter.value !== 'All' ? timeFilter.value : undefined,
      page: page.value > 1 ? page.value : undefined
    }
  })
}

watch([search, timeFilter], () => {
  page.value = 1
  if (activeTab.value === 'part_usage') {
    fetchPartsUsed()
  }
  updateRoute()
})

watch(activeTab, () => {
  page.value = 1
  updateRoute()
})

watch(page, updateRoute)

function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  if (isNaN(d)) return dateStr
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const parsedPartsUsed = computed(() => {
  return rawPartsUsed.value.map(p => {
    const order = p.order_item?.order || {}
    const inv = p.inventory || {}
    const recorder = p.recorder || {}
    const cost = Number(p.unit_cost_price || inv.cost_price || inv.price || 0)
    const qty = Number(p.quantity || 1)
    return {
      id: `pu-${p.id}`,
      ticketId: order.ticket_id || '—',
      date: formatDate(p.created_at),
      rawDate: p.created_at,
      itemName: inv.name || p.notes || 'Part',
      category: inv.category || inv.type || (inv.model ? `Model: ${inv.model}` : 'Inventory'),
      technician: recorder.name || 'Unassigned',
      customerName: order.customer_name || 'Walk-in',
      deviceModel: p.order_item?.device_model || '',
      qty,
      price: cost,
      total: cost * qty
    }
  })
})

const directSales = computed(() => {
  const sales = []
  ;(admin.liveOrders || []).forEach(o => {
    const orderDate = o.created_at
    ;(o.items || []).forEach(item => {
      if (item.type === 'product' && !item.voided) {
        const qty = Number(item.qty || 1)
        const price = Number(item.unit_price || 0)
        sales.push({
          id: `sale-${item.id}`,
          ticketId: o.ticket_id || '—',
          date: formatDate(orderDate),
          rawDate: orderDate,
          itemName: item.product_name || item.name || 'Product',
          category: 'Direct Sale',
          seller: o.creator?.name || 'Store Sales',
          customerName: o.customer_name || 'Walk-in',
          deviceModel: '',
          qty,
          price,
          total: Number(item.total || price * qty)
        })
      }
    })
  })
  return sales
})

const directSalesTotal = computed(() => directSales.value.length)

const filtered = computed(() => {
  const arr = activeTab.value === 'part_usage' ? parsedPartsUsed.value : directSales.value
  const term = (search.value || '').toLowerCase().trim()
  const now = new Date()

  return arr.filter(item => {
    if (term) {
      const target = `${item.itemName} ${item.ticketId} ${item.customerName} ${item.technician || item.seller || ''} ${item.category}`.toLowerCase()
      if (!target.includes(term)) return false
    }

    if (activeTab.value === 'direct_sales' && timeFilter.value !== 'All' && item.rawDate) {
      const d = new Date(item.rawDate)
      const sod = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      if (timeFilter.value === 'Today' && d < sod) return false
      if (timeFilter.value === 'This Week') {
        const s = new Date(now)
        s.setDate(now.getDate() - now.getDay())
        s.setHours(0, 0, 0, 0)
        if (d < s) return false
      }
      if (timeFilter.value === 'This Month' && d < new Date(now.getFullYear(), now.getMonth(), 1)) return false
    }

    return true
  })
})

const totalCount = computed(() => filtered.value.length)
const totalPages = computed(() => Math.max(1, Math.ceil(totalCount.value / PER_PAGE)))
const paginated = computed(() => filtered.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE))

function goToOrder(ticketId) {
  if (ticketId && ticketId !== '—') {
    router.push('/admin/orders/' + ticketId)
  }
}

function exportCsv() {
  const rows = filtered.value.map(i => ({
    Date: i.date,
    Ticket: i.ticketId,
    Item: i.itemName,
    Category: i.category,
    Staff: activeTab.value === 'part_usage' ? i.technician : i.seller,
    Customer: i.customerName,
    Qty: i.qty,
    Price: i.price,
    Total: i.total
  }))
  if (!rows.length) return
  const csv = [Object.keys(rows[0]).join(','), ...rows.map(r => Object.values(r).map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n')
  const a = document.createElement('a')
  a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
  a.download = `${activeTab.value === 'part_usage' ? 'parts-used' : 'direct-sales'}.csv`
  a.click()
}
</script>
