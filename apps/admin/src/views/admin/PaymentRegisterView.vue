<template>
  <div style="min-height:100vh;background:#F8FAFC;padding-bottom:80px;font-family:'Inter',system-ui,sans-serif;">
    
    <!-- Sticky Header -->
    <header style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20;">
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:36px;height:36px;border-radius:10px;background:#F5F3FF;display:flex;align-items:center;justify-content:center;flex-shrink:0">
          <Wallet :size="18" style="color:#7C3AED" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:700;color:#0F172A;line-height:1.2">Payments Register</div>
          <div style="font-size:12px;color:#94A3B8;font-weight:500;line-height:1.2">Incoming transactions, payment logs and verification</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <MoneyToggleBtn />
        <button @click="fetchNow(1)" style="background:#F1F5F9;color:#475569;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;transition:0.2s;" onmouseover="this.style.background='#E2E8F0';this.style.color='#0F172A'" onmouseout="this.style.background='#F1F5F9';this.style.color='#475569'">
          <RefreshCw :size="14" :class="{ 'animate-spin': loading }" /> Refresh
        </button>
        <button @click="exportPayments" :disabled="exporting || (!paymentsList.length && !pagination.total)"
          style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px"
          :style="{ opacity: (exporting || (!paymentsList.length && !pagination.total)) ? 0.5 : 1, cursor: (exporting || (!paymentsList.length && !pagination.total)) ? 'not-allowed' : 'pointer' }">
          <Download :size="14" /> {{ exporting ? 'Exporting…' : 'Export' }}
        </button>
      </div>
    </header>

    <div style="max-width:1440px;margin:0 auto;padding:24px;display:flex;flex-direction:column;gap:16px">

      <!-- STAT CARDS -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-top:4px">
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:18px;display:flex;align-items:center;gap:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04)">
          <div style="width:48px;height:48px;border-radius:12px;background:#F0FDF4;color:#16A34A;display:flex;align-items:center;justify-content:center;flex-shrink:0">
            <Wallet :size="24" />
          </div>
          <div>
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.06em">Total Received</div>
            <div style="font-size:24px;font-weight:900;color:#0F172A;margin-top:2px">{{ admin.money(stats.total_received) }}</div>
          </div>
        </div>

        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:18px;display:flex;align-items:center;gap:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04)">
          <div style="width:48px;height:48px;border-radius:12px;background:#FEF2F2;color:#DC2626;display:flex;align-items:center;justify-content:center;flex-shrink:0">
            <Unlink :size="24" />
          </div>
          <div>
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.06em">Unlinked Payments</div>
            <div style="font-size:24px;font-weight:900;color:#0F172A;margin-top:2px">
              {{ admin.money(stats.unlinked_amount) }}
              <span style="font-size:13px;font-weight:600;color:#94A3B8;margin-left:4px">({{ stats.unlinked_count }})</span>
            </div>
          </div>
        </div>

        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:18px;display:flex;align-items:center;gap:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04)">
          <div style="width:48px;height:48px;border-radius:12px;background:#FFFBEB;color:#D97706;display:flex;align-items:center;justify-content:center;flex-shrink:0">
            <TrendingUp :size="24" />
          </div>
          <div>
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.06em">Overpaid Amount</div>
            <div style="font-size:24px;font-weight:900;color:#0F172A;margin-top:2px">{{ admin.money(stats.overpaid_amount) }}</div>
          </div>
        </div>
      </div>

      <!-- FILTERS BAR -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:14px 16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        
        <!-- Search -->
        <div style="position:relative;flex-shrink:0;min-width:220px;flex:1;max-width:300px">
          <Search :size="14" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none" />
          <input v-model="searchQ" @input="debounceSearch" placeholder="Search sender, narration, ref, ticket..."
            style="width:100%;padding:8px 10px 8px 34px;border:1px solid #E2E8F0;border-radius:10px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;color:#0F172A" />
        </div>

        <!-- Period Pills -->
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <button
            v-for="p in periodPills"
            :key="p.val"
            @click="selectPeriod(p.val)"
            :style="period === p.val
              ? 'background:#7C3AED;color:#fff;padding:6px 12px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;border:none;display:flex;align-items:center;gap:5px;'
              : 'background:#F1F5F9;color:#64748B;padding:6px 12px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;border:none;display:flex;align-items:center;gap:5px;'"
          >
            <Calendar v-if="p.val === 'custom'" :size="12" />
            {{ p.label }}
          </button>
        </div>

        <!-- Custom Date Range -->
        <div v-if="period === 'custom'" style="display:flex;align-items:center;gap:8px;background:#F8FAFC;padding:4px 10px;border-radius:10px;border:1px solid #CBD5E1;flex-wrap:wrap">
          <div style="display:flex;align-items:center;gap:5px">
            <span style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase">From</span>
            <input
              type="date"
              v-model="fromDate"
              @change="onCustomDateChange"
              style="border:1px solid #CBD5E1;border-radius:6px;padding:4px 8px;font-size:12px;color:#0F172A;background:#fff;outline:none;font-family:inherit;cursor:pointer"
            />
          </div>
          <div style="display:flex;align-items:center;gap:5px">
            <span style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase">To</span>
            <input
              type="date"
              v-model="toDate"
              @change="onCustomDateChange"
              style="border:1px solid #CBD5E1;border-radius:6px;padding:4px 8px;font-size:12px;color:#0F172A;background:#fff;outline:none;font-family:inherit;cursor:pointer"
            />
          </div>
          <button
            v-if="fromDate || toDate"
            @click="clearCustomDates"
            title="Clear date range"
            style="background:#F1F5F9;border:1px solid #E2E8F0;border-radius:6px;color:#64748B;cursor:pointer;display:flex;align-items:center;padding:3px;margin-left:2px"
          >
            <X :size="12" />
          </button>
        </div>

        <!-- Gateway Filter -->
        <select v-model="filterGateway" @change="onFilterChange"
          style="border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;font-size:13px;background:#fff;outline:none;color:#374151;font-family:inherit;cursor:pointer">
          <option value="All">All Gateways</option>
          <option value="Opay">OPay</option>
          <option value="Moniepoint">Moniepoint</option>
          <option value="Cash">Cash</option>
          <option value="POS">POS</option>
          <option value="Transfer">Transfer</option>
          <option value="Monnify">Monnify</option>
        </select>

        <!-- Link Status Filter -->
        <select v-model="filterUnlinked" @change="onFilterChange"
          style="border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;font-size:13px;background:#fff;outline:none;color:#374151;font-family:inherit;cursor:pointer">
          <option value="All">All Statuses</option>
          <option value="0">Linked Only</option>
          <option value="1">Unlinked Only</option>
        </select>

        <!-- Min Amount Filter -->
        <select v-model="filterMinAmount" @change="onFilterChange"
          style="border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;font-size:13px;background:#fff;outline:none;color:#374151;font-family:inherit;cursor:pointer">
          <option value="">Any Amount</option>
          <option value="1000">≥ ₦1,000</option>
          <option value="5000">≥ ₦5,000</option>
          <option value="10000">≥ ₦10,000</option>
          <option value="25000">≥ ₦25,000</option>
          <option value="50000">≥ ₦50,000</option>
          <option value="100000">≥ ₦100,000</option>
        </select>

        <!-- Sort By -->
        <select v-model="filterSortBy" @change="onFilterChange"
          style="border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;font-size:13px;background:#fff;outline:none;color:#374151;font-family:inherit;cursor:pointer">
          <option value="date_desc">Newest First</option>
          <option value="date_asc">Oldest First</option>
          <option value="amount_desc">Highest Amount</option>
          <option value="amount_asc">Lowest Amount</option>
        </select>

        <!-- Reset Button -->
        <button
          v-if="hasActiveFilters"
          @click="resetFilters"
          style="background:#F1F5F9;border:1px solid #E2E8F0;border-radius:10px;padding:7px 12px;font-size:12px;font-weight:600;color:#64748B;cursor:pointer;display:flex;align-items:center;gap:5px;transition:0.15s"
          title="Reset all filters"
          onmouseover="this.style.background='#E2E8F0';this.style.color='#0F172A'"
          onmouseout="this.style.background='#F1F5F9';this.style.color='#64748B'"
        >
          <RotateCcw :size="12" /> Reset
        </button>

      </div>

      <!-- Loading State -->
      <div v-if="loading" style="background:#fff;border-radius:16px;border:1px solid #E2E8F0;padding:60px;text-align:center;color:#94A3B8;font-size:13px;font-weight:600">
        <Loader2 :size="24" class="animate-spin" style="margin:0 auto 10px;color:#7C3AED" />
        Loading payments...
      </div>

      <!-- Empty State -->
      <div v-else-if="paymentsList.length === 0" style="background:#fff;border-radius:16px;border:1px solid #E2E8F0;padding:60px 24px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px">
        <Wallet :size="38" style="color:#CBD5E1" />
        <div style="font-size:15px;font-weight:700;color:#0F172A">
          {{ hasActiveFilters ? 'No payments match your filters' : 'No payments found' }}
        </div>
        <button v-if="hasActiveFilters" @click="resetFilters" style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:600;cursor:pointer;margin-top:4px">
          Reset Filters
        </button>
      </div>

      <!-- Payments Table -->
      <div v-else style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;box-shadow:0 1px 2px rgba(15,23,42,0.04)">
        <div style="overflow-x:auto">
          <table style="width:100%;min-width:720px;border-collapse:collapse;text-align:left;font-size:13px">
            <thead>
              <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em">
                <th style="padding:12px 18px">Ticket ID</th>
                <th style="padding:12px 18px">Payer / Customer</th>
                <th style="padding:12px 18px">Method</th>
                <th style="padding:12px 18px;text-align:right">Amount</th>
                <th style="padding:12px 18px">Date</th>
                <th style="padding:12px 18px;text-align:center">Action</th>
              </tr>
            </thead>
            <tbody style="color:#334155">
              <tr v-for="p in paymentsList" :key="p.id" style="border-bottom:1px solid #F1F5F9;vertical-align:middle" class="table-row">
                
                <!-- Ticket ID -->
                <td style="padding:14px 18px">
                  <span v-if="p.order" @click="$router.push('/admin/orders/' + (p.order.ticket_id || p.order.id))"
                    style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;background:#F5F3FF;color:#7C3AED;padding:3px 8px;border-radius:6px;cursor:pointer">
                    {{ p.order.ticket_id || p.order.id }}
                  </span>
                  <span v-else style="font-size:10px;font-weight:700;background:#FEF2F2;color:#DC2626;padding:3px 8px;border-radius:6px">
                    UNLINKED
                  </span>
                </td>

                <!-- Customer / Payer -->
                <td style="padding:14px 18px">
                  <div style="font-weight:700;color:#0F172A">{{ p.order ? p.order.customer_name : 'No linked order' }}</div>
                  <div v-if="p.sender_name" style="font-size:11px;color:#64748B;margin-top:2px">Sender: {{ p.sender_name }}</div>
                  <div v-if="p.order?.customer_phone" style="font-size:11px;color:#94A3B8;margin-top:2px">{{ p.order.customer_phone }}</div>
                </td>

                <!-- Method -->
                <td style="padding:14px 18px">
                  <span :style="methodBadge(p.method)">{{ p.method }}</span>
                </td>

                <!-- Amount -->
                <td style="padding:14px 18px;text-align:right;font-weight:800;color:#16A34A;font-size:14px">
                  {{ admin.money(p.amount) }}
                </td>

                <!-- Date -->
                <td style="padding:14px 18px;color:#64748B;font-size:11px">
                  {{ p.created_at ? new Date(p.created_at).toLocaleString('en-GB', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) : '—' }}
                </td>

                <!-- Action button -->
                <td style="padding:14px 18px;text-align:center">
                  <div style="display:flex;align-items:center;justify-content:center;gap:6px">
                    <button v-if="!p.order_id && !p.order" @click="openLinkModal(p)"
                      style="background:#7C3AED;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px">
                      <LinkIcon :size="12" /> Link Order
                    </button>
                    <span v-else style="font-size:11px;color:#16A34A;font-weight:700;display:inline-flex;align-items:center;gap:3px">
                      <CheckCheck :size="13" /> Processed
                    </span>
                  </div>
                </td>

              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Footer -->
        <div style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#F8FAFC;border-top:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:12px 20px;">
          <div style="font-size:12px;color:#64748B;font-weight:500">
            Showing <strong>{{ (pagination.current - 1) * 15 + 1 }}</strong> – <strong>{{ Math.min(pagination.current * 15, pagination.total) }}</strong> of <strong>{{ pagination.total }}</strong> payments
          </div>
          <div style="display:flex;align-items:center;gap:6px">
            <button @click="prevPage" :disabled="pagination.current <= 1"
              style="padding:6px 12px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;font-weight:600;color:#334155;background:#fff;cursor:pointer"
              :style="pagination.current <= 1 ? 'opacity:0.4;cursor:not-allowed;' : ''">
              ← Previous
            </button>
            <span style="font-size:12px;font-weight:700;color:#475569;padding:0 8px;">
              Page {{ pagination.current }} of {{ pagination.last || 1 }}
            </span>
            <button @click="nextPage" :disabled="pagination.current >= pagination.last"
              style="padding:6px 12px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;font-weight:600;color:#334155;background:#fff;cursor:pointer"
              :style="pagination.current >= pagination.last ? 'opacity:0.4;cursor:not-allowed;' : ''">
              Next →
            </button>
          </div>
        </div>
      </div>

    </div>

    <!-- LINK PAYMENT MODAL -->
    <div v-if="linkModal.open" @click.self="linkModal.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:50;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:380px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="font-size:16px;font-weight:700;color:#0F172A;margin-bottom:4px">Link Payment to Order</div>
        <div style="font-size:12px;color:#94A3B8;margin-bottom:18px">Bind this transfer of {{ admin.money(linkModal.payment?.amount) }} to an existing order.</div>

        <div style="display:flex;flex-direction:column;gap:14px">
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">Payer Name</label>
            <div style="font-size:13px;font-weight:600;color:#334155;background:#F8FAFC;padding:8px 12px;border-radius:8px;border:1px solid #E2E8F0">
              {{ linkModal.payment?.sender_name || 'Unknown' }}
            </div>
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">Narration / Remark</label>
            <div style="font-size:12px;font-style:italic;color:#64748B;background:#F8FAFC;padding:8px 12px;border-radius:8px;border:1px solid #E2E8F0">
              "{{ linkModal.payment?.narration || '—' }}"
            </div>
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">Ticket ID / Order Code *</label>
            <input v-model="linkModal.ticketId" placeholder="e.g. FTW-20260716-XYZ"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 13px;font-size:13px;font-weight:700;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
        </div>

        <div style="display:flex;gap:10px;margin-top:24px;justify-content:flex-end">
          <button @click="linkModal.open = false"
            style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer">
            Cancel
          </button>
          <button @click="submitLink" :disabled="!linkModal.ticketId.trim() || linkModal.loading"
            style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px"
            :style="{ opacity: !linkModal.ticketId.trim() || linkModal.loading ? 0.5 : 1 }">
            <span v-if="linkModal.loading" style="width:14px;height:14px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Link Payment
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import { watch, ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminStore } from '../../stores/adminStore'
import { useAuthStore } from '../../stores/authStore'
import { Wallet, Search, Loader2, Link as LinkIcon, CheckCheck, TrendingUp, Unlink, Trash2, Calendar, X, RefreshCw, RotateCcw, Download } from 'lucide-vue-next'
import http from '../../api/http'

