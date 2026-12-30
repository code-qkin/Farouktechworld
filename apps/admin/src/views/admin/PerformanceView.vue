<template>
  <div style="min-height:100vh;background:#F1F5F9;padding-bottom:80px;font-family:'Inter',system-ui,sans-serif;">

    <!-- Header -->
    <header style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:38px;height:38px;border-radius:11px;background:#F5F3FF;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <TrendingUp :size="18" style="color:#7C3AED;" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:700;color:#0F172A;line-height:1.2;">Performance</div>
          <div style="font-size:12px;color:#94A3B8;font-weight:500;line-height:1.2;">Profit &amp; loss analysis across all {{ meta.total || 0 }} orders</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <button @click="admin.toggleHideMoney()"
          style="background:#fff;color:#475569;border:1px solid #E2E8F0;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;">
          <component :is="admin.hideMoney ? Eye : EyeOff" :size="14" />
          {{ admin.hideMoney ? 'Show Amounts' : 'Hide Amounts' }}
        </button>
        <button @click="fetchNow(1)" style="background:#F1F5F9;color:#475569;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;transition:0.2s;" onmouseover="this.style.background='#E2E8F0';this.style.color='#0F172A'" onmouseout="this.style.background='#F1F5F9';this.style.color='#475569'">
          <RefreshCw :size="14" :class="{ 'spin-anim': tableLoading }" /> Refresh
        </button>
        <button @click="exportReport" :disabled="exporting || (!orders.length && !meta.total)"
          style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;"
          :style="{ opacity: (exporting || (!orders.length && !meta.total)) ? 0.5 : 1, cursor: (exporting || (!orders.length && !meta.total)) ? 'not-allowed' : 'pointer' }">
          <Download :size="14" /> {{ exporting ? 'Exporting…' : 'Export P&L' }}
        </button>
      </div>
    </header>

    <!-- Page Loading Spinner -->
    <div v-if="pageLoading" style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:500px;gap:12px;">
      <LoaderCircle :size="32" style="color:#7C3AED;animation:spin 1s linear infinite;" />
      <span style="font-size:13px;font-weight:600;color:#64748B;">Calculating performance metrics across all orders...</span>
    </div>

    <main v-else style="padding:24px;max-width:1440px;margin:0 auto;display:flex;flex-direction:column;gap:16px;">

      <!-- Stat Cards -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;margin-top:4px;">

        <!-- Revenue -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px;">Total Revenue</div>
          <div class="stat-amount" style="font-size:22px;font-weight:900;letter-spacing:-0.02em;color:#0F172A;word-break:break-word;line-height:1.1;">{{ admin.money(summary.total_revenue) }}</div>
        </div>

        <!-- COGS -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px;">COGS (Parts/Stock)</div>
          <div class="stat-amount" style="font-size:22px;font-weight:900;letter-spacing:-0.02em;color:#DC2626;word-break:break-word;line-height:1.1;">-{{ admin.money(summary.total_cost) }}</div>
        </div>

        <!-- Staff Payroll -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px;">Staff Payroll</div>
          <div class="stat-amount" style="font-size:22px;font-weight:900;letter-spacing:-0.02em;color:#6D28D9;word-break:break-word;line-height:1.1;">-{{ admin.money(summary.payroll_cost || 0) }}</div>
        </div>

        <!-- Operating Expenses & Spoilage -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px;">Expenses &amp; Spoilage</div>
          <div class="stat-amount" style="font-size:22px;font-weight:900;letter-spacing:-0.02em;color:#D97706;word-break:break-word;line-height:1.1;">-{{ admin.money((summary.operating_expenses || 0) + (summary.spoilt_loss || 0)) }}</div>
        </div>

        <!-- Absolute Net Profit -->
        <div :style="summary.total_profit >= 0
          ? 'background:linear-gradient(140deg,#16A34A,#15803D);box-shadow:0 6px 18px rgba(22,163,74,0.28);border-radius:16px;padding:16px;'
          : 'background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px;'">
          <div :style="summary.total_profit >= 0
            ? 'font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#DCFCE7;margin-bottom:8px;'
            : 'font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px;'">Absolute Net Profit</div>
          <div class="stat-amount" :style="summary.total_profit >= 0
            ? 'font-size:22px;font-weight:900;letter-spacing:-0.02em;color:#fff;'
            : 'font-size:22px;font-weight:900;letter-spacing:-0.02em;color:#DC2626;'"
            style="word-break:break-word;line-height:1.1;">
            {{ admin.hideMoney ? '••••••' : ((summary.total_profit >= 0 ? '+' : '−') + admin.money(Math.abs(summary.total_profit))) }}
          </div>
        </div>

        <!-- Avg Margin -->
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:8px;">Avg Margin</div>
          <div :style="`font-size:24px;font-weight:900;letter-spacing:-0.02em;color:${marginColor}`">{{ summary.avg_margin }}%</div>
        </div>

      </div>

      <!-- Profit by Source -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;">
        <div style="font-size:13px;font-weight:700;color:#0F172A;margin-bottom:14px;">Profit by Source</div>
        <div style="display:flex;flex-direction:column;gap:14px">
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px">
              <span style="font-size:13px;font-weight:600;color:#334155">Repairs</span>
              <span style="font-size:13px;font-weight:700;color:#0F172A">{{ fmtProfit(summary.repair_profit) }}</span>
            </div>
            <div style="height:12px;background:#F1F5F9;border-radius:7px;overflow:hidden">
              <div :style="`height:100%;background:#7C3AED;border-radius:7px;width:${repairPct}%`"></div>
            </div>
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px">
              <span style="font-size:13px;font-weight:600;color:#334155">Product Sales</span>
              <span style="font-size:13px;font-weight:700;color:#0F172A">{{ fmtProfit(summary.sales_profit) }}</span>
            </div>
            <div style="height:12px;background:#F1F5F9;border-radius:7px;overflow:hidden">
              <div :style="`height:100%;background:#0EA5E9;border-radius:7px;width:${salesPct}%`"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- FILTER BAR -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:14px 16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
        
        <!-- Search -->
        <div style="position:relative;flex-shrink:0;min-width:220px;flex:1;max-width:300px;">
          <Search :size="14" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none;" />
          <input
            v-model="search"
            @input="onSearchInput"
            placeholder="Search ticket ID or customer..."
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

        <!-- Order Type Filter -->
        <select v-model="orderType" @change="onFilterChange" style="border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;font-size:13px;background:#fff;outline:none;color:#374151;font-family:inherit;cursor:pointer;">
          <option value="all">All Types</option>
          <option value="repair">Repair</option>
          <option value="product">Product Sale</option>
          <option value="mixed">Mixed</option>
        </select>

        <!-- Payment Status Filter -->
        <select v-model="paymentStatus" @change="onFilterChange" style="border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;font-size:13px;background:#fff;outline:none;color:#374151;font-family:inherit;cursor:pointer;">
          <option value="all">All Payment Statuses</option>
          <option value="paid">Fully Paid</option>
          <option value="part">Part Paid</option>
          <option value="unpaid">Unpaid</option>
        </select>

        <!-- Sort By -->
        <select v-model="sortBy" @change="onFilterChange" style="border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;font-size:13px;background:#fff;outline:none;color:#374151;font-family:inherit;cursor:pointer;">
          <option value="date_desc">Newest First</option>
          <option value="date_asc">Oldest First</option>
          <option value="revenue_desc">Highest Revenue</option>
          <option value="revenue_asc">Lowest Revenue</option>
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

      <!-- P&L Table with Search and Server-Side Pagination -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);overflow:hidden;">
        <div style="padding:14px 18px;border-bottom:1px solid #F1F5F9;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div style="font-size:14px;font-weight:700;color:#0F172A;">
            Profit &amp; Loss by Order
            <span v-if="meta.total > 0" style="font-size:12px;font-weight:500;color:#94A3B8;margin-left:6px;">({{ meta.total }} orders)</span>
          </div>
        </div>

        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;min-width:650px;">
            <thead>
              <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;">
                <th style="padding:11px 16px;text-align:left;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">ORDER</th>
                <th style="padding:11px 16px;text-align:left;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">CUSTOMER</th>
                <th style="padding:11px 16px;text-align:right;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">REVENUE</th>
                <th style="padding:11px 16px;text-align:right;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">COGS</th>
                <th style="padding:11px 16px;text-align:right;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">PROFIT</th>
                <th style="padding:11px 16px;text-align:right;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">MARGIN</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="tableLoading">
                <td colspan="6" style="padding:50px;text-align:center;color:#94A3B8;font-size:13px;">
                  <div style="display:flex;align-items:center;justify-content:center;gap:8px;">
                    <div style="width:20px;height:20px;border:2px solid #E2E8F0;border-top-color:#7C3AED;border-radius:50%;animation:spin 0.7s linear infinite;"></div>
                    <span>Loading orders…</span>
                  </div>
                </td>
              </tr>
              <tr v-else-if="!orders.length">
                <td colspan="6" style="padding:50px 20px;text-align:center;">
                  <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;">
                    <TrendingUp :size="36" style="color:#CBD5E1;" />
                    <span style="color:#0F172A;font-weight:700;font-size:14px;">
                      {{ hasActiveFilters ? 'No orders match your filters' : 'No orders to display' }}
                    </span>
                    <button v-if="hasActiveFilters" @click="resetFilters" style="background:#7C3AED;color:#fff;border:none;border-radius:8px;padding:7px 14px;font-size:12px;font-weight:600;cursor:pointer;">
                      Reset Filters
                    </button>
                  </div>
                </td>
              </tr>
              <template v-else v-for="o in orders" :key="o.id">
                <tr
                  @click="expandedOrderId = expandedOrderId === o.id ? null : o.id"
                  style="border-bottom:1px solid #F1F5F9;cursor:pointer;"
                  class="row-hover"
                  :style="expandedOrderId === o.id ? 'background:#F8FAFC;' : ''"
                >
                  <td style="padding:13px 16px;vertical-align:middle;">
                    <div style="display:flex;align-items:center;gap:8px;">
                      <ChevronRight v-if="expandedOrderId !== o.id" :size="16" color="#94A3B8" />
                      <ChevronDown v-else :size="16" color="#94A3B8" />
                      <span style="font-family:'JetBrains Mono',monospace;color:#7C3AED;background:#F5F3FF;padding:3px 8px;border-radius:6px;font-size:12px;font-weight:700;">{{ o.id }}</span>
                    </div>
                  </td>
                  <td style="padding:13px 16px;vertical-align:middle;">
                    <div style="font-size:13px;font-weight:600;color:#0F172A;">{{ o.customer?.name || '—' }}</div>
                    <div v-if="o.customer?.phone" style="font-size:11px;color:#94A3B8;margin-top:2px;">{{ o.customer.phone }}</div>
                  </td>
                  <td style="padding:13px 16px;vertical-align:middle;text-align:right;font-size:13px;color:#374151;">{{ admin.money(o.revenue) }}</td>
                  <td style="padding:13px 16px;vertical-align:middle;text-align:right;font-size:13px;color:#64748B;">{{ admin.money(o.cost) }}</td>
                  <td style="padding:13px 16px;vertical-align:middle;text-align:right;">
                    <span :style="`background:${o.profit>=0?'#F0FDF4':'#FEF2F2'};color:${o.profit>=0?'#16A34A':'#DC2626'};padding:4px 10px;border-radius:7px;font-size:12px;font-weight:700;display:inline-block`">
                      {{ admin.hideMoney ? '••••••' : ((o.profit >= 0 ? '+' : '−') + admin.money(Math.abs(o.profit))) }}
                    </span>
                  </td>
                  <td style="padding:13px 16px;vertical-align:middle;text-align:right;font-size:13px;font-weight:700;" :style="`color:${marginColorFor(o.margin)}`">
                    {{ o.margin }}%
                  </td>
                </tr>
                
                <!-- Breakdown Sub-row -->
                <tr v-if="expandedOrderId === o.id" style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;">
                  <td colspan="6" style="padding:20px 40px;">
                    <div style="background:#fff;border-radius:12px;border:1px solid #E2E8F0;box-shadow:0 2px 4px rgba(15,23,42,0.02);padding:20px;max-width:500px;">
                      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
                        <span style="font-size:13px;font-weight:800;color:#0F172A;">Profit Calculation</span>
                        <button @click="$router.push('/admin/orders/'+o.id)" style="background:#F1F5F9;color:#475569;border:none;border-radius:6px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;">View Order →</button>
                      </div>
                      
                      <!-- Revenue Items -->
                      <div v-if="o.breakdown?.revenue?.length" style="margin-bottom:12px;">
                        <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;margin-bottom:6px;letter-spacing:0.05em;">Revenue</div>
                        <div v-for="(rev, idx) in o.breakdown.revenue" :key="'r'+idx" style="display:flex;justify-content:space-between;font-size:13px;padding:4px 0;">
                          <span style="color:#334155;">{{ rev.name }}</span>
                          <span style="color:#16A34A;font-weight:600;">+{{ admin.money(rev.amount) }}</span>
                        </div>
                      </div>
                      
                      <!-- Cost Items -->
                      <div v-if="o.breakdown?.costs?.length" style="margin-bottom:12px;">
                        <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;margin-bottom:6px;letter-spacing:0.05em;">COGS</div>
                        <div v-for="(cost, idx) in o.breakdown.costs" :key="'c'+idx" style="display:flex;justify-content:space-between;font-size:13px;padding:4px 0;">
                          <span style="color:#334155;">{{ cost.name }}</span>
                          <span style="color:#DC2626;font-weight:600;">-{{ admin.money(cost.amount) }}</span>
                        </div>
                      </div>
                      
                      <!-- Discounts -->
                      <div v-if="o.discount > 0" style="margin-bottom:12px;">
                        <div style="display:flex;justify-content:space-between;font-size:13px;padding:4px 0;">
                          <span style="color:#334155;">Order Discount</span>
                          <span style="color:#DC2626;font-weight:600;">-{{ admin.money(o.discount) }}</span>
                        </div>
                      </div>
                      
                      <div style="border-top:1px dashed #E2E8F0;margin:12px 0;"></div>
                      
                      <div style="display:flex;justify-content:space-between;font-size:14px;font-weight:800;">
                        <span style="color:#0F172A;">Net Profit</span>
                        <span :style="`color:${o.profit>=0?'#16A34A':'#DC2626'}`">{{ admin.money(o.profit) }}</span>
                      </div>
                    </div>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>

        <!-- Server-side Pagination Bar -->
        <div v-if="meta.total > 0" style="padding:12px 18px;background:#F8FAFC;border-top:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div style="font-size:12px;color:#64748B;font-weight:500;">
            Showing <strong>{{ (meta.current_page - 1) * meta.per_page + 1 }}</strong> – <strong>{{ Math.min(meta.current_page * meta.per_page, meta.total) }}</strong> of <strong>{{ meta.total }}</strong> orders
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

    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useAdminStore } from '../../stores/adminStore'
