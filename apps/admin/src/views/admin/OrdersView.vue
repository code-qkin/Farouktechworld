<template>
  <div style="min-height:100vh;background:#F1F5F9;font-family:'Inter',system-ui,sans-serif;">

    <!-- Sticky Header -->
    <header style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20;">
      <div style="display:flex;align-items:center;gap:10px;">
        <div style="width:32px;height:32px;border-radius:9px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <ClipboardList :size="16" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:700;color:#0F172A;line-height:1.2;">Orders</div>
          <div style="font-size:12px;color:#94A3B8;line-height:1.2;">Manage repair tickets and sales</div>
        </div>
      </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <MoneyToggleBtn />
          <button @click="fetchNow(1)" style="background:#F1F5F9;color:#475569;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;transition:0.2s" onmouseover="this.style.background='#E2E8F0';this.style.color='#0F172A'" onmouseout="this.style.background='#F1F5F9';this.style.color='#475569'">
            <RefreshCw :size="14" :class="{ 'spin-anim': admin.ordersLoading }" /> Refresh
          </button>
          <button @click="exportOrders" :disabled="admin.ordersLoading || !admin.filteredOrders.length" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;color:#475569;cursor:pointer;display:flex;align-items:center;gap:6px;" :style="{ opacity: (admin.ordersLoading || !admin.filteredOrders.length) ? 0.5 : 1, cursor: (admin.ordersLoading || !admin.filteredOrders.length) ? 'not-allowed' : 'pointer' }">
            <Download :size="14" /> Export
          </button>

          <button @click="admin.openPos(); $router.push('/admin/pos')" style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;">
            <Plus :size="14" /> New Ticket
          </button>
        </div>
    </header>

    <div style="padding:24px;">

      <!-- 4 Stat Cards -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-top:20px;">

        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px 18px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px;">Orders Found</div>
          <div style="font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#0F172A;line-height:1;">{{ admin.ordersMeta.total }}</div>
        </div>

        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px 18px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px;">Pending Jobs</div>
          <div style="font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#0F172A;line-height:1;">{{ admin.orderFilterStats.pendingCount }}</div>
        </div>

        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px 18px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px;">Ready for Pickup</div>
          <div style="font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#0F172A;line-height:1;">{{ admin.orderFilterStats.readyCount }}</div>
        </div>

        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px 18px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px;">Unpaid Balance</div>
          <div style="font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#DC2626;line-height:1;">{{ admin.money(admin.orderFilterStats.unpaidBalance) }}</div>
        </div>

      </div>

      <!-- Filter Bar -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:14px 16px;margin-top:20px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;">

        <!-- Search -->
        <div style="position:relative;flex-shrink:0;">
          <Search :size="14" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none;" />
          <input
            v-model="admin.orderSearch"
            @input="onSearchInput"
            placeholder="Search ticket, customer or phone..."
            style="width:240px;padding:8px 10px 8px 34px;border:1px solid #E2E8F0;border-radius:10px;font-size:13px;outline:none;color:#0F172A;font-family:inherit;"
          />
        </div>

        <!-- Time Pills -->
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <button v-for="t in timePills" :key="t.val" @click="selectTimePill(t.val)"
            :style="admin.orderTime === t.val
              ? 'background:#7C3AED;color:#fff;padding:6px 12px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;border:none;display:flex;align-items:center;gap:5px;'
              : 'background:#F1F5F9;color:#64748B;padding:6px 12px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;border:none;display:flex;align-items:center;gap:5px;'">
            <Calendar v-if="t.val === 'custom'" :size="12" />
            {{ t.label }}
          </button>
        </div>

        <!-- Custom Date Range Inputs -->
        <div v-if="admin.orderTime === 'custom'" style="display:flex;align-items:center;gap:8px;background:#F8FAFC;padding:4px 10px;border-radius:10px;border:1px solid #CBD5E1;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:5px;">
            <span style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;">From</span>
            <input
              type="date"
              v-model="admin.orderFromDate"
              @change="onCustomDateChange"
              style="border:1px solid #CBD5E1;border-radius:6px;padding:4px 8px;font-size:12px;color:#0F172A;background:#fff;outline:none;font-family:inherit;cursor:pointer;"
            />
          </div>
          <div style="display:flex;align-items:center;gap:5px;">
            <span style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;">To</span>
            <input
              type="date"
              v-model="admin.orderToDate"
              @change="onCustomDateChange"
              style="border:1px solid #CBD5E1;border-radius:6px;padding:4px 8px;font-size:12px;color:#0F172A;background:#fff;outline:none;font-family:inherit;cursor:pointer;"
            />
          </div>
          <button
            v-if="admin.orderFromDate || admin.orderToDate"
            @click="clearCustomDates"
            title="Clear date range"
            style="background:#F1F5F9;border:1px solid #E2E8F0;border-radius:6px;color:#64748B;cursor:pointer;display:flex;align-items:center;padding:3px;margin-left:2px;"
          >
            <X :size="12" />
          </button>
        </div>

        <!-- Status -->
        <select v-model="admin.orderStatus" @change="onFilterChange" style="border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;font-size:13px;background:#fff;outline:none;color:#374151;font-family:inherit;cursor:pointer;">
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="ready">Ready for Pickup</option>
          <option value="completed">Completed</option>
          <option value="collected">Collected</option>
          <option value="void">Void</option>
        </select>

        <!-- Type -->
        <select v-model="admin.orderType" @change="onFilterChange" style="border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;font-size:13px;background:#fff;outline:none;color:#374151;font-family:inherit;cursor:pointer;">
          <option value="all">All Types</option>
          <option value="repair">Repair</option>
          <option value="product">Product Sale</option>
          <option value="mixed">Mixed</option>
          <option value="warranty">Warranty</option>
          <option value="return">Return</option>
        </select>

        <!-- Payment -->
        <select v-model="admin.orderPay" @change="onFilterChange" style="border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;font-size:13px;background:#fff;outline:none;color:#374151;font-family:inherit;cursor:pointer;">
          <option value="all">All Payments</option>
          <option value="paid">Paid</option>
          <option value="part">Part Paid</option>
          <option value="unpaid">Unpaid</option>
          <option value="void">Void</option>
          <option value="settled">Settled</option>
        </select>

      </div>

      <!-- Orders Table -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);margin-top:16px;overflow:hidden;">

        <!-- Loading -->
        <div v-if="admin.ordersLoading" style="display:flex;align-items:center;justify-content:center;padding:60px 20px;gap:12px;">
          <div style="width:28px;height:28px;border:3px solid #E2E8F0;border-top-color:#7C3AED;border-radius:50%;animation:spin 0.7s linear infinite;"></div>
          <span style="font-size:14px;color:#94A3B8;font-weight:500;">Loading orders…</span>
        </div>

        <!-- Empty State -->
        <div v-else-if="admin.filteredOrders.length === 0" style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:60px 20px;gap:12px;">
          <ClipboardList :size="40" style="color:#E2E8F0;" />
          <div style="font-size:15px;font-weight:600;color:#94A3B8;">No orders match your filters</div>
          <button @click="clearFilters()" style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:600;cursor:pointer;margin-top:4px;">
            Clear Filters
          </button>
        </div>

        <!-- Table -->
        <div v-else style="overflow-x:auto;">
          <table style="width:100%;min-width:880px;border-collapse:collapse;">
            <thead>
              <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;">
                <th style="padding:11px 16px;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;text-align:left;">Ticket</th>
                <th style="padding:11px 16px;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;text-align:left;">Customer</th>
                <th style="padding:11px 16px;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;text-align:left;">Type</th>
                <th style="padding:11px 16px;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;text-align:right;">Total</th>
                <th style="padding:11px 16px;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;text-align:left;">Status</th>
                <th style="padding:11px 16px;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;text-align:left;">Payment</th>
                <th style="padding:11px 16px;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;text-align:center;"></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="order in admin.filteredOrders"
                :key="order.id"
                @click="openOrder(order.id)"
                style="border-bottom:1px solid #F1F5F9;cursor:pointer;transition:background 0.1s;"
                @mouseenter="e => e.currentTarget.style.background='#F8FAFC'"
                @mouseleave="e => e.currentTarget.style.background=''"
              >
                <!-- Ticket -->
                <td style="padding:12px 16px;vertical-align:middle;">
                  <span style="font-family:'JetBrains Mono',monospace;color:#7C3AED;background:#F5F3FF;padding:3px 8px;border-radius:6px;font-size:12px;font-weight:600;">{{ order.id }}</span>
                  <div style="font-size:11px;color:#94A3B8;margin-top:4px;">{{ order.date }}</div>
                </td>
                <!-- Customer -->
                <td style="padding:12px 16px;vertical-align:middle;">
                  <div style="font-size:13px;font-weight:600;color:#0F172A;">{{ order.customer.name }}</div>
                  <div style="font-size:11px;color:#94A3B8;margin-top:2px;">{{ order.customer.phone }}</div>
                </td>
                <!-- Type -->
                <td style="padding:12px 16px;vertical-align:middle;">
                  <span :style="typeBadge(order.type)">{{ admin.typeLabel(order.type) }}</span>
                </td>
                <!-- Total -->
                <td style="padding:12px 16px;vertical-align:middle;text-align:right;">
                  <span style="font-size:13px;font-weight:700;color:#0F172A;">{{ admin.money(order.total) }}</span>
                </td>
                <!-- Status -->
                <td style="padding:12px 16px;vertical-align:middle;">
                  <span :style="statusBadge(order.status)">{{ {pending:'Pending',in_progress:'In Progress',ready:'Ready for Pickup',completed:'Completed',collected:'Collected',void:'Void'}[order.status] || order.status }}</span>
                  <span v-if="order.status === 'void' && (order.items || []).length > 0 && (order.items || []).every(i => i.collected)"
                    style="font-size:10px;font-weight:700;background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0;padding:2px 6px;border-radius:5px;margin-left:4px;white-space:nowrap;">
                    ✓ Collected
                  </span>
                </td>
                <!-- Payment -->
                <td style="padding:12px 16px;vertical-align:middle;">
                  <span :style="payBadge(order.pay)">{{ order.pay === 'void' ? 'Void' : order.pay === 'settled' ? 'Settled' : order.pay === 'part' ? 'Part Paid' : order.pay === 'refund_due' ? 'Refund Due' : (order.pay || '').toUpperCase() }}</span>
                </td>
                <!-- Action -->
                <td style="padding:12px 16px;vertical-align:middle;text-align:center;">
                  <span style="color:#7C3AED;font-size:12px;font-weight:600;white-space:nowrap;">View →</span>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Footer + Pagination -->
          <div style="padding:12px 16px;border-top:1px solid #F1F5F9;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <span style="font-size:12px;color:#94A3B8;">
              Showing {{ admin.filteredOrders.length }} of {{ admin.ordersMeta.total }} orders
            </span>
            <div v-if="admin.ordersMeta.last_page > 1" style="display:flex;align-items:center;gap:6px;">
              <button @click="gotoPage(admin.ordersMeta.current_page - 1)" :disabled="admin.ordersMeta.current_page <= 1"
                style="padding:5px 10px;border:1px solid #E2E8F0;border-radius:7px;font-size:12px;background:#fff;cursor:pointer;color:#374151;"
                :style="admin.ordersMeta.current_page <= 1 ? 'opacity:0.4;cursor:not-allowed;' : ''">← Prev</button>
              <span style="font-size:12px;color:#64748B;padding:0 4px;">
                Page {{ admin.ordersMeta.current_page }} / {{ admin.ordersMeta.last_page }}
              </span>
              <button @click="gotoPage(admin.ordersMeta.current_page + 1)" :disabled="admin.ordersMeta.current_page >= admin.ordersMeta.last_page"
                style="padding:5px 10px;border:1px solid #E2E8F0;border-radius:7px;font-size:12px;background:#fff;cursor:pointer;color:#374151;"
                :style="admin.ordersMeta.current_page >= admin.ordersMeta.last_page ? 'opacity:0.4;cursor:not-allowed;' : ''">Next →</button>
            </div>
          </div>
        </div>

      </div>

    </div>
  </div>
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import { useRouter, useRoute } from 'vue-router'
import { useAdminStore } from '../../stores/adminStore'
import { useAuthStore } from '../../stores/authStore'
import { Plus, Download, Search, ClipboardList, RefreshCw, Calendar, X } from 'lucide-vue-next'
import { onMounted, ref, watch } from 'vue'

