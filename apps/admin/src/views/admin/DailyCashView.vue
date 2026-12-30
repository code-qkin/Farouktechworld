<template>
  <div style="min-height:100vh;background:#F1F5F9;font-family:'Inter',system-ui,sans-serif;padding-bottom:80px">

    <!-- HEADER -->
    <header style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20" class="no-print">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:32px;height:32px;border-radius:9px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;flex-shrink:0">
          <Banknote :size="16"/>
        </div>
        <div>
          <div style="font-size:15px;font-weight:700;color:#0F172A">Daily Cash Summary</div>
          <div style="font-size:11px;color:#94A3B8">{{ today }}</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <MoneyToggleBtn />
        <button @click="window.print()"
          style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
          <Printer :size="15"/>Print
        </button>
      </div>
    </header>

    <main style="max-width:900px;margin:0 auto;padding:24px;display:flex;flex-direction:column;gap:20px">

      <!-- STAT CARDS -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px">
        <!-- Total Collected -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">
          <div style="display:flex;align-items:center;gap:9px;margin-bottom:10px">
            <div style="width:30px;height:30px;border-radius:9px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;flex-shrink:0">
              <Banknote :size="15"/>
            </div>
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8">Total Collected</div>
          </div>
          <div style="font-size:26px;font-weight:900;color:#7C3AED">{{ admin.money(totalCollected) }}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:4px">{{ todayPayments.length }} payment{{ todayPayments.length !== 1 ? 's' : '' }}</div>
        </div>

        <!-- Cash -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">
          <div style="display:flex;align-items:center;gap:9px;margin-bottom:10px">
            <div style="width:30px;height:30px;border-radius:9px;background:#F0FDF4;color:#16A34A;display:flex;align-items:center;justify-content:center;flex-shrink:0">
              <Wallet :size="15"/>
            </div>
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8">Cash</div>
          </div>
          <div style="font-size:26px;font-weight:900;color:#16A34A">{{ admin.money(cashAmount) }}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:4px">Physical cash collected</div>
        </div>

        <!-- Transfer -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">
          <div style="display:flex;align-items:center;gap:9px;margin-bottom:10px">
            <div style="width:30px;height:30px;border-radius:9px;background:#EFF6FF;color:#1D4ED8;display:flex;align-items:center;justify-content:center;flex-shrink:0">
              <ArrowRightLeft :size="15"/>
            </div>
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8">Transfer</div>
          </div>
          <div style="font-size:26px;font-weight:900;color:#1D4ED8">{{ admin.money(transferAmount) }}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:4px">Moniepoint / Opay / Bank</div>
        </div>
      </div>

      <!-- PAYMENT METHOD BREAKDOWN -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">
        <div style="font-size:13px;font-weight:700;color:#0F172A;margin-bottom:14px">Payment Method Breakdown</div>
        <div v-if="byMethod.length === 0" style="text-align:center;padding:20px;color:#94A3B8;font-size:13px">No payments today</div>
        <div v-for="m in byMethod" :key="m.method"
          style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #F1F5F9">
          <div style="display:flex;align-items:center;gap:10px">
            <div :style="methodDot(m.method)"></div>
            <span style="font-size:13px;font-weight:600;color:#334155">{{ m.method }}</span>
          </div>
          <span :style="'font-size:14px;font-weight:800;' + methodColor(m.method)">{{ admin.money(m.amount) }}</span>
        </div>
      </div>

      <!-- TODAY'S PAYMENTS TABLE -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">
        <div style="font-size:13px;font-weight:700;color:#0F172A;margin-bottom:14px">Today's Payments</div>
        <div v-if="todayPayments.length === 0" style="text-align:center;padding:24px;color:#94A3B8;font-size:13px">No payments recorded today</div>
        <div v-else style="border:1px solid #F1F5F9;border-radius:12px;overflow:hidden">
          <div style="display:grid;grid-template-columns:100px 90px 1fr 120px 110px;padding:9px 14px;background:#F8FAFC;font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em">
            <div>Time</div>
            <div>Order</div>
            <div>Customer</div>
            <div>Method</div>
            <div style="text-align:right">Amount</div>
          </div>
          <div v-for="(p, i) in todayPayments" :key="i"
            style="display:grid;grid-template-columns:100px 90px 1fr 120px 110px;padding:10px 14px;border-top:1px solid #F1F5F9;align-items:center">
            <div style="font-size:11px;color:#94A3B8;font-family:'JetBrains Mono',monospace">{{ p.date }}</div>
            <div style="font-family:'JetBrains Mono',monospace;color:#7C3AED;font-size:12px;font-weight:700">{{ p.orderId }}</div>
            <div style="font-size:13px;font-weight:600;color:#334155">{{ p.customer }}</div>
            <div>
              <span :style="methodBadge(p.method)">{{ p.method }}</span>
            </div>
            <div style="text-align:right;font-size:14px;font-weight:800;color:#16A34A">{{ admin.money(p.amount) }}</div>
          </div>
        </div>
      </div>

      <!-- ORDERS CREATED TODAY -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">
        <div style="font-size:13px;font-weight:700;color:#0F172A;margin-bottom:14px">Orders Created Today</div>
        <div v-if="todayOrders.length === 0" style="text-align:center;padding:24px;color:#94A3B8;font-size:13px">No orders today</div>
        <div v-for="o in todayOrders" :key="o.id"
          style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #F1F5F9">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-family:'JetBrains Mono',monospace;color:#7C3AED;background:#F5F3FF;padding:3px 8px;border-radius:6px;font-size:12px;font-weight:600">{{ o.id }}</span>
            <div>
              <div style="font-size:13px;font-weight:600;color:#0F172A">{{ o.customer.name }}</div>
              <div style="font-size:11px;color:#94A3B8;margin-top:1px">{{ o.customer.phone }}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            <span :style="statusBadge(o.status)">{{ admin.statusLabel(o.status) }}</span>
            <span style="font-size:14px;font-weight:800;color:#0F172A">{{ admin.money(o.total) }}</span>
          </div>
        </div>
      </div>

    </main>
  </div>
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import { watch,  computed, onMounted } from 'vue'
import { Banknote, Printer, Wallet, ArrowRightLeft } from 'lucide-vue-next'
import { useAdminStore } from '../../stores/adminStore'