defineOptions({
  name: 'PaymentRegisterView'
})

const route = useRoute()
const router = useRouter()
const admin = useAdminStore()
const auth = useAuthStore()

const isAdminOrCeo = computed(() => ['admin', 'ceo'].includes((auth.viewRole || auth.role || auth.user?.role || '').toLowerCase()))

const loading = ref(false)
const exporting = ref(false)
const paymentsList = ref([])

// Filters state
const searchQ = ref(route.query.q || '')
const period = ref(route.query.period || 'all')
const fromDate = ref(route.query.from || '')
const toDate = ref(route.query.to || '')
const filterGateway = ref(route.query.gateway || 'All')
const filterUnlinked = ref(route.query.unlinked || 'All')
const filterMinAmount = ref(route.query.min || '')
const filterSortBy = ref(route.query.sort || 'date_desc')

const periodPills = [
  { val: 'all',        label: 'All Time' },
  { val: 'today',      label: 'Today' },
  { val: 'this_week',  label: 'This Week' },
  { val: 'this_month', label: 'This Month' },
  { val: 'last_month', label: 'Last Month' },
  { val: 'this_year',  label: 'This Year' },
  { val: 'custom',     label: 'Custom' },
]

const stats = ref({
  total_received: 0,
  unlinked_count: 0,
  unlinked_amount: 0,
  overpaid_amount: 0
})