defineOptions({
  name: 'OrdersView'
})

const router = useRouter()
const route  = useRoute()
const admin  = useAdminStore()
const auth   = useAuthStore()

const currentPage = ref(Number(route.query.page) || 1)

// Initialize store filters from URL if present
if (route.query.search !== undefined) admin.orderSearch = route.query.search
if (route.query.status !== undefined) admin.orderStatus = route.query.status
if (route.query.type !== undefined)   admin.orderType = route.query.type
if (route.query.pay !== undefined)    admin.orderPay = route.query.pay
if (route.query.time !== undefined)   admin.orderTime = route.query.time
if (route.query.from !== undefined)   admin.orderFromDate = route.query.from
if (route.query.to !== undefined)     admin.orderToDate = route.query.to

let debounceTimer = null
let lastFetchedKey = ''

function getQueryKey(q) {
  return JSON.stringify({
    page: q.page || 1,
    search: q.search || '',
    status: q.status || 'all',
    type: q.type || 'all',
    pay: q.pay || 'all',
    time: q.time || 'all',
    from: q.from || '',
    to: q.to || '',
  })
}

function updateRoute() {
  router.replace({
    query: {
      page: currentPage.value > 1 ? currentPage.value : undefined,
      search: admin.orderSearch || undefined,
      status: admin.orderStatus === 'all' ? undefined : admin.orderStatus,
      type: admin.orderType === 'all' ? undefined : admin.orderType,
      pay: admin.orderPay === 'all' ? undefined : admin.orderPay,
      time: admin.orderTime === 'all' ? undefined : admin.orderTime,
      from: (admin.orderTime === 'custom' && admin.orderFromDate) ? admin.orderFromDate : undefined,
      to: (admin.orderTime === 'custom' && admin.orderToDate) ? admin.orderToDate : undefined,
    }
  })
}

