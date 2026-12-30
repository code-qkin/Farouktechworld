const fs = require('fs');
const path = require('path');

const filePath = 'c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src/views/admin/PayrollView.vue';
let content = fs.readFileSync(filePath, 'utf-8');

// We are replacing the Staff Tab content and the Modals
// Let's replace the whole template.

const newTemplate = `<template>
  <div style="min-height:100vh;background:#F1F5F9;padding-bottom:80px;">

    <!-- ── Header ─────────────────────────────────────────────────── -->
    <div style="min-height:56px;height:auto;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 16px;position:sticky;top:0;z-index:20;flex-wrap:wrap;gap:10px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:38px;height:38px;border-radius:11px;background:#F5F3FF;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <Banknote :size="18" style="color:#7C3AED;" />
        </div>
        <div>
          <div style="font-size:14px;font-weight:700;color:#0F172A;line-height:1.2;">Payroll</div>
          <div style="font-size:11px;color:#94A3B8;font-weight:500;">Salaries, commissions &amp; payouts</div>
        </div>
      </div>
      <!-- Period selector -->
      <div style="display:flex;align-items:center;gap:10px;">
        <button @click="shiftPeriod(-1)" style="background:#F1F5F9;border:none;border-radius:8px;padding:6px 10px;cursor:pointer;display:flex;align-items:center;"><ChevronLeft :size="16" /></button>
        <span style="font-size:13px;font-weight:700;color:#0F172A;min-width:100px;text-align:center;">{{ periodLabel }}</span>
        <button @click="shiftPeriod(1)" :disabled="isCurrentPeriod" :style="'background:#F1F5F9;border:none;border-radius:8px;padding:6px 10px;cursor:pointer;display:flex;align-items:center;' + (isCurrentPeriod ? 'opacity:0.4;' : '')"><ChevronRight :size="16" /></button>
      </div>
    </div>

    <!-- ── Tabs ──────────────────────────────────────────────────── -->
    <div style="background:#fff;border-bottom:1px solid #E2E8F0;padding:0 16px;display:flex;gap:4px;flex-wrap:wrap;">
      <button v-for="t in TABS" :key="t.key" @click="activeTab = t.key"
        :style="'padding:12px 18px;font-size:13px;font-weight:700;border:none;background:none;cursor:pointer;border-bottom:2px solid;' + (activeTab === t.key ? 'color:#7C3AED;border-color:#7C3AED;' : 'color:#94A3B8;border-color:transparent;')">
        {{ t.label }}
      </button>
    </div>

    <div v-if="pageLoading" style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:80px;background:#fff;border-radius:16px;margin:24px auto;max-width:1440px;border:1px solid #E2E8F0;">
      <LoaderCircle :size="32" style="color:#7C3AED;margin-bottom:12px;animation:spin 1s linear infinite;" />
      <div style="font-size:13px;font-weight:700;color:#64748B;">Loading payroll &amp; deductions...</div>
    </div>

    <div v-else style="max-width:1440px;margin:0 auto;padding:24px;">

      <!-- ── Service Pay Tab ───────────────────────────────────────── -->
      <div v-if="activeTab === 'service_pay'">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
          <div>
            <div style="font-size:14px;font-weight:800;color:#0F172A;">Pay Per Service</div>
            <div style="font-size:12px;color:#94A3B8;margin-top:2px;">Flat rates paid to technician per completed service</div>
          </div>
          <button @click="saveSvcRates"
            style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:9px 18px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;">
            Save Rates
          </button>
        </div>

        <div v-if="uniqueServices.length === 0"
          style="background:#fff;border-radius:16px;border:1px solid #E2E8F0;padding:48px;text-align:center;">
          <div style="font-size:13px;color:#94A3B8;font-weight:600;">No services found. Complete some orders first.</div>
        </div>

        <div v-else style="background:#fff;border-radius:16px;border:1px solid #E2E8F0;overflow-x:auto;">
          <div style="min-width:600px">
            <!-- Table header -->
            <div style="display:grid;grid-template-columns:1fr 180px 180px;gap:0;background:#F8FAFC;border-bottom:1px solid #E2E8F0;padding:10px 20px;">
              <div style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;">Service Name</div>
              <div style="font-size:11px;font-weight:700;color:#6D28D9;text-transform:uppercase;letter-spacing:0.06em;text-align:center;">Senior Rate (₦)</div>
              <div style="font-size:11px;font-weight:700;color:#0369A1;text-transform:uppercase;letter-spacing:0.06em;text-align:center;">Junior Rate (₦)</div>
            </div>
            <!-- Rows -->
            <div v-for="(svc, idx) in uniqueServices" :key="svc"
              :style="'display:grid;grid-template-columns:1fr 180px 180px;gap:0;align-items:center;padding:12px 20px;border-bottom:1px solid #F1F5F9;' + (idx % 2 === 1 ? 'background:#FAFAFA;' : '')">
              <div style="font-size:13px;font-weight:600;color:#0F172A;">{{ svc }}</div>
              <div style="padding:0 10px;">
                <input v-model.number="svcRates[svc].senior" type="number" min="0" placeholder="0"
                  style="width:100%;border:1px solid #E2E8F0;border-radius:9px;padding:7px 10px;font-size:13px;font-weight:600;outline:none;font-family:inherit;text-align:right;box-sizing:border-box;" />
              </div>
              <div style="padding:0 10px;">
                <input v-model.number="svcRates[svc].junior" type="number" min="0" placeholder="0"
                  style="width:100%;border:1px solid #E2E8F0;border-radius:9px;padding:7px 10px;font-size:13px;font-weight:600;outline:none;font-family:inherit;text-align:right;box-sizing:border-box;" />
              </div>
            </div>
          </div>
        </div>

        <!-- Role legend -->
        <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;">
            <span style="width:10px;height:10px;border-radius:50%;background:#7C3AED;flex-shrink:0;display:inline-block;"></span>
            <span style="font-size:12px;font-weight:600;color:#374151;">Senior — technicians with role <code style="background:#F5F3FF;color:#7C3AED;padding:1px 5px;border-radius:4px;font-size:11px;">senior</code></span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;">
            <span style="width:10px;height:10px;border-radius:50%;background:#0369A1;flex-shrink:0;display:inline-block;"></span>
            <span style="font-size:12px;font-weight:600;color:#374151;">Junior — technicians with role <code style="background:#E0F2FE;color:#0369A1;padding:1px 5px;border-radius:4px;font-size:11px;">junior</code></span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;">
            <span style="font-size:12px;color:#94A3B8;">Other roles use the per-job rate set in their individual pay config.</span>
          </div>
        </div>
      </div>

      <!-- ── Staff Tab ─────────────────────────────────────────────── -->
      <div v-if="activeTab === 'staff'">

      <!-- ── Stat Cards ──────────────────────────────────────────── -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-top:4px;">
        <div style="background:linear-gradient(140deg,#7C3AED,#6D28D9);border-radius:16px;padding:20px;box-shadow:0 6px 18px rgba(124,58,237,0.28);">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#E9D5FF;">Total Payroll</div>
          <div style="font-size:30px;font-weight:900;color:#fff;margin-top:8px;letter-spacing:-0.02em;">{{ admin.money(totNet) }}</div>
          <div style="font-size:12px;color:#C4B5FD;margin-top:4px;">{{ staffRows.length }} staff members</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:20px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Paid Out</div>
          <div style="font-size:30px;font-weight:900;color:#16A34A;margin-top:8px;letter-spacing:-0.02em;">{{ admin.money(paidNet) }}</div>
          <div style="font-size:12px;color:#94A3B8;margin-top:4px;">{{ paidCount }} staff paid</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:20px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Pending</div>
          <div style="font-size:30px;font-weight:900;color:#D97706;margin-top:8px;letter-spacing:-0.02em;">{{ admin.money(pendNet) }}</div>
          <div style="font-size:12px;color:#94A3B8;margin-top:4px;">{{ pendCount }} awaiting payout</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:20px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Total Jobs Done</div>
          <div style="font-size:30px;font-weight:900;color:#0F172A;margin-top:8px;letter-spacing:-0.02em;">{{ totalJobs }}</div>
          <div style="font-size:12px;color:#94A3B8;margin-top:4px;">completed services</div>
        </div>
      </div>

      <!-- ── Clean Staff Grid ──────────────────────────────────────────── -->
      <div style="margin-top:24px;">
        <div style="font-size:13px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:14px;">Staff List</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;">
          <div v-for="s in staffRows" :key="s.id" @click="openStaffDrawer(s)"
            style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:16px;display:flex;align-items:center;gap:14px;cursor:pointer;transition:all 0.2s;box-shadow:0 1px 3px rgba(0,0,0,0.02);"
            onmouseover="this.style.borderColor='#7C3AED';this.style.boxShadow='0 4px 12px rgba(124,58,237,0.1)';" 
            onmouseout="this.style.borderColor='rgba(226,232,240,0.7)';this.style.boxShadow='0 1px 3px rgba(0,0,0,0.02)';">
            
            <div :style="\`width:48px;height:48px;border-radius:50%;background:\${avatar(s.name)[0]};color:\${avatar(s.name)[1]};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;flex-shrink:0;\`">
              {{ s.name[0].toUpperCase() }}
            </div>
            
            <div style="flex:1;min-width:0;">
              <div style="font-size:14px;font-weight:800;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ s.name }}</div>
              <div style="font-size:12px;color:#64748B;margin-top:2px;display:flex;align-items:center;gap:6px;">
                <span style="text-transform:capitalize;">{{ s.role }}</span>
                <span style="color:#CBD5E1;">•</span>
                <span>{{ s.jobs }} jobs</span>
              </div>
            </div>
            
            <div style="text-align:right;">
              <div style="font-size:15px;font-weight:900;color:#7C3AED;">{{ admin.money(s.net) }}</div>
              <div style="margin-top:4px;">
                <span v-if="s.paid" style="background:#F0FDF4;color:#15803D;font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;border:1px solid #BBF7D0;">PAID</span>
                <span v-else style="background:#FEF3C7;color:#92400E;font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;border:1px solid #FDE68A;">PENDING</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div> <!-- end staff tab -->
    </div>

    <!-- ── Staff Side Drawer ────────────────────────────────────────── -->
    <SideDrawer v-model="drawer.open" :title="drawer.staff?.name || 'Staff Details'" :subtitle="(drawer.staff?.role || '') + ' • ' + periodLabel" width="480px">
      <div v-if="drawer.staff" style="display:flex;flex-direction:column;gap:24px;">
        
        <!-- Quick Stats -->
        <div style="background:linear-gradient(135deg,#7C3AED,#6D28D9);border-radius:16px;padding:20px;display:flex;justify-content:space-between;align-items:center;color:#fff;">
          <div>
            <div style="font-size:11px;font-weight:700;color:#C4B5FD;text-transform:uppercase;letter-spacing:0.08em;">Net Pay</div>
            <div style="font-size:28px;font-weight:900;letter-spacing:-0.02em;margin-top:2px;">{{ admin.money(drawer.staff.net) }}</div>
          </div>
          <div style="text-align:right;">
            <div v-if="drawer.staff.paid" style="background:rgba(255,255,255,0.2);color:#fff;font-size:11px;font-weight:800;padding:4px 10px;border-radius:20px;display:inline-flex;align-items:center;gap:4px;">
              <CheckCircle :size="12" /> Paid
            </div>
            <div v-else style="background:#FEF3C7;color:#92400E;font-size:11px;font-weight:800;padding:4px 10px;border-radius:20px;">
              Pending
            </div>
          </div>
        </div>

        <!-- Earnings Breakdown -->
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:20px;">
          <div style="font-size:13px;font-weight:800;color:#0F172A;margin-bottom:14px;display:flex;align-items:center;gap:6px;">
            <Banknote :size="16" style="color:#16A34A;" /> Earnings Breakdown
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <div v-if="drawer.staff.fixed > 0" style="display:flex;justify-content:space-between;font-size:13px;color:#475569;">
              <span>Fixed Pay ({{ drawer.staff.cfg.fixed_period }})</span>
              <span style="font-weight:600;color:#0F172A;">{{ admin.money(drawer.staff.fixed) }}</span>
            </div>
            <div v-if="drawer.staff.perJobEarnings > 0" style="display:flex;justify-content:space-between;font-size:13px;color:#475569;">
              <span>Commission ({{ drawer.staff.jobs }} jobs)</span>
              <span style="font-weight:600;color:#6D28D9;">{{ admin.money(drawer.staff.perJobEarnings) }}</span>
            </div>
            <div v-if="drawer.staff.cfg.bonus > 0" style="display:flex;justify-content:space-between;font-size:13px;color:#475569;">
              <span>Bonus</span>
              <span style="font-weight:600;color:#0369A1;">{{ admin.money(drawer.staff.cfg.bonus) }}</span>
            </div>
            
            <div v-if="drawer.staff.cfg.deductions > 0 || drawer.staff.spoiltDeductions?.length" style="border-top:1px dashed #E2E8F0;margin:4px 0;"></div>
            
            <div v-if="drawer.staff.cfg.deductions > 0" style="display:flex;justify-content:space-between;font-size:13px;color:#475569;">
              <span>Other Deductions</span>
              <span style="font-weight:600;color:#DC2626;">-{{ admin.money(drawer.staff.cfg.deductions) }}</span>
            </div>
            <div v-for="d in drawer.staff.spoiltDeductions" :key="d.id" style="display:flex;justify-content:space-between;font-size:13px;color:#475569;">
              <span style="display:flex;align-items:center;gap:6px;">
                <span style="width:6px;height:6px;border-radius:50%;background:#DC2626;"></span>
                Spoilt — {{ d.spoilt_inventory?.name || d.part_name || 'Part' }}
              </span>
              <span style="font-weight:600;color:#DC2626;">-{{ admin.money(d.deduction_amount) }}</span>
            </div>
          </div>
        </div>

        <!-- Pay Configuration Form -->
        <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:16px;padding:20px;">
          <div style="font-size:13px;font-weight:800;color:#0F172A;margin-bottom:14px;display:flex;align-items:center;gap:6px;">
            <Settings :size="16" style="color:#64748B;" /> Pay Configuration
          </div>
          
          <div style="margin-bottom:16px;">
            <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:8px;">Pay Structure</label>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
              <button v-for="t in PAY_TYPES" :key="t.value" @click="drawer.cfg.pay_type = t.value"
                :style="'border-radius:8px;padding:8px;font-size:12px;font-weight:700;cursor:pointer;border:2px solid;text-align:center;' + (drawer.cfg.pay_type === t.value ? 'background:#F5F3FF;border-color:#7C3AED;color:#7C3AED;' : 'background:#fff;border-color:#E2E8F0;color:#64748B;')">
                {{ t.label }}
              </button>
            </div>
          </div>

          <div v-if="drawer.cfg.pay_type !== 'per_job'" style="margin-bottom:14px;">
            <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Fixed Amount (₦)</label>
            <input v-model.number="drawer.cfg.fixed_amount" type="number" placeholder="e.g. 60000"
              style="width:100%;border:1px solid #E2E8F0;border-radius:8px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;background:#fff;" />
            <div style="display:flex;gap:8px;margin-top:8px;">
              <button v-for="p in ['weekly','monthly']" :key="p" @click="drawer.cfg.fixed_period = p"
                :style="'flex:1;border-radius:8px;padding:7px;font-size:12px;font-weight:600;cursor:pointer;border:1.5px solid;' + (drawer.cfg.fixed_period === p ? 'background:#F5F3FF;border-color:#7C3AED;color:#7C3AED;' : 'background:#fff;border-color:#E2E8F0;color:#64748B;')">
                {{ p.charAt(0).toUpperCase() + p.slice(1) }}
              </button>
            </div>
          </div>

          <div v-if="drawer.cfg.pay_type !== 'fixed'" style="margin-bottom:14px;">
            <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Per-Job Rate (₦)</label>
            <input v-model.number="drawer.cfg.per_job_rate" type="number" placeholder="e.g. 2000"
              style="width:100%;border:1px solid #E2E8F0;border-radius:8px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;background:#fff;" />
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;">
            <div>
              <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Bonus (₦)</label>
              <input v-model.number="drawer.cfg.bonus" type="number" placeholder="0"
                style="width:100%;border:1px solid #E2E8F0;border-radius:8px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;background:#fff;" />
            </div>
            <div>
              <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Deductions (₦)</label>
              <input v-model.number="drawer.cfg.deductions" type="number" placeholder="0"
                style="width:100%;border:1px solid #E2E8F0;border-radius:8px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;background:#fff;" />
            </div>
          </div>

          <button @click="saveConfig(drawer.staff)"
            style="width:100%;background:#0F172A;color:#fff;border:none;border-radius:8px;padding:10px;font-size:13px;font-weight:700;cursor:pointer;">
            Save Config Changes
          </button>
        </div>

        <!-- Actions -->
        <div style="display:flex;gap:12px;">
          <button @click="openPayslip(drawer.staff)"
            style="flex:1;background:#F1F5F9;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:12px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">
            <Printer :size="16" /> Print Payslip
          </button>
          <button v-if="!drawer.staff.paid" @click="markPaid(drawer.staff)"
            style="flex:1;background:#16A34A;color:#fff;border:none;border-radius:10px;padding:12px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">
            <CheckCircle :size="16" /> Mark as Paid
          </button>
        </div>

      </div>
    </SideDrawer>

    <!-- ── Payslip Full View (Hidden during regular use, visible on print or special view) ───────────────────────────────────────────── -->
    <div v-if="payslip.open" class="payslip-overlay" @click.self="payslip.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.8);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:150;padding:16px;overflow-y:auto;">
      <div style="background:#fff;border-radius:20px;width:100%;max-width:560px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.25);">

        <!-- Modal toolbar (hidden on print) -->
        <div class="no-print" style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;">
          <span style="font-size:13px;font-weight:700;color:#374151;">Payslip Preview</span>
          <div style="display:flex;gap:8px;">
            <button @click="printPayslip" style="background:#7C3AED;color:#fff;border:none;border-radius:9px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;">
              <Printer :size="13" /> Print PDF
            </button>
            <button @click="payslip.open = false" style="background:#F1F5F9;color:#374151;border:none;border-radius:9px;padding:7px 12px;cursor:pointer;"><X :size="16" /></button>
          </div>
        </div>

        <!-- Payslip content -->
        <div id="payslip-print" style="padding:32px 36px;font-family:'Inter',system-ui,sans-serif;">
          <!-- Shop header -->
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:24px;padding-bottom:20px;border-bottom:2px solid #7C3AED;">
            <div style="display:flex;align-items:center;gap:14px;">
              <div style="width:48px;height:48px;border-radius:12px;background:#7C3AED;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:18px;">FT</div>
              <div>
                <div style="font-size:18px;font-weight:900;color:#0F172A;letter-spacing:-0.02em;">FaroukTech</div>
                <div style="font-size:12px;color:#64748B;">Phone Repair & Accessories</div>
              </div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:20px;font-weight:900;color:#7C3AED;letter-spacing:0.04em;">PAYSLIP</div>
              <div style="font-size:12px;color:#64748B;">{{ periodLabel }}</div>
            </div>
          </div>

          <!-- Staff details -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0;margin-bottom:24px;background:#F8FAFC;border-radius:12px;overflow:hidden;">
            <div style="padding:14px 18px;border-right:1px solid #E2E8F0;">
              <div style="font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">Employee</div>
              <div style="font-size:15px;font-weight:800;color:#0F172A;">{{ payslip.staff?.name }}</div>
              <div style="font-size:12px;color:#64748B;text-transform:capitalize;margin-top:2px;">{{ payslip.staff?.role }}</div>
            </div>
            <div style="padding:14px 18px;">
              <div style="font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">Pay Period</div>
              <div style="font-size:15px;font-weight:800;color:#0F172A;">{{ periodLabel }}</div>
              <div style="font-size:12px;color:#64748B;margin-top:2px;">{{ payslip.staff?.cfg.pay_type === 'per_job' ? 'Per-job' : payslip.staff?.cfg.pay_type === 'fixed' ? 'Fixed' : 'Mixed' }} pay</div>
            </div>
          </div>

          <!-- Earnings table -->
          <div style="margin-bottom:20px;">
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:10px;">Earnings</div>
            <table style="width:100%;border-collapse:collapse;">
              <thead>
                <tr style="background:#F1F5F9;">
                  <th style="padding:9px 12px;text-align:left;font-size:11px;font-weight:700;color:#64748B;border-radius:8px 0 0 8px;">Description</th>
                  <th style="padding:9px 12px;text-align:right;font-size:11px;font-weight:700;color:#64748B;">Units</th>
                  <th style="padding:9px 12px;text-align:right;font-size:11px;font-weight:700;color:#64748B;border-radius:0 8px 8px 0;">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="payslip.staff?.fixed > 0" style="border-bottom:1px solid #F1F5F9;">
                  <td style="padding:10px 12px;font-size:13px;color:#374151;">Fixed Pay ({{ payslip.staff?.cfg.fixed_period }})</td>
                  <td style="padding:10px 12px;text-align:right;font-size:13px;color:#64748B;">—</td>
                  <td style="padding:10px 12px;text-align:right;font-size:13px;font-weight:600;color:#0F172A;">{{ admin.money(payslip.staff?.fixed) }}</td>
                </tr>
                <tr v-if="payslip.staff?.perJobEarnings > 0" style="border-bottom:1px solid #F1F5F9;">
                  <td style="padding:10px 12px;font-size:13px;color:#374151;">Per-Job Commission</td>
                  <td style="padding:10px 12px;text-align:right;font-size:13px;color:#64748B;">{{ payslip.staff?.jobs }} jobs{{ payslip.staff?.hasSvcRates ? ' (per-service rates)' : ' × ' + admin.money(payslip.staff?.cfg.per_job_rate) }}</td>
                  <td style="padding:10px 12px;text-align:right;font-size:13px;font-weight:600;color:#6D28D9;">{{ admin.money(payslip.staff?.perJobEarnings) }}</td>
                </tr>
                <tr v-if="payslip.staff?.cfg.bonus > 0" style="border-bottom:1px solid #F1F5F9;">
                  <td style="padding:10px 12px;font-size:13px;color:#374151;">Bonus</td>
                  <td style="padding:10px 12px;text-align:right;font-size:13px;color:#64748B;">—</td>
                  <td style="padding:10px 12px;text-align:right;font-size:13px;font-weight:600;color:#0369A1;">{{ admin.money(payslip.staff?.cfg.bonus) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Deductions -->
          <div v-if="(payslip.staff?.cfg.deductions > 0) || payslip.staff?.spoiltDeductions?.length" style="margin-bottom:20px;">
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:10px;">Deductions</div>
            <table style="width:100%;border-collapse:collapse;">
              <tbody>
                <tr v-if="payslip.staff?.cfg.deductions > 0" style="border-bottom:1px solid #FEF2F2;">
                  <td style="padding:8px 12px;font-size:13px;color:#374151;">Other Deductions</td>
                  <td style="padding:8px 12px;text-align:right;font-size:13px;font-weight:700;color:#DC2626;">-{{ admin.money(payslip.staff?.cfg.deductions) }}</td>
                </tr>
                <tr v-for="d in payslip.staff?.spoiltDeductions" :key="d.id" style="border-bottom:1px solid #FEF2F2;">
                  <td style="padding:8px 12px;font-size:13px;color:#374151;">
                    Spoilt part — {{ d.spoilt_inventory?.name || d.part_name || 'Part' }}
                    <div style="font-size:10px;color:#94A3B8;">{{ d.order?.ticket_id || '' }}</div>
                  </td>
                  <td style="padding:8px 12px;text-align:right;font-size:13px;font-weight:700;color:#DC2626;">-{{ admin.money(d.deduction_amount) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Net pay -->
          <div style="background:linear-gradient(135deg,#7C3AED,#6D28D9);border-radius:14px;padding:18px 20px;display:flex;justify-content:space-between;align-items:center;margin-bottom:28px;">
            <div>
              <div style="font-size:11px;font-weight:700;color:#C4B5FD;text-transform:uppercase;letter-spacing:0.08em;">Net Pay</div>
              <div style="font-size:11px;color:#A78BFA;margin-top:2px;">{{ payslip.staff?.jobs }} completed jobs this period</div>
            </div>
            <div style="font-size:28px;font-weight:900;color:#fff;letter-spacing:-0.02em;">{{ admin.money(payslip.staff?.net) }}</div>
          </div>

          <!-- Signature section -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:32px;margin-top:8px;">
            <div style="border-top:1.5px solid #0F172A;padding-top:8px;">
              <div style="font-size:11px;font-weight:700;color:#64748B;">Authorized Signature</div>
              <div style="font-size:11px;color:#94A3B8;margin-top:2px;">Management / CEO</div>
            </div>
            <div style="border-top:1.5px solid #0F172A;padding-top:8px;">
              <div style="font-size:11px;font-weight:700;color:#64748B;">Employee Signature</div>
              <div style="font-size:11px;color:#94A3B8;margin-top:2px;">{{ payslip.staff?.name }}</div>
            </div>
          </div>

          <div style="text-align:center;margin-top:24px;font-size:10px;color:#CBD5E1;">Generated by FaroukTech Admin · {{ periodLabel }} · Confidential</div>
        </div>
      </div>
    </div>

  </div>
</template>`;

