const fs = require('fs');
const path = require('path');

const filePath = 'c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src/views/admin/PayrollView.vue';
let content = fs.readFileSync(filePath, 'utf-8');

const newScript = `<script setup>
import { ref, computed, reactive, onMounted, watch } from 'vue'
import { useAdminStore } from '../../stores/adminStore'
import { Banknote, ChevronLeft, ChevronRight, Settings, FileText, CheckCircle, Printer, X, LoaderCircle } from 'lucide-vue-next'
import http from '../../api/http'

const admin = useAdminStore()
const pageLoading = ref(true)

// ── Period ──────────────────────────────────────────────────────────
const now = new Date()
const periodOffset = ref(0) // 0 = current month, -1 = last month, etc.

const periodDate = computed(() => {
  const d = new Date(now.getFullYear(), now.getMonth() + periodOffset.value, 1)
  return d
})
const periodLabel = computed(() => periodDate.value.toLocaleString('en-NG', { month: 'long', year: 'numeric' }))
const isCurrentPeriod = computed(() => periodOffset.value === 0)
const y = computed(() => periodDate.value.getFullYear())
const m = computed(() => periodDate.value.getMonth())

onMounted(async () => {
  pageLoading.value = true
  await Promise.allSettled([
    admin.fetchTechnicians(),
    admin.fetchServices(),
    admin.fetchOrders({ perPage: 1000 }),
    fetchDeductionsForPeriod(y.value, m.value + 1),
    fetchPayConfigs(),
    fetchServiceRates(),
    fetchPayouts(y.value, m.value + 1)
  ])
  buildSvcRates()
  pageLoading.value = false
})

// ── Tabs ────────────────────────────────────────────────────────────
const TABS = [
  { key: 'staff',       label: 'Staff' },
  { key: 'service_pay', label: 'Service Pay' },
]
const activeTab = ref('staff')

// ── Backend API State ───────────────────────────────────────────────
const payCfg = ref({})
const dbSvcRates = ref({})
const payouts = ref({})

async function fetchPayConfigs() {
  try {
    const res = await http.get('/payroll/configs')
    payCfg.value = res.data || {}
  } catch (e) {
    console.error('Failed to load pay configs', e)
  }
}

async function fetchServiceRates() {
  try {
    const res = await http.get('/payroll/service-rates')
    dbSvcRates.value = res.data || {}
  } catch (e) {
    console.error('Failed to load service rates', e)
  }
}

async function fetchPayouts(year, month) {
  try {
    const res = await http.get('/payroll/payouts', { params: { year, month } })
    payouts.value = res.data || {}
  } catch (e) {
    console.error('Failed to load payouts', e)
  }
}

// ── Service pay rates ────────────────────────────────────────────────
const uniqueServices = computed(() => {
  return (admin.services || []).map(s => s.name).filter(Boolean).sort()
})

const svcRates = ref({})

function buildSvcRates() {
  const out = {}
  ;(admin.services || []).forEach(svc => {
    if (svc.name) {
      out[svc.name] = { 
        senior: dbSvcRates.value[svc.name]?.senior_rate || 0, 
        junior: dbSvcRates.value[svc.name]?.junior_rate || 0 
      }
    }
  })
  svcRates.value = out
}

watch(() => admin.services, () => {
  buildSvcRates()
}, { deep: false })

async function saveSvcRates() {
  const payload = {}
  Object.keys(svcRates.value).forEach(k => {
    payload[k] = {
      senior_rate: svcRates.value[k].senior,
      junior_rate: svcRates.value[k].junior
    }
  })
  
  try {
    await http.post('/payroll/service-rates', { rates: payload })
    await fetchServiceRates() // refresh
    admin.toast('success', 'Service pay rates saved')
  } catch (e) {
    admin.toast('error', 'Failed to save service rates')
  }
}

function getSvcRate(serviceName, role) {
  const rates = dbSvcRates.value[serviceName]
  if (!rates) return null
  if (role === 'senior' && rates.senior_rate > 0) return Number(rates.senior_rate)
  if (role === 'junior' && rates.junior_rate > 0) return Number(rates.junior_rate)
  return null
}

// ── Spoilt deductions (fetched in 1 bulk call for period) ────────────
const spoiltDeductionsMap = ref({}) // { [techId]: [...SpoiltPart] }
const loadingDeductions = ref(false)

async function fetchDeductionsForPeriod(year, month) {
  loadingDeductions.value = true
  try {
    const res = await http.get('/spoilt-parts/period-deductions', { params: { year, month } })
    spoiltDeductionsMap.value = res.data || {}
  } catch {
    spoiltDeductionsMap.value = {}
  } finally {
    loadingDeductions.value = false
  }
}

function spoiltDeductionsFor(techId) {
  return (spoiltDeductionsMap.value[techId] || []).filter(d => !d.deduction_applied)
}
function spoiltDeductionTotal(techId) {
  return spoiltDeductionsFor(techId).reduce((a, d) => a + Number(d.deduction_amount || 0), 0)
}

// ── Period Navigation ───────────────────────────────────────────────
async function shiftPeriod(dir) {
  if (dir === 1 && isCurrentPeriod.value) return
  periodOffset.value += dir
  pageLoading.value = true
  await Promise.allSettled([
    fetchDeductionsForPeriod(y.value, m.value + 1),
    fetchPayouts(y.value, m.value + 1)
  ])
  pageLoading.value = false
}

// ── Pay config ──────────────────────────────────────────────────────
const PAY_TYPES = [
  { value: 'fixed',   label: 'Fixed' },
  { value: 'per_job', label: 'Per Job' },
  { value: 'mixed',   label: 'Mixed' },
]

function getCfg(userId) {
  const db = payCfg.value[userId]
  return db || {
    pay_type: 'per_job',
    fixed_amount: 0,
    fixed_period: 'monthly',
    per_job_rate: 2000,
    bonus: 0,
    deductions: 0,
  }
}

// ── Paid status ─────────────────────────────────────────────────────
function isPaid(staffId) { 
  return !!payouts.value[staffId]
}

async function markPaid(s) {
  try {
    await http.post('/payroll/payouts/mark-paid', {
      technician_id: s.id,
      year: y.value,
      month: m.value + 1,
      gross_pay: s.gross,
      deductions: s.cfg.deductions || 0,
      spoilt_deductions: s.spoiltTotal,
      net_pay: s.net
    })
    
    // Refresh payouts
    await fetchPayouts(y.value, m.value + 1)
    
    // Also remove applied deductions from local map so they don't show again
    if (spoiltDeductionsMap.value[s.id]) {
      spoiltDeductionsMap.value[s.id] = spoiltDeductionsMap.value[s.id].map(d => ({ ...d, deduction_applied: true }))
    }
    
    admin.toast('success', \`\${s.name} marked as paid\`)
  } catch (e) {
    admin.toast('error', 'Failed to mark as paid')
  }
}

// ── Jobs in period ──────────────────────────────────────────────────
function jobsForStaff(staffId, role, perJobRate) {
  let count = 0
  let svcEarnings = 0
  let hasSvcRates = false
  ;(admin.liveOrders || []).forEach(order => {
    const d = new Date(order.created_at)
    if (d.getFullYear() !== y.value || d.getMonth() !== m.value) return
    ;(order.items || []).forEach(item => {
      ;(item.services || []).forEach(svc => {
        if (svc.technician_id === staffId && svc.status === 'Completed') {
          count++
          const rate = getSvcRate(svc.service_name, role)
          if (rate !== null) {
            svcEarnings += rate
            hasSvcRates = true
          } else {
            svcEarnings += Number(perJobRate) || 0
          }
        }
      })
    })
  })
  return { count, svcEarnings, hasSvcRates }
}

// ── Staff rows ──────────────────────────────────────────────────────
const staffRows = computed(() => {
  return (admin.technicians || []).map(t => {
    const cfg = getCfg(t.id)
    const { count: jobs, svcEarnings, hasSvcRates } = jobsForStaff(t.id, t.role, cfg.per_job_rate)

    // Fixed component
    let fixed = 0
    if (cfg.pay_type !== 'per_job') {
      if (cfg.fixed_period === 'weekly') {
        const daysInMonth = new Date(y.value, m.value + 1, 0).getDate()
        fixed = Math.round(Number(cfg.fixed_amount || 0) * (daysInMonth / 7))
      } else {
        fixed = Number(cfg.fixed_amount || 0)
      }
    }

    // Per-job component: use per-service rates if configured, else flat per_job_rate
    const perJobEarnings = cfg.pay_type !== 'fixed' ? svcEarnings : 0

    const gross = fixed + perJobEarnings + Number(cfg.bonus || 0)
    const spoiltTotal = spoiltDeductionTotal(t.id)
    const net = gross - Number(cfg.deductions || 0) - spoiltTotal

    return {
      ...t,
      cfg,
      jobs,
      hasSvcRates,
      fixed,
      perJobEarnings,
      gross,
      spoiltTotal,
      spoiltDeductions: spoiltDeductionsFor(t.id),
      net,
      paid: isPaid(t.id),
    }
  })
})

// Fetch payouts whenever period changes (deductions already handled in shiftPeriod)
watch([y, m], async ([newY, newM]) => {
  if (!pageLoading.value) { // Don't fetch twice on mount
    await fetchPayouts(newY, newM + 1)
  }
}, { immediate: false })

// ── Summary totals ──────────────────────────────────────────────────
const totNet    = computed(() => staffRows.value.reduce((a, s) => a + s.net, 0))
const paidNet   = computed(() => staffRows.value.filter(s => s.paid).reduce((a, s) => a + s.net, 0))
const pendNet   = computed(() => staffRows.value.filter(s => !s.paid).reduce((a, s) => a + s.net, 0))
const paidCount = computed(() => staffRows.value.filter(s => s.paid).length)
const pendCount = computed(() => staffRows.value.filter(s => !s.paid).length)
const totalJobs = computed(() => staffRows.value.reduce((a, s) => a + s.jobs, 0))

// ── Avatar colors ───────────────────────────────────────────────────
const AVATAR_COLORS = [
  ['#F3E8FF','#6D28D9'],['#DBEAFE','#1D4ED8'],['#D1FAE5','#065F46'],
  ['#FEF3C7','#92400E'],['#FCE7F3','#9D174D'],['#E0F2FE','#0369A1'],
]
function avatar(name) {
  const i = name.charCodeAt(0) % AVATAR_COLORS.length
  return AVATAR_COLORS[i]
}

// ── Pay type display ────────────────────────────────────────────────
function payTypeLabel(t) {
  return t === 'fixed' ? 'Fixed Pay' : t === 'per_job' ? 'Per Job' : 'Mixed'
}
function payTypeBadge(t) {
  const base = 'font-size:11px;font-weight:700;padding:3px 9px;border-radius:20px;'
  if (t === 'fixed')   return base + 'background:#DBEAFE;color:#1D4ED8;'
  if (t === 'per_job') return base + 'background:#F5F3FF;color:#6D28D9;'
  return base + 'background:#D1FAE5;color:#065F46;'
}

// ── Config modal ────────────────────────────────────────────────────
const configModal = reactive({ open: false, staff: null, cfg: {} })

function openConfig(s) {
  configModal.staff = s
  configModal.cfg = { ...getCfg(s.id) }
  configModal.open = true
}
async function saveConfig() {
  try {
    const res = await http.post(\`/payroll/configs/\${configModal.staff.id}\`, configModal.cfg)
    // Update local cache
    payCfg.value = { ...payCfg.value, [configModal.staff.id]: res.data }
    configModal.open = false
    admin.toast('success', \`Pay config saved for \${configModal.staff.name}\`)
  } catch (e) {
    admin.toast('error', 'Failed to save configuration')
  }
}

// ── Payslip modal ───────────────────────────────────────────────────
const payslip = reactive({ open: false, staff: null })

function openPayslip(s) {
  payslip.staff = s
  payslip.open = true
}
function printPayslip() {
  window.print()
}
</script>`;

content = content.replace(/<script setup>[\s\S]*?<\/script>/, newScript);

// Fix template references from old cfg names to new cfg names (snake_case from DB)
content = content.replace(/cfg\.payType/g, "cfg.pay_type");
content = content.replace(/cfg\.fixedPeriod/g, "cfg.fixed_period");
content = content.replace(/cfg\.fixedAmount/g, "cfg.fixed_amount");
content = content.replace(/cfg\.perJobRate/g, "cfg.per_job_rate");

fs.writeFileSync(filePath, content);
console.log('Payroll view updated successfully.');
