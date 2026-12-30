<template>
  <div style="min-height:100vh;background:#F8FAFC;font-family:'Inter',system-ui,sans-serif;padding-bottom:60px;">

    <!-- ── Sticky Executive Header ────────────────────────────────────────── -->
    <header style="min-height:64px;height:auto;flex-wrap:wrap;gap:14px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:12px 24px;position:sticky;top:0;z-index:20;box-shadow:0 1px 3px rgba(15,23,42,0.03);">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,#7C3AED,#6D28D9);color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 12px rgba(124,58,237,0.25);">
          <Activity :size="20" />
        </div>
        <div>
          <div style="display:flex;align-items:center;gap:8px;">
            <h1 style="margin:0;font-size:17px;font-weight:900;color:#0F172A;letter-spacing:-0.02em;">
              Executive Dashboard
            </h1>
            <span style="font-size:10px;font-weight:800;background:#DCFCE7;color:#15803D;padding:2px 8px;border-radius:99px;display:inline-flex;align-items:center;gap:4px;">
              <span style="width:6px;height:6px;border-radius:50%;background:#16A34A;display:inline-block;animation:pulse 2s infinite;"></span>
              Live Operations
            </span>
          </div>
          <div style="font-size:12px;color:#64748B;margin-top:2px;">
            {{ greeting }}, here is what's happening at Farouk Tech World today.
          </div>
        </div>
      </div>

      <!-- Header Action Controls -->
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <div style="font-size:12px;font-weight:700;color:#64748B;background:#F1F5F9;padding:6px 12px;border-radius:10px;display:flex;align-items:center;gap:6px;">
          <Calendar :size="13" style="color:#64748B;" />
          <span>{{ todayFormatted }}</span>
        </div>

        <MoneyToggleBtn />

        <button @click="refreshData" :disabled="loading"
          style="background:#fff;border:1px solid #CBD5E1;color:#475569;border-radius:10px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:all .15s;">
          <RefreshCw :size="13" :class="loading ? 'animate-spin' : ''" />
          <span>{{ loading ? 'Refreshing...' : 'Refresh' }}</span>
        </button>

        <button @click="$router.push('/admin/pos')"
          style="background:linear-gradient(135deg,#7C3AED,#6D28D9);color:#fff;border:none;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 2px 8px rgba(124,58,237,0.25);">
          <Plus :size="15" />
          <span>New Ticket</span>
        </button>
      </div>
    </header>

    <!-- ── Loading Skeleton ───────────────────────────────────────────────── -->
    <div v-if="loading && !admin.orders.length" style="padding:24px;max-width:1440px;margin:0 auto;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:10px;">
        <div v-for="i in 5" :key="i" style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;padding:20px;">
          <div class="skeleton" style="height:12px;width:50%;margin-bottom:14px;border-radius:4px;"></div>
          <div class="skeleton" style="height:32px;width:70%;margin-bottom:10px;border-radius:6px;"></div>
          <div class="skeleton" style="height:10px;width:40%;border-radius:4px;"></div>
        </div>
      </div>
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;padding:24px;margin-top:20px;height:260px;">
        <div class="skeleton" style="height:20px;width:200px;margin-bottom:20px;border-radius:6px;"></div>
        <div class="skeleton" style="height:160px;width:100%;border-radius:10px;"></div>
      </div>
    </div>

    <!-- ── Dashboard Main Content ─────────────────────────────────────────── -->
    <div v-else style="padding:24px;max-width:1440px;margin:0 auto;display:flex;flex-direction:column;gap:22px;">

      <!-- ── 1. KPI Metric Stat Cards (5 Cards) ───────────────────────────── -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px;">

        <!-- Card 1: Net Revenue -->
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;box-shadow:0 1px 3px rgba(15,23,42,0.04);padding:20px;display:flex;flex-direction:column;justify-content:space-between;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <div style="display:flex;align-items:center;gap:6px;">
              <span style="font-size:11px;font-weight:800;color:#64748B;letter-spacing:0.07em;text-transform:uppercase;">Net Revenue</span>
              <button @click="admin.revenueHidden = !admin.revenueHidden"
                style="background:transparent;border:none;color:#94A3B8;cursor:pointer;padding:2px;display:flex;" title="Toggle revenue privacy">
                <Eye v-if="!admin.revenueHidden" :size="14" />
                <EyeOff v-else :size="14" />
              </button>
            </div>
            <div style="width:36px;height:36px;border-radius:10px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
              <Banknote :size="18" />
            </div>
          </div>
          <div style="font-size:27px;font-weight:900;color:#0F172A;margin-top:8px;letter-spacing:-0.03em;">
            {{ admin.revenueHidden ? '₦••••••' : admin.money(admin.netRevenue) }}
          </div>
          <div style="margin-top:10px;display:flex;align-items:center;justify-content:space-between;">
            <span style="display:inline-flex;align-items:center;gap:4px;background:#F0FDF4;color:#15803D;font-size:11px;font-weight:800;padding:2px 8px;border-radius:6px;">
              <TrendingUp :size="11" /> Realtime
            </span>
            <span style="font-size:11px;color:#94A3B8;font-weight:600;">Total Collected</span>
          </div>
        </div>

        <!-- Card 2: Active Workshop Tickets -->
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;box-shadow:0 1px 3px rgba(15,23,42,0.04);padding:20px;display:flex;flex-direction:column;justify-content:space-between;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
              <div style="font-size:11px;font-weight:800;color:#64748B;letter-spacing:0.07em;text-transform:uppercase;">Active Tickets</div>
              <div style="font-size:27px;font-weight:900;color:#0F172A;margin-top:8px;letter-spacing:-0.03em;">
                {{ admin.activeTickets }}
              </div>
            </div>
            <div style="width:36px;height:36px;border-radius:10px;background:#EFF6FF;color:#2563EB;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
              <ClipboardList :size="18" />
            </div>
          </div>
          <div style="margin-top:10px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span style="font-size:11px;font-weight:700;color:#D97706;background:#FFFBEB;padding:2px 6px;border-radius:6px;">
              {{ pendingTicketsCount }} Pending
            </span>
            <span style="font-size:11px;font-weight:700;color:#2563EB;background:#EFF6FF;padding:2px 6px;border-radius:6px;">
              {{ inProgressTicketsCount }} In Progress
            </span>
          </div>
        </div>

        <!-- Card 3: Devices In Workshop -->
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;box-shadow:0 1px 3px rgba(15,23,42,0.04);padding:20px;display:flex;flex-direction:column;justify-content:space-between;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
              <div style="font-size:11px;font-weight:800;color:#64748B;letter-spacing:0.07em;text-transform:uppercase;">Devices In Shop</div>
              <div style="font-size:27px;font-weight:900;color:#0F172A;margin-top:8px;letter-spacing:-0.03em;">
                {{ admin.devicesInShop }}
              </div>
            </div>
            <div style="width:36px;height:36px;border-radius:10px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
              <Smartphone :size="18" />
            </div>
          </div>
          <div style="margin-top:10px;display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:11px;color:#16A34A;font-weight:700;display:inline-flex;align-items:center;gap:4px;">
              <CheckCircle2 :size="12" /> {{ readyTicketsCount }} Ready for Pickup
            </span>
          </div>
        </div>

        <!-- Card 4: Inventory Alerts -->
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;box-shadow:0 1px 3px rgba(15,23,42,0.04);padding:20px;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;"
          @click="$router.push('/admin/store')">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
              <div style="font-size:11px;font-weight:800;color:#64748B;letter-spacing:0.07em;text-transform:uppercase;">Stock Alerts</div>
              <div :style="{fontSize:'27px',fontWeight:'900',letterSpacing:'-0.03em',marginTop:'8px',color:admin.invAlerts > 0 ? '#DC2626' : '#0F172A'}">
                {{ admin.invAlerts }}
              </div>
            </div>
            <div :style="`width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;${admin.invAlerts > 0 ? 'background:#FEF2F2;color:#DC2626;' : 'background:#F1F5F9;color:#64748B;'}`">
              <AlertTriangle :size="18" />
            </div>
          </div>
          <div style="margin-top:10px;display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:11px;color:#DC2626;font-weight:700;display:inline-flex;align-items:center;gap:4px;">
              <Package :size="12" /> {{ admin.invAlerts > 0 ? 'Action Required' : 'All Stock Healthy' }}
            </span>
            <span style="font-size:11px;color:#7C3AED;font-weight:700;display:inline-flex;align-items:center;gap:2px;">
              Manage <ArrowRight :size="10" />
            </span>
          </div>
        </div>

        <!-- Card 5: Quick Launch Panel (Dark Accent) -->
        <div style="background:#0F172A;border-radius:18px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;gap:12px;box-shadow:0 4px 20px rgba(15,23,42,0.15);">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div style="font-size:11px;font-weight:800;color:#94A3B8;letter-spacing:0.07em;text-transform:uppercase;">Quick Launch</div>
            <Sparkles :size="14" style="color:#A78BFA;" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button @click="$router.push('/admin/pos')"
              style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:9px 10px;font-size:12px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:opacity .15s;">
              <Plus :size="13" /> POS
            </button>
            <button @click="$router.push('/admin/orders')"
              style="background:#1E293B;color:#E2E8F0;border:1px solid #334155;border-radius:10px;padding:9px 10px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;">
              <ClipboardList :size="13" /> Orders
            </button>
            <button @click="$router.push('/admin/stock-purchases')"
              style="background:#1E293B;color:#E2E8F0;border:1px solid #334155;border-radius:10px;padding:9px 10px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;grid-column:span 2;">
              <ShoppingCart :size="13" /> Stock Purchases
            </button>
          </div>
        </div>

      </div>

      <!-- ── 2. Workshop Throughput & Queue Pipeline ──────────────────────── -->
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;box-shadow:0 1px 3px rgba(15,23,42,0.04);padding:20px 24px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:10px;">
          <div>
            <h2 style="margin:0;font-size:15px;font-weight:900;color:#0F172A;">Workshop Pipeline &amp; Queue Health</h2>
            <p style="margin:2px 0 0;font-size:12px;color:#64748B;">Real-time progress of customer repair tickets</p>
          </div>
          <div style="font-size:12px;font-weight:800;color:#475569;background:#F8FAFC;border:1px solid #E2E8F0;padding:4px 10px;border-radius:8px;">
            Total Managed: {{ totalManagedOrders }} Tickets
          </div>
        </div>

        <!-- 4 Step Pipeline Grid -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;">
          
          <!-- Stage 1: Pending -->
          <div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:14px;padding:14px;">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:11px;font-weight:800;color:#92400E;text-transform:uppercase;display:flex;align-items:center;gap:4px;">
                <Clock :size="12" /> Pending
              </span>
              <span style="font-size:18px;font-weight:900;color:#B45309;">{{ pendingTicketsCount }}</span>
            </div>
            <div style="font-size:11px;color:#B45309;margin-top:4px;">Awaiting inspection</div>
          </div>

          <!-- Stage 2: In Progress -->
          <div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:14px;padding:14px;">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:11px;font-weight:800;color:#1E40AF;text-transform:uppercase;display:flex;align-items:center;gap:4px;">
                <Wrench :size="12" /> In Progress
              </span>
              <span style="font-size:18px;font-weight:900;color:#1D4ED8;">{{ inProgressTicketsCount }}</span>
            </div>
            <div style="font-size:11px;color:#1E40AF;margin-top:4px;">Technicians working</div>
          </div>

          <!-- Stage 3: Ready for Pickup -->
          <div style="background:#F5F3FF;border:1px solid #DDD6FE;border-radius:14px;padding:14px;">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:11px;font-weight:800;color:#6D28D9;text-transform:uppercase;display:flex;align-items:center;gap:4px;">
                <CheckCircle2 :size="12" /> Ready
              </span>
              <span style="font-size:18px;font-weight:900;color:#7C3AED;">{{ readyTicketsCount }}</span>
            </div>
            <div style="font-size:11px;color:#6D28D9;margin-top:4px;">Customer notified</div>
          </div>

          <!-- Stage 4: Completed / Collected -->
          <div style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:14px;padding:14px;">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:11px;font-weight:800;color:#166534;text-transform:uppercase;display:flex;align-items:center;gap:4px;">
                <PackageCheck :size="12" /> Collected
              </span>
              <span style="font-size:18px;font-weight:900;color:#15803D;">{{ collectedTicketsCount }}</span>
            </div>
            <div style="font-size:11px;color:#166534;margin-top:4px;">Handed over to client</div>
          </div>

        </div>
      </div>

      <!-- ── 3. Velocity & Revenue Trend Chart ────────────────────────────── -->
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;box-shadow:0 1px 3px rgba(15,23,42,0.04);padding:22px 24px;">
        
        <!-- Header & Segmented Period Switcher -->
        <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:14px;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <h2 style="margin:0;font-size:15px;font-weight:900;color:#0F172A;">Revenue Velocity</h2>
              <span style="font-size:11px;font-weight:800;background:#F5F3FF;color:#7C3AED;padding:2px 8px;border-radius:6px;">
                {{ velocityRange }}
              </span>
            </div>
            <div style="font-size:12px;color:#64748B;margin-top:2px;">Turnover from repair services and retail product collections</div>
          </div>

          <!-- Controls: Switcher Tabs + Total -->
          <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
            
            <!-- Segmented Pill Switcher -->
            <div style="background:#F1F5F9;padding:3px;border-radius:10px;display:inline-flex;align-items:center;gap:2px;border:1px solid #E2E8F0;">
              <button
                v-for="p in velocityPeriods"
                :key="p.id"
                @click="velocityPeriod = p.id"
                :style="{
                  background: velocityPeriod === p.id ? '#7C3AED' : 'transparent',
                  color: velocityPeriod === p.id ? '#fff' : '#64748B',
                  fontWeight: velocityPeriod === p.id ? '800' : '600',
                  boxShadow: velocityPeriod === p.id ? '0 1px 3px rgba(124,58,237,0.3)' : 'none'
                }"
                style="border:none;border-radius:7px;padding:5px 10px;font-size:11px;cursor:pointer;transition:all 0.15s ease;white-space:nowrap;">
                {{ p.label }}
              </button>
            </div>

            <!-- Dynamic Period Total -->
            <div style="text-align:right;min-width:100px;">
              <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">
                {{ velocityPeriods.find(p => p.id === velocityPeriod)?.label || 'Period' }} Total
              </div>
              <div style="font-size:18px;font-weight:900;color:#7C3AED;letter-spacing:-0.02em;">
                {{ admin.money(velocityTotal) }}
              </div>
            </div>

          </div>
        </div>

        <!-- Bar Visualizer -->
        <div style="display:flex;align-items:flex-end;gap:10px;height:175px;padding-top:12px;">
          <div v-for="(val, idx) in velocityData" :key="idx"
            style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:8px;height:100%;min-width:0;">
            
            <!-- Top Short Amount -->
            <div v-if="val > 0" style="font-size:10px;font-weight:800;color:#7C3AED;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;text-align:center;">
              {{ admin.shortMoney(val) }}
            </div>
            
            <!-- Bar Pillar -->
            <div :style="{
              width:'80%',
              maxWidth:'44px',
              height: Math.max(Math.round(val / Math.max(...velocityData, 1) * 125), 8) + 'px',
              background: idx === velocityActiveIdx ? 'linear-gradient(180deg,#8B5CF6,#6D28D9)' : '#E2E8F0',
              borderRadius:'8px 8px 0 0',
              transition:'height 0.4s ease-out, background 0.3s ease',
              boxShadow: idx === velocityActiveIdx ? '0 4px 12px rgba(124,58,237,0.25)' : 'none'
            }"></div>

            <!-- Bottom Label -->
            <div :style="`font-size:11px;font-weight:${idx === velocityActiveIdx ? '800' : '600'};color:${idx === velocityActiveIdx ? '#7C3AED' : '#64748B'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;max-width:100%;`"
              :title="velocityLabels[idx]">
              {{ velocityLabels[idx] }}
            </div>
          </div>
        </div>
      </div>

      <!-- ── 4. Business Intelligence 4-Column Grid ────────────────────────── -->
      <div>
        <div style="font-size:12px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:0.07em;margin-bottom:12px;display:flex;align-items:center;gap:6px;">
          <Sparkles :size="14" style="color:#7C3AED;" />
          <span>Business Intelligence &amp; Insights</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;">

          <!-- Top Repairs -->
          <div style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;box-shadow:0 1px 3px rgba(15,23,42,0.04);padding:18px 20px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
              <div style="font-size:13px;font-weight:800;color:#0F172A;display:flex;align-items:center;gap:6px;">
                <Wrench :size="14" style="color:#7C3AED;" /> Top Repairs
              </div>
              <span style="font-size:11px;font-weight:700;color:#94A3B8;">By Volume</span>
            </div>
            <div v-if="!topRepairs.length" style="padding:20px;text-align:center;color:#94A3B8;font-size:12px;">No repair services logged yet</div>
            <div v-for="(item, idx) in topRepairs" :key="idx" style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #F8FAFC;">
              <div :style="rankChipStyle(idx)">{{ idx + 1 }}</div>
              <div style="flex:1;font-size:13px;color:#334155;font-weight:600;">{{ item.name }}</div>
              <div style="font-size:12px;font-weight:800;color:#7C3AED;background:#F5F3FF;padding:2px 8px;border-radius:6px;">{{ item.count }}x</div>
            </div>
          </div>

          <!-- Top Sellers -->
          <div style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;box-shadow:0 1px 3px rgba(15,23,42,0.04);padding:18px 20px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:6px;">
              <div style="font-size:13px;font-weight:800;color:#0F172A;display:flex;align-items:center;gap:6px;">
                <ShoppingCart :size="14" style="color:#2563EB;" /> Top Sellers
              </div>
              <div style="display:inline-flex;background:#F1F5F9;padding:2px;border-radius:7px;border:1px solid #E2E8F0;gap:2px;">
                <button
                  @click="topSellersMode = 'volume'"
                  :style="{
                    background: topSellersMode === 'volume' ? '#2563EB' : 'transparent',
                    color: topSellersMode === 'volume' ? '#fff' : '#64748B',
                    fontWeight: topSellersMode === 'volume' ? '800' : '600',
                    boxShadow: topSellersMode === 'volume' ? '0 1px 2px rgba(37,99,235,0.25)' : 'none'
                  }"
                  style="border:none;border-radius:5px;padding:3px 8px;font-size:10px;cursor:pointer;transition:all 0.15s ease;">
                  By Units
                </button>
                <button
                  @click="topSellersMode = 'revenue'"
                  :style="{
                    background: topSellersMode === 'revenue' ? '#2563EB' : 'transparent',
                    color: topSellersMode === 'revenue' ? '#fff' : '#64748B',
                    fontWeight: topSellersMode === 'revenue' ? '800' : '600',
                    boxShadow: topSellersMode === 'revenue' ? '0 1px 2px rgba(37,99,235,0.25)' : 'none'
                  }"
                  style="border:none;border-radius:5px;padding:3px 8px;font-size:10px;cursor:pointer;transition:all 0.15s ease;">
                  By Revenue
                </button>
              </div>
            </div>
            <div v-if="!topSellers.length" style="padding:20px;text-align:center;color:#94A3B8;font-size:12px;">No retail items sold yet</div>
            <div v-for="(item, idx) in topSellers" :key="idx" style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #F8FAFC;">
              <div :style="rankChipStyle(idx)">{{ idx + 1 }}</div>
              <div style="flex:1;font-size:13px;color:#334155;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" :title="item.name">{{ item.name }}</div>
              <div style="font-size:12px;font-weight:800;color:#2563EB;background:#EFF6FF;padding:2px 8px;border-radius:6px;white-space:nowrap;">{{ item.value }}</div>
            </div>
          </div>

          <!-- Low Stock · High Value -->
          <div style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;box-shadow:0 1px 3px rgba(15,23,42,0.04);padding:18px 20px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
              <div style="font-size:13px;font-weight:800;color:#0F172A;display:flex;align-items:center;gap:6px;">
                <AlertTriangle :size="14" style="color:#D97706;" /> Low Stock Watchlist
              </div>
              <span style="font-size:11px;font-weight:700;color:#94A3B8;">Priority</span>
            </div>
            <div v-if="!lowStockHighValue.length" style="padding:20px;text-align:center;color:#16A34A;font-size:12px;font-weight:700;">
              All inventory well stocked!
            </div>
            <div v-for="(item, idx) in lowStockHighValue" :key="idx" style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #F8FAFC;">
              <div :style="rankChipStyle(idx)">{{ idx + 1 }}</div>
              <div style="flex:1;min-width:0;">
                <div style="font-size:13px;color:#334155;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ item.name }}</div>
                <div style="font-size:11px;color:#94A3B8;">{{ item.model }}</div>
              </div>
              <div style="font-size:11px;font-weight:800;color:#DC2626;background:#FEF2F2;padding:2px 8px;border-radius:6px;white-space:nowrap;">
                {{ item.stock }} left
              </div>
            </div>
          </div>

          <!-- Rare / Specialized Repairs -->
          <div style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;box-shadow:0 1px 3px rgba(15,23,42,0.04);padding:18px 20px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
              <div style="font-size:13px;font-weight:800;color:#0F172A;display:flex;align-items:center;gap:6px;">
                <Target :size="14" style="color:#64748B;" /> Rare Repairs
              </div>
              <span style="font-size:11px;font-weight:700;color:#94A3B8;">Specialized</span>
            </div>
            <div v-if="!rareRepairs.length" style="padding:20px;text-align:center;color:#94A3B8;font-size:12px;">No special jobs recorded</div>
            <div v-for="(item, idx) in rareRepairs" :key="idx" style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #F8FAFC;">
              <div :style="rankChipStyle(idx)">{{ idx + 1 }}</div>
              <div style="flex:1;font-size:13px;color:#334155;font-weight:600;">{{ item.name }}</div>
              <div style="font-size:12px;font-weight:700;color:#64748B;background:#F1F5F9;padding:2px 8px;border-radius:6px;">{{ item.count }}x</div>
            </div>
          </div>

        </div>
      </div>

      <!-- ── 5. Live Activity Feed ──────────────────────────────────────────── -->
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;box-shadow:0 1px 3px rgba(15,23,42,0.04);padding:22px 24px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
          <div>
            <h2 style="margin:0;font-size:15px;font-weight:900;color:#0F172A;">Recent Workshop Activity</h2>
            <p style="margin:2px 0 0;font-size:12px;color:#64748B;">Latest incoming orders and repair jobs</p>
          </div>
          <button @click="$router.push('/admin/orders')"
            style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:700;color:#7C3AED;cursor:pointer;display:inline-flex;align-items:center;gap:4px;">
            <span>View All</span>
            <ArrowRight :size="12" />
          </button>
        </div>

        <div v-if="!admin.orders.length" style="text-align:center;padding:40px;color:#94A3B8;font-size:13px;">
          No recent activity found.
        </div>
        <div v-else style="display:flex;flex-direction:column;gap:6px;">
          <div
            v-for="order in admin.orders.slice(0, 7)"
            :key="order.id"
            @click="$router.push('/admin/orders/' + order.id)"
            style="display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 14px;border-radius:12px;border:1px solid #F1F5F9;background:#FAFAFC;cursor:pointer;transition:all .12s;"
            class="hover:bg-purple-50/40 hover:border-purple-200">
            
            <div style="display:flex;align-items:center;gap:12px;min-width:0;">
              <span style="font-family:'JetBrains Mono',monospace;color:#7C3AED;background:#F5F3FF;padding:3px 8px;border-radius:6px;font-size:12px;font-weight:700;white-space:nowrap;flex-shrink:0;">
                {{ order.id }}
              </span>
              <div style="min-width:0;">
                <div style="font-size:13px;font-weight:800;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  {{ order.customer?.name || 'Walk-in Customer' }}
                </div>
                <div style="font-size:11px;color:#64748B;display:flex;align-items:center;gap:6px;margin-top:2px;">
                  <Smartphone :size="11" />
                  <span>{{ order.device || order.items?.[0]?.device || 'General Item' }}</span>
                </div>
              </div>
            </div>

            <div style="display:flex;align-items:center;gap:12px;flex-shrink:0;">
              <div style="text-align:right;">
                <div style="font-size:13px;font-weight:800;color:#0F172A;">
                  {{ admin.money(order.total || order.subtotal || order.paid || 0) }}
                </div>
                <div style="font-size:11px;color:#94A3B8;display:flex;align-items:center;justify-content:flex-end;gap:4px;">
                  <span v-if="order.pay === 'paid'" style="color:#16A34A;font-weight:700;">Paid</span>
                  <span v-else-if="order.pay === 'part'" style="color:#D97706;font-weight:700;">Part Paid</span>
                  <span v-else-if="order.pay === 'unpaid'" style="color:#DC2626;font-weight:700;">Unpaid</span>
                  <span style="color:#CBD5E1;">·</span>
                  <span>{{ admin.timeAgo(order.date || order.created_at) }}</span>
                </div>
              </div>
              <span :style="statusBadge(order.status)">
                {{ statusLabel(order.status) }}
              </span>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import { useAdminStore } from '../../stores/adminStore'