content = content.replace(/<template>[\s\S]*?<\/template>/, newTemplate);

// Need to update script to include SideDrawer
const scriptImport = "import SideDrawer from '../../components/SideDrawer.vue'\nimport { ref, computed, reactive, onMounted, watch }";
content = content.replace(/import { ref, computed, reactive, onMounted, watch }/, scriptImport);

// Update configModal logic to drawer logic
const drawerScript = `
// ── Staff Side Drawer ────────────────────────────────────────────────────
const drawer = reactive({ open: false, staff: null, cfg: {} })

function openStaffDrawer(s) {
  drawer.staff = s
  drawer.cfg = { ...getCfg(s.id) }
  drawer.open = true
}

async function saveConfig(staff) {
  try {
    const res = await http.post(\`/payroll/configs/\${staff.id}\`, drawer.cfg)
    payCfg.value = { ...payCfg.value, [staff.id]: res.data }
    admin.toast('success', \`Pay config saved for \${staff.name}\`)
  } catch (e) {
    admin.toast('error', 'Failed to save configuration')
  }
}
`;

content = content.replace(/\/\/ ── Config modal ────────────────────────────────────────────────────[\s\S]*?async function saveConfig.*?\n.*?\}\n.*?\}\n/g, drawerScript);
content = content.replace(/const configModal = reactive[\s\S]*?admin\.toast\('error', 'Failed to save configuration'\)\n  \}\n\}/, drawerScript);

fs.writeFileSync(filePath, content);
console.log('Template and script updated to use SideDrawer in PayrollView.vue');