import { TrendingUp, Download, Search, LoaderCircle, Eye, EyeOff, ChevronRight, ChevronDown, Calendar, X, RefreshCw, RotateCcw } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import http from '../../api/http'

defineOptions({
  name: 'PerformanceView'
})

const admin = useAdminStore()
const route = useRoute()
const router = useRouter()
const pageLoading = ref(true)
const tableLoading = ref(false)
const exporting = ref(false)

const orders = ref([])
const search = ref(route.query.q || '')
const orderType = ref(route.query.type || 'all')
const paymentStatus = ref(route.query.status || 'all')
const period = ref(route.query.period || 'all')
const fromDate = ref(route.query.from || '')
const toDate = ref(route.query.to || '')
const sortBy = ref(route.query.sort || 'date_desc')
const page = ref(Number(route.query.page) || 1)
const expandedOrderId = ref(null)

const periodPills = [
  { val: 'all',        label: 'All Time' },
  { val: 'today',      label: 'Today' },
  { val: 'yesterday',  label: 'Yesterday' },
  { val: 'this_week',  label: 'This Week' },
  { val: 'this_month', label: 'This Month' },
  { val: 'last_month', label: 'Last Month' },
  { val: 'this_year',  label: 'This Year' },
  { val: 'custom',     label: 'Custom' },
]