watch(() => route.query, (newQ) => {
  const p = Number(newQ.page) || 1
  if (currentPage.value !== p) currentPage.value = p
  
  if (admin.orderSearch !== (newQ.search || '')) admin.orderSearch = newQ.search || ''
  if (admin.orderStatus !== (newQ.status || 'all')) admin.orderStatus = newQ.status || 'all'
  if (admin.orderType !== (newQ.type || 'all')) admin.orderType = newQ.type || 'all'
  if (admin.orderPay !== (newQ.pay || 'all')) admin.orderPay = newQ.pay || 'all'
  if (admin.orderTime !== (newQ.time || 'all')) admin.orderTime = newQ.time || 'all'
  if (admin.orderFromDate !== (newQ.from || '')) admin.orderFromDate = newQ.from || ''
  if (admin.orderToDate !== (newQ.to || '')) admin.orderToDate = newQ.to || ''

  const currentKey = getQueryKey(newQ)
  if (currentKey === lastFetchedKey && admin.orders.length > 0) {
    return
  }
  lastFetchedKey = currentKey

  admin.fetchOrders({
    page: currentPage.value,
    search: admin.orderSearch,
    status: admin.orderStatus,
    type:   admin.orderType,
    pay:    admin.orderPay,
    time:   admin.orderTime,
    from_date: admin.orderFromDate,
    to_date:   admin.orderToDate,
  })
}, { immediate: true })