const pagination = reactive({
  current: Number(route.query.page) || 1,
  last: 1,
  total: 0
})

const hasActiveFilters = computed(() => {
  return (
    searchQ.value.trim() !== '' ||
    period.value !== 'all' ||
    fromDate.value !== '' ||
    toDate.value !== '' ||
    filterGateway.value !== 'All' ||
    filterUnlinked.value !== 'All' ||
    filterMinAmount.value !== '' ||
    filterSortBy.value !== 'date_desc'
  )
})

let searchTimer = null
let lastFetchedKey = ''

function getQueryKey() {
  return JSON.stringify({
    page: pagination.current,
    search: searchQ.value.trim(),
    period: period.value,
    from: fromDate.value,
    to: toDate.value,
    gateway: filterGateway.value,
    unlinked: filterUnlinked.value,
    min: filterMinAmount.value,
    sort: filterSortBy.value,
  })
}

function updateRoute() {
  router.replace({
    query: {
      q: searchQ.value.trim() || undefined,
      period: period.value !== 'all' ? period.value : undefined,
      from: (period.value === 'custom' && fromDate.value) ? fromDate.value : undefined,
      to: (period.value === 'custom' && toDate.value) ? toDate.value : undefined,
      gateway: filterGateway.value !== 'All' ? filterGateway.value : undefined,
      unlinked: filterUnlinked.value !== 'All' ? filterUnlinked.value : undefined,
      min: filterMinAmount.value || undefined,
      sort: filterSortBy.value !== 'date_desc' ? filterSortBy.value : undefined,
      page: pagination.current > 1 ? pagination.current : undefined,
    }
  })
}