const summary = ref({
  total_revenue: 0,
  total_cost: 0,
  gross_profit: 0,
  payroll_cost: 0,
  operating_expenses: 0,
  spoilt_loss: 0,
  total_profit: 0,
  avg_margin: 0,
  repair_profit: 0,
  sales_profit: 0,
})

const meta = ref({
  total: 0,
  current_page: 1,
  last_page: 1,
  per_page: 20,
})

let debounceTimer = null
let lastFetchedKey = ''

const hasActiveFilters = computed(() => {
  return (
    search.value.trim() !== '' ||
    orderType.value !== 'all' ||
    paymentStatus.value !== 'all' ||
    period.value !== 'all' ||
    fromDate.value !== '' ||
    toDate.value !== '' ||
    sortBy.value !== 'date_desc'
  )
})

function getQueryKey() {
  return JSON.stringify({
    page: page.value,
    search: search.value.trim(),
    type: orderType.value,
    status: paymentStatus.value,
    period: period.value,
    from: fromDate.value,
    to: toDate.value,
    sort: sortBy.value,
  })
}

function updateRoute() {
  router.replace({
    query: {
      q: search.value.trim() || undefined,
      type: orderType.value !== 'all' ? orderType.value : undefined,
      status: paymentStatus.value !== 'all' ? paymentStatus.value : undefined,
      period: period.value !== 'all' ? period.value : undefined,
      from: (period.value === 'custom' && fromDate.value) ? fromDate.value : undefined,
      to: (period.value === 'custom' && toDate.value) ? toDate.value : undefined,
      sort: sortBy.value !== 'date_desc' ? sortBy.value : undefined,
      page: page.value > 1 ? page.value : undefined,
    }
  })
}

