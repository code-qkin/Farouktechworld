<template>
  <div style="min-height:100vh;background:#F1F5F9">
    <!-- Header bar -->
    <div style="min-min-height:56px;height:auto;flex-wrap:wrap;gap:10px;height:auto;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 16px;position:sticky;top:0;z-index:20;flex-wrap:wrap;gap:10px">
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:36px;height:36px;border-radius:10px;background:#FEF2F2;display:flex;align-items:center;justify-content:center;flex-shrink:0">
          <Receipt :size="18" style="color:#DC2626" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:700;color:#0F172A;line-height:1.2">Expense Tracker</div>
          <div style="font-size:11px;color:#94A3B8;font-weight:500">Track shop operating costs</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <MoneyToggleBtn />
        <button @click="showForm = !showForm" style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
          <Plus :size="14" />
          Add Expense
        </button>
      </div>
    </div>

    <!-- Page Loading Spinner -->
    <div v-if="pageLoading" style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:500px;gap:12px;">
      <LoaderCircle :size="32" style="color:#7C3AED;animation:spin 1s linear infinite;" />
      <span style="font-size:13px;font-weight:600;color:#64748B;">Loading expenses data...</span>
    </div>

    <!-- Page content -->
    <div v-else style="padding:16px">

      <!-- Stat cards -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px">
        <!-- Total Expenses -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px">Total Expenses</div>
          <div style="font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#DC2626">{{ admin.money(admin.totalExpenses) }}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:4px">{{ admin.expenses.length }} expense{{ admin.expenses.length !== 1 ? 's' : '' }} recorded</div>
        </div>

        <!-- This Month -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px">This Month</div>
          <div style="font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#DC2626">{{ admin.money(thisMonthExpenses) }}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:4px">{{ currentMonthLabel }}</div>
        </div>

        <!-- Net Profit -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px">Net Profit (After Expenses)</div>
          <div :style="`font-size:29px;font-weight:900;letter-spacing:-0.02em;color:${netProfit >= 0 ? '#16A34A' : '#DC2626'}`">{{ admin.money(netProfit) }}</div>
          <div style="font-size:11px;color:#94A3B8;margin-top:4px">Revenue minus costs and expenses</div>
        </div>
      </div>

      <!-- Add Expense form -->
      <div v-if="showForm" style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;margin-top:16px">
        <div style="font-size:13px;font-weight:700;color:#0F172A;margin-bottom:14px">Add Expense</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px">
          <div>
            <label style="font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px">Category</label>
            <select v-model="newExp.category" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit">
              <option>Rent</option>
              <option>Utilities</option>
              <option>Supplies</option>
              <option>Tools</option>
              <option>Marketing</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label style="font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px">Amount (₦)</label>
            <input v-model="newExp.amount" type="number" placeholder="0" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit" />
          </div>
        </div>
        <div style="margin-bottom:12px">
          <label style="font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px">Description</label>
          <input v-model="newExp.description" placeholder="Brief description of the expense" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit" />
        </div>
        <div style="display:flex;gap:8px">
          <button @click="submitExpense" style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
            Add Expense
          </button>
          <button @click="showForm = false" style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
            Cancel
          </button>
        </div>
      </div>

      <!-- Expenses by Category -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;margin-top:16px">
        <div style="font-size:13px;font-weight:700;color:#0F172A;margin-bottom:16px">By Category</div>
        <div style="display:flex;flex-direction:column;gap:12px">
          <div v-for="cat in byCategory" :key="cat.cat" style="display:flex;align-items:center;gap:12px">
            <div :style="`width:10px;height:10px;border-radius:50%;background:${cat.color};flex-shrink:0`"></div>
            <div style="width:90px;font-size:13px;font-weight:600;color:#374151;flex-shrink:0">{{ cat.cat }}</div>
            <div style="flex:1;background:#F1F5F9;border-radius:4px;height:6px;overflow:hidden">
              <div :style="`width:${cat.pct}%;height:100%;border-radius:4px;background:${cat.color}`"></div>
            </div>
            <div style="width:100px;text-align:right;font-size:13px;font-weight:700;color:#0F172A;flex-shrink:0">{{ admin.money(cat.amt) }}</div>
            <div style="width:36px;text-align:right;font-size:11px;color:#94A3B8;flex-shrink:0">{{ cat.pct }}%</div>
          </div>
        </div>
      </div>

      <!-- All Expenses table -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;margin-top:16px">
        <div style="font-size:13px;font-weight:700;color:#0F172A;margin-bottom:16px">All Expenses</div>
        <div style="overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;font-size:13px">
            <thead>
              <tr style="border-bottom:1px solid #E2E8F0">
                <th style="text-align:left;padding:0 12px 10px 0;font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;white-space:nowrap">Date</th>
                <th style="text-align:left;padding:0 12px 10px 0;font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;white-space:nowrap">Category</th>
                <th style="text-align:left;padding:0 12px 10px 0;font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em">Description</th>
                <th style="text-align:right;padding:0 0 10px 0;font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;white-space:nowrap">Amount</th>
                <th style="width:40px;padding:0 0 10px 8px"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="e in admin.expenses" :key="e.id" style="border-bottom:1px solid #F1F5F9">
                <td style="padding:12px 12px 12px 0;color:#64748B;white-space:nowrap">{{ e.date }}</td>
                <td style="padding:12px 12px 12px 0">
                  <span :style="`display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;${catBadge(e.category)}`">
                    {{ e.category }}
                  </span>
                </td>
                <td style="padding:12px 12px 12px 0;color:#374151">{{ e.description }}</td>
                <td style="padding:12px 0 12px 0;text-align:right;color:#DC2626;font-weight:700;white-space:nowrap">{{ admin.money(e.amount) }}</td>
                <td style="padding:12px 0 12px 8px;text-align:right">
                  <button @click="admin.deleteExpense(e.id)" style="background:none;border:none;cursor:pointer;color:#94A3B8;padding:4px;display:flex;align-items:center;border-radius:6px" title="Delete">
                    <Trash2 :size="14" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <div v-if="admin.expenses.length === 0" style="text-align:center;padding:40px 20px;color:#94A3B8">
            <Receipt :size="32" style="margin:0 auto 8px;display:block;opacity:0.4" />
            <div style="font-size:13px;font-weight:600">No expenses recorded</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import { ref, computed, onMounted } from 'vue'
