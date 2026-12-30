<template>
  <div style="min-height:100vh;background:#F1F5F9;padding-bottom:80px;font-family:'Inter',system-ui,sans-serif;">

    <!-- Header -->
    <header style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:38px;height:38px;border-radius:11px;background:#FEF2F2;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <AlertCircle :size="18" style="color:#DC2626;" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:700;color:#0F172A;line-height:1.2;">Debt Analysis</div>
          <div style="font-size:12px;color:#94A3B8;line-height:1.2;">Outstanding balances &amp; aging</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <MoneyToggleBtn />
        <button @click="loadData(1)" style="background:#F1F5F9;color:#475569;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;transition:0.2s;" onmouseover="this.style.background='#E2E8F0';this.style.color='#0F172A'" onmouseout="this.style.background='#F1F5F9';this.style.color='#475569'">
          <RefreshCw :size="14" :class="{ 'spin-anim': tableLoading }" /> Refresh
        </button>
        <button @click="exportDebts" :disabled="exporting || (!debts.length && !meta.total)" style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;" :style="{ opacity: (exporting || (!debts.length && !meta.total)) ? 0.5 : 1, cursor: (exporting || (!debts.length && !meta.total)) ? 'not-allowed' : 'pointer' }">
          <Download :size="14" /> {{ exporting ? 'Exporting…' : 'Export' }}
        </button>
      </div>
    </header>

    <div style="max-width:1440px;margin:0 auto;padding:24px;display:flex;flex-direction:column;gap:16px;">

      <!-- Stat Cards -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:4px;">
        <!-- Total Outstanding -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Total Outstanding</div>
          <div style="font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#DC2626;margin-top:8px;">{{ admin.money(summary.total_debt) }}</div>
        </div>
        <!-- Debts Count -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Total Debts</div>
          <div style="font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#0F172A;margin-top:8px;">{{ meta.total }}</div>
        </div>
        <!-- Largest Debt on Page -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Largest Debt</div>
          <div style="font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#0F172A;margin-top:8px;">{{ admin.money(summary.largest_debt?.balance || 0) }}</div>
          <div style="font-size:12px;color:#94A3B8;margin-top:4px;">{{ summary.largest_debt?.customer || '—' }}</div>
        </div>
      </div>

      <!-- Aging Breakdown Card -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
          <div style="font-size:13px;font-weight:700;color:#0F172A;">Aging Breakdown</div>
          <span style="font-size:11px;color:#94A3B8;font-weight:500;">Click any bucket below to filter</span>
        </div>
        <div
          v-for="b in buckets"
          :key="b.key"
          @click="toggleAgingBucket(b.key)"
          style="display:flex;align-items:center;gap:12px;padding:10px 12px;border-bottom:1px solid #F1F5F9;cursor:pointer;border-radius:8px;transition:all 0.15s;"
          :style="aging === b.key ? 'background:#F5F3FF;border:1px solid #DDD6FE;' : ''"
          class="aging-row"
        >
          <div :style="`width:10px;height:10px;border-radius:50%;background:${b.color};flex-shrink:0`"></div>
          <div style="flex:1;font-size:13px;font-weight:600;color:#334155;display:flex;align-items:center;gap:8px;">
            <span>{{ b.label }}</span>
            <span v-if="aging === b.key" style="font-size:10px;font-weight:700;background:#7C3AED;color:#fff;padding:1px 6px;border-radius:4px;">Active Filter</span>
          </div>
          <div style="width:120px;height:6px;background:#F1F5F9;border-radius:4px;overflow:hidden">
            <div :style="`height:100%;background:${b.color};width:${b.pct}`"></div>
          </div>
          <div style="font-size:13px;font-weight:700;color:#0F172A;min-width:80px;text-align:right">{{ b.amount }}</div>
          <div style="font-size:11px;font-weight:700;color:#94A3B8;min-width:32px;text-align:right">{{ b.pct }}</div>
        </div>
      </div>

      <!-- Filter Bar -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:14px 16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;">

        <!-- Search -->
        <div style="position:relative;flex-shrink:0;min-width:220px;flex:1;max-width:280px;">
          <Search :size="14" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none;" />
          <input
            v-model="search"
            @input="onSearchInput"
            placeholder="Search ticket, customer or phone..."
            style="width:100%;padding:8px 10px 8px 34px;border:1px solid #E2E8F0;border-radius:10px;font-size:13px;outline:none;color:#0F172A;font-family:inherit;box-sizing:border-box;"
          />
        </div>

        <!-- Period Pills -->
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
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

        <!-- Custom Date Range Inputs -->
        <div v-if="period === 'custom'" style="display:flex;align-items:center;gap:8px;background:#F8FAFC;padding:4px 10px;border-radius:10px;border:1px solid #CBD5E1;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:5px;">
            <span style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;">From</span>
            <input
              type="date"
              v-model="fromDate"
              @change="onCustomDateChange"
              style="border:1px solid #CBD5E1;border-radius:6px;padding:4px 8px;font-size:12px;color:#0F172A;background:#fff;outline:none;font-family:inherit;cursor:pointer;"
            />
          </div>
          <div style="display:flex;align-items:center;gap:5px;">
            <span style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;">To</span>
            <input
              type="date"
              v-model="toDate"
              @change="onCustomDateChange"
              style="border:1px solid #CBD5E1;border-radius:6px;padding:4px 8px;font-size:12px;color:#0F172A;background:#fff;outline:none;font-family:inherit;cursor:pointer;"
            />
          </div>
          <button
            v-if="fromDate || toDate"
            @click="clearCustomDates"
            title="Clear date range"
            style="background:#F1F5F9;border:1px solid #E2E8F0;border-radius:6px;color:#64748B;cursor:pointer;display:flex;align-items:center;padding:3px;margin-left:2px;"
          >
            <X :size="12" />
          </button>
        </div>

        <!-- Aging Filter -->
        <select v-model="aging" @change="onFilterChange" style="border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;font-size:13px;background:#fff;outline:none;color:#374151;font-family:inherit;cursor:pointer;">
          <option value="all">All Aging</option>
          <option value="0_2_days">0–2 Days (Fresh)</option>
          <option value="3_4_days">3–4 Days (Warning)</option>
          <option value="5_plus_days">5+ Days (Overdue)</option>
        </select>

        <!-- Minimum Balance Filter -->
        <select v-model="minBalance" @change="onFilterChange" style="border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;font-size:13px;background:#fff;outline:none;color:#374151;font-family:inherit;cursor:pointer;">
          <option value="">Any Balance</option>
          <option value="1000">≥ ₦1,000</option>
          <option value="5000">≥ ₦5,000</option>
          <option value="10000">≥ ₦10,000</option>
          <option value="25000">≥ ₦25,000</option>
          <option value="50000">≥ ₦50,000</option>
          <option value="100000">≥ ₦100,000</option>
        </select>

        <!-- Sort By -->
        <select v-model="sortBy" @change="onFilterChange" style="border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;font-size:13px;background:#fff;outline:none;color:#374151;font-family:inherit;cursor:pointer;">
          <option value="balance_desc">Highest Balance</option>
          <option value="balance_asc">Lowest Balance</option>
          <option value="date_desc">Newest First</option>
          <option value="date_asc">Oldest First</option>
          <option value="customer_asc">Customer (A–Z)</option>
        </select>

        <!-- Reset Button -->
        <button
          v-if="hasActiveFilters"
          @click="resetFilters"
          style="background:#F1F5F9;border:1px solid #E2E8F0;border-radius:10px;padding:7px 12px;font-size:12px;font-weight:600;color:#64748B;cursor:pointer;display:flex;align-items:center;gap:5px;transition:0.15s;"
          title="Reset all filters"
          onmouseover="this.style.background='#E2E8F0';this.style.color='#0F172A'"
          onmouseout="this.style.background='#F1F5F9';this.style.color='#64748B'"
        >
          <RotateCcw :size="12" /> Reset
        </button>

      </div>

      <!-- Outstanding Balances Table -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);overflow:hidden;">
        <div style="padding:14px 18px;border-bottom:1px solid #F1F5F9;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
          <div style="font-size:14px;font-weight:700;color:#0F172A;">
            Outstanding Balances
            <span v-if="meta.total > 0" style="font-size:12px;font-weight:500;color:#94A3B8;margin-left:6px;">({{ meta.total }} records)</span>
          </div>
        </div>

        <!-- Loading state -->
        <div v-if="tableLoading" style="display:flex;align-items:center;justify-content:center;padding:60px 24px;gap:12px;">
          <div style="width:28px;height:28px;border:3px solid #E2E8F0;border-top-color:#7C3AED;border-radius:50%;animation:spin 0.7s linear infinite;"></div>
          <span style="font-size:14px;color:#94A3B8;font-weight:500;">Loading debts…</span>
        </div>

        <!-- Empty state -->
        <div v-else-if="!debts.length" style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:60px 24px;gap:12px;">
          <CheckCircle v-if="!hasActiveFilters" :size="40" style="color:#16A34A;" />
          <AlertCircle v-else :size="40" style="color:#CBD5E1;" />
          <div style="font-size:15px;font-weight:700;color:#0F172A;">
            {{ hasActiveFilters ? 'No debts match your filters' : 'No outstanding debts found' }}
          </div>
          <button v-if="hasActiveFilters" @click="resetFilters" style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:600;cursor:pointer;margin-top:4px;">
            Reset Filters
          </button>
        </div>

        <!-- Table -->
        <div v-else style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;min-width:820px;">
            <thead>
              <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;">
                <th style="padding:11px 16px;text-align:left;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">TICKET</th>
                <th style="padding:11px 16px;text-align:left;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">CUSTOMER</th>
                <th style="padding:11px 16px;text-align:right;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">TOTAL</th>
                <th style="padding:11px 16px;text-align:right;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">PAID</th>
                <th style="padding:11px 16px;text-align:right;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">BALANCE</th>
                <th style="padding:11px 16px;text-align:right;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">AGE</th>
                <th style="padding:11px 16px;text-align:center;"></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="o in debts"
                :key="o.id"
                @click="$router.push('/admin/orders/'+o.id)"
                style="border-bottom:1px solid #F1F5F9;cursor:pointer;transition:background 0.1s;"
                class="debt-row"
              >
                <!-- TICKET -->
                <td style="padding:13px 16px;vertical-align:middle;">
                  <span style="font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;color:#7C3AED;background:#F5F3FF;padding:3px 8px;border-radius:6px;">{{ o.id }}</span>
                </td>
                <!-- CUSTOMER -->
                <td style="padding:13px 16px;vertical-align:middle;">
                  <div style="font-size:13px;font-weight:600;color:#0F172A;">{{ o.customer.name }}</div>
                  <div style="font-size:12px;color:#94A3B8;margin-top:2px;">{{ o.customer.phone }}</div>
                </td>
                <!-- TOTAL -->
                <td style="padding:13px 16px;vertical-align:middle;text-align:right;font-size:13px;color:#374151;">{{ admin.money(o.total) }}</td>
                <!-- PAID -->
                <td style="padding:13px 16px;vertical-align:middle;text-align:right;font-size:13px;" :style="o.paid > 0 ? 'color:#16A34A;font-weight:600' : 'color:#94A3B8'">{{ admin.money(o.paid) }}</td>
                <!-- BALANCE -->
                <td style="padding:13px 16px;vertical-align:middle;text-align:right;color:#DC2626;font-size:14px;font-weight:800;">{{ admin.money(o.balance) }}</td>
                <!-- AGE -->
                <td style="padding:13px 16px;vertical-align:middle;text-align:right;font-size:13px;font-weight:600;" :style="`color:${ageColor(daysIn(o.date))}`">{{ daysIn(o.date) }}d</td>
                <!-- ACTION -->
                <td style="padding:13px 16px;vertical-align:middle;text-align:center;">
                  <button @click.stop="admin.toast('success','Reminder sent to '+o.customer.name)" style="background:#fff;border:1px solid #E2E8F0;color:#374151;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:600;cursor:pointer;">
                    Remind
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Pagination -->
        <div v-if="meta.total > 0 && !tableLoading" style="padding:12px 18px;background:#F8FAFC;border-top:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div style="font-size:12px;color:#64748B;font-weight:500;">
            Showing <strong>{{ (meta.current_page - 1) * meta.per_page + 1 }}</strong> – <strong>{{ Math.min(meta.current_page * meta.per_page, meta.total) }}</strong> of <strong>{{ meta.total }}</strong> debts
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <button
              @click="changePage(meta.current_page - 1)"
              :disabled="meta.current_page <= 1 || tableLoading"
              style="padding:6px 12px;border:1px solid #CBD5E1;border-radius:8px;background:#fff;font-size:12px;font-weight:600;color:#334155;cursor:pointer;"
              :style="meta.current_page <= 1 ? 'opacity:0.4;cursor:not-allowed;' : ''"
            >
              ← Previous
            </button>
            <span style="font-size:12px;font-weight:700;color:#475569;padding:0 8px;">
              Page {{ meta.current_page }} of {{ meta.last_page }}
            </span>
            <button
              @click="changePage(meta.current_page + 1)"
              :disabled="meta.current_page >= meta.last_page || tableLoading"
              style="padding:6px 12px;border:1px solid #CBD5E1;border-radius:8px;background:#fff;font-size:12px;font-weight:600;color:#334155;cursor:pointer;"
              :style="meta.current_page >= meta.last_page ? 'opacity:0.4;cursor:not-allowed;' : ''"
            >
              Next →
            </button>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import { ref, computed, onMounted, watch } from 'vue'
