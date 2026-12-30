<template>
  <div class="min-h-screen bg-[#fafafa] pb-20">
    <PageHeader title="Trend Analysis" subtitle="Revenue trends over time" :icon="TrendingUp" />

    <main class="p-6 max-w-[1200px] mx-auto space-y-6">
      <!-- Weekly trend -->
      <div class="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
        <h3 class="font-bold text-slate-700 mb-4">Weekly Revenue</h3>
        <div class="flex items-end gap-2 h-40">
          <div v-if="weeklyData.length === 0" class="w-full text-center text-slate-300 text-sm flex items-center justify-center">No data</div>
          <div v-for="d in weeklyData" :key="d.label" class="flex-1 flex flex-col items-center gap-1 group">
            <div class="text-[10px] font-bold text-slate-400 opacity-0 group-hover:opacity-100">₦{{ (d.revenue/1000).toFixed(0) }}k</div>
            <div class="w-full rounded-t-md bg-purple-600 hover:bg-purple-500 transition min-h-[4px]" :style="{ height: Math.max(4, (d.revenue/maxWeekly)*140)+'px' }"></div>
            <div class="text-[9px] text-slate-400 text-center">{{ d.label }}</div>
          </div>
        </div>
      </div>

      <!-- Monthly trend -->
      <div class="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
        <h3 class="font-bold text-slate-700 mb-4">Monthly Revenue</h3>
        <div class="flex items-end gap-2 h-48">
          <div v-if="monthlyData.length === 0" class="w-full text-center text-slate-300 text-sm flex items-center justify-center">No data</div>
          <div v-for="d in monthlyData" :key="d.label" class="flex-1 flex flex-col items-center gap-1 group">
            <div class="text-[10px] font-bold text-slate-400 opacity-0 group-hover:opacity-100">₦{{ (d.revenue/1000).toFixed(0) }}k</div>
            <div class="w-full rounded-t-md bg-indigo-500 hover:bg-indigo-400 transition min-h-[4px]" :style="{ height: Math.max(4, (d.revenue/maxMonthly)*180)+'px' }"></div>
            <div class="text-[9px] text-slate-400 text-center">{{ d.label }}</div>
          </div>
        </div>
      </div>

      <!-- Top services trend -->
      <div class="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
        <h3 class="font-bold text-slate-700 mb-4">Most Popular Services</h3>
        <div class="space-y-3">
          <div v-for="s in topServices" :key="s.name" class="flex items-center gap-3">
            <div class="text-sm font-bold text-slate-700 w-40 truncate">{{ s.name }}</div>
            <div class="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div class="h-full bg-purple-500 rounded-full" :style="{ width: (s.count/maxService*100)+'%' }"></div>
            </div>
            <div class="text-sm font-black text-slate-900 w-8 text-right">{{ s.count }}</div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import PageHeader from '../../components/admin/PageHeader.vue'
import { ArrowLeft, TrendingUp } from 'lucide-vue-next'
import { useDataStore } from '../../stores/dataStore'

const router = useRouter()
const data = useDataStore()

const weeklyData = computed(() => {
  const map = {}
  data.orders.forEach(o => {
    const d = o.createdAt?.toDate ? o.createdAt.toDate() : new Date(o.createdAt)
    const y = d.getFullYear(); const jan1 = new Date(y, 0, 1)
    const wn = Math.ceil(((d - jan1) / 86400000 + jan1.getDay() + 1) / 7)
    const key = `W${wn}`
    map[key] = (map[key] || 0) + (o.amountPaid || 0)
  })
  return Object.entries(map).slice(-8).map(([label, revenue]) => ({ label, revenue }))
})
const maxWeekly = computed(() => Math.max(...weeklyData.value.map(d => d.revenue), 1))

const monthlyData = computed(() => {
  const map = {}
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  data.orders.forEach(o => {
    const d = o.createdAt?.toDate ? o.createdAt.toDate() : new Date(o.createdAt)
    const key = months[d.getMonth()]
    map[key] = (map[key] || 0) + (o.amountPaid || 0)
  })
  return Object.entries(map).map(([label, revenue]) => ({ label, revenue }))
})
const maxMonthly = computed(() => Math.max(...monthlyData.value.map(d => d.revenue), 1))

const topServices = computed(() => {
  const map = {}
  data.orders.forEach(o => {
    ;(o.items || []).forEach(item => {
      ;(item.services || []).forEach(s => { map[s.service] = (map[s.service] || 0) + 1 })
    })
  })
  return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([name, count]) => ({ name, count }))
})
const maxService = computed(() => Math.max(...topServices.value.map(s => s.count), 1))
</script>