function onFilterChange() {
  currentPage.value = 1
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => updateRoute(), 300)
}

function onSearchInput() {
  currentPage.value = 1
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => updateRoute(), 400)
}

function selectTimePill(val) {
  admin.orderTime = val
  if (val !== 'custom') {
    admin.orderFromDate = ''
    admin.orderToDate = ''
  }
  onFilterChange()
}

function onCustomDateChange() {
  admin.orderTime = 'custom'
  onFilterChange()
}

function clearCustomDates() {
  admin.orderFromDate = ''
  admin.orderToDate = ''
  onFilterChange()
}

function fetchNow(p = 1) {
  currentPage.value = p
  lastFetchedKey = ''
  updateRoute()
  admin.fetchOrders({
    page: currentPage.value,
    search: admin.orderSearch,
    status: admin.orderStatus,
    type:   admin.orderType,
    pay:    admin.orderPay,
    time:   admin.orderTime,
    from_date: admin.orderFromDate,
    to_date:   admin.orderToDate,
  })
}

function gotoPage(p) {
  if (p < 1 || p > admin.ordersMeta.last_page) return
  currentPage.value = p
  updateRoute()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function openOrder(id) {
  const base = auth.role === 'secretary' ? '/secretary/orders/' : '/admin/orders/'
  router.push(base + id)
}

const timePills = [
  { val: 'today',  label: 'Today' },
  { val: 'week',   label: 'Week' },
  { val: 'month',  label: 'Month' },
  { val: 'custom', label: 'Custom' },
  { val: 'all',    label: 'All' },
]

function clearFilters() {
  admin.orderSearch = ''
  admin.orderTime   = 'all'
  admin.orderStatus = 'all'
  admin.orderType   = 'all'
  admin.orderPay    = 'all'
  admin.orderFromDate = ''
  admin.orderToDate   = ''
  fetchNow(1)
}

function exportOrders() {
  const rows = admin.filteredOrders
  if (!rows.length) {
    admin.toast('error', 'No orders to export')
    return
  }
  const STATUS_LABEL = { pending:'Pending', in_progress:'In Progress', ready:'Ready for Pickup', completed:'Completed', collected:'Collected', void:'Void' }
  const headers = ['Ticket', 'Date', 'Customer', 'Phone', 'Type', 'Total', 'Status', 'Payment']
  const esc = (val) => {
    const s = String(val ?? '')
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
  }
  const lines = [headers.join(',')]
  for (const o of rows) {
    lines.push([
      o.id,
      o.date,
      o.customer?.name,
      o.customer?.phone,
      admin.typeLabel(o.type),
      o.total,
      STATUS_LABEL[o.status] || o.status,
      o.pay,
    ].map(esc).join(','))
  }
  const csv = '\uFEFF' + lines.join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  admin.toast('success', `Exported ${rows.length} order(s)`)
}


const STATUS_BADGE = {
  pending:     'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
  in_progress: 'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
  ready:       'background:#F5F3FF;color:#6D28D9;border:1px solid #DDD6FE',
  completed:   'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
  collected:   'background:#1E293B;color:#fff;border:1px solid #334155',
  void:        'background:#F1F5F9;color:#94A3B8;border:1px solid #E2E8F0',
}
const PAY_BADGE = {
  paid:       'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
  part:       'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
  unpaid:     'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA',
  void:       'background:#F1F5F9;color:#94A3B8;border:1px solid #E2E8F0',
  voided:     'background:#F1F5F9;color:#94A3B8;border:1px solid #E2E8F0',
  settled:    'background:#F1F5F9;color:#475569;border:1px solid #E2E8F0',
  refunded:   'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
  refund_due: 'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA',
}
const TYPE_BADGE = {
  repair:     'background:#F5F3FF;color:#6D28D9;border:1px solid #DDD6FE',
  product:    'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
  store_sale: 'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
  sale:       'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
  mixed:      'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
  Repair:     'background:#F5F3FF;color:#6D28D9;border:1px solid #DDD6FE',
  Sale:       'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
  Mixed:      'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
}

const BASE = 'display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;white-space:nowrap;'

function statusBadge(s) { return BASE + (STATUS_BADGE[s] ?? STATUS_BADGE.void) }
function payBadge(p)    { return BASE + (PAY_BADGE[p]    ?? PAY_BADGE.unpaid) }
function typeBadge(t)   {
  const key = String(t || 'mixed').toLowerCase()
  return BASE + 'text-transform:capitalize;' + (TYPE_BADGE[key] ?? TYPE_BADGE.Mixed)
}
</script>

<style scoped>
@keyframes spin { to { transform: rotate(360deg); } }
</style>