function getFilterParams() {
  const params = {
    page: pagination.current,
    perPage: 15,
    search: searchQ.value.trim(),
    period: period.value,
    sort_by: filterSortBy.value,
  }
  if (period.value === 'custom') {
    if (fromDate.value) params.from_date = fromDate.value
    if (toDate.value) params.to_date = toDate.value
  }
  if (filterGateway.value !== 'All') params.gateway = filterGateway.value
  if (filterUnlinked.value !== 'All') params.unlinked = filterUnlinked.value
  if (filterMinAmount.value) params.min_amount = filterMinAmount.value
  return params
}

async function fetchStats() {
  try {
    const params = getFilterParams()
    delete params.page
    delete params.perPage
    delete params.sort_by
    const res = await http.get('/payments/stats', { params })
    stats.value = res.data
  } catch (err) {
    console.error('Failed to fetch payment stats', err)
  }
}

async function fetchPayments() {
  const currentKey = getQueryKey()
  if (currentKey === lastFetchedKey && paymentsList.value.length > 0) {
    return
  }
  lastFetchedKey = currentKey

  loading.value = true
  try {
    const params = getFilterParams()
    const { data } = await http.get('/payments', { params })
    paymentsList.value = data.data || []
    pagination.current = data.current_page || 1
    pagination.last = data.last_page || 1
    pagination.total = data.total || 0
  } catch (err) {
    admin.toast('error', 'Failed to load payments')
  } finally {
    loading.value = false
  }
}

