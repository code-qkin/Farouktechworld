<template>
  <div style="min-height:100vh;background:#F1F5F9;padding-bottom:80px;">

    <!-- Header -->
    <div style="min-min-height:56px;height:auto;flex-wrap:wrap;gap:10px;height:auto;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 16px;position:sticky;top:0;z-index:20;flex-wrap:wrap;gap:10px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:34px;height:34px;border-radius:10px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <Users :size="16" />
        </div>
        <div>
          <div style="font-size:14px;font-weight:700;color:#0F172A;line-height:1.2;">Customers</div>
          <div style="font-size:11px;color:#94A3B8;font-weight:500;">Customer directory and spending</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <MoneyToggleBtn />
        <button @click="addModal = true" style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;">
          <UserPlus :size="14" /><span>Add Customer</span>
        </button>
        <button @click="exportCsv" :style="secondaryBtn">
          <Download :size="14" /><span>Export</span>
        </button>
      </div>
    </div>

    <!-- Add Customer Modal -->
    <div v-if="addModal" @click.self="addModal = false"
      style="position:fixed;inset:0;z-index:200;background:rgba(15,23,42,0.35);display:flex;align-items:center;justify-content:center;padding:16px;">
      <div style="background:#fff;border-radius:18px;padding:28px;max-width:400px;width:100%;box-shadow:0 16px 48px rgba(15,23,42,0.18);">
        <div style="font-size:16px;font-weight:800;color:#0F172A;margin-bottom:6px;">Add Customer</div>
        <div style="font-size:13px;color:#64748B;margin-bottom:20px;">Enter the customer's details. You can then select them in POS when creating a ticket.</div>
        <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:22px;">
          <div>
            <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Full Name *</label>
            <input v-model="newCustName" placeholder="e.g. Chinedu Okafor" autofocus
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Phone Number *</label>
            <input v-model="newCustPhone" placeholder="e.g. 0803 412 7788" type="tel"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Email (optional)</label>
            <input v-model="newCustEmail" placeholder="e.g. chinedu@example.com" type="email"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
          </div>
          <div v-if="addError" style="font-size:12px;color:#DC2626;background:#FEF2F2;border:1px solid #FECACA;border-radius:8px;padding:8px 12px;">{{ addError }}</div>
        </div>
        <div style="display:flex;gap:10px;">
          <button @click="addModal = false; addError = ''" style="flex:1;background:#F1F5F9;color:#374151;border:none;border-radius:10px;padding:10px;font-size:13px;font-weight:600;cursor:pointer;">Cancel</button>
          <button @click="saveCustomer" :disabled="!newCustName.trim() || !newCustPhone.trim() || addLoading"
            style="flex:2;background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:10px;font-size:13px;font-weight:600;cursor:pointer;"
            :style="(!newCustName.trim() || !newCustPhone.trim() || addLoading) ? 'opacity:0.5;cursor:not-allowed;' : ''">
            {{ addLoading ? 'Saving...' : 'Save Customer' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Loading Spinner -->
    <div v-if="admin.customersLoading && admin.customers.length === 0" style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:500px;gap:12px;">
      <LoaderCircle :size="32" style="color:#7C3AED;animation:spin 1s linear infinite;" />
      <span style="font-size:13px;font-weight:600;color:#64748B;">Loading customer directory...</span>
    </div>

    <main v-else style="padding:24px;max-width:1440px;margin:0 auto;">

      <!-- Stat cards -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;">
        <div :style="card">
          <div :style="statLabel">Total Customers</div>
          <div :style="statValue">{{ admin.customers.length }}</div>
        </div>
        <div :style="card">
          <div :style="statLabel">Returning Customers</div>
          <div :style="statValue" style="color:#7C3AED;">{{ admin.returningCount }}</div>
        </div>
        <div :style="card">
          <div :style="statLabel">Total Outstanding</div>
          <div :style="statValue" style="color:#DC2626;">{{ admin.money(admin.totalOutstanding) }}</div>
        </div>
      </div>

      <!-- Search bar -->
      <div :style="card" style="margin-top:16px;padding:12px 16px;">
        <div style="position:relative;display:flex;align-items:center;">
          <span style="position:absolute;left:12px;color:#94A3B8;display:flex;">
            <Search :size="15" />
          </span>
          <input
            v-model="admin.custSearch"
            placeholder="Search by name or phone..."
            style="width:100%;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:9px 14px 9px 38px;font-size:13px;color:#0F172A;font-weight:500;outline:none;"
          />
        </div>
      </div>

      <!-- Customers table -->
      <div :style="card" style="margin-top:16px;padding:0;overflow:hidden;">
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;min-width:820px;">
            <thead>
              <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;">
                <th :style="th">Customer</th>
                <th :style="th">Tag</th>
                <th :style="th">Phone</th>
                <th :style="th" style="text-align:center;">Orders</th>
                <th :style="th" style="text-align:right;">Spent</th>
                <th :style="th" style="text-align:right;">Outstanding</th>
                <th :style="th">Last Visit</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="admin.customersLoading">
                <td colspan="7" style="padding:48px;text-align:center;font-size:13px;color:#7C3AED;font-weight:600;">
                  <div style="display:inline-flex;align-items:center;gap:8px;">
                    <LoaderCircle :size="18" style="animation:spin 1s linear infinite;" /> Loading customer directory...
                  </div>
                </td>
              </tr>
              <tr v-else-if="admin.filteredCustomers.length === 0">
                <td colspan="7" style="padding:36px;text-align:center;font-size:13px;color:#94A3B8;font-weight:500;">No customers found.</td>
              </tr>
              <tr
                v-for="c in admin.filteredCustomers"
                :key="c.phone"
                @click="$router.push('/admin/customers/' + c.phone.replace(/\s/g,''))"
                style="border-bottom:1px solid #F1F5F9;cursor:pointer;transition:background 0.1s;"
                class="row-hover"
              >
                <!-- CUSTOMER -->
                <td style="padding:13px 16px;vertical-align:middle;">
                  <div style="display:flex;align-items:center;gap:11px;">
                    <div :style="{
                      width:'34px', height:'34px', borderRadius:'50%',
                      background: c.returning ? '#EDE9FE' : '#F1F5F9',
                      color: c.returning ? '#7C3AED' : '#94A3B8',
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontWeight:'700', fontSize:'13px', flexShrink:'0'
                    }">{{ c.name?.[0]?.toUpperCase() }}</div>
                    <span style="font-size:13px;font-weight:600;color:#0F172A;">{{ c.name }}</span>
                  </div>
                </td>
                <!-- TAG -->
                <td style="padding:13px 16px;vertical-align:middle;">
                  <span v-if="c.returning" style="background:#F5F3FF;color:#6D28D9;font-size:10px;font-weight:700;padding:2px 7px;border-radius:20px;">Returning</span>
                  <span v-else style="background:#F1F5F9;color:#64748B;font-size:10px;font-weight:700;padding:2px 7px;border-radius:20px;">New</span>
                </td>
                <!-- PHONE -->
                <td style="padding:13px 16px;vertical-align:middle;font-size:12px;color:#64748B;">{{ c.phone }}</td>
                <!-- ORDERS -->
                <td style="padding:13px 16px;vertical-align:middle;text-align:center;font-size:13px;color:#334155;font-weight:600;">{{ c.orders }}</td>
                <!-- SPENT -->
                <td style="padding:13px 16px;vertical-align:middle;text-align:right;font-size:13px;color:#0F172A;font-weight:700;">{{ admin.money(c.spent) }}</td>
                <!-- OUTSTANDING -->
                <td style="padding:13px 16px;vertical-align:middle;text-align:right;font-size:13px;font-weight:700;" :style="{ color: c.outstanding > 0 ? '#DC2626' : '#94A3B8' }">{{ admin.money(c.outstanding) }}</td>
                <!-- LAST VISIT -->
                <td style="padding:13px 16px;vertical-align:middle;font-size:12px;color:#94A3B8;">{{ c.last }}</td>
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
import { watch,  ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminStore } from '../../stores/adminStore'
import { Download, Search, Users, UserPlus, LoaderCircle } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const admin = useAdminStore()

onMounted(() => {
  admin.fetchCustomers()
})

const addModal = ref(false)
const newCustName = ref('')
const newCustPhone = ref('')
const newCustEmail = ref('')
const addError = ref('')
const addLoading = ref(false)

async function saveCustomer() {
  addError.value = ''
  addLoading.value = true
  try {
    await admin.createCustomer({
      name: newCustName.value.trim(),
      phone: newCustPhone.value.trim(),
      email: newCustEmail.value.trim() || undefined,
    })
    addModal.value = false
    newCustName.value = ''
    newCustPhone.value = ''
    newCustEmail.value = ''
  } catch (err) {
    addError.value = err.response?.data?.message || Object.values(err.response?.data?.errors || {})[0]?.[0] || 'Failed to save customer.'
  } finally {
    addLoading.value = false
  }
}

const card = 'background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px'
const statValue = 'font-size:29px;font-weight:900;letter-spacing:-0.02em;color:#0F172A;margin-top:6px;'
const statLabel = 'font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8'
const secondaryBtn = 'background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px'
const th = 'padding:11px 16px;text-align:left;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em;'

function exportCsv() {
  const rows = admin.filteredCustomers.map(c => ({
    Name: c.name, Phone: c.phone, Orders: c.orders,
    Spent: c.spent, Outstanding: c.outstanding, Last: c.last
  }))
  if (!rows.length) return
  const csv = [Object.keys(rows[0]).join(','), ...rows.map(r => Object.values(r).join(','))].join('\n')
  const a = document.createElement('a')
  a.href = 'data:text/csv,' + encodeURIComponent(csv)
  a.download = 'customers.csv'
  a.click()
}
</script>

<style scoped>
.row-hover:hover { background: #F8FAFC; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
