<template>
  <div class="min-h-screen bg-[#fafafa] pb-20">
    <PageHeader title="Collected Phones" subtitle="Devices picked up by customers" :icon="CheckCircle" />

    <main class="p-6 max-w-[1200px] mx-auto space-y-6">
      <div class="grid grid-cols-2 gap-4">
        <div class="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Collected</p>
          <p class="text-2xl font-black text-green-600 mt-1">{{ collected.length }}</p>
        </div>
        <div class="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">This Week</p>
          <p class="text-2xl font-black text-slate-900 mt-1">{{ thisWeek.length }}</p>
        </div>
      </div>

      <div class="relative">
        <Search class="absolute left-3 top-3 text-gray-400" :size="18" />
        <input v-model="search" class="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-purple-500 outline-none shadow-sm" placeholder="Search ticket, customer..." />
      </div>

      <div class="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left whitespace-nowrap">
            <thead class="bg-white text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-gray-100">
              <tr><th class="px-6 py-4">Ticket</th><th class="px-6 py-4">Customer</th><th class="px-6 py-4">Device</th><th class="px-6 py-4 text-right">Total</th><th class="px-6 py-4">Date</th></tr>
            </thead>
            <tbody class="divide-y divide-gray-50">
              <tr v-if="filtered.length === 0"><td colspan="5" class="p-12 text-center text-slate-400">No collected phones.</td></tr>
              <tr v-for="o in filtered" :key="o.id" class="hover:bg-green-50/30 cursor-pointer" @click="router.push('/admin/orders/'+o.ticketId)">
                <td class="px-6 py-4"><span class="font-mono text-xs font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded">{{ o.ticketId }}</span></td>
                <td class="px-6 py-4 font-bold text-slate-800">{{ o.customer?.name }}</td>
                <td class="px-6 py-4 text-slate-600">{{ o.items?.[0]?.deviceModel || '—' }}</td>
                <td class="px-6 py-4 text-right font-bold text-slate-900">₦{{ (o.totalCost||0).toLocaleString() }}</td>
                <td class="px-6 py-4 text-[10px] text-slate-400">{{ formatDate(o.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import PageHeader from '../../components/admin/PageHeader.vue'
import { ArrowLeft, CheckCircle, Search } from 'lucide-vue-next'
import { useDataStore } from '../../stores/dataStore'

const router = useRouter()
const data = useDataStore()
const search = ref('')

const collected = computed(() => data.orders.filter(o => o.status === 'Collected'))
const now = new Date()
const weekStart = new Date(now); weekStart.setDate(now.getDate()-now.getDay()); weekStart.setHours(0,0,0,0)
const thisWeek = computed(() => collected.value.filter(o => { const d = o.createdAt?.toDate ? o.createdAt.toDate() : new Date(o.createdAt); return d >= weekStart }))

const filtered = computed(() => {
  const t = search.value.toLowerCase()
  return collected.value.filter(o => !t || `${o.ticketId} ${o.customer?.name}`.toLowerCase().includes(t))
})
function formatDate(v) { const d = v?.toDate ? v.toDate() : new Date(v); return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }) }
</script>