import { Receipt, Plus, Trash2, LoaderCircle } from 'lucide-vue-next'
import { useAdminStore } from '../../stores/adminStore'

const admin = useAdminStore()
const pageLoading = ref(true)

onMounted(async () => {
  pageLoading.value = true
  try {
    await Promise.allSettled([
      admin.fetchExpenses(),
      admin.fetchOrders({ perPage: 100 })
    ])
  } finally {
    pageLoading.value = false
  }
})

const showForm = ref(false)
const newExp = ref({ category: 'Supplies', description: '', amount: '' })

const now = new Date()
const currentMonthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

const thisMonthExpenses = computed(() => {
  const m = now.getMonth(), y = now.getFullYear()
  return admin.expenses
    .filter(e => { const d = new Date(e.date); return d.getMonth() === m && d.getFullYear() === y })
    .reduce((s, e) => s + e.amount, 0)
})

const netProfit = computed(() => admin.totalProfit - admin.totalExpenses)

const byCategory = computed(() => {
  const m = {}
  admin.expenses.forEach(e => { if (!m[e.category]) m[e.category] = 0; m[e.category] += e.amount })
  const total = Math.max(1, admin.totalExpenses)
  const colors = { Rent: '#7C3AED', Utilities: '#1D4ED8', Supplies: '#16A34A', Tools: '#D97706', Marketing: '#DC2626', Other: '#64748B' }
  return Object.entries(m)
    .map(([cat, amt]) => ({ cat, amt, pct: Math.round(amt / total * 100), color: colors[cat] || '#64748B' }))
    .sort((a, b) => b.amt - a.amt)
})

function catBadge(cat) {
  const map = {
    Rent: 'background:#F5F3FF;color:#6D28D9',
    Utilities: 'background:#EFF6FF;color:#1D4ED8',
    Supplies: 'background:#F0FDF4;color:#15803D',
    Tools: 'background:#FFFBEB;color:#B45309',
    Marketing: 'background:#FEF2F2;color:#DC2626',
    Other: 'background:#F8FAFC;color:#64748B',
  }
  return map[cat] || map.Other
}

function submitExpense() {
  if (!newExp.value.description || !newExp.value.amount) return
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  admin.addExpense({ ...newExp.value, amount: Number(newExp.value.amount), date: today })
  newExp.value = { category: 'Supplies', description: '', amount: '' }
  showForm.value = false
}
</script>
