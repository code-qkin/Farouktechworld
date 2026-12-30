<template>
  <div style="min-height:100vh;background:#F1F5F9;padding-bottom:80px;">

    <!-- ── Header ─────────────────────────────────────────────────── -->
    <div style="min-height:56px;height:auto;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 16px;position:sticky;top:0;z-index:20;flex-wrap:wrap;gap:10px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:38px;height:38px;border-radius:11px;background:#F5F3FF;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <Banknote :size="18" style="color:#7C3AED;" />
        </div>
        <div>
          <div style="font-size:14px;font-weight:700;color:#0F172A;line-height:1.2;">Payroll</div>
          <div style="font-size:11px;color:#94A3B8;font-weight:500;">Salaries, custom commissions &amp; payouts</div>
        </div>
      </div>
      <!-- Period selector -->
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <MoneyToggleBtn />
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
              
              <div :style="`width:48px;height:48px;border-radius:50%;background:${avatar(s.name)[0]};color:${avatar(s.name)[1]};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;flex-shrink:0;`">
                {{ s.name[0].toUpperCase() }}
              </div>
              
              <div style="flex:1;min-width:0;">
                <div style="font-size:14px;font-weight:800;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ s.name }}</div>
                <div style="font-size:12px;color:#64748B;margin-top:2px;display:flex;align-items:center;gap:6px;">
                  <span style="text-transform:capitalize;">{{ getRoleLabel(s) }}</span>
                  <span style="color:#CBD5E1;">•</span>
                  <span>{{ s.jobs }} jobs</span>
                </div>
              </div>
              
              <div style="text-align:right;">
                <div :style="s.net < 0 ? 'font-size:15px;font-weight:900;color:#DC2626;' : 'font-size:15px;font-weight:900;color:#7C3AED;'">
                  {{ s.net < 0 ? '−' + admin.money(Math.abs(s.net)) : admin.money(s.net) }}
                </div>
                <div style="margin-top:4px;">
                  <span v-if="s.paid" style="background:#F0FDF4;color:#15803D;font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;border:1px solid #BBF7D0;">
                    {{ s.net < 0 ? 'SETTLED' : 'PAID' }}
                  </span>
                  <span v-else-if="s.net < 0" style="background:#FEF2F2;color:#DC2626;font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;border:1px solid #FECACA;">
                    DEFICIT / OWED
                  </span>
                  <span v-else style="background:#FEF3C7;color:#92400E;font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;border:1px solid #FDE68A;">
                    PENDING
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div> <!-- end staff tab -->

      <!-- ── History Tab ─────────────────────────────────────────── -->
      <div v-if="activeTab === 'history'">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:12px;">
          <div>
            <div style="font-size:15px;font-weight:800;color:#0F172A;">Payout History</div>
            <div style="font-size:12px;color:#94A3B8;margin-top:2px;">All-time ledger of recorded technician payouts &amp; deficit settlements</div>
          </div>
          <div style="display:flex;gap:10px;align-items:center;">
            <button @click="fetchHistory"
              style="background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:12px;font-weight:700;color:#475569;cursor:pointer;display:flex;align-items:center;gap:6px;">
              <RotateCw :size="14" :style="historyLoading ? 'animation:spin 1s linear infinite;' : ''" /> Refresh
            </button>
          </div>
        </div>

        <!-- History Stat Cards -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:20px;">
          <div style="background:linear-gradient(140deg,#0F172A,#1E293B);border-radius:16px;padding:18px;box-shadow:0 4px 14px rgba(15,23,42,0.15);">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">All-Time Net Paid</div>
            <div style="font-size:26px;font-weight:900;color:#fff;margin-top:6px;letter-spacing:-0.02em;">{{ admin.money(historyStats.total_paid) }}</div>
            <div style="font-size:11px;color:#94A3B8;margin-top:4px;">{{ historyStats.total_payouts }} total records</div>
          </div>
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Deductions Recovered</div>
            <div style="font-size:26px;font-weight:900;color:#DC2626;margin-top:6px;letter-spacing:-0.02em;">{{ admin.money(historyStats.total_deductions) }}</div>
            <div style="font-size:11px;color:#94A3B8;margin-top:4px;">Regular &amp; spoilt part deductions</div>
          </div>
          <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Deficit Settlements</div>
            <div style="font-size:26px;font-weight:900;color:#D97706;margin-top:6px;letter-spacing:-0.02em;">{{ historyStats.total_settled_deficits }}</div>
            <div style="font-size:11px;color:#94A3B8;margin-top:4px;">₦0 payout reconciliations</div>
          </div>
        </div>

        <!-- History Filter Bar -->
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:12px 16px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:240px;">
            <div style="position:relative;flex:1;">
              <Search :size="15" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94A3B8;" />
              <input v-model="historySearch" @input="debounceHistorySearch" placeholder="Search technician by name..."
                style="width:100%;border:1px solid #E2E8F0;border-radius:8px;padding:7px 10px 7px 32px;font-size:13px;outline:none;box-sizing:border-box;" />
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <!-- Year select -->
            <select v-model="historyYear" @change="fetchHistory"
              style="border:1px solid #E2E8F0;border-radius:8px;padding:7px 10px;font-size:12px;font-weight:600;color:#334155;background:#fff;outline:none;cursor:pointer;">
              <option value="all">All Years</option>
              <option :value="2025">2025</option>
              <option :value="2026">2026</option>
              <option :value="2027">2027</option>
            </select>
            <!-- Month select -->
            <select v-model="historyMonth" @change="fetchHistory"
              style="border:1px solid #E2E8F0;border-radius:8px;padding:7px 10px;font-size:12px;font-weight:600;color:#334155;background:#fff;outline:none;cursor:pointer;">
              <option value="all">All Months</option>
              <option v-for="mo in 12" :key="mo" :value="mo">
                {{ new Date(2026, mo - 1, 1).toLocaleString('en-NG', { month: 'long' }) }}
              </option>
            </select>
          </div>
        </div>

        <!-- History Table -->
        <div v-if="historyLoading" style="background:#fff;border-radius:16px;border:1px solid #E2E8F0;padding:60px;text-align:center;">
          <LoaderCircle :size="28" style="color:#7C3AED;margin-bottom:8px;animation:spin 1s linear infinite;" />
          <div style="font-size:13px;color:#64748B;font-weight:600;">Loading payout history...</div>
        </div>
        <div v-else-if="historyPayouts.length === 0" style="background:#fff;border-radius:16px;border:1px solid #E2E8F0;padding:60px;text-align:center;">
          <History :size="36" style="color:#CBD5E1;margin-bottom:10px;" />
          <div style="font-size:14px;font-weight:700;color:#0F172A;">No payout history records found</div>
          <div style="font-size:12px;color:#94A3B8;margin-top:3px;">Recorded payroll payouts will appear here.</div>
        </div>
        <div v-else style="background:#fff;border-radius:16px;border:1px solid #E2E8F0;overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:13px;">
            <thead>
              <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;">
                <th style="text-align:left;padding:12px 16px;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;">Staff</th>
                <th style="text-align:left;padding:12px 16px;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;">Period</th>
                <th style="text-align:right;padding:12px 16px;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;">Gross Pay</th>
                <th style="text-align:right;padding:12px 16px;font-size:11px;font-weight:700;color:#DC2626;text-transform:uppercase;letter-spacing:0.06em;">Deductions</th>
                <th style="text-align:right;padding:12px 16px;font-size:11px;font-weight:700;color:#991B1B;text-transform:uppercase;letter-spacing:0.06em;">Spoilt Deduct.</th>
                <th style="text-align:right;padding:12px 16px;font-size:11px;font-weight:700;color:#16A34A;text-transform:uppercase;letter-spacing:0.06em;">Net Amount</th>
                <th style="text-align:right;padding:12px 16px;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;">Paid On</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in historyPayouts" :key="p.id" style="border-bottom:1px solid #F1F5F9;">
                <td style="padding:12px 16px;">
                  <div style="display:flex;align-items:center;gap:10px;">
                    <div :style="`width:32px;height:32px;border-radius:50%;background:${avatar(p.technician?.name || 'Staff')[0]};color:${avatar(p.technician?.name || 'Staff')[1]};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;flex-shrink:0;`">
                      {{ (p.technician?.name || '?')[0].toUpperCase() }}
                    </div>
                    <div>
                      <div style="font-weight:700;color:#0F172A;">{{ p.technician?.name || 'Unknown Staff' }}</div>
                      <div style="font-size:11px;color:#7C3AED;font-weight:600;">{{ getRoleLabel(p.technician || {}) }}</div>
                    </div>
                  </div>
                </td>
                <td style="padding:12px 16px;font-weight:600;color:#334155;">
                  {{ new Date(p.period_year, p.period_month - 1, 1).toLocaleString('en-NG', { month: 'short', year: 'numeric' }) }}
                </td>
                <td style="text-align:right;padding:12px 16px;font-weight:700;color:#0F172A;">
                  {{ admin.money(p.gross_pay) }}
                </td>
                <td style="text-align:right;padding:12px 16px;color:#DC2626;font-weight:600;">
                  {{ Number(p.deductions) > 0 ? '-' + admin.money(p.deductions) : '—' }}
                </td>
                <td style="text-align:right;padding:12px 16px;color:#991B1B;font-weight:600;">
                  {{ Number(p.spoilt_deductions) > 0 ? '-' + admin.money(p.spoilt_deductions) : '—' }}
                </td>
                <td style="text-align:right;padding:12px 16px;">
                  <span v-if="Number(p.net_pay) > 0" style="font-size:13px;font-weight:800;color:#16A34A;">
                    {{ admin.money(p.net_pay) }}
                  </span>
                  <span v-else style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;">
                    Settled Deficit (₦0)
                  </span>
                </td>
                <td style="text-align:right;padding:12px 16px;font-size:12px;color:#64748B;font-weight:500;">
                  {{ p.paid_at ? new Date(p.paid_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : (p.created_at ? new Date(p.created_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) : '—') }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ── Staff Side Drawer ────────────────────────────────────────── -->
    <SideDrawer v-model="drawer.open" :title="activeDrawerStaff?.name || 'Staff Details'" :subtitle="getRoleLabel(activeDrawerStaff || {}) + ' • ' + periodLabel" width="520px">
      <div v-if="activeDrawerStaff" style="display:flex;flex-direction:column;gap:20px;">
        
        <!-- Quick Stats -->
        <div :style="activeDrawerStaff.net < 0
          ? 'background:linear-gradient(135deg,#DC2626,#B91C1C);border-radius:16px;padding:20px;display:flex;justify-content:space-between;align-items:center;color:#fff;'
          : 'background:linear-gradient(135deg,#7C3AED,#6D28D9);border-radius:16px;padding:20px;display:flex;justify-content:space-between;align-items:center;color:#fff;'">
          <div>
            <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.8);text-transform:uppercase;letter-spacing:0.08em;">
              {{ activeDrawerStaff.net < 0 ? 'Net Deficit (Owed to Shop)' : 'Net Pay' }}
            </div>
            <div style="font-size:28px;font-weight:900;letter-spacing:-0.02em;margin-top:2px;">
              {{ activeDrawerStaff.net < 0 ? '−' + admin.money(Math.abs(activeDrawerStaff.net)) : admin.money(activeDrawerStaff.net) }}
            </div>
          </div>
          <div style="text-align:right;">
            <div v-if="activeDrawerStaff.paid" style="background:rgba(255,255,255,0.2);color:#fff;font-size:11px;font-weight:800;padding:4px 10px;border-radius:20px;display:inline-flex;align-items:center;gap:4px;">
              <CheckCircle :size="12" /> {{ activeDrawerStaff.net < 0 ? 'Settled' : 'Paid' }}
            </div>
            <div v-else-if="activeDrawerStaff.net < 0" style="background:#FEF2F2;color:#DC2626;font-size:11px;font-weight:800;padding:4px 10px;border-radius:20px;">
              Deficit
            </div>
            <div v-else style="background:#FEF3C7;color:#92400E;font-size:11px;font-weight:800;padding:4px 10px;border-radius:20px;">
              Pending
            </div>
          </div>
        </div>

        <!-- Tab Navigation: Jobs in Period vs Rates & Settings -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;background:#F1F5F9;padding:4px;border-radius:12px;">
          <button @click="drawer.tab = 'jobs'"
            :style="'padding:9px 12px;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;border:none;transition:all 0.15s;display:flex;align-items:center;justify-content:center;gap:6px;' + (drawer.tab === 'jobs' ? 'background:#fff;color:#0F172A;box-shadow:0 1px 3px rgba(0,0,0,0.1);' : 'background:transparent;color:#64748B;')">
            <Wrench :size="14" /> Jobs in Period ({{ activeDrawerJobs.length }})
          </button>
          <button @click="drawer.tab = 'config'"
            :style="'padding:9px 12px;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;border:none;transition:all 0.15s;display:flex;align-items:center;justify-content:center;gap:6px;' + (drawer.tab === 'config' ? 'background:#fff;color:#0F172A;box-shadow:0 1px 3px rgba(0,0,0,0.1);' : 'background:transparent;color:#64748B;')">
            <Settings :size="14" /> Pay Setup &amp; Rates
          </button>
        </div>

        <!-- ── TAB 1: Completed Jobs Breakdown ──────────────────────── -->
        <div v-if="drawer.tab === 'jobs'" style="display:flex;flex-direction:column;gap:14px;">
          
          <!-- Summary card for commission -->
          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;">Payable Jobs</div>
              <div style="font-size:14px;font-weight:800;color:#0F172A;margin-top:2px;">
                {{ activeDrawerJobs.filter(j => j.is_covered).length }} of {{ activeDrawerJobs.length }} covered
              </div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;">Period Commission</div>
              <div style="font-size:18px;font-weight:900;color:#16A34A;margin-top:2px;">
                {{ admin.money(activeDrawerStaff.perJobEarnings) }}
              </div>
            </div>
          </div>

          <!-- Search Filter if many jobs -->
          <div v-if="activeDrawerJobs.length > 2" style="position:relative;">
            <Search :size="14" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#94A3B8;" />
            <input v-model="drawer.jobSearch" placeholder="Filter by ticket #, model, or service..."
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:8px 12px 8px 34px;font-size:12px;outline:none;background:#fff;box-sizing:border-box;" />
          </div>

          <!-- Empty State -->
          <div v-if="filteredDrawerJobs.length === 0" style="text-align:center;padding:32px 16px;background:#F8FAFC;border:1px dashed #CBD5E1;border-radius:14px;color:#94A3B8;">
            <Wrench :size="28" style="margin:0 auto 8px;opacity:0.4;" />
            <div style="font-size:13px;font-weight:700;color:#64748B;">No completed jobs found</div>
            <div style="font-size:11px;margin-top:4px;">{{ activeDrawerStaff.name }} has no completed jobs recorded for {{ periodLabel }}.</div>
          </div>

          <!-- Job Cards List -->
          <div v-else style="display:flex;flex-direction:column;gap:10px;max-height:420px;overflow-y:auto;padding-right:4px;">
            <div v-for="job in filteredDrawerJobs" :key="job.id"
              style="background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 1px 2px rgba(0,0,0,0.03);">
              
              <!-- Card Top: Ticket & Date -->
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <div style="display:flex;align-items:center;gap:6px;">
                  <span style="background:#F1F5F9;color:#0F172A;font-weight:800;font-size:11px;padding:2px 8px;border-radius:6px;font-family:monospace;">
                    #{{ job.ticket_id }}
                  </span>
                  <span style="font-size:12px;font-weight:700;color:#0F172A;">{{ job.device_model }}</span>
                </div>
                <span style="font-size:11px;color:#94A3B8;">{{ formatJobDate(job.date) }}</span>
              </div>

              <!-- Card Middle: Service & Customer -->
              <div style="display:flex;justify-content:space-between;align-items:flex-end;">
                <div>
                  <div style="font-size:13px;font-weight:700;color:#334155;">{{ job.service_name }}</div>
                  <div style="font-size:11px;color:#94A3B8;margin-top:2px;">Customer: {{ job.customer_name }}</div>
                </div>

                <!-- Pay Rate Badge -->
                <div style="text-align:right;">
                  <div v-if="job.is_covered" style="display:flex;flex-direction:column;align-items:flex-end;">
                    <span style="font-size:13px;font-weight:900;color:#16A34A;">+{{ admin.money(job.rate) }}</span>
                    <span style="font-size:10px;font-weight:700;color:#15803D;background:#DCFCE7;padding:1px 6px;border-radius:10px;margin-top:2px;">Agreed Rate</span>
                  </div>
                  <div v-else style="display:flex;flex-direction:column;align-items:flex-end;">
                    <span style="font-size:13px;font-weight:800;color:#94A3B8;">₦0</span>
                    <span style="font-size:10px;font-weight:700;color:#64748B;background:#F1F5F9;padding:1px 6px;border-radius:10px;margin-top:2px;">Unlisted Service</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        <!-- ── TAB 2: Compensation & Service Rates ──────────────────── -->
        <div v-if="drawer.tab === 'config'" style="display:flex;flex-direction:column;gap:16px;">
          <!-- Earnings Breakdown -->
          <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:18px;">
            <div style="font-size:13px;font-weight:800;color:#0F172A;margin-bottom:14px;display:flex;align-items:center;gap:6px;">
              <Banknote :size="16" style="color:#16A34A;" /> Earnings Breakdown
            </div>
            <div style="display:flex;flex-direction:column;gap:10px;">
              <div v-if="activeDrawerStaff.fixed > 0" style="display:flex;justify-content:space-between;font-size:13px;color:#475569;">
                <span>Fixed Pay ({{ activeDrawerStaff.cfg.fixed_period }})</span>
                <span style="font-weight:600;color:#0F172A;">{{ admin.money(activeDrawerStaff.fixed) }}</span>
              </div>
              <div v-if="activeDrawerStaff.perJobEarnings > 0" style="display:flex;justify-content:space-between;font-size:13px;color:#475569;">
                <span>Commission ({{ activeDrawerStaff.jobs }} completed jobs)</span>
                <span style="font-weight:600;color:#6D28D9;">{{ admin.money(activeDrawerStaff.perJobEarnings) }}</span>
              </div>
              <div v-if="activeDrawerStaff.cfg.bonus > 0" style="display:flex;justify-content:space-between;font-size:13px;color:#475569;">
                <span>Bonus</span>
                <span style="font-weight:600;color:#0369A1;">{{ admin.money(activeDrawerStaff.cfg.bonus) }}</span>
              </div>
              
              <div v-if="activeDrawerStaff.cfg.deductions > 0 || activeDrawerStaff.spoiltDeductions?.length" style="border-top:1px dashed #E2E8F0;margin:4px 0;"></div>
              
              <div v-if="activeDrawerStaff.cfg.deductions > 0" style="display:flex;justify-content:space-between;font-size:13px;color:#475569;">
                <span>Other Deductions</span>
                <span style="font-weight:600;color:#DC2626;">-{{ admin.money(activeDrawerStaff.cfg.deductions) }}</span>
              </div>
              <div v-for="d in activeDrawerStaff.spoiltDeductions" :key="d.id" style="display:flex;justify-content:space-between;font-size:13px;color:#475569;">
                <span style="display:flex;align-items:center;gap:6px;">
                  <span style="width:6px;height:6px;border-radius:50%;background:#DC2626;"></span>
                  Spoilt — {{ d.spoilt_inventory?.name || d.part_name || 'Part' }}
                </span>
                <span style="font-weight:600;color:#DC2626;">-{{ admin.money(d.deduction_amount) }}</span>
              </div>
            </div>
          </div>

          <!-- Pay Configuration Form -->
          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:16px;padding:18px;">
            <div style="font-size:13px;font-weight:800;color:#0F172A;margin-bottom:14px;display:flex;align-items:center;gap:6px;">
              <Settings :size="16" style="color:#64748B;" /> Compensation &amp; Service Rates
            </div>
            
            <!-- Pay Structure -->
            <div style="margin-bottom:16px;">
              <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:8px;">Pay Structure</label>
              <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
                <button v-for="t in PAY_TYPES" :key="t.value" @click="drawer.cfg.pay_type = t.value"
                  :style="'border-radius:8px;padding:8px;font-size:12px;font-weight:700;cursor:pointer;border:2px solid;text-align:center;' + (drawer.cfg.pay_type === t.value ? 'background:#F5F3FF;border-color:#7C3AED;color:#7C3AED;' : 'background:#fff;border-color:#E2E8F0;color:#64748B;')">
                  {{ t.label }}
                </button>
              </div>
            </div>

            <!-- Fixed Salary Configuration -->
            <div v-if="drawer.cfg.pay_type !== 'per_job'" style="margin-bottom:16px;background:#fff;padding:12px;border:1px solid #E2E8F0;border-radius:12px;">
              <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;display:block;margin-bottom:5px;">Base Salary (₦)</label>
              <input v-model.number="drawer.cfg.fixed_amount" type="number" placeholder="e.g. 60000"
                style="width:100%;border:1px solid #E2E8F0;border-radius:8px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;background:#fff;" />
              <div style="display:flex;gap:8px;margin-top:8px;">
                <button v-for="p in ['weekly','monthly']" :key="p" @click="drawer.cfg.fixed_period = p"
                  :style="'flex:1;border-radius:8px;padding:7px;font-size:12px;font-weight:600;cursor:pointer;border:1.5px solid;' + (drawer.cfg.fixed_period === p ? 'background:#F5F3FF;border-color:#7C3AED;color:#7C3AED;' : 'background:#fff;border-color:#E2E8F0;color:#64748B;')">
                  {{ p.charAt(0).toUpperCase() + p.slice(1) }}
                </button>
              </div>
            </div>

            <!-- Assigned Services & Commission Section -->
            <div v-if="drawer.cfg.pay_type !== 'fixed'" style="margin-bottom:16px;background:#fff;padding:14px;border:1px solid #E2E8F0;border-radius:12px;">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
                <label style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;margin:0;">
                  Assigned Services &amp; Rates (₦)
                </label>
                <span style="font-size:11px;color:#7C3AED;font-weight:700;">{{ drawer.rates.length }} assigned</span>
              </div>
              
              <p style="font-size:11px;color:#94A3B8;margin:0 0 12px;line-height:1.4;">
                This worker will <strong>only</strong> be paid for the services configured below. Any unlisted service completed will earn ₦0.
              </p>

              <!-- Table of Assigned Services -->
              <div v-if="drawer.rates.length === 0" style="padding:14px;text-align:center;background:#F8FAFC;border-radius:8px;border:1px dashed #CBD5E1;color:#94A3B8;font-size:12px;margin-bottom:12px;">
                No payable services assigned yet. Add one below.
              </div>
              <div v-else style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;max-height:220px;overflow-y:auto;padding-right:4px;">
                <div v-for="(r, idx) in drawer.rates" :key="idx" 
                  style="display:flex;align-items:center;gap:8px;background:#F8FAFC;padding:8px 10px;border-radius:8px;border:1px solid #E2E8F0;">
                  <span style="font-size:12px;font-weight:700;color:#0F172A;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                    {{ r.service_name }}
                  </span>
                  <div style="display:flex;align-items:center;gap:4px;width:120px;flex-shrink:0;">
                    <span style="font-size:12px;font-weight:700;color:#64748B;">₦</span>
                    <input v-model.number="r.rate" type="number" min="0" placeholder="0"
                      style="width:100%;border:1px solid #CBD5E1;border-radius:6px;padding:4px 6px;font-size:12px;font-weight:700;color:#7C3AED;text-align:right;outline:none;" />
                  </div>
                  <button @click="removeRateFromDrawer(idx)" 
                    style="background:#FEF2F2;border:none;color:#DC2626;border-radius:6px;width:24px;height:24px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;">
                    <X :size="12" />
                  </button>
                </div>
              </div>

              <!-- Add Service Row -->
              <div style="border-top:1px dashed #E2E8F0;padding-top:12px;">
                <div style="font-size:11px;font-weight:700;color:#475569;margin-bottom:6px;">Add Authorized Service:</div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  <div style="display:flex;gap:6px;">
                    <input v-model="drawer.newServiceName" list="available-shop-services" placeholder="Select or type service name..."
                      style="flex:1;border:1px solid #CBD5E1;border-radius:8px;padding:7px 10px;font-size:12px;outline:none;" />
                    <datalist id="available-shop-services">
                      <option v-for="s in uniqueServices" :key="s" :value="s" />
                    </datalist>
                    <input v-model.number="drawer.newServiceRate" type="number" min="0" placeholder="Rate (₦)"
                      style="width:90px;border:1px solid #CBD5E1;border-radius:8px;padding:7px 8px;font-size:12px;font-weight:700;text-align:right;outline:none;" />
                  </div>
                  <button @click="addRateToDrawer" :disabled="!drawer.newServiceName.trim()"
                    style="background:#F1F5F9;border:1px solid #CBD5E1;color:#334155;border-radius:8px;padding:6px;font-size:12px;font-weight:700;cursor:pointer;"
                    :style="!drawer.newServiceName.trim() ? 'opacity:0.5;cursor:not-allowed;' : ''">
                    + Add Service to List
                  </button>
                </div>
              </div>
            </div>

            <!-- Bonus & Deductions -->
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

            <!-- Save Button -->
            <button @click="saveConfigAndRates(activeDrawerStaff)" :disabled="savingConfigId === activeDrawerStaff.id"
              style="width:100%;background:#0F172A;color:#fff;border:none;border-radius:8px;padding:11px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">
              <LoaderCircle v-if="savingConfigId === activeDrawerStaff.id" :size="14" style="animation:spin 1s linear infinite;" />
              {{ savingConfigId === activeDrawerStaff.id ? 'Saving Changes...' : 'Save Configuration & Rates' }}
            </button>
          </div>
        </div>

        <!-- Actions -->
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;gap:8px;">
            <button @click="openAgreement(activeDrawerStaff)"
              style="flex:1;background:#F5F3FF;color:#7C3AED;border:1px solid #DDD6FE;border-radius:10px;padding:11px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">
              <FileText :size="15" /> Print Proposal / Agreement
            </button>
            <button @click="openPayslip(activeDrawerStaff)"
              style="flex:1;background:#F1F5F9;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:11px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">
              <Printer :size="15" /> Print Payslip
            </button>
          </div>
          <button v-if="!activeDrawerStaff.paid" 
            @click="markPaid(activeDrawerStaff)" 
            :disabled="markingPaidId === activeDrawerStaff.id || !canPay(activeDrawerStaff)"
            :style="`width:100%;border:none;border-radius:10px;padding:12px;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:8px;transition:all 0.15s;` + (!canPay(activeDrawerStaff) 
              ? 'background:#94A3B8;color:#F8FAFC;cursor:not-allowed;opacity:0.4;filter:grayscale(1) blur(0.4px);' 
              : (activeDrawerStaff.net < 0 
                ? 'background:#D97706;color:#fff;cursor:pointer;' 
                : 'background:#16A34A;color:#fff;cursor:pointer;'))">
            <LoaderCircle v-if="markingPaidId === activeDrawerStaff.id" :size="16" style="animation:spin 1s linear infinite;" />
            <CheckCircle v-else :size="16" />
            <span>{{ markingPaidId === activeDrawerStaff.id ? 'Processing...' : (!canPay(activeDrawerStaff) ? 'No Payable Amount (₦0)' : (activeDrawerStaff.net < 0 ? 'Record & Clear Deductions (₦0 Paid)' : 'Mark as Paid')) }}</span>
          </button>
        </div>

      </div>
    </SideDrawer>

    <!-- ── Compensation & Service Rate Agreement Modal (Printable) ────────────────── -->
    <div v-if="agreement.open" class="agreement-overlay" @click.self="agreement.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.8);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:150;padding:16px;overflow-y:auto;">
      <div style="background:#fff;border-radius:20px;width:100%;max-width:680px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.25);max-height:90vh;display:flex;flex-direction:column;">

        <!-- Modal toolbar (hidden on print) -->
        <div class="no-print" style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;">
          <span style="font-size:13px;font-weight:700;color:#374151;">Compensation Agreement Preview</span>
          <div style="display:flex;gap:8px;">
            <button @click="printDocument" style="background:#7C3AED;color:#fff;border:none;border-radius:9px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;">
              <Printer :size="13" /> Print Proposal
            </button>
            <button @click="agreement.open = false" style="background:#F1F5F9;color:#374151;border:none;border-radius:9px;padding:7px 12px;cursor:pointer;"><X :size="16" /></button>
          </div>
        </div>

        <!-- Agreement Document content -->
        <div style="overflow-y:auto;flex:1;">
          <div id="agreement-print" style="padding:40px;font-family:'Inter',system-ui,sans-serif;color:#0F172A;background:#fff;width:100%;box-sizing:border-box;">
            
            <!-- Header -->
            <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #7C3AED;padding-bottom:18px;margin-bottom:24px;">
              <div style="display:flex;align-items:center;gap:14px;">
                <div style="width:52px;height:52px;border-radius:12px;background:#7C3AED;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:22px;">FT</div>
                <div>
                  <div style="font-size:20px;font-weight:900;letter-spacing:-0.02em;color:#0F172A;">FaroukTechWorld</div>
                  <div style="font-size:12px;color:#64748B;">Phone Repair &amp; Technical Services</div>
                </div>
              </div>
              <div style="text-align:right;">
                <div style="font-size:16px;font-weight:900;color:#7C3AED;letter-spacing:0.02em;">RATE PROPOSAL &amp; AGREEMENT</div>
                <div style="font-size:12px;color:#64748B;margin-top:2px;">Effective Date: {{ new Date().toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' }) }}</div>
              </div>
            </div>

            <!-- Employee Info Box -->
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0;margin-bottom:24px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;">
              <div style="padding:14px 18px;border-right:1px solid #E2E8F0;">
                <div style="font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">Employee Name</div>
                <div style="font-size:15px;font-weight:800;color:#0F172A;">{{ agreement.staff?.name }}</div>
                <div style="font-size:12px;color:#64748B;margin-top:2px;">{{ agreement.staff?.email || 'Technician' }}</div>
              </div>
              <div style="padding:14px 18px;">
                <div style="font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">Pay Structure</div>
                <div style="font-size:15px;font-weight:800;color:#7C3AED;text-transform:capitalize;">
                  {{ agreement.staff?.cfg?.pay_type === 'fixed' ? 'Fixed Base Salary' : agreement.staff?.cfg?.pay_type === 'mixed' ? 'Fixed Base + Commission' : 'Commission (Per Approved Service)' }}
                </div>
                <div v-if="agreement.staff?.cfg?.pay_type !== 'per_job' && agreement.staff?.cfg?.fixed_amount" style="font-size:12px;color:#64748B;margin-top:2px;">
                  Base: {{ admin.money(agreement.staff?.cfg?.fixed_amount) }} ({{ agreement.staff?.cfg?.fixed_period }})
                </div>
              </div>
            </div>

            <!-- Authorized Service Schedule -->
            <div style="margin-bottom:24px;">
              <div style="font-size:12px;font-weight:800;color:#0F172A;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px;">
                Authorized Payable Services Schedule
              </div>
              
              <div v-if="!agreement.rates || agreement.rates.length === 0" style="padding:16px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;color:#64748B;font-size:13px;text-align:center;">
                No per-service commissions configured. Worker operates solely on agreed base salary terms.
              </div>

              <table v-else style="width:100%;border-collapse:collapse;font-size:13px;">
                <thead>
                  <tr style="background:#F1F5F9;">
                    <th style="padding:10px 14px;text-align:left;font-weight:700;color:#475569;border:1px solid #E2E8F0;width:40px;">#</th>
                    <th style="padding:10px 14px;text-align:left;font-weight:700;color:#475569;border:1px solid #E2E8F0;">Approved Service Title</th>
                    <th style="padding:10px 14px;text-align:right;font-weight:700;color:#7C3AED;border:1px solid #E2E8F0;width:180px;">Rate per Completed Job</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(r, idx) in agreement.rates" :key="idx" style="border-bottom:1px solid #E2E8F0;">
                    <td style="padding:9px 14px;border:1px solid #E2E8F0;color:#64748B;font-weight:600;">{{ idx + 1 }}</td>
                    <td style="padding:9px 14px;border:1px solid #E2E8F0;font-weight:700;color:#0F172A;">{{ r.service_name }}</td>
                    <td style="padding:9px 14px;border:1px solid #E2E8F0;text-align:right;font-weight:800;color:#0F172A;">{{ admin.money(r.rate) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Clauses & Strict Policies -->
            <div style="background:#FEF2F2;border:1px solid #FECACA;border-radius:12px;padding:16px;margin-bottom:28px;">
              <div style="font-size:12px;font-weight:800;color:#991B1B;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px;">
                Terms, Conditions &amp; Accountability Policies
              </div>
              <ul style="margin:0;padding-left:18px;font-size:12px;color:#7F1D1D;line-height:1.6;display:flex;flex-direction:column;gap:6px;">
                <li>
                  <strong>Unlisted Services:</strong> The employee may still be assigned other repair jobs as needed by the shop; however, only the specific services itemized in the schedule above attract financial commission. Unlisted services completed earn ₦0 commission.
                </li>
                <li>
                  <strong>Spoilt Parts &amp; Damage Policy:</strong> If any spare part, customer screen/component, or device gets spoilt or damaged in the technician's hands without a reasonable or verifiable justification approved by management, the replacement cost will be deducted directly from the technician's pay.
                </li>
                <li>
                  <strong>Job Acceptance:</strong> Signing below constitutes full agreement to the rate structure, payroll schedule, and workshop conduct guidelines.
                </li>
              </ul>
            </div>

            <!-- Signatures -->
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:36px;">
              <div>
                <div style="border-top:1.5px solid #0F172A;padding-top:8px;font-size:12px;font-weight:800;color:#0F172A;">Authorized Management Signature</div>
                <div style="font-size:11px;color:#64748B;margin-top:2px;">FaroukTech CEO / Admin · Date: _________________</div>
              </div>
              <div>
                <div style="border-top:1.5px solid #0F172A;padding-top:8px;font-size:12px;font-weight:800;color:#0F172A;">Employee Acceptance Signature</div>
                <div style="font-size:11px;color:#64748B;margin-top:2px;">{{ agreement.staff?.name }} · Date: _________________</div>
              </div>
            </div>

            <div style="text-align:center;margin-top:30px;font-size:10px;color:#94A3B8;">
              FaroukTech Official Compensation Agreement · Confidential Document
            </div>

          </div>
        </div>
      </div>
    </div>

    <!-- ── Payslip Full View ───────────────────────────────────────────── -->
    <div v-if="payslip.open" class="payslip-overlay" @click.self="payslip.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.8);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:150;padding:16px;overflow-y:auto;">
      <div style="background:#fff;border-radius:20px;width:100%;max-width:560px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.25);">

        <!-- Modal toolbar -->
        <div class="no-print" style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;">
          <span style="font-size:13px;font-weight:700;color:#374151;">Payslip Preview</span>
          <div style="display:flex;gap:8px;">
            <button @click="printDocument" style="background:#7C3AED;color:#fff;border:none;border-radius:9px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;">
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
                <div style="font-size:12px;color:#64748B;">Phone Repair &amp; Accessories</div>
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
              <div style="font-size:12px;color:#64748B;text-transform:capitalize;margin-top:2px;">{{ getRoleLabel(payslip.staff || {}) }}</div>
            </div>
            <div style="padding:14px 18px;">
              <div style="font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">Pay Period</div>
              <div style="font-size:15px;font-weight:800;color:#0F172A;">{{ periodLabel }}</div>
              <div style="font-size:12px;color:#64748B;margin-top:2px;">{{ payslip.staff?.cfg?.pay_type === 'per_job' ? 'Commission' : payslip.staff?.cfg?.pay_type === 'fixed' ? 'Fixed' : 'Mixed' }} pay</div>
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
                  <td style="padding:10px 12px;font-size:13px;color:#374151;">Fixed Base Salary ({{ payslip.staff?.cfg?.fixed_period }})</td>
                  <td style="padding:10px 12px;text-align:right;font-size:13px;color:#64748B;">—</td>
                  <td style="padding:10px 12px;text-align:right;font-size:13px;font-weight:600;color:#0F172A;">{{ admin.money(payslip.staff?.fixed) }}</td>
                </tr>
                <tr v-if="payslip.staff?.perJobEarnings > 0" style="border-bottom:1px solid #F1F5F9;">
                  <td style="padding:10px 12px;font-size:13px;color:#374151;">Commission Earnings</td>
                  <td style="padding:10px 12px;text-align:right;font-size:13px;color:#64748B;">{{ payslip.staff?.jobs }} completed jobs</td>
                  <td style="padding:10px 12px;text-align:right;font-size:13px;font-weight:600;color:#6D28D9;">{{ admin.money(payslip.staff?.perJobEarnings) }}</td>
                </tr>
                <tr v-if="payslip.staff?.cfg?.bonus > 0" style="border-bottom:1px solid #F1F5F9;">
                  <td style="padding:10px 12px;font-size:13px;color:#374151;">Bonus</td>
                  <td style="padding:10px 12px;text-align:right;font-size:13px;color:#64748B;">—</td>
                  <td style="padding:10px 12px;text-align:right;font-size:13px;font-weight:600;color:#0369A1;">{{ admin.money(payslip.staff?.cfg?.bonus) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Deductions -->
          <div v-if="(payslip.staff?.cfg?.deductions > 0) || payslip.staff?.spoiltDeductions?.length" style="margin-bottom:20px;">
            <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:10px;">Deductions</div>
            <table style="width:100%;border-collapse:collapse;">
              <tbody>
                <tr v-if="payslip.staff?.cfg?.deductions > 0" style="border-bottom:1px solid #FEF2F2;">
                  <td style="padding:8px 12px;font-size:13px;color:#374151;">Other Deductions</td>
                  <td style="padding:8px 12px;text-align:right;font-size:13px;font-weight:700;color:#DC2626;">-{{ admin.money(payslip.staff?.cfg?.deductions) }}</td>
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
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import SideDrawer from '../../components/SideDrawer.vue'
import { ref, computed, reactive, onMounted, watch, nextTick } from 'vue'
import { useAdminStore } from '../../stores/adminStore'
import { Banknote, ChevronLeft, ChevronRight, Settings, FileText, CheckCircle, Printer, X, LoaderCircle, History, RotateCw, Search, Wrench } from 'lucide-vue-next'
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
  const promises = [
    fetchDeductionsForPeriod(y.value, m.value + 1),
    fetchPayConfigs(),
    fetchTechnicianRates(),
    fetchPayouts(y.value, m.value + 1),
    fetchHistory()
  ]
  if (!admin.technicians.length) promises.push(admin.fetchTechnicians())
  if (!admin.services.length) promises.push(admin.fetchServices())
  if (!admin.orders.length) promises.push(admin.fetchOrders({ perPage: 1000, fetchStats: false }))
  await Promise.allSettled(promises)
  pageLoading.value = false
})

// ── Tabs ────────────────────────────────────────────────────
const TABS = [
  { key: 'staff',   label: 'Staff' },
  { key: 'history', label: 'History' },
]
const activeTab = ref('staff')

watch(activeTab, (tab) => {
  if (tab === 'history') {
    fetchHistory()
  }
})

// ── Backend API State ───────────────────────────────────────────────
const payCfg = ref({})
const techRatesMap = ref({}) // { [techId]: [ { id, service_name, rate } ] }
const payouts = ref({})

// ── History Tab State ───────────────────────────────────────────────
const historyLoading = ref(false)
const historyPayouts = ref([])
const historyStats = ref({
  total_paid: 0,
  total_deductions: 0,
  total_payouts: 0,
  total_settled_deficits: 0,
})
const historySearch = ref('')
const historyYear = ref('all')
const historyMonth = ref('all')
let historySearchTimer = null

async function fetchHistory() {
  historyLoading.value = true
  try {
    const res = await http.get('/payroll/history', {
      params: {
        search: historySearch.value || undefined,
        year: historyYear.value !== 'all' ? historyYear.value : undefined,
        month: historyMonth.value !== 'all' ? historyMonth.value : undefined,
      }
    })
    historyPayouts.value = res.data.payouts || []
    historyStats.value = res.data.stats || historyStats.value
  } catch (e) {
    console.error('Failed to load payroll history', e)
    historyPayouts.value = []
  } finally {
    historyLoading.value = false
  }
}

function debounceHistorySearch() {
  clearTimeout(historySearchTimer)
  historySearchTimer = setTimeout(() => {
    fetchHistory()
  }, 300)
}

async function fetchPayConfigs() {
  try {
    const res = await http.get('/payroll/configs')
    payCfg.value = res.data || {}
  } catch (e) {
    console.error('Failed to load pay configs', e)
  }
}

async function fetchTechnicianRates() {
  try {
    const res = await http.get('/payroll/technician-rates')
    techRatesMap.value = res.data || {}
  } catch (e) {
    console.error('Failed to load technician rates', e)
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

// ── Dynamic Shop Services ────────────────────────────────────────────
const uniqueServices = computed(() => {
  const list = new Set()
  const rawServices = Array.isArray(admin.services)
    ? admin.services
    : (admin.services && typeof admin.services === 'object' ? Object.values(admin.services) : [])
  rawServices.forEach(s => { if (s && s.name) list.add(s.name.trim()) })

  const rawOrders = Array.isArray(admin.liveOrders)
    ? admin.liveOrders
    : (admin.liveOrders && typeof admin.liveOrders === 'object' ? Object.values(admin.liveOrders) : [])
  rawOrders.forEach(order => {
    const items = Array.isArray(order?.items) ? order.items : []
    items.forEach(item => {
      const svcs = Array.isArray(item?.services) ? item.services : []
      svcs.forEach(svc => {
        if (svc && svc.service_name) list.add(svc.service_name.trim())
      })
    })
  })
  return Array.from(list).sort()
})

function getRoleLabel(user) {
  if (!user) return 'Technician'
  return user.role || 'Technician'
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
  { value: 'per_job', label: 'Commission' },
  { value: 'fixed',   label: 'Fixed Base' },
  { value: 'mixed',   label: 'Mixed' },
]

function getCfg(userId) {
  const db = payCfg.value[userId]
  return db || {
    pay_type: 'per_job',
    fixed_amount: 0,
    fixed_period: 'monthly',
    bonus: 0,
    deductions: 0,
  }
}

// ── Paid status ─────────────────────────────────────────────────────
function isPaid(staffId) { 
  return !!payouts.value[staffId]
}

function canPay(s) {
  if (!s || s.paid) return false
  const hasEarnings = (Number(s.gross) || 0) > 0 || (Number(s.net) || 0) !== 0
  const hasDeductions = (Number(s.spoiltTotal) || 0) > 0 || (Number(s.cfg?.deductions) || 0) > 0
  return hasEarnings || hasDeductions
}

const markingPaidId = ref(null)

async function markPaid(s) {
  if (!s || markingPaidId.value) return
  markingPaidId.value = s.id
  try {
    await http.post('/payroll/payouts/mark-paid', {
      technician_id: s.id,
      year: y.value,
      month: m.value + 1,
      gross_pay: Number(s.gross) || 0,
      deductions: Number(s.cfg?.deductions) || 0,
      spoilt_deductions: Number(s.spoiltTotal) || 0,
      net_pay: Number(s.net) || 0
    })
    
    // Refresh payouts & history
    await Promise.allSettled([
      fetchPayouts(y.value, m.value + 1),
      fetchHistory()
    ])
    
    // Also remove applied deductions from local map so they don't show again
    if (spoiltDeductionsMap.value[s.id]) {
      spoiltDeductionsMap.value[s.id] = spoiltDeductionsMap.value[s.id].map(d => ({ ...d, deduction_applied: true }))
    }
    
    admin.toast('success', `${s.name} ${s.net < 0 ? 'payroll deficit settled' : 'marked as paid'}`)
  } catch (e) {
    const errorMsg = e.response?.data?.message || 'Failed to process payout'
    admin.toast('error', errorMsg)
  } finally {
    markingPaidId.value = null
  }
}

// ── Jobs in period ──────────────────────────────────────────────────
function jobsForStaff(staffId) {
  let count = 0
  let svcEarnings = 0
  const list = []
  const userRates = techRatesMap.value[staffId] || []
  const ratesLookup = {}
  userRates.forEach(r => {
    if (r.service_name) ratesLookup[r.service_name.toLowerCase().trim()] = Number(r.rate) || 0
  })

  ;(admin.liveOrders || []).forEach(order => {
    const d = new Date(order.created_at)
    if (d.getFullYear() !== y.value || d.getMonth() !== m.value) return
    ;(order.items || []).forEach(item => {
      ;(item.services || []).forEach(svc => {
        if (svc.technician_id === staffId && svc.status === 'Completed') {
          count++
          const key = (svc.service_name || '').toLowerCase().trim()
          const isCovered = ratesLookup[key] !== undefined
          const rate = isCovered ? ratesLookup[key] : 0
          svcEarnings += rate
          list.push({
            id: svc.id || `${order.id}-${svc.service_name}-${count}`,
            ticket_id: order.ticket_id,
            order_id: order.id,
            customer_name: order.customer_name || 'Walk-in',
            device_model: item.device_model || 'Device',
            device_color: item.device_color || '',
            service_name: svc.service_name || 'Service',
            service_cost: Number(svc.cost) || 0,
            date: svc.completed_at || order.created_at,
            is_covered: isCovered,
            rate: rate,
          })
        }
      })
    })
  })

  // Sort newest first
  list.sort((a, b) => new Date(b.date) - new Date(a.date))

  return { count, svcEarnings, list }
}

function formatJobDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  if (isNaN(d)) return dateStr
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

// ── Staff rows ──────────────────────────────────────────────────────
const staffRows = computed(() => {
  return (admin.technicians || []).map(t => {
    const cfg = getCfg(t.id)
    const { count: jobs, svcEarnings } = jobsForStaff(t.id)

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

    // Per-job component: use custom per-service assigned rates
    const perJobEarnings = cfg.pay_type !== 'fixed' ? svcEarnings : 0

    const gross = fixed + perJobEarnings + Number(cfg.bonus || 0)
    const spoiltTotal = spoiltDeductionTotal(t.id)
    const net = gross - Number(cfg.deductions || 0) - spoiltTotal

    return {
      ...t,
      cfg,
      jobs,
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

// ── Staff Side Drawer ────────────────────────────────────────────────────
const drawer = reactive({ 
  open: false, 
  tab: 'jobs', // 'jobs' or 'config'
  staffId: null, 
  cfg: {},
  rates: [],
  newServiceName: '',
  newServiceRate: '',
  jobSearch: ''
})

const activeDrawerStaff = computed(() => {
  if (!drawer.staffId) return null
  return staffRows.value.find(s => s.id === drawer.staffId) || null
})

const activeDrawerJobs = computed(() => {
  if (!drawer.staffId) return []
  const { list } = jobsForStaff(drawer.staffId)
  return list || []
})

const filteredDrawerJobs = computed(() => {
  const q = (drawer.jobSearch || '').toLowerCase().trim()
  if (!q) return activeDrawerJobs.value
  return activeDrawerJobs.value.filter(j => 
    String(j.ticket_id).toLowerCase().includes(q) ||
    String(j.customer_name).toLowerCase().includes(q) ||
    String(j.device_model).toLowerCase().includes(q) ||
    String(j.service_name).toLowerCase().includes(q)
  )
})

function openStaffDrawer(s) {
  drawer.staffId = s.id
  drawer.tab = 'jobs'
  drawer.jobSearch = ''
  drawer.cfg = { ...getCfg(s.id) }
  
  // Clone existing rates
  const existing = techRatesMap.value[s.id] || []
  drawer.rates = existing.map(r => ({
    service_name: r.service_name,
    rate: Number(r.rate) || 0
  }))
  drawer.newServiceName = ''
  drawer.newServiceRate = ''
  drawer.open = true
}

function addRateToDrawer() {
  const name = (drawer.newServiceName || '').trim()
  if (!name) return
  
  // Check if already in list
  const found = drawer.rates.find(r => r.service_name.toLowerCase() === name.toLowerCase())
  if (found) {
    found.rate = Number(drawer.newServiceRate) || 0
  } else {
    drawer.rates.push({
      service_name: name,
      rate: Number(drawer.newServiceRate) || 0
    })
  }
  drawer.newServiceName = ''
  drawer.newServiceRate = ''
}

function removeRateFromDrawer(index) {
  drawer.rates.splice(index, 1)
}

const savingConfigId = ref(null)

async function saveConfigAndRates(staff) {
  if (!staff) return
  savingConfigId.value = staff.id
  try {
    const payload = {
      ...drawer.cfg,
      rates: drawer.rates
    }
    const res = await http.post(`/payroll/configs/${staff.id}`, payload)
    if (res.data?.config) {
      payCfg.value = { ...payCfg.value, [staff.id]: res.data.config }
    } else {
      payCfg.value = { ...payCfg.value, [staff.id]: drawer.cfg }
    }
    if (res.data?.rates) {
      techRatesMap.value = { ...techRatesMap.value, [staff.id]: res.data.rates }
    } else {
      techRatesMap.value = { ...techRatesMap.value, [staff.id]: drawer.rates }
    }
    admin.toast('success', `Configuration & rates saved for ${staff.name}`)
  } catch (e) {
    admin.toast('error', 'Failed to save configuration & rates')
  } finally {
    savingConfigId.value = null
  }
}

// ── Payslip modal ───────────────────────────────────────────────────
const payslip = reactive({ open: false, staff: null })

function openPayslip(s) {
  payslip.staff = s
  payslip.open = true
}

// ── Agreement / Proposal Modal ──────────────────────────────────────
const agreement = reactive({ open: false, staff: null, rates: [] })

function openAgreement(s) {
  agreement.staff = s
  agreement.rates = drawer.staffId === s.id 
    ? [...drawer.rates] 
    : (techRatesMap.value[s.id] || []).map(r => ({ service_name: r.service_name, rate: Number(r.rate) || 0 }))
  agreement.open = true
}

function printDocument() {
  window.print()
}
</script>

<style scoped>
@media print {
  @page {
    margin: 0;
  }
  
  body * {
    visibility: hidden;
  }
  
  #payslip-print, #payslip-print *,
  #agreement-print, #agreement-print * {
    visibility: visible;
  }

  #payslip-print, #agreement-print {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    margin: 0;
    padding: 24px;
    background: #fff;
  }

  .no-print, .no-print * { 
    display: none !important; 
    visibility: hidden !important; 
  }
}
</style>