import { computed, ref, onMounted } from 'vue'
import {
  Activity, Eye, EyeOff, TrendingUp, ClipboardList, Smartphone, AlertTriangle, Plus,
  Banknote, Calendar, RefreshCw, ShoppingCart, Sparkles, ArrowRight, CheckCircle2,
  Clock, Wrench, PackageCheck, Package, Target
} from 'lucide-vue-next'

const admin = useAdminStore()
const loading = ref(true)

const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
})

const todayFormatted = computed(() => {
  return new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
})

async function refreshData() {
  loading.value = true
  try {
    await Promise.allSettled([
      admin.fetchDashStats(),
      admin.fetchOrders({ perPage: 50, fetchStats: false }),
      admin.fetchInventory(),
      admin.fetchInvStats()
    ])
  } finally {
    loading.value = false
  }
}

onMounted(refreshData)

// ── Global Workshop Pipeline Counters (From Backend Database) ────────────────
const pendingTicketsCount = computed(() => admin.dashStats?.pendingCount ?? 0)
const inProgressTicketsCount = computed(() => admin.dashStats?.inProgressCount ?? 0)
const readyTicketsCount = computed(() => admin.dashStats?.readyCount ?? 0)
const collectedTicketsCount = computed(() => (admin.dashStats?.collectedCount ?? 0) + (admin.dashStats?.completedCount ?? 0))
const totalManagedOrders = computed(() => admin.dashStats?.total ?? 0)

