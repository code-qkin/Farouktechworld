<template>
  <!-- Overlay -->
  <div style="position:fixed;inset:0;background:rgba(15,23,42,0.6);backdrop-filter:blur(4px);z-index:50;display:flex;align-items:center;justify-content:center;">

    <!-- Modal Card -->
    <div style="background:#fff;border-radius:18px;box-shadow:0 24px 60px rgba(15,23,42,0.3);width:min(95vw,820px);max-height:90vh;overflow:hidden;display:flex;flex-direction:column;">

      <!-- Header -->
      <div style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#0F172A;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;flex-shrink:0;">
        <span style="font-size:15px;font-weight:700;color:#fff;">New Ticket</span>
        <button @click="admin.closePos()" style="width:30px;height:30px;border-radius:8px;background:rgba(255,255,255,0.08);border:none;color:#94A3B8;cursor:pointer;display:flex;align-items:center;justify-content:center;">
          <X :size="16" />
        </button>
      </div>

      <!-- Body -->
      <div style="flex:1;overflow-y:auto;padding:20px;display:grid;grid-template-columns:1.6fr 1fr;gap:20px;min-height:0;">

        <!-- LEFT: Form -->
        <div style="display:flex;flex-direction:column;gap:16px;min-width:0;">

          <!-- Customer -->
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;">
            <div style="font-size:12px;font-weight:700;color:#0F172A;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:12px;">Customer</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
              <div>
                <label class="pos-label">Name</label>
                <input v-model="admin.posData.custName" class="pos-field" placeholder="Chinedu Okafor" />
              </div>
              <div>
                <label class="pos-label">Phone</label>
                <input v-model="admin.posData.custPhone" class="pos-field" placeholder="0803 000 0000" />
              </div>
            </div>
          </div>

          <!-- Repairs -->
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;display:flex;flex-direction:column;gap:14px;">
            <div style="font-size:12px;font-weight:700;color:#0F172A;text-transform:uppercase;letter-spacing:0.06em;">Repairs</div>

            <div v-for="(repair, ri) in admin.posData.repairs" :key="ri" style="border:1px solid #E2E8F0;border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:11px;background:#FCFCFD;">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.06em;">Device #{{ ri + 1 }}</span>
                <button v-if="admin.posData.repairs.length > 1" @click="admin.posData.repairs.splice(ri,1)" style="background:transparent;border:none;color:#CBD5E1;cursor:pointer;padding:4px;display:flex;border-radius:6px;" onmouseenter="this.style.color='#DC2626';this.style.background='#FEF2F2'" onmouseleave="this.style.color='#CBD5E1';this.style.background='transparent'">
                  <X :size="14" />
                </button>
              </div>

              <!-- Device + IMEI -->
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div>
                  <label class="pos-label">Device Name</label>
                  <input v-model="repair.device" class="pos-field" placeholder="iPhone 13 Pro" />
                </div>
                <div>
                  <label class="pos-label">IMEI</label>
                  <input v-model="repair.imei" class="pos-field" placeholder="Optional" />
                </div>
              </div>

              <!-- Passcode + Condition -->
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div>
                  <label class="pos-label">Passcode</label>
                  <input v-model="repair.passcode" class="pos-field" placeholder="—" />
                </div>
                <div>
                  <label class="pos-label">Condition</label>
                  <input v-model="repair.condition" class="pos-field" placeholder="e.g. Cracked screen" />
                </div>
              </div>

              <!-- Services -->
              <div style="border-top:1px dashed #E2E8F0;padding-top:11px;display:flex;flex-direction:column;gap:8px;">
                <div style="font-size:10.5px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.06em;">Services</div>

                <div v-for="(svc, si) in repair.services" :key="si" style="display:flex;gap:8px;align-items:center;">
                  <input v-model="svc.name" class="pos-field" style="flex:2;min-width:0;" placeholder="Screen Replacement" />
                  <div style="position:relative;flex:1;min-width:80px;">
                    <span style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94A3B8;font-size:13px;font-weight:600;">₦</span>
                    <input v-model.number="svc.cost" type="number" class="pos-field" style="padding-left:24px;" placeholder="0" />
                  </div>
                  <select v-model="svc.worker" class="pos-select">
                    <option value="Tunde">Tunde</option>
                    <option value="Emeka">Emeka</option>
                    <option value="Aisha">Aisha</option>
                    <option value="Bola">Bola</option>
                  </select>
                  <button @click="repair.services.splice(si,1)" style="background:transparent;border:none;color:#CBD5E1;cursor:pointer;padding:4px;display:flex;border-radius:6px;flex-shrink:0;" onmouseenter="this.style.color='#DC2626';this.style.background='#FEF2F2'" onmouseleave="this.style.color='#CBD5E1';this.style.background='transparent'">
                    <Trash2 :size="13" />
                  </button>
                </div>

                <button @click="repair.services.push({name:'',cost:'',worker:'Tunde'})" style="align-self:flex-start;display:inline-flex;align-items:center;gap:5px;background:transparent;border:1px dashed #CBD5E1;border-radius:8px;color:#7C3AED;font-size:12px;font-weight:700;cursor:pointer;padding:5px 10px;">
                  <Plus :size="12" /> Add Service
                </button>
              </div>
            </div>

            <button @click="admin.posData.repairs.push(admin.blankRepair())" style="display:inline-flex;align-items:center;gap:6px;background:#F5F3FF;color:#6D28D9;border:none;border-radius:10px;padding:8px 14px;font-size:12px;font-weight:700;cursor:pointer;align-self:flex-start;">
              <Plus :size="13" /> Add Another Device
            </button>
          </div>

          <!-- Products -->
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;display:flex;flex-direction:column;gap:12px;">
            <div style="font-size:12px;font-weight:700;color:#0F172A;text-transform:uppercase;letter-spacing:0.06em;">Products</div>

            <!-- Inventory Search -->
            <div style="position:relative;">
              <span style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:#94A3B8;display:flex;">
                <Search :size="14" />
              </span>
              <input v-model="admin.posData.invSearch" class="pos-field" style="padding-left:34px;" placeholder="Search inventory..." />
            </div>

            <!-- Search Results -->
            <div v-if="admin.posData.invSearch && filteredInv.length" style="display:flex;flex-direction:column;gap:6px;max-height:160px;overflow-y:auto;">
              <div v-for="item in filteredInv" :key="item.id" style="display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid #F1F5F9;border-radius:10px;background:#FCFCFD;">
                <div style="flex:1;min-width:0;">
                  <div style="font-size:12px;font-weight:600;color:#334155;">{{ item.name }} ({{ item.model }})</div>
                  <div style="font-size:11px;color:#94A3B8;">{{ item.stock }} in stock</div>
                </div>
                <div style="font-size:12px;font-weight:700;color:#0F172A;flex-shrink:0;">₦{{ item.price.toLocaleString() }}</div>
                <button @click="admin.addProductToPos(item)" :disabled="item.stock === 0" style="width:26px;height:26px;border-radius:7px;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;" :style="item.stock > 0 ? 'background:#F5F3FF;color:#7C3AED;' : 'background:#F1F5F9;color:#CBD5E1;cursor:not-allowed;'">
                  <Plus :size="13" />
                </button>
              </div>
            </div>
            <div v-else-if="admin.posData.invSearch && !filteredInv.length" style="font-size:12px;color:#94A3B8;text-align:center;padding:6px 0;">No products found</div>

            <!-- Added Products -->
            <div v-if="admin.posData.products.length" style="display:flex;flex-direction:column;gap:8px;border-top:1px dashed #E2E8F0;padding-top:12px;">
              <div v-for="(p, pi) in admin.posData.products" :key="pi" style="display:flex;align-items:center;gap:10px;">
                <div style="flex:1;min-width:0;font-size:13px;font-weight:600;color:#334155;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">{{ p.name }}</div>
                <div style="display:flex;align-items:center;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;flex-shrink:0;">
                  <button @click="p.qty > 1 ? p.qty-- : admin.posData.products.splice(pi,1)" style="width:28px;height:28px;background:#fff;border:none;color:#475569;font-size:16px;cursor:pointer;line-height:1;">−</button>
                  <span style="width:30px;text-align:center;font-size:13px;font-weight:700;color:#0F172A;">{{ p.qty }}</span>
                  <button @click="p.qty++" style="width:28px;height:28px;background:#fff;border:none;color:#475569;font-size:16px;cursor:pointer;line-height:1;">+</button>
                </div>
                <span style="width:80px;text-align:right;font-size:13px;font-weight:700;color:#0F172A;flex-shrink:0;">₦{{ (p.price * p.qty).toLocaleString() }}</span>
                <button @click="admin.posData.products.splice(pi,1)" style="background:transparent;border:none;color:#CBD5E1;cursor:pointer;padding:4px;display:flex;border-radius:6px;flex-shrink:0;" onmouseenter="this.style.color='#DC2626';this.style.background='#FEF2F2'" onmouseleave="this.style.color='#CBD5E1';this.style.background='transparent'">
                  <Trash2 :size="13" />
                </button>
              </div>
            </div>
          </div>

          <!-- Payment -->
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;display:flex;flex-direction:column;gap:12px;">
            <div style="font-size:12px;font-weight:700;color:#0F172A;text-transform:uppercase;letter-spacing:0.06em;">Payment</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
              <div>
                <label class="pos-label">Amount (₦)</label>
                <input v-model="admin.posData.payAmount" type="number" class="pos-field" placeholder="0" />
              </div>
              <div>
                <label class="pos-label">Method</label>
                <select v-model="admin.posData.payMethod" class="pos-select" style="width:100%;">
                  <option>Cash</option>
                  <option>Moniepoint</option>
                  <option>Opay</option>
                  <option>Bank Transfer</option>
                </select>
              </div>
            </div>
            <div>
              <label class="pos-label">Discount (₦)</label>
              <input v-model="admin.posData.discount" type="number" class="pos-field" placeholder="0" />
            </div>
          </div>

        </div>

        <!-- RIGHT: Order Summary (sticky) -->
        <div style="position:sticky;top:0;align-self:start;">
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 4px 16px rgba(15,23,42,0.06);overflow:hidden;">

            <div style="padding:14px 16px;border-bottom:1px solid #F1F5F9;">
              <div style="font-size:14px;font-weight:700;color:#0F172A;">Order Summary</div>
            </div>

            <!-- Customer info -->
            <div style="padding:12px 16px;border-bottom:1px solid #F1F5F9;">
              <div style="font-size:13px;font-weight:600;color:#0F172A;">{{ admin.posData.custName || 'Customer Name' }}</div>
              <div style="font-size:11px;color:#94A3B8;margin-top:2px;">{{ admin.posData.custPhone || 'Phone' }}</div>
            </div>

            <!-- Line items -->
            <div style="padding:12px 16px;display:flex;flex-direction:column;gap:8px;max-height:220px;overflow-y:auto;border-bottom:1px solid #F1F5F9;">
              <div v-if="!orderLines.length" style="font-size:12px;color:#94A3B8;text-align:center;padding:12px 0;line-height:1.5;">Add services or products<br>to start the order.</div>
              <div v-for="(line, i) in orderLines" :key="i" style="display:flex;align-items:flex-start;gap:8px;">
                <div style="flex:1;min-width:0;">
                  <div style="font-size:12px;font-weight:600;color:#334155;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">{{ line.label }}</div>
                  <div style="font-size:11px;color:#94A3B8;">{{ line.sub }}</div>
                </div>
                <span style="font-size:12px;font-weight:700;color:#0F172A;flex-shrink:0;">₦{{ line.amount.toLocaleString() }}</span>
              </div>
            </div>

            <!-- Totals -->
            <div style="padding:12px 16px;display:flex;flex-direction:column;gap:8px;border-bottom:1px solid #F1F5F9;">
              <div style="display:flex;justify-content:space-between;font-size:13px;color:#64748B;">
                <span>Subtotal</span>
                <span style="font-weight:600;color:#374151;">₦{{ subtotal.toLocaleString() }}</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:13px;color:#64748B;">
                <span>Discount</span>
                <span style="font-weight:600;color:#374151;">-₦{{ (Number(admin.posData.discount) || 0).toLocaleString() }}</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:baseline;border-top:1px dashed #E2E8F0;padding-top:10px;">
                <span style="font-size:13px;font-weight:700;color:#0F172A;">Total</span>
                <span style="font-size:23px;font-weight:900;color:#7C3AED;letter-spacing:-0.02em;">{{ admin.money(posTotal) }}</span>
              </div>
            </div>

            <!-- Payment summary -->
            <div style="padding:12px 16px;display:flex;flex-direction:column;gap:6px;border-bottom:1px solid #F1F5F9;">
              <div style="display:flex;justify-content:space-between;font-size:13px;color:#64748B;">
                <span>Amount to Pay</span>
                <span style="font-weight:600;color:#374151;">₦{{ (Number(admin.posData.payAmount) || 0).toLocaleString() }}</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:13px;">
                <span style="color:#64748B;">{{ balance > 0 ? 'Balance Due' : 'Change' }}</span>
                <span style="font-weight:700;" :style="balance > 0 ? 'color:#DC2626;' : 'color:#16A34A;'">₦{{ Math.abs(balance).toLocaleString() }}</span>
              </div>
            </div>

          </div>
        </div>

      </div>

      <!-- Footer -->
      <div style="padding:16px 20px;border-top:1px solid #E2E8F0;display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-shrink:0;background:#fff;">
        <button @click="admin.closePos()" style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;">
          Cancel
        </button>
        <button
          @click="handleSubmit"
          :disabled="!canSubmit || admin.posLoading"
          style="border:none;border-radius:10px;padding:8px 18px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:8px;transition:background .15s;"
          :style="canSubmit && !admin.posLoading ? 'background:#7C3AED;color:#fff;' : 'background:#E9D5FF;color:#C4B5FD;cursor:not-allowed;'"
        >
          <svg v-if="admin.posLoading" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="animation:spin 1s linear infinite;"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          {{ admin.posLoading ? 'Creating…' : 'Create Ticket' }}
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { X, Plus, Trash2, Search } from 'lucide-vue-next'
import { useAdminStore } from '../../stores/adminStore'