function getFilterParams() {
  const params = {
    page: page.value,
    per_page: 20,
    search: search.value.trim(),
    order_type: orderType.value,
    payment_status: paymentStatus.value,
    period: period.value,
    sort_by: sortBy.value,
  }
  if (period.value === 'custom') {
    if (fromDate.value) params.from_date = fromDate.value
    if (toDate.value) params.to_date = toDate.value
  }
  return params
}

async function loadData(p = 1) {
  page.value = p
  const currentKey = getQueryKey()
  if (currentKey === lastFetchedKey && orders.value.length > 0) {
    pageLoading.value = false
    return
  }
  lastFetchedKey = currentKey

  tableLoading.value = true
  try {
    const params = getFilterParams()
    const res = await http.get('/reports/profit-loss-orders', { params })
    orders.value = res.data.data || []
    meta.value = res.data.meta || meta.value
    if (res.data.summary) {
      summary.value = res.data.summary
    }
  } catch (err) {
    admin.toast('error', 'Failed to load performance report')
  } finally {
    tableLoading.value = false
    pageLoading.value = false
  }
}

onMounted(() => {
  loadData(page.value)
})

function fetchNow(p = 1) {
  page.value = p
  lastFetchedKey = ''
  updateRoute()
  loadData(p)
}

function onFilterChange() {
  page.value = 1
  lastFetchedKey = ''
  updateRoute()
  loadData(1)
}

