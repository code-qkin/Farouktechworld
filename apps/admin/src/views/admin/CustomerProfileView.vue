<template>
  <div style="min-height:100vh;background:#F1F5F9;padding-bottom:80px;">

    <!-- Sticky header -->
    <div style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20;">
      <div style="display:flex;align-items:center;gap:10px;">
        <button @click="goBack" style="width:32px;height:32px;border-radius:8px;border:1px solid #E2E8F0;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#64748B;">
          <ArrowLeft :size="15" />
        </button>
        <div>
          <div style="font-size:15px;font-weight:700;color:#0F172A;line-height:1.2;">{{ customer?.name || 'Customer' }}</div>
          <div style="font-size:11px;color:#94A3B8;font-weight:500;">{{ customer?.phone || '' }}</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <MoneyToggleBtn />
        <button @click="admin.openPos(); $router.push('/admin/pos')" :style="primaryBtn">
          <span style="font-size:16px;line-height:1;">+</span> New Ticket
        </button>
      </div>
    </div>

    <!-- Loading state -->
    <div v-if="admin.customersLoading && !customer" style="padding:80px;text-align:center;color:#7C3AED;font-size:13px;font-weight:600;">
      <div style="display:inline-flex;align-items:center;gap:10px;">
        <div style="width:22px;height:22px;border:3px solid #E2E8F0;border-top-color:#7C3AED;border-radius:50%;animation:spin 0.7s linear infinite;"></div>
        Loading customer profile...
      </div>
    </div>

    <!-- Not found -->
    <div v-else-if="!customer" style="padding:60px;text-align:center;color:#94A3B8;font-size:14px;font-weight:500;">
      Customer not found.
    </div>

    <!-- Content -->
    <main v-if="customer" style="max-width:1100px;margin:0 auto;padding:24px;">

      <!-- Profile + stats grid -->
      <div style="display:grid;grid-template-columns:1fr 3fr;gap:16px;align-items:start;">

        <!-- Profile card -->
        <div :style="card">
          <div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;">
            <div style="width:56px;min-height:56px;height:auto;flex-wrap:wrap;gap:10px;border-radius:50%;background:#EDE9FE;color:#7C3AED;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:22px;">
              {{ customer.name?.[0]?.toUpperCase() }}
            </div>
            <div>
              <div style="font-size:19px;font-weight:800;color:#0F172A;letter-spacing:-0.01em;">{{ customer.name }}</div>
              <div style="font-size:13px;color:#64748B;margin-top:3px;">{{ customer.phone }}</div>
            </div>
            <span v-if="customer.returning" style="background:#F5F3FF;color:#6D28D9;font-size:10px;font-weight:700;padding:3px 10px;border-radius:20px;">Returning</span>
            <div style="font-size:12px;color:#94A3B8;font-weight:500;">Joined: {{ joinedDate }}</div>
          </div>
        </div>

        <!-- Stat cards -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:16px;">
          <div :style="card">
            <div :style="statLabel">Total Orders</div>
            <div :style="statValue">{{ customerOrders.length }}</div>
          </div>
          <div :style="card">
            <div :style="statLabel">Total Spent</div>
            <div :style="[statValue, { color: '#15803D' }]">{{ admin.money(totalSpent) }}</div>
          </div>
          <div :style="card">
            <div :style="statLabel">Outstanding</div>
            <div :style="[statValue, { color: outstanding > 0 ? '#DC2626' : '#0F172A' }]">{{ admin.money(outstanding) }}</div>
          </div>
        </div>
      </div>

      <!-- Outstanding callout -->
      <div v-if="outstanding > 0" style="background:#FEF2F2;border:1px solid #FECACA;border-radius:12px;padding:14px 16px;margin-top:16px;font-size:13px;color:#991B1B;font-weight:600;">
        {{ admin.money(outstanding) }} owed across open orders — follow up on collection.
      </div>

      <!-- Orders table -->
      <div :style="card" style="margin-top:20px;padding:0;overflow:hidden;">
        <div style="padding:14px 18px;border-bottom:1px solid #F1F5F9;font-size:13px;font-weight:700;color:#0F172A;">Order History</div>
        <div v-if="ordersLoading" style="padding:36px;text-align:center;display:flex;align-items:center;justify-content:center;gap:10px;color:#94A3B8;font-size:13px;">
          <div style="width:20px;height:20px;border:2px solid #E2E8F0;border-top-color:#7C3AED;border-radius:50%;animation:spin 0.7s linear infinite;"></div>
          Loading orders…
        </div>
        <div v-else-if="customerOrders.length === 0" style="padding:36px;text-align:center;font-size:13px;color:#94A3B8;font-weight:500;">No orders on file.</div>
        <div v-if="!ordersLoading && customerOrders.length > 0" style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;min-width:680px;">
            <thead>
              <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;">
                <th :style="th">Ticket</th>
                <th :style="th">Date</th>
                <th :style="th">Type</th>
                <th :style="th" style="text-align:right;">Total</th>
                <th :style="th">Status</th>
                <th :style="th">Payment</th>
                <th :style="th">View</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="o in customerOrders"
                :key="o.id"
                @click="$router.push('/admin/orders/' + o.id)"
                style="border-bottom:1px solid #F1F5F9;cursor:pointer;"
                class="row-hover"
              >
                <td style="padding:13px 16px;vertical-align:middle;">
                  <span style="font-family:'JetBrains Mono',monospace;color:#7C3AED;background:#F5F3FF;padding:3px 8px;border-radius:6px;font-size:12px;font-weight:600;">{{ o.id }}</span>
                </td>
                <td style="padding:13px 16px;vertical-align:middle;font-size:12px;color:#94A3B8;">{{ o.date }}</td>
                <td style="padding:13px 16px;vertical-align:middle;">
                  <span :style="typeBadge(o.type)">{{ admin.typeLabel(o.type) }}</span>
                </td>
                <td style="padding:13px 16px;vertical-align:middle;text-align:right;font-size:13px;font-weight:700;color:#0F172A;">{{ admin.money(o.total) }}</td>
                <td style="padding:13px 16px;vertical-align:middle;">
                  <span :style="statusBadge(o.status)">{{ {pending:'Pending',in_progress:'In Progress',ready:'Ready for Pickup',completed:'Completed',collected:'Collected',void:'Void'}[o.status] || o.status }}</span>
                </td>
                <td style="padding:13px 16px;vertical-align:middle;">
                  <span :style="payBadge(o.pay)">{{ o.pay }}</span>
                </td>
                <td style="padding:13px 16px;vertical-align:middle;">
                  <Eye :size="14" style="color:#94A3B8;" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </main>
  </div>
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import { computed, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminStore } from '../../stores/adminStore'
import { ArrowLeft, Eye } from 'lucide-vue-next'
import http from '../../api/http'