import { useAdminStore } from '../../stores/adminStore'
import { AlertCircle, Download, CheckCircle, Search, Calendar, X, RefreshCw, RotateCcw } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import http from '../../api/http'

const admin = useAdminStore()
const route = useRoute()
const router = useRouter()

const tableLoading = ref(false)
const exporting = ref(false)

const debts = ref([])
const search = ref(route.query.q || '')
const period = ref(route.query.period || 'all')
const fromDate = ref(route.query.from || '')
const toDate = ref(route.query.to || '')
const aging = ref(route.query.aging || 'all')
const minBalance = ref(route.query.min || '')
const sortBy = ref(route.query.sort || 'balance_desc')
const page = ref(Number(route.query.page) || 1)

const periodPills = [
  { val: 'all',        label: 'All Time' },
  { val: 'today',      label: 'Today' },
  { val: 'this_week',  label: 'This Week' },
  { val: 'this_month', label: 'This Month' },
  { val: 'last_month', label: 'Last Month' },
  { val: 'this_year',  label: 'This Year' },
  { val: 'custom',     label: 'Custom' },
]

const summary = ref({
  total_debt: 0,
  largest_debt: { balance: 0, customer: null },
  buckets: [0, 0, 0]
})

const meta = ref({
  total: 0,
  current_page: 1,
  last_page: 1,
  per_page: 20,
})