function onSearchInput() {
  page.value = 1
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    lastFetchedKey = ''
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

function resetFilters() {
  search.value = ''
  orderType.value = 'all'
  paymentStatus.value = 'all'
  period.value = 'all'
  fromDate.value = ''
  toDate.value = ''
  sortBy.value = 'date_desc'
  page.value = 1
  lastFetchedKey = ''
  updateRoute()
  loadData(1)
}

function changePage(p) {
  if (p < 1 || p > meta.value.last_page) return
  page.value = p
  lastFetchedKey = ''
  updateRoute()
  loadData(p)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const totalSourceProfit = computed(() => Math.max(1, Math.abs(summary.value.repair_profit) + Math.abs(summary.value.sales_profit)))
const repairPct = computed(() => Math.max(0, Math.round(Math.abs(summary.value.repair_profit) / totalSourceProfit.value * 100)))
const salesPct = computed(() => Math.max(0, Math.round(Math.abs(summary.value.sales_profit) / totalSourceProfit.value * 100)))

const fmtProfit = (v) => {
  if (admin.hideMoney) return '••••••'
  return (v >= 0 ? '+' : '−') + admin.money(Math.abs(v || 0))
}

const marginColor = computed(() => {
  const raw = Number(summary.value.avg_margin) || 0
  return raw >= 20 ? '#16A34A' : raw >= 0 ? '#D97706' : '#DC2626'
})

function marginColorFor(m) {
  return m >= 20 ? '#16A34A' : m >= 0 ? '#D97706' : '#DC2626'
}

async function exportReport() {
  exporting.value = true
  try {
    const params = getFilterParams()
    params.page = 1
    params.per_page = 500
    const res = await http.get('/reports/profit-loss-orders', { params })
    const rows = res.data.data || []
    if (!rows.length) {
      admin.toast('error', 'No orders to export')
      return
    }

    const headers = ['Order ID', 'Customer Name', 'Customer Phone', 'Date', 'Revenue', 'COGS', 'Profit', 'Margin %']
    const esc = (val) => {
      const s = String(val ?? '')
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
    }
    const lines = [headers.join(',')]
    for (const o of rows) {
      lines.push([
        o.id,
        o.customer?.name || '',
        o.customer?.phone || '',
        o.date || '',
        o.revenue || 0,
        o.cost || 0,
        o.profit || 0,
        (o.margin || 0) + '%'
      ].map(esc).join(','))
    }
    const csv = '\uFEFF' + lines.join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `profit-loss-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    admin.toast('success', `Exported ${rows.length} performance record(s)`)
  } catch (err) {
    admin.toast('error', 'Failed to export performance report')
  } finally {
    exporting.value = false
  }
}
</script>

<style scoped>
.row-hover:hover { background: #F8FAFC; }
@keyframes spin { to { transform: rotate(360deg); } }
.spin-anim { animation: spin 0.7s linear infinite; }
</style>