const admin = useAdminStore()
const router = useRouter()

const filteredInv = computed(() => {
  const q = (admin.posData?.invSearch || '').toLowerCase()
  if (!q) return []
  return admin.inventory.filter(i =>
    i.name.toLowerCase().includes(q) || i.model.toLowerCase().includes(q)
  )
})

const subtotal = computed(() => {
  if (!admin.posData) return 0
  const repairTotal = admin.posData.repairs.reduce((s, r) =>
    s + r.services.reduce((ss, svc) => ss + (Number(svc.cost) || 0), 0), 0)
  const productTotal = admin.posData.products.reduce((s, p) => s + p.price * p.qty, 0)
  return repairTotal + productTotal
})

const posTotal = computed(() => Math.max(0, subtotal.value - (Number(admin.posData?.discount) || 0)))

const balance = computed(() => posTotal.value - (Number(admin.posData?.payAmount) || 0))

const orderLines = computed(() => {
  if (!admin.posData) return []
  const lines = []
  admin.posData.repairs.forEach((r, ri) => {
    r.services.forEach(svc => {
      if (svc.name) lines.push({ label: svc.name, sub: r.device || `Device #${ri + 1}`, amount: Number(svc.cost) || 0 })
    })
  })
  admin.posData.products.forEach(p => {
    lines.push({ label: p.name, sub: `x${p.qty} @ ₦${p.price.toLocaleString()}`, amount: p.price * p.qty })
  })
  return lines
})