function fetchNow(p = 1) {
  pagination.current = p
  lastFetchedKey = ''
  updateRoute()
  fetchPayments()
  fetchStats()
}

function onFilterChange() {
  pagination.current = 1
  lastFetchedKey = ''
  updateRoute()
  fetchPayments()
  fetchStats()
}

function debounceSearch() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    pagination.current = 1
    lastFetchedKey = ''
    updateRoute()
    fetchPayments()
    fetchStats()
  }, 350)
}

function selectPeriod(val) {
  period.value = val
  if (val !== 'custom') {
    fromDate.value = ''
    toDate.value = ''
  }
  onFilterChange()
}

function onCustomDateChange() {
  period.value = 'custom'
  onFilterChange()
}

function clearCustomDates() {
  fromDate.value = ''
  toDate.value = ''
  onFilterChange()
}

function resetFilters() {
  searchQ.value = ''
  period.value = 'all'
  fromDate.value = ''
  toDate.value = ''
  filterGateway.value = 'All'
  filterUnlinked.value = 'All'
  filterMinAmount.value = ''
  filterSortBy.value = 'date_desc'
  pagination.current = 1
  lastFetchedKey = ''
  updateRoute()
  fetchPayments()
  fetchStats()
}

function prevPage() {
  if (pagination.current > 1) {
    pagination.current--
    lastFetchedKey = ''
    updateRoute()
    fetchPayments()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function nextPage() {
  if (pagination.current < pagination.last) {
    pagination.current++
    lastFetchedKey = ''
    updateRoute()
    fetchPayments()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function confirmDeletePayment(p) {
  admin.showConfirm({
    title: 'Delete Payment Record',
    message: `Delete this ${admin.money(p.amount)} (${p.method}) payment entry? Any linked order totals will be updated automatically.`,
    confirmLabel: 'Delete Payment',
    onConfirm: async () => {
      await admin.deletePayment(p.id)
      lastFetchedKey = ''
      await Promise.all([fetchPayments(), fetchStats()])
    },
  })
}

// Link Payment modal state
const linkModal = reactive({
  open: false,
  loading: false,
  payment: null,
  ticketId: ''
})

function openLinkModal(payment) {
  linkModal.payment = payment
  linkModal.ticketId = ''
  linkModal.open = true
}

async function submitLink() {
  if (!linkModal.ticketId.trim()) return
  linkModal.loading = true
  try {
    await admin.linkPayment(linkModal.payment.id, linkModal.ticketId.trim().toUpperCase())
    linkModal.open = false
    lastFetchedKey = ''
    await Promise.all([fetchPayments(), fetchStats()])
  } finally {
    linkModal.loading = false
  }
}

async function exportPayments() {
  exporting.value = true
  try {
    const params = getFilterParams()
    params.page = 1
    params.perPage = 500
    const { data } = await http.get('/payments', { params })
    const rows = data.data || []
    if (!rows.length) {
      admin.toast('error', 'No payments to export')
      return
    }

    const headers = ['Ticket ID', 'Customer Name', 'Sender', 'Method', 'Reference', 'Narration', 'Amount', 'Date', 'Status']
    const esc = (val) => {
      const s = String(val ?? '')
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
    }
    const lines = [headers.join(',')]
    for (const p of rows) {
      lines.push([
        p.order?.ticket_id || (p.order_id ? '#' + p.order_id : 'UNLINKED'),
        p.order?.customer_name || 'No linked order',
        p.sender_name || '',
        p.method || '',
        p.transaction_reference || '',
        p.narration || '',
        p.amount || 0,
        p.created_at ? new Date(p.created_at).toLocaleString('en-GB') : '',
        p.order_id ? 'Linked' : 'Unlinked'
      ].map(esc).join(','))
    }
    const csv = '\uFEFF' + lines.join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `payments-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    admin.toast('success', `Exported ${rows.length} payment record(s)`)
  } catch (err) {
    admin.toast('error', 'Failed to export payments')
  } finally {
    exporting.value = false
  }
}

function methodBadge(method) {
  const base = 'font-size:11px;font-weight:700;padding:4px 9px;border-radius:99px;'
  if (method === 'Cash') return base + 'background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0;'
  if (method === 'Moniepoint') return base + 'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE;'
  if (method === 'Opay') return base + 'background:#FAF5FF;color:#7C3AED;border:1px solid #E9D5FF;'
  if (method === 'Monnify') return base + 'background:#ECFDF5;color:#059669;border:1px solid #A7F3D0;'
  if (method === 'POS') return base + 'background:#FEF3C7;color:#D97706;border:1px solid #FDE68A;'
  return base + 'background:#F1F5F9;color:#475569;border:1px solid #E2E8F0;'
}

onMounted(() => {
  fetchStats()
  fetchPayments()
})
</script>

<style scoped>
@keyframes spin {
  to { transform: rotate(360deg); }
}
.animate-spin {
  animation: spin 1s linear infinite;
}
.table-row {
  transition: background 0.15s ease;
}
.table-row:hover {
  background: #F8FAFC !important;
}
</style>