let debounceTimer = null

const hasActiveFilters = computed(() => {
  return (
    search.value.trim() !== '' ||
    period.value !== 'all' ||
    fromDate.value !== '' ||
    toDate.value !== '' ||
    aging.value !== 'all' ||
    minBalance.value !== '' ||
    sortBy.value !== 'balance_desc'
  )
})

function updateRoute() {
  router.replace({
    query: {
      q: search.value ? search.value.trim() : undefined,
      period: period.value !== 'all' ? period.value : undefined,
      from: (period.value === 'custom' && fromDate.value) ? fromDate.value : undefined,
      to: (period.value === 'custom' && toDate.value) ? toDate.value : undefined,
      aging: aging.value !== 'all' ? aging.value : undefined,
      min: minBalance.value || undefined,
      sort: sortBy.value !== 'balance_desc' ? sortBy.value : undefined,
      page: page.value > 1 ? page.value : undefined,
    }
  })
}

async function loadData(p = 1) {
  tableLoading.value = true
  page.value = p
  try {
    const res = await http.get('/reports/debts', {
      params: {
        page: p,
        per_page: 20,
        search: search.value.trim(),
        period: period.value,
        from_date: period.value === 'custom' ? fromDate.value : undefined,
        to_date: period.value === 'custom' ? toDate.value : undefined,
        aging: aging.value,
        min_balance: minBalance.value || undefined,
        sort_by: sortBy.value,
      }
    })
    debts.value = res.data.data || []
    meta.value = res.data.meta || meta.value
    if (res.data.summary) {
      summary.value = res.data.summary
    }
  } catch (err) {
    admin.toast('error', 'Failed to load debt analysis')
  } finally {
    tableLoading.value = false
  }
}