const canSubmit = computed(() => {
  if (!admin.posData) return false
  if (!admin.posData.custName) return false
  const hasService = admin.posData.repairs.some(r => r.services.some(s => s.name))
  const hasProduct = admin.posData.products.length > 0
  return hasService || hasProduct
})

async function handleSubmit() {
  if (!canSubmit.value || admin.posLoading) return
  const id = await admin.submitPos()
  router.push('/admin/orders/' + id)
}
</script>

<style scoped>
.pos-label {
  display: block;
  font-size: 10.5px;
  font-weight: 700;
  color: #94A3B8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 5px;
}
.pos-field {
  width: 100%;
  background: #fff;
  border: 1px solid #E2E8F0;
  border-radius: 10px;
  padding: 9px 12px;
  font-size: 13px;
  color: #0F172A;
  font-weight: 500;
  outline: none;
  font-family: inherit;
  box-sizing: border-box;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.pos-field:focus {
  border-color: #7C3AED;
  box-shadow: 0 0 0 3px rgba(124,58,237,0.12);
}
.pos-select {
  background: #fff;
  border: 1px solid #E2E8F0;
  border-radius: 10px;
  padding: 9px 10px;
  font-size: 12px;
  color: #334155;
  font-weight: 600;
  outline: none;
  font-family: inherit;
  cursor: pointer;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