const admin = useAdminStore()
const route = useRoute()
const router = useRouter()



onMounted(() => { if (!admin.orders.length) admin.fetchOrders({ perPage: 200 }) })

const todayStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const today = todayStr

const todayOrders = computed(() => {
  const d = new Date().toDateString()
  return admin.orders.filter(o => new Date(o.created_at).toDateString() === d && o.status !== 'void')
})


const todayPayments = computed(() => {
  const d = new Date().toDateString()
  const pmts = []
  admin.orders.forEach(o => {
    o.payments.forEach(p => {
      if (p.date && new Date(p.date).toDateString() === d) {
        pmts.push({ ...p, orderId: o.id, customer: o.customer.name })
      }
    })
  })
  return pmts
})

const byMethod = computed(() => {
  const m = {}
  todayPayments.value.forEach(p => {
    if (!m[p.method]) m[p.method] = 0
    m[p.method] += p.amount
  })
  return Object.entries(m).map(([method, amount]) => ({ method, amount }))
})

const totalCollected = computed(() => todayPayments.value.reduce((s, p) => s + p.amount, 0))
const cashAmount = computed(() => todayPayments.value.filter(p => p.method === 'Cash').reduce((s, p) => s + p.amount, 0))
const transferAmount = computed(() => totalCollected.value - cashAmount.value)

function methodDot(method) {
  const colors = { Cash: '#16A34A', Moniepoint: '#1D4ED8', Opay: '#D97706', 'Bank Transfer': '#7C3AED' }
  const c = colors[method] || '#94A3B8'
  return `width:10px;height:10px;border-radius:50%;background:${c};flex-shrink:0`
}

function methodColor(method) {
  const colors = { Cash: 'color:#16A34A', Moniepoint: 'color:#1D4ED8', Opay: 'color:#D97706', 'Bank Transfer': 'color:#7C3AED' }
  return colors[method] || 'color:#334155'
}

function methodBadge(method) {
  const styles = {
    Cash: 'background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0',
    Moniepoint: 'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
    Opay: 'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
    'Bank Transfer': 'background:#F5F3FF;color:#7C3AED;border:1px solid #DDD6FE',
  }
  const s = styles[method] || 'background:#F1F5F9;color:#64748B;border:1px solid #E2E8F0'
  return s + ';display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700'
}

function statusBadge(s) {
  const m = {
    pending:     'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
    in_progress: 'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
    ready:       'background:#F5F3FF;color:#6D28D9;border:1px solid #DDD6FE',
    completed:   'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
    collected:   'background:#1E293B;color:#fff;border:1px solid #334155',
    void:        'background:#F1F5F9;color:#94A3B8;border:1px solid #E2E8F0',
  }
  const key = (s || '').toLowerCase().replace(/\s+/g, '_')
  return (m[key] || m.void) + ';display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700'
}
</script>