onMounted(() => {
  loadData(page.value)
})

function onFilterChange() {
  page.value = 1
  updateRoute()
  loadData(1)
}

function onSearchInput() {
  page.value = 1
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    updateRoute()
    loadData(1)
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

function toggleAgingBucket(bucketKey) {
  if (aging.value === bucketKey) {
    aging.value = 'all'
  } else {
    aging.value = bucketKey
  }
  onFilterChange()
}

function resetFilters() {
  search.value = ''
  period.value = 'all'
  fromDate.value = ''
  toDate.value = ''
  aging.value = 'all'
  minBalance.value = ''
  sortBy.value = 'balance_desc'
  page.value = 1
  updateRoute()
  loadData(1)
}

function changePage(p) {
  if (p < 1 || p > meta.value.last_page) return
  page.value = p
  updateRoute()
  loadData(p)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const daysIn = (dateStr) => {
  if (!dateStr) return 0
  const d = new Date(dateStr)
  if (isNaN(d)) return 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  d.setHours(0, 0, 0, 0)
  return Math.max(0, Math.round((today - d) / 86400000))
}

const ageColor = (age) => age <= 2 ? '#16A34A' : age <= 4 ? '#D97706' : '#DC2626'

const buckets = computed(() => {
  const b = summary.value.buckets || [0, 0, 0]
  const total = Math.max(1, summary.value.total_debt || 1)
  return [
    { key: '0_2_days',    label: '0–2 days (Fresh)',   color: '#16A34A', amount: admin.money(b[0] || 0), pct: Math.round((b[0] || 0) / total * 100) + '%' },
    { key: '3_4_days',    label: '3–4 days (Warning)', color: '#D97706', amount: admin.money(b[1] || 0), pct: Math.round((b[1] || 0) / total * 100) + '%' },
    { key: '5_plus_days', label: '5+ days (Overdue)',  color: '#DC2626', amount: admin.money(b[2] || 0), pct: Math.round((b[2] || 0) / total * 100) + '%' },
  ]
})

async function exportDebts() {
  exporting.value = true
  try {
    const res = await http.get('/reports/debts', {
      params: {
        page: 1,
        per_page: 500,
        search: search.value.trim(),
        period: period.value,
        from_date: period.value === 'custom' ? fromDate.value : undefined,
        to_date: period.value === 'custom' ? toDate.value : undefined,
        aging: aging.value,
        min_balance: minBalance.value || undefined,
        sort_by: sortBy.value,
      }
    })
    const rows = res.data.data || []
    if (!rows.length) {
      admin.toast('error', 'No debts to export')
      return
    }
    const headers = ['Ticket ID', 'Customer Name', 'Phone', 'Date', 'Total Cost', 'Amount Paid', 'Balance Due', 'Days Overdue']
    const esc = (val) => {
      const s = String(val ?? '')
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
    }
    const lines = [headers.join(',')]
    for (const d of rows) {
      lines.push([
        d.id,
        d.customer?.name,
        d.customer?.phone,
        d.date ? d.date.slice(0, 10) : '',
        d.total,
        d.paid,
        d.balance,
        daysIn(d.date)
      ].map(esc).join(','))
    }
    const csv = '\uFEFF' + lines.join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `debt-analysis-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    admin.toast('success', `Exported ${rows.length} debt record(s)`)
  } catch (err) {
    admin.toast('error', 'Failed to export debts')
  } finally {
    exporting.value = false
  }
}
</script>

<style scoped>
.debt-row:hover { background: #F8FAFC; }
.aging-row:hover { background: #F8FAFC; }
@keyframes spin { to { transform: rotate(360deg); } }
.spin-anim { animation: spin 0.7s linear infinite; }
</style>