// ── Revenue Velocity Multi-Period Tracking (From Database) ───────────────────
const velocityPeriod = ref('this_week')
const velocityPeriods = [
  { id: 'this_week', label: 'This Week' },
  { id: 'last_week', label: 'Last Week' },
  { id: 'this_month', label: 'This Month' },
  { id: 'this_year', label: 'This Year' },
  { id: 'all_time', label: 'All Time' },
]

const currentVelocity = computed(() => {
  return admin.dashStats?.velocity?.[velocityPeriod.value] || {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    data: admin.dashStats?.weekData || [0, 0, 0, 0, 0, 0, 0],
    total: admin.dashStats?.weekData ? admin.dashStats.weekData.reduce((s, v) => s + v, 0) : 0,
    range: 'Current Week',
    active_idx: new Date().getDay() === 0 ? 6 : new Date().getDay() - 1,
  }
})

const velocityLabels = computed(() => currentVelocity.value.labels || [])
const velocityData = computed(() => currentVelocity.value.data || [])
const velocityTotal = computed(() => currentVelocity.value.total || 0)
const velocityRange = computed(() => currentVelocity.value.range || '')
const velocityActiveIdx = computed(() => currentVelocity.value.active_idx ?? -1)

// ── Global Business Intelligence (Across Entire Database) ─────────────────────
const topRepairs = computed(() => admin.dashStats?.topRepairs || [])