const route = useRoute()
const router = useRouter()
const admin = useAdminStore()

function goBack() {
  if (window.history.state && window.history.state.back) {
    router.back()
  } else {
    router.push('/admin/customers')
  }
}

const phone = route.params.phone

const customer = computed(() => admin.customers.find(c => c.phone.replace(/\s/g, '') === phone) || null)

const customerOrders = ref([])
const ordersLoading  = ref(false)

onMounted(async () => {
  if (!admin.customers.length) {
    admin.fetchCustomers()
  }
  ordersLoading.value = true
  try {
    const { data } = await http.get('/orders', { params: { search: phone, per_page: 200, page: 1 } })
    const raw = data.data ?? data
    customerOrders.value = raw.map(o => ({
      ...o,
      id:     o.ticket_id,
      type:   o.order_type,
      total:  o.total_cost,
      date:   o.created_at ? new Date(o.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '',
      pay:    o.payment_status === 'Paid' ? 'paid' : o.payment_status === 'Part Payment' ? 'part' : 'unpaid',
      status: { 'Ready for Pickup': 'ready', 'In Progress': 'in_progress', 'Collected': 'collected', 'Completed': 'completed', 'Pending': 'pending', 'Void': 'void' }[o.status] ?? (o.status || '').toLowerCase().replace(/\s+/g, '_'),
      customer: { name: o.customer_name, phone: o.customer_phone },
    }))
  } catch (err) {
    console.error('Failed to load customer orders:', err)
  } finally {
    ordersLoading.value = false
  }
})

const totalSpent  = computed(() => customerOrders.value.filter(o => o.status !== 'void').reduce((s, o) => s + (o.total ?? 0), 0))
const outstanding = computed(() => customerOrders.value.filter(o => o.status !== 'void' && o.pay !== 'paid').reduce((s, o) => s + (o.total - (o.amount_paid ?? 0)), 0))

const joinedDate = computed(() => {
  if (!customerOrders.value.length) return customer.value?.last || '—'
  // Use seed last date as proxy for joined (earliest order date)
  return customerOrders.value[customerOrders.value.length - 1]?.date || customer.value?.last || '—'
})

const card = 'background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px'
const statValue = 'font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#0F172A;margin-top:6px;'
const statLabel = 'font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8'
const primaryBtn = 'background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px'
const th = 'padding:11px 16px;text-align:left;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em;'

function statusBadge(s) {
  const m = {
    pending: 'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
    in_progress: 'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
    ready: 'background:#F5F3FF;color:#6D28D9;border:1px solid #DDD6FE',
    completed: 'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
    collected: 'background:#1E293B;color:#fff;border:1px solid #334155',
    void: 'background:#F1F5F9;color:#94A3B8;border:1px solid #E2E8F0',
  }
  return (m[s] || m.void) + ';display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;text-transform:capitalize'
}

function payBadge(p) {
  const m = {
    paid: 'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
    part: 'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
    unpaid: 'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA',
  }
  return (m[p] || m.unpaid) + ';display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700'
}

function typeBadge(type) {
  const key = String(type || '').toLowerCase()
  const m = {
    repair: 'background:#F5F3FF;color:#6D28D9;',
    product: 'background:#EFF6FF;color:#1D4ED8;',
    store_sale: 'background:#EFF6FF;color:#1D4ED8;',
    sale: 'background:#EFF6FF;color:#1D4ED8;',
    mixed: 'background:#FFFBEB;color:#B45309;',
  }
  return (m[key] || m.repair) + 'font-size:11px;font-weight:700;padding:3px 8px;border-radius:6px;white-space:nowrap;'
}
</script>

<style scoped>
.row-hover:hover { background: #F8FAFC; }
@keyframes spin { to { transform: rotate(360deg) } }
</style>
