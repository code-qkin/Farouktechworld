<template>
  <div style="min-height:100vh;background:#F1F5F9;padding-bottom:80px;">

    <!-- Header -->
    <div style="min-min-height:56px;height:auto;flex-wrap:wrap;gap:10px;height:auto;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 16px;position:sticky;top:0;z-index:20;flex-wrap:wrap;gap:10px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:38px;height:38px;border-radius:11px;background:#FEF2F2;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <AlertTriangle :size="18" style="color:#DC2626;" />
        </div>
        <div>
          <div style="font-size:14px;font-weight:700;color:#0F172A;line-height:1.2;">Spoilt Parts</div>
          <div style="font-size:11px;color:#94A3B8;font-weight:500;">Review reports &amp; assign responsibility</div>
        </div>
      </div>
      <!-- Filter tabs -->
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <MoneyToggleBtn />
        <button v-for="tab in tabs" :key="tab.value" @click="activeTab = tab.value"
          :style="`padding:6px 14px;border-radius:20px;font-size:12px;font-weight:700;cursor:pointer;border:none;transition:.15s;` +
            (activeTab === tab.value ? 'background:#DC2626;color:#fff;' : 'background:#F1F5F9;color:#64748B;')">
          {{ tab.label }}<span v-if="tab.count > 0" style="margin-left:5px;opacity:0.85">({{ tab.count }})</span>
        </button>
      </div>
    </div>

    <!-- Loading Spinner -->
    <div v-if="loading" style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:500px;gap:12px;">
      <LoaderCircle :size="32" style="color:#DC2626;animation:spin 1s linear infinite;" />
      <span style="font-size:13px;font-weight:600;color:#64748B;">Loading spoilt parts reports...</span>
    </div>

    <!-- Error -->
    <div v-else-if="fetchError" style="max-width:1100px;margin:16px auto;padding:16px;background:#FEF2F2;border:1px solid #FECACA;border-radius:12px;color:#DC2626;font-size:13px;font-weight:600;">
      {{ fetchError }}
    </div>

    <div v-else style="max-width:1100px;margin:0 auto;padding:16px;">

      <!-- Stat cards -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:20px;">
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:18px;">
          <div style="font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">Total Reports</div>
          <div style="font-size:28px;font-weight:900;color:#0F172A;margin-top:6px;">{{ spoiltParts.length }}</div>
        </div>
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:18px;">
          <div style="font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">Pending Review</div>
          <div style="font-size:28px;font-weight:900;color:#D97706;margin-top:6px;">{{ pending.length }}</div>
        </div>
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:18px;">
          <div style="font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">Tech Deductions</div>
          <div style="font-size:28px;font-weight:900;color:#DC2626;margin-top:6px;">{{ admin.money(totalTechDeductions) }}</div>
        </div>
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:18px;">
          <div style="font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">Company Cost</div>
          <div style="font-size:28px;font-weight:900;color:#7C3AED;margin-top:6px;">{{ admin.money(totalCompanyCost) }}</div>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" style="text-align:center;padding:60px;color:#94A3B8;font-size:14px;">Loading spoilt parts...</div>

      <!-- Error -->
      <div v-else-if="fetchError" style="background:#FEF2F2;border:1px solid #FECACA;border-radius:12px;padding:16px;color:#DC2626;font-size:13px;margin-bottom:16px;">
        {{ fetchError }}
      </div>

      <!-- Empty -->
      <div v-else-if="filtered.length === 0"
        style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;">
        <AlertTriangle :size="40" style="color:#CBD5E1;margin-bottom:12px;" />
        <div style="font-size:14px;font-weight:600;color:#94A3B8;">
          No spoilt parts {{ activeTab === 'pending' ? 'pending review' : 'reviewed yet' }}
        </div>
      </div>

      <!-- List -->
      <div v-else style="display:flex;flex-direction:column;gap:12px;">
        <div v-for="sp in filtered" :key="sp.id"
          style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:18px 20px;display:flex;flex-direction:column;gap:10px;">

          <!-- Top row -->
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;">
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <span :style="typeBadgeStyle(sp.type)">{{ typeLabel(sp.type) }}</span>
                <span style="font-size:14px;font-weight:700;color:#0F172A;">
                  {{ sp.spoilt_inventory?.name || sp.part_name || 'Unknown Part' }}
                </span>
                <span style="font-size:11px;color:#64748B;font-weight:600;">× {{ sp.quantity }}</span>
              </div>
              <div style="font-size:11px;color:#64748B;display:flex;gap:14px;flex-wrap:wrap;">
                <span v-if="sp.order?.ticket_id"><strong>Order:</strong> {{ sp.order.ticket_id }}</span>
                <span><strong>Reported by:</strong> {{ sp.reporter?.name || '—' }}</span>
                <span><strong>Date:</strong> {{ fmtDate(sp.created_at) }}</span>
              </div>
              <div v-if="sp.notes" style="font-size:11px;color:#64748B;margin-top:4px;font-style:italic;">{{ sp.notes }}</div>
            </div>

            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex-shrink:0;">
              <span :style="statusBadgeStyle(sp.status)">
                {{ sp.status === 'pending_review' ? 'Pending Review' : 'Reviewed' }}
              </span>
              <div style="display:flex;gap:6px;align-items:center;">
                <button v-if="sp.status === 'pending_review'" @click="deleteSpoiltPart(sp)"
                  title="Undo this spoilt part log and restore stock"
                  style="border:1px solid #FECACA;background:#FEF2F2;color:#DC2626;border-radius:9px;padding:7px 11px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:5px;">
                  <Trash2 :size="13" />
                  Delete
                </button>
                <button v-if="sp.status === 'reviewed'" @click="undoReview(sp)"
                  title="Undo review decision and revert to pending"
                  style="border:1px solid #FED7AA;background:#FFF7ED;color:#C2410C;border-radius:9px;padding:7px 11px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:5px;">
                  <RotateCcw :size="13" />
                  Undo
                </button>
                <button @click="openReview(sp)"
                  :style="`border:none;border-radius:9px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:5px;` +
                    (sp.status === 'pending_review' ? 'background:#DC2626;color:#fff;' : 'background:#F1F5F9;color:#64748B;')">
                  <Gavel :size="13" />
                  {{ sp.status === 'pending_review' ? 'Review' : 'View' }}
                </button>
              </div>
            </div>
          </div>

          <!-- Replacement info -->
          <div v-if="sp.replacement_type && sp.replacement_type !== 'none'"
            style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:10px;padding:10px 14px;font-size:12px;color:#166534;display:flex;align-items:center;gap:8px;">
            <CheckCircle :size="14" style="flex-shrink:0;" />
            <span>
              <strong>Replacement:</strong>
              <template v-if="sp.replacement_type === 'inventory'">
                {{ sp.replacement_inventory?.name || '—' }} — taken from stock
              </template>
              <template v-else>
                {{ sp.replacement_name || '—' }} — bought outside
                <template v-if="sp.replacement_cost"> ({{ admin.money(sp.replacement_cost) }})</template>
              </template>
            </span>
          </div>
          <div v-else-if="sp.replacement_type === 'none'"
            style="background:#FFF7ED;border:1px solid #FED7AA;border-radius:10px;padding:10px 14px;font-size:12px;color:#C2410C;display:flex;align-items:center;gap:8px;">
            <AlertTriangle :size="14" style="flex-shrink:0;" />
            <span>No replacement provided</span>
          </div>

          <!-- Review decision row -->
          <div v-if="sp.status === 'reviewed'"
            :style="`border-radius:10px;padding:10px 14px;font-size:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;` +
              (sp.responsibility === 'technician' ? 'background:#FEF2F2;border:1px solid #FECACA;color:#991B1B;' : 'background:#F0FDF4;border:1px solid #BBF7D0;color:#166534;')">
            <div style="display:flex;align-items:center;gap:8px;">
              <User :size="14" style="flex-shrink:0;" />
              <span>
                <strong>{{ sp.responsibility === 'technician' ? 'Technician responsible' : 'Company absorbs cost' }}</strong>
                <template v-if="sp.salary_deduction && sp.deduction_amount">
                  — <strong>{{ admin.money(sp.deduction_amount) }}</strong> salary deduction
                </template>
              </span>
            </div>
            <span v-if="sp.salary_deduction"
              :style="`font-size:10px;font-weight:700;padding:2px 8px;border-radius:99px;` +
                (sp.deduction_applied ? 'background:#DCFCE7;color:#166534;' : 'background:#FEF9C3;color:#854D0E;')">
              {{ sp.deduction_applied ? 'Applied to payroll' : 'Pending payroll' }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Review / View Modal -->
    <div v-if="modal.open" @click.self="modal.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:50;display:flex;align-items:center;justify-content:center;padding:16px;">
      <div style="background:#fff;border-radius:20px;width:100%;max-width:460px;box-shadow:0 20px 60px rgba(0,0,0,0.25);overflow:hidden;max-height:90vh;overflow-y:auto;">

        <!-- Modal header -->
        <div style="background:#FEF2F2;padding:16px 20px;border-bottom:1px solid #FECACA;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;">
          <div>
            <div style="font-size:14px;font-weight:800;color:#991B1B;">
              {{ modal.sp?.status === 'reviewed' ? 'Review Details' : 'Review Spoilt Part' }}
            </div>
            <div style="font-size:11px;color:#EF4444;margin-top:2px;">
              {{ modal.sp?.spoilt_inventory?.name || modal.sp?.part_name || 'Unknown Part' }}
              <span v-if="modal.sp?.order?.ticket_id"> — {{ modal.sp.order.ticket_id }}</span>
            </div>
          </div>
          <button @click="modal.open = false" style="background:none;border:none;cursor:pointer;color:#94A3B8;">
            <X :size="20" />
          </button>
        </div>

        <div style="padding:20px;display:flex;flex-direction:column;gap:14px;">

          <!-- Summary card -->
          <div style="background:#F8FAFC;border-radius:12px;padding:14px;font-size:12px;color:#475569;display:flex;flex-direction:column;gap:5px;">
            <div style="display:flex;justify-content:space-between;">
              <span style="color:#94A3B8;font-weight:600;">Reported by</span>
              <span style="font-weight:700;color:#0F172A;">{{ modal.sp?.reporter?.name }}</span>
            </div>
            <div style="display:flex;justify-content:space-between;">
              <span style="color:#94A3B8;font-weight:600;">Type</span>
              <span style="font-weight:700;color:#0F172A;">{{ typeLabel(modal.sp?.type) }}</span>
            </div>
            <div style="display:flex;justify-content:space-between;">
              <span style="color:#94A3B8;font-weight:600;">Quantity</span>
              <span style="font-weight:700;color:#0F172A;">{{ modal.sp?.quantity }}</span>
            </div>
            <div v-if="modal.sp?.estimated_value" style="display:flex;justify-content:space-between;">
              <span style="color:#94A3B8;font-weight:600;">Estimated Value</span>
              <span style="font-weight:800;color:#DC2626;">{{ admin.money(modal.sp.estimated_value) }}</span>
            </div>
            <div v-if="modal.sp?.notes" style="display:flex;justify-content:space-between;">
              <span style="color:#94A3B8;font-weight:600;">Notes</span>
              <span style="font-weight:600;color:#374151;text-align:right;max-width:60%;">{{ modal.sp?.notes }}</span>
            </div>
            <div v-if="modal.sp?.replacement_type" style="display:flex;justify-content:space-between;">
              <span style="color:#94A3B8;font-weight:600;">Replacement</span>
              <span style="font-weight:600;color:#374151;text-align:right;max-width:60%;">
                <template v-if="modal.sp.replacement_type === 'inventory'">
                  {{ modal.sp.replacement_inventory?.name || '—' }} (stock)
                </template>
                <template v-else-if="modal.sp.replacement_type === 'external'">
                  {{ modal.sp.replacement_name }} (outside)
                  <template v-if="modal.sp.replacement_cost"> · {{ admin.money(modal.sp.replacement_cost) }}</template>
                </template>
                <template v-else>None</template>
              </span>
            </div>
          </div>

          <!-- Already reviewed: read-only -->
          <template v-if="modal.sp?.status === 'reviewed'">
            <div :style="`border-radius:12px;padding:14px;font-size:13px;` +
              (modal.sp.responsibility === 'technician' ? 'background:#FEF2F2;color:#991B1B;' : 'background:#F0FDF4;color:#166534;')">
              <div style="font-weight:700;font-size:14px;margin-bottom:6px;">
                {{ modal.sp.responsibility === 'technician' ? '⚠ Technician Responsible' : '✓ Company Absorbs Cost' }}
              </div>
              <div v-if="modal.sp.salary_deduction">
                Salary deduction: <strong>{{ admin.money(modal.sp.deduction_amount) }}</strong>
              </div>
              <div v-else style="font-size:12px;opacity:0.8;">No salary deduction</div>
              <div style="font-size:11px;margin-top:8px;opacity:0.7;">
                Reviewed by {{ modal.sp.reviewer?.name }} on {{ fmtDate(modal.sp.reviewed_at) }}
              </div>
            </div>
            <div style="display:flex;gap:10px;">
              <button @click="undoReview(modal.sp)"
                style="flex:1;background:#FFF7ED;color:#C2410C;border:1.5px solid #FED7AA;border-radius:12px;padding:11px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">
                <RotateCcw :size="14" /> Undo Review
              </button>
              <button @click="modal.open = false"
                style="flex:1;background:#F1F5F9;color:#374151;border:none;border-radius:12px;padding:11px;font-size:13px;font-weight:700;cursor:pointer;">
                Close
              </button>
            </div>
          </template>

          <!-- Review form -->
          <template v-else>
            <div>
              <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:8px;">Who is responsible?</label>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <button v-for="opt in responsibilityOpts" :key="opt.value" @click="form.responsibility = opt.value"
                  :style="`border-radius:10px;padding:13px 8px;font-size:12px;font-weight:700;cursor:pointer;border:2px solid;text-align:center;transition:.15s;` +
                    (form.responsibility === opt.value ? opt.activeStyle : 'background:#F8FAFC;border-color:#E2E8F0;color:#64748B;')">
                  {{ opt.label }}
                </button>
              </div>
            </div>

            <div v-if="form.responsibility === 'technician'">
              <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:8px;">
                Deduction Amount (₦)
              </label>
              <!-- Quick-pick buttons -->
              <div v-if="modal.sp?.estimated_value" style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap;">
                <button @click="form.deduction_amount = modal.sp.estimated_value"
                  :style="`padding:5px 12px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;border:2px solid;transition:.15s;` +
                    (form.deduction_amount === modal.sp.estimated_value ? 'background:#FEF2F2;border-color:#DC2626;color:#DC2626;' : 'background:#F8FAFC;border-color:#E2E8F0;color:#475569;')">
                  Full — {{ admin.money(modal.sp.estimated_value) }}
                </button>
                <button @click="form.deduction_amount = +(modal.sp.estimated_value / 2).toFixed(2)"
                  :style="`padding:5px 12px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;border:2px solid;transition:.15s;` +
                    (form.deduction_amount === +(modal.sp.estimated_value / 2).toFixed(2) ? 'background:#FEF2F2;border-color:#DC2626;color:#DC2626;' : 'background:#F8FAFC;border-color:#E2E8F0;color:#475569;')">
                  Half — {{ admin.money(modal.sp.estimated_value / 2) }}
                </button>
                <button @click="form.deduction_amount = 0"
                  :style="`padding:5px 12px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;border:2px solid;transition:.15s;` +
                    (form.deduction_amount === 0 ? 'background:#FEF3C7;border-color:#D97706;color:#92400E;' : 'background:#F8FAFC;border-color:#E2E8F0;color:#475569;')">
                  Warning only
                </button>
              </div>
              <input v-model.number="form.deduction_amount" type="number" min="0"
                placeholder="Enter custom amount..."
                style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 13px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
              <div style="font-size:10px;color:#94A3B8;margin-top:4px;">₦0 = warning only, no salary deduction</div>
            </div>

            <div>
              <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:6px;">Admin Note (optional)</label>
              <textarea v-model="form.notes" rows="2" placeholder="Add a note for the record..."
                style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 13px;font-size:13px;outline:none;resize:none;font-family:inherit;box-sizing:border-box;"></textarea>
            </div>

            <div v-if="modal.error"
              style="background:#FEF2F2;border:1px solid #FECACA;border-radius:10px;padding:10px 12px;font-size:12px;color:#DC2626;">
              {{ modal.error }}
            </div>

            <button @click="submitReview"
              :disabled="!form.responsibility || modal.saving"
              :style="`width:100%;background:#DC2626;color:#fff;border:none;border-radius:12px;padding:12px;font-size:14px;font-weight:700;transition:.15s;` +
                (!form.responsibility || modal.saving ? 'opacity:0.5;cursor:not-allowed;' : 'cursor:pointer;')">
              {{ modal.saving ? 'Saving...' : 'Confirm Decision' }}
            </button>
          </template>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import { watch,  ref, computed, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AlertTriangle, CheckCircle, X, User, Gavel, LoaderCircle, RotateCcw, Trash2 } from 'lucide-vue-next'
import { useAdminStore } from '../../stores/adminStore'
import http from '../../api/http'

const admin = useAdminStore()
const route = useRoute()
const router = useRouter()

const spoiltParts = ref([])
const loading     = ref(true)
const fetchError  = ref('')
const activeTab   = ref('pending')

const pending  = computed(() => spoiltParts.value.filter(s => s.status === 'pending_review'))
const reviewed = computed(() => spoiltParts.value.filter(s => s.status === 'reviewed'))
const filtered = computed(() => activeTab.value === 'pending' ? pending.value : reviewed.value)

const tabs = computed(() => [
  { value: 'pending',  label: 'Pending Review', count: pending.value.length },
  { value: 'reviewed', label: 'Reviewed',        count: reviewed.value.length },
])

const totalTechDeductions = computed(() =>
  reviewed.value.reduce((a, s) => a + (s.salary_deduction ? (s.deduction_amount || 0) : 0), 0)
)
const totalCompanyCost = computed(() =>
  reviewed.value.reduce((a, s) => a + (s.responsibility === 'company' ? (s.replacement_cost || 0) : 0), 0)
)

async function fetchSpoiltParts() {
  loading.value    = true
  fetchError.value = ''
  try {
    const { data } = await http.get('/spoilt-parts?all=1')
    const list = Array.isArray(data) ? data : (data.data || [])
    spoiltParts.value = list.filter(sp => sp.type !== 'factory_defect')
  } catch (e) {
    fetchError.value = e.response?.data?.message || 'Failed to load spoilt parts'
  } finally {
    loading.value = false
  }
}




onMounted(fetchSpoiltParts)

// ── Review modal ─────────────────────────────────────────────────────
const modal = reactive({ open: false, sp: null, saving: false, error: '' })
const form  = reactive({ responsibility: '', deduction_amount: null, notes: '' })

const responsibilityOpts = [
  { value: 'technician', label: '⚠ Technician Pays',  activeStyle: 'background:#FEF2F2;border-color:#DC2626;color:#DC2626;' },
  { value: 'company',    label: '✓ Company Absorbs',   activeStyle: 'background:#F0FDF4;border-color:#16A34A;color:#16A34A;' },
]

function openReview(sp) {
  modal.sp     = sp
  modal.error  = ''
  modal.saving = false
  form.responsibility   = sp.responsibility || ''
  form.deduction_amount = sp.deduction_amount ?? sp.estimated_value ?? null
  form.notes            = ''
  modal.open   = true
}

async function submitReview() {
  if (!form.responsibility) return
  modal.saving = true
  modal.error  = ''
  try {
    const { data } = await http.patch(`/spoilt-parts/${modal.sp.id}/review`, {
      responsibility:   form.responsibility,
      deduction_amount: form.responsibility === 'technician' ? (form.deduction_amount || 0) : null,
      notes:            form.notes || undefined,
    })
    const idx = spoiltParts.value.findIndex(s => s.id === modal.sp.id)
    if (idx !== -1) spoiltParts.value[idx] = { ...spoiltParts.value[idx], ...data.spoilt_part }
    admin.toast('success', 'Decision saved successfully')
    modal.open = false
  } catch (e) {
    modal.error = e.response?.data?.message || e.message || 'Failed to save decision'
  } finally {
    modal.saving = false
  }
}

function undoReview(sp) {
  if (!sp) return
  const partName = sp.spoilt_inventory?.name || sp.part_name || 'this item'
  admin.showConfirm({
    title: 'Revert Review Decision',
    message: `Revert the review decision for "${partName}" back to Pending Review?`,
    confirmLabel: 'Revert Review',
    onConfirm: async () => {
      try {
        const { data } = await http.patch(`/spoilt-parts/${sp.id}/undo-review`)
        const idx = spoiltParts.value.findIndex(s => s.id === sp.id)
        if (idx !== -1) {
          spoiltParts.value[idx] = { ...spoiltParts.value[idx], ...data.spoilt_part }
        }
        admin.toast('success', 'Review decision reverted back to Pending')
        if (modal.open) {
          modal.open = false
        }
      } catch (e) {
        admin.toast('error', e)
      }
    },
  })
}

async function deleteSpoiltPart(sp) {
  if (!sp) return
  const partName = sp.spoilt_inventory?.name || sp.part_name || 'this item'
  admin.showConfirm({
    title: 'Undo & Delete Spoilt Part',
    message: `Are you sure you want to undo the spoilt part report for "${partName}"? Any deducted inventory stock will be restored.`,
    confirmLabel: 'Undo & Restore Stock',
    onConfirm: async () => {
      try {
        await http.delete(`/spoilt-parts/${sp.id}`)
        spoiltParts.value = spoiltParts.value.filter(s => s.id !== sp.id)
        admin.toast('success', 'Spoilt part undone and stock restored')
        admin.fetchAllInventory()
      } catch (e) {
        admin.toast('error', e.response?.data?.message || 'Failed to undo spoilt part')
      }
    }
  })
}

// ── Helpers ──────────────────────────────────────────────────────────
function typeLabel(t) {
  return { customer_part: 'Customer Part', shop_part: 'Shop Part' }[t] || (t || '—')
}
function typeBadgeStyle(t) {
  const base = 'font-size:10px;font-weight:700;padding:2px 9px;border-radius:99px;flex-shrink:0;'
  if (t === 'customer_part')  return base + 'background:#DBEAFE;color:#1D4ED8;'
  if (t === 'shop_part')      return base + 'background:#FEF3C7;color:#92400E;'
  return base + 'background:#F3E8FF;color:#6D28D9;'
}
function statusBadgeStyle(s) {
  const base = 'font-size:10px;font-weight:700;padding:3px 9px;border-radius:99px;'
  return s === 'pending_review'
    ? base + 'background:#FEF3C7;color:#92400E;'
    : base + 'background:#DCFCE7;color:#166534;'
}
function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
</script>