const topSellersMode = ref('volume')
const topSellers = computed(() => {
  const list = (topSellersMode.value === 'revenue')
    ? (admin.dashStats?.topSellersRevenue || [])
    : (admin.dashStats?.topSellersVolume || admin.dashStats?.topSellers || [])
  return list.map(item => ({
    name: item.name || 'Product',
    value: (topSellersMode.value === 'revenue')
      ? `${admin.shortMoney(item.total_val || 0)} · ${item.qty} pcs`
      : `${item.qty} pcs · ${admin.shortMoney(item.total_val || 0)}`
  }))
})

const rareRepairs = computed(() => admin.dashStats?.rareRepairs || [])

const lowStockHighValue = computed(() => {
  if (admin.dashStats?.lowStockWatchlist?.length) {
    return admin.dashStats.lowStockWatchlist
  }
  return admin.inventory
    .filter(i => (i.stock ?? i.quantity) <= (i.min || 5))
    .sort((a, b) => (b.price ?? b.selling_price ?? 0) - (a.price ?? a.selling_price ?? 0))
    .slice(0, 4)
    .map(i => ({ name: i.name, model: i.model || i.variant || i.device_model || '', stock: i.stock ?? i.quantity }))
})

function rankChipStyle(idx) {
  const variants = [
    { background: '#7C3AED', color: '#fff' },
    { background: '#EDE9FE', color: '#6D28D9' },
    { background: '#F1F5F9', color: '#64748B' },
    { background: '#F8FAFC', color: '#94A3B8' },
  ]
  const v = variants[idx] ?? variants[3]
  return {
    width: '22px',
    height: '22px',
    borderRadius: '6px',
    fontSize: '11px',
    fontWeight: '800',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: '0',
    background: v.background,
    color: v.color,
  }
}

const STATUS_MAP = {
  pending:     { label: 'Pending',             style: 'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A;' },
  in_progress: { label: 'In Progress',         style: 'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE;' },
  ready:       { label: 'Ready for Pickup',    style: 'background:#F5F3FF;color:#6D28D9;border:1px solid #DDD6FE;' },
  completed:   { label: 'Completed',           style: 'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0;' },
  collected:   { label: 'Collected',           style: 'background:#1E293B;color:#fff;border:1px solid #334155;' },
  void:        { label: 'Void',                style: 'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;' },
}

function statusBadge(status) {
  const s = STATUS_MAP[status] ?? STATUS_MAP.pending
  return `display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:800;white-space:nowrap;flex-shrink:0;${s.style}`
}

function statusLabel(status) {
  return STATUS_MAP[status]?.label || status
}
</script>

<style scoped>
@keyframes shimmer {
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
}
.skeleton {
  background: #f6f7f8;
  background: linear-gradient(to right, #f6f7f8 8%, #edeef1 18%, #f6f7f8 33%);
  background-size: 1000px 100%;
  animation: shimmer 2s infinite linear;
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
</style>
