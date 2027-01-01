<template>
  <div style="min-height:100vh;background:#F4EFE8;font-family:'DM Sans',system-ui,sans-serif;padding-bottom:80px">

    <!-- ── CUSTOM ROLLBACK MODAL ───────────────────────────────────────────── -->
    <div v-if="rollbackModal.open && rollbackModal.batch" @click.self="closeRollbackModal"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.75);backdrop-filter:blur(6px);z-index:80;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:24px;padding:28px;width:100%;max-width:520px;box-shadow:0 24px 60px rgba(15,23,42,0.3);display:flex;flex-direction:column;gap:18px;animation:modalPop 0.18s ease-out">
        
        <!-- Warning Icon & Title -->
        <div style="display:flex;align-items:flex-start;gap:16px">
          <div style="width:48px;height:48px;border-radius:14px;background:#FEE2E2;color:#DC2626;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 12px rgba(220,38,38,0.15)">
            <RotateCcw :size="24" style="animation:spinBack 2s infinite ease-in-out" />
          </div>
          <div style="flex:1">
            <div style="font-size:18px;font-weight:900;color:#1D1419;line-height:1.2">Rollback Stock Batch?</div>
            <div style="font-size:13px;color:#766770;margin-top:4px;line-height:1.4">
              This action will reverse the purchase and safely deduct stock quantities from your live inventory.
            </div>
          </div>
          <button @click="closeRollbackModal" :disabled="rollbackModal.loading"
            style="background:#F4EFE8;border:none;color:#766770;cursor:pointer;padding:6px;border-radius:8px;display:flex">
            <X :size="16" />
          </button>
        </div>

        <!-- Batch Impact Summary Card -->
        <div style="background:#FAF7F2;border:1.5px solid #E3DAD0;border-radius:16px;padding:14px 16px;display:flex;flex-direction:column;gap:10px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.06em">Batch Target</span>
            <span style="font-size:12px;font-weight:800;color:#1D4ED8;background:#EFF6FF;padding:2px 8px;border-radius:6px">
              Batch #{{ rollbackModal.batch.id }}
            </span>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-top:4px;border-top:1px dashed #D2C5B8">
            <div>
              <div style="font-size:10px;font-weight:700;color:#766770;text-transform:uppercase">Supplier</div>
              <div style="font-size:13px;font-weight:800;color:#1D1419;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                {{ rollbackModal.batch.supplier || 'Unknown Supplier' }}
              </div>
            </div>
            <div>
              <div style="font-size:10px;font-weight:700;color:#766770;text-transform:uppercase">Purchase Date</div>
              <div style="font-size:13px;font-weight:800;color:#1D1419;margin-top:2px">
                {{ rollbackModal.batch.date }}
              </div>
            </div>
            <div>
              <div style="font-size:10px;font-weight:700;color:#766770;text-transform:uppercase">Stock Deductions</div>
              <div style="font-size:13px;font-weight:800;color:#DC2626;margin-top:2px">
                -{{ rollbackTotalUnits }} units ({{ rollbackModal.batch.items?.length || 0 }} SKUs)
              </div>
            </div>
            <div>
              <div style="font-size:10px;font-weight:700;color:#766770;text-transform:uppercase">Purchase Outlay</div>
              <div style="font-size:13px;font-weight:800;color:#1D1419;margin-top:2px">
                {{ admin.money(rollbackModal.batch.totalCost) }}
              </div>
            </div>
          </div>
        </div>

        <!-- Safety Notice Alert -->
        <div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:10px 14px;display:flex;align-items:flex-start;gap:10px">
          <AlertTriangle :size="16" style="color:#D97706;flex-shrink:0;margin-top:2px" />
          <div style="font-size:12px;color:#92400E;line-height:1.4">
            <strong>Safe Deduction:</strong> Quantities will be deducted from your inventory. If any items have already been sold, their stock will be safely capped at 0.
          </div>
        </div>

        <!-- Action Buttons -->
        <div style="display:flex;gap:10px;margin-top:4px">
          <button @click="closeRollbackModal" :disabled="rollbackModal.loading"
            style="flex:1;background:#F4EFE8;color:#374151;border:1px solid #D2C5B8;border-radius:12px;padding:11px 16px;font-size:13px;font-weight:700;cursor:pointer">
            Cancel, Keep Batch
          </button>
          <button @click="confirmRollback" :disabled="rollbackModal.loading"
            :style="{ background:'#DC2626', color:'#fff', border:'none', borderRadius:'12px', padding:'11px 20px', fontSize:'13px', fontWeight:'800', cursor: rollbackModal.loading ? 'not-allowed' : 'pointer', opacity: rollbackModal.loading ? 0.7 : 1, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', flex: 1.2 }">
            <LoaderCircle v-if="rollbackModal.loading" :size="16" class="animate-spin" />
            <RotateCcw v-else :size="16" />
            <span>{{ rollbackModal.loading ? 'Rolling back...' : 'Yes, Rollback Batch' }}</span>
          </button>
        </div>

      </div>
    </div>

    <!-- ── BATCH IMPORT 0-100% PROGRESS OVERLAY ──────────────────────────── -->
    <div v-if="importProgress.active"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.78);backdrop-filter:blur(8px);z-index:95;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:24px;padding:32px 28px;width:100%;max-width:440px;box-shadow:0 24px 64px rgba(15,23,42,0.35);display:flex;flex-direction:column;align-items:center;text-align:center;gap:18px;animation:modalPop 0.18s ease-out">

        <!-- Circular Progress Ring -->
        <div style="position:relative;width:116px;height:116px;display:flex;align-items:center;justify-content:center">
          <svg width="116" height="116" viewBox="0 0 116 116" style="transform:rotate(-90deg)">
            <circle cx="58" cy="58" r="50" fill="none" stroke="#F4EFE8" stroke-width="10" />
            <circle cx="58" cy="58" r="50" fill="none"
              :stroke="importProgress.done ? '#16A34A' : (importProgress.mode === 'rollback' ? '#DC2626' : '#7A1E4E')"
              stroke-width="10"
              stroke-linecap="round"
              :stroke-dasharray="314.16"
              :stroke-dashoffset="314.16 * (1 - importProgress.displayPct / 100)"
              style="transition:stroke-dashoffset 0.18s ease-out, stroke 0.25s ease" />
          </svg>
          <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">
            <CheckCircle2 v-if="importProgress.done" :size="32" style="color:#16A34A" />
            <span v-else style="font-size:26px;font-weight:900;color:#1D1419;letter-spacing:-0.03em;font-variant-numeric:tabular-nums">
              {{ importProgress.displayPct }}%
            </span>
          </div>
        </div>

        <div>
          <div style="font-size:17px;font-weight:900;color:#1D1419">
            {{ importProgress.done ? (importProgress.mode === 'rollback' ? 'Batch Rollback Complete!' : 'Batch Import Complete!') : (importProgress.mode === 'rollback' ? 'Rolling Back Stock Batch…' : 'Importing Stock Batch…') }}
          </div>
          <div style="font-size:12.5px;color:#766770;margin-top:4px;font-weight:500">
            {{ importProgress.stage }}
          </div>
        </div>

        <!-- Linear Animated Bar -->
        <div style="width:100%;display:flex;flex-direction:column;gap:8px">
          <div style="width:100%;height:10px;background:#F4EFE8;border-radius:999px;overflow:hidden">
            <div class="progress-shimmer"
              :style="{
                width: importProgress.displayPct + '%',
                height: '100%',
                borderRadius: '999px',
                background: importProgress.done
                  ? 'linear-gradient(90deg,#16A34A,#22C55E)'
                  : (importProgress.mode === 'rollback'
                    ? 'linear-gradient(90deg,#DC2626,#EF4444,#B91C1C)'
                    : 'linear-gradient(90deg,#7A1E4E,#7A1E4E,#63173F)'),
                transition: 'width 0.18s ease-out, background 0.25s ease',
              }">
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;font-weight:700;color:#766770;font-variant-numeric:tabular-nums">
            <span>{{ importProgress.processed }} / {{ importProgress.total }} items</span>
            <span :style="{ color: importProgress.done ? '#16A34A' : (importProgress.mode === 'rollback' ? '#DC2626' : '#7A1E4E') }">{{ importProgress.displayPct }}%</span>
          </div>
        </div>

      </div>
    </div>

    <!-- ── BATCH IMPORT MODAL ──────────────────────────────────────────────── -->
    <div v-if="batchOpen" @click.self="closeBatch" role="dialog" aria-modal="true" aria-label="Import Stock Batch"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.7);backdrop-filter:blur(4px);z-index:50;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:20px;padding:0 26px;width:100%;max-width:1150px;box-shadow:0 16px 48px rgba(15,23,42,0.25);max-height:92vh;overflow-y:auto;display:flex;flex-direction:column;gap:18px">

        <!-- Sticky Modal header -->
        <div style="position:sticky;top:0;background:#fff;z-index:12;padding:22px 0 14px;display:flex;align-items:flex-start;justify-content:space-between;border-bottom:1px solid #F4EFE8">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span style="font-size:18px;font-weight:900;color:#1D1419">Import Stock Batch</span>
              <span v-if="importStep === 2" style="background:#F7EAF0;color:#63173F;font-size:11px;font-weight:800;padding:3px 8px;border-radius:12px">
                Step 2: Match &amp; Conflict Resolution
              </span>
              <span v-else style="background:#F4EFE8;color:#4A3D44;font-size:11px;font-weight:800;padding:3px 8px;border-radius:12px">
                Step 1: Upload &amp; Configure
              </span>
            </div>
            <div style="font-size:12px;color:#766770;margin-top:4px">
              {{ importStep === 1 ? 'Upload supplier spreadsheet (PI/Excel/CSV) or enter rows manually' : 'Review matched existing stock, resolve potential duplicate conflicts, and verify retail prices' }}
            </div>
          </div>
          <button @click="closeBatch" aria-label="Close modal" style="background:#F4EFE8;border:none;color:#766770;cursor:pointer;padding:7px;border-radius:8px;display:flex;flex-shrink:0"><X :size="16" /></button>
        </div>

        <!-- ══════════════════════════════════════════════════════════════════ -->
        <!-- STEP 1: UPLOAD & CONFIGURATION                                     -->
        <!-- ══════════════════════════════════════════════════════════════════ -->
        <div v-if="importStep === 1" style="display:flex;flex-direction:column;gap:16px">

          <!-- Auto-Detected Currency Banner -->
          <div v-if="autoDetectedTag && batchCurrency !== 'NGN'"
            style="background:linear-gradient(135deg, #F7EAF0 0%, #F7EAF0 100%);border:1.5px solid #E5CAD8;border-radius:14px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;box-shadow:0 2px 10px rgba(122,30,78,0.08);animation:modalPop 0.2s ease-out">
            <div style="display:flex;align-items:center;gap:12px">
              <div style="width:36px;height:36px;border-radius:10px;background:#7A1E4E;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;flex-shrink:0;box-shadow:0 2px 8px rgba(122,30,78,0.25)">
                {{ batchCurrency === 'USD' ? '$' : batchCurrency === 'RMB' ? '¥' : batchCurrency === 'EUR' ? '€' : '£' }}
              </div>
              <div>
                <div style="font-size:13px;font-weight:800;color:#3A0C24;display:flex;align-items:center;gap:8px">
                  <span>Auto-Detected Currency: {{ batchCurrency }}</span>
                  <span style="font-size:10px;background:#7A1E4E;color:#fff;padding:2px 8px;border-radius:999px;font-weight:800;letter-spacing:0.04em">LIVE FX ACTIVE</span>
                </div>
                <div style="font-size:12px;color:#63173F;margin-top:2px">
                  Real-time rate applied: <strong>1 {{ batchCurrency }} = ₦{{ Number(batchExchangeRate).toLocaleString() }}</strong>. All spreadsheet unit prices converted directly to Naira cost.
                </div>
              </div>
            </div>
            <button @click="batchCurrency = 'NGN'; batchExchangeRate = 1; autoDetectedTag = false"
              style="background:#fff;border:1px solid #E5CAD8;border-radius:8px;padding:6px 12px;font-size:11px;font-weight:700;color:#63173F;cursor:pointer;flex-shrink:0;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.12s">
              Keep in Naira (₦)
            </button>
          </div>

          <!-- Batch Metadata & Currency Settings Grid -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;align-items:start;background:#FAF7F2;border:1px solid #E3DAD0;border-radius:16px;padding:16px">
            <div>
              <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">Supplier Name *</label>
              <input v-model="batchSupplier" placeholder="e.g. Slot, Computer Village"
                style="width:100%;border:1px solid #D2C5B8;border-radius:10px;padding:9px 12px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box;background:#fff" />
            </div>

            <div>
              <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">Purchase Date</label>
              <input v-model="batchDate" type="date"
                style="width:100%;border:1px solid #D2C5B8;border-radius:10px;padding:9px 12px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box;background:#fff" />
            </div>

            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;gap:6px">
                <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;white-space:nowrap">Invoice Currency</label>
                <span v-if="autoDetectedTag" style="font-size:10px;font-weight:800;color:#7A1E4E;background:#F7EAF0;padding:2px 7px;border-radius:6px;display:inline-flex;align-items:center;gap:3px;white-space:nowrap">
                  <Zap :size="10" /> Auto
                </span>
              </div>
              <select v-model="batchCurrency" @change="onCurrencyChange"
                style="width:100%;border:1px solid #D2C5B8;border-radius:10px;padding:9px 12px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box;background:#fff">
                <option value="NGN">Naira (₦) — Local</option>
                <option value="USD">USD ($) — Overseas</option>
                <option value="RMB">RMB (¥) — China</option>
                <option value="EUR">EUR (€) — Europe</option>
                <option value="GBP">GBP (£) — UK</option>
              </select>
            </div>

            <div v-if="batchCurrency !== 'NGN'">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px">
                <label style="font-size:11px;font-weight:700;color:#7A1E4E;text-transform:uppercase;letter-spacing:0.07em">
                  Exchange Rate (₦ per {{ currencySymbol }}) *
                </label>
                <button @click="fetchLiveExchangeRates(batchCurrency)" :disabled="liveRatesLoading"
                  style="background:none;border:none;color:#7A1E4E;font-size:11px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:3px;padding:0">
                  <RefreshCw :size="10" :class="liveRatesLoading ? 'animate-spin' : ''" />
                  <span>{{ liveRatesLoading ? 'Fetching...' : 'Fetch Live' }}</span>
                </button>
              </div>
              <div style="position:relative">
                <input v-model.number="batchExchangeRate" type="number" step="0.1" min="1" placeholder="e.g. 1500"
                  style="width:100%;border:1.5px solid #7A1E4E;border-radius:10px;padding:9px 12px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box;background:#fff;font-weight:700" />
                
                <!-- Live Rate Indicator Badge -->
                <div v-if="liveRates[batchCurrency]"
                  style="margin-top:5px;background:#F0FDF4;border:1px solid #BBF7D0;border-radius:8px;padding:4px 8px;display:flex;align-items:center;justify-content:space-between">
                  <div style="font-size:10px;color:#166534;font-weight:700;display:flex;align-items:center;gap:5px">
                    <span class="live-dot" style="width:7px;height:7px;border-radius:50%;background:#16A34A;display:inline-block"></span>
                    <span>Real-time: ₦{{ liveRates[batchCurrency]?.toLocaleString() }} / {{ currencySymbol }}</span>
                  </div>
                  <button v-if="batchExchangeRate !== liveRates[batchCurrency]"
                    @click="batchExchangeRate = liveRates[batchCurrency]"
                    style="background:none;border:none;color:#15803D;font-size:10px;font-weight:800;cursor:pointer;text-decoration:underline;padding:0">
                    Use Live
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">Target Retail Markup</label>
              <div style="display:flex;align-items:center;gap:6px">
                <input v-model.number="batchMarkupPct" type="number" min="0" max="500" placeholder="50"
                  style="width:70px;border:1px solid #D2C5B8;border-radius:10px;padding:9px 10px;font-size:13px;color:#1D1419;outline:none;box-sizing:border-box;background:#fff;text-align:center" />
                <span style="font-size:12px;font-weight:700;color:#766770">% markup for new items</span>
              </div>
            </div>
          </div>

          <!-- Options Toggles -->
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;background:#F7EAF0;border:1px solid #E5CAD8;border-radius:12px;padding:10px 16px">
            <label style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;color:#4D1131;cursor:pointer">
              <input type="checkbox" v-model="splitVariantsToggle" style="accent-color:#7A1E4E;width:15px;height:15px;cursor:pointer" />
              <span>Split multi-color breakdown notes into distinct color items (e.g. 'Blue 5', 'Black 5')</span>
            </label>
            <div style="font-size:11px;color:#63173F;font-weight:600">
              Auto-expands shorthand models (e.g. 12PM → iPhone 12 Pro Max) &amp; cascades grouped headers
            </div>
          </div>

          <!-- Excel / CSV Drop Zone -->
          <div
            @dragover.prevent="dragging = true"
            @dragleave="dragging = false"
            @drop.prevent="onFileDrop"
            :style="`border:2px dashed ${dragging ? '#7A1E4E' : '#D2C5B8'};border-radius:16px;padding:20px;display:flex;align-items:center;gap:16px;cursor:pointer;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.15s;background:${dragging ? '#F7EAF0' : '#FAFAFA'}`"
            @click="fileInput.click()">
            <div style="width:48px;height:48px;border-radius:12px;background:#F7EAF0;color:#7A1E4E;display:flex;align-items:center;justify-content:center;flex-shrink:0">
              <FileSpreadsheet :size="24" />
            </div>
            <div style="flex:1;min-width:0">
              <div style="font-size:14px;font-weight:800;color:#1D1419">Drop your supplier Excel or CSV file here</div>
              <div style="font-size:12px;color:#766770;margin-top:2px">
                Directly supports overseas PI format (<code style="background:#E3DAD0;padding:1px 4px;border-radius:4px">format.xlsx</code>), standard sheets, or custom columns.
              </div>
            </div>
            <button style="background:#7A1E4E;color:#fff;border:none;border-radius:10px;padding:8px 16px;font-size:12px;font-weight:700;cursor:pointer;flex-shrink:0">Browse Files</button>
            <input ref="fileInput" type="file" accept=".xlsx,.xls,.csv" style="display:none" @change="onFileChange" />
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="font-size:12px;color:#766770">Or select from existing shop inventory:</span>
            <button @click="downloadTemplate" style="background:none;border:none;color:#7A1E4E;font-size:12px;font-weight:700;cursor:pointer;text-decoration:underline;padding:0">
              Download Sample Excel Template
            </button>
          </div>

          <!-- ── PICK FROM INVENTORY ──────────────────────────────────────────── -->
          <div style="background:#FAF7F2;border:1px solid #E3DAD0;border-radius:14px;padding:14px">
            <!-- Search -->
            <div style="position:relative;margin-bottom:10px">
              <Search style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#766770" :size="13" />
              <input v-model="invSearch" placeholder="Search catalog to manually add item to batch..."
                style="width:100%;padding:8px 12px 8px 32px;border:1px solid #D2C5B8;border-radius:9px;font-size:12px;color:#1D1419;outline:none;background:#fff;box-sizing:border-box" />
            </div>
            <!-- Item grid -->
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;max-height:160px;overflow-y:auto">
              <div v-if="!filteredInvItems.length" style="grid-column:1/-1;text-align:center;color:#766770;font-size:12px;padding:12px">
                No inventory items found
              </div>
              <button v-for="item in filteredInvItems" :key="item.id"
                @click="addFromInventory(item)"
                style="background:#fff;border:1px solid #E3DAD0;border-radius:10px;padding:8px 10px;text-align:left;cursor:pointer;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.12s;display:flex;flex-direction:column;gap:2px"
                @mouseenter="e => { e.currentTarget.style.borderColor='#7A1E4E'; e.currentTarget.style.background='#F7EAF0' }"
                @mouseleave="e => { e.currentTarget.style.borderColor='#E3DAD0'; e.currentTarget.style.background='#fff' }">
                <div style="font-size:12px;font-weight:700;color:#1D1419;display:flex;align-items:center;gap:5px">
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ item.name }}</span>
                  <span :style="(item.quantity??0)===0?'color:#DC2626':(item.quantity??0)<=(item.low_stock_threshold??2)?'color:#B45309':'color:#16A34A'"
                    style="font-size:10px;font-weight:800;margin-left:auto;flex-shrink:0">{{ item.quantity ?? 0 }} in stock</span>
                </div>
                <div style="font-size:11px;color:#766770;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                  {{ item.model || '' }}{{ item.variant ? ' · ' + item.variant : '' }}
                </div>
                <div style="display:flex;align-items:center;gap:6px;margin-top:2px">
                  <span style="font-size:10px;background:#F4EFE8;color:#4A3D44;padding:1px 6px;border-radius:4px;font-weight:600">{{ item.category || 'General' }}</span>
                  <span style="font-size:10px;color:#766770">Cost: {{ admin.money(item.cost_price) }}</span>
                </div>
              </button>
            </div>
          </div>

          <!-- Group View vs Raw Rows View Switcher -->
          <div v-if="productGroups.length > 0" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;background:#FAF7F2;border:1px solid #E3DAD0;border-radius:12px;padding:8px 12px">
            <div style="display:flex;gap:6px">
              <button @click="rebuildProductGroupsFromRows(batchRows); activeGroupTab = 'groups'"
                :style="activeGroupTab === 'groups' ? 'background:#7A1E4E;color:#fff;font-weight:800;border:none;' : 'background:#fff;color:#4A3D44;border:1px solid #D2C5B8;'"
                style="padding:6px 14px;border-radius:8px;font-size:12px;cursor:pointer;display:flex;align-items:center;gap:6px">
                <Target :size="14" /> Group Name Resolver ({{ productGroups.length }} Product Titles)
              </button>
              <button @click="activeGroupTab = 'raw'"
                :style="activeGroupTab === 'raw' ? 'background:#7A1E4E;color:#fff;font-weight:800;border:none;' : 'background:#fff;color:#4A3D44;border:1px solid #D2C5B8;'"
                style="padding:6px 14px;border-radius:8px;font-size:12px;cursor:pointer;display:flex;align-items:center;gap:6px">
                <List :size="14" /> Raw Rows Table ({{ batchRows.length }} Items)
              </button>
            </div>
            <div style="font-size:12px;color:#766770">
              <template v-if="activeGroupTab === 'groups'">
                Resolve the <strong>{{ productGroups.length }} unique product names</strong> below to automatically match all <strong>{{ batchRows.length }} models &amp; variants</strong>!
              </template>
              <template v-else>
                Edit individual rows, models, quantities, and unit costs below.
              </template>
            </div>
          </div>

          <!-- ════════════════════════════════════════════════════════════════ -->
          <!-- DISTINCT PRODUCT GROUP RESOLUTION CARDS                          -->
          <!-- ════════════════════════════════════════════════════════════════ -->
          <div v-if="activeGroupTab === 'groups' && productGroups.length > 0" style="display:flex;flex-direction:column;gap:16px">
            <div v-for="(grp, gi) in productGroups" :key="grp.id"
              style="background:#fff;border:1px solid #E3DAD0;border-radius:18px;padding:20px;box-shadow:0 4px 20px -4px rgba(15,23,42,0.06);transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.2s"
              :style="grp.nameChoice === 'existing' ? 'border-left:6px solid #16A34A;' : grp.nameChoice === 'cleaned' ? 'border-left:6px solid #7A1E4E;' : 'border-left:6px solid #2563EB;'">
              
              <!-- Card Header -->
              <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px">
                <div>
                  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                    <span style="background:#F7EAF0;color:#63173F;font-size:11px;font-weight:800;padding:3px 10px;border-radius:8px;letter-spacing:0.04em">
                      PRODUCT #{{ gi + 1 }}
                    </span>
                    <span style="font-size:16px;font-weight:900;color:#1D1419;letter-spacing:-0.01em">
                      {{ grp.cleanName }}
                    </span>
                  </div>
                  <div style="font-size:12px;color:#766770;margin-top:5px;display:flex;align-items:center;gap:8px">
                    <span style="background:#F4EFE8;color:#4A3D44;padding:2px 8px;border-radius:6px;font-weight:700">
                      {{ grp.items.length }} Models Included
                    </span>
                    <span style="color:#766770">·</span>
                    <span style="font-weight:700;color:#1D1419">
                      {{ grp.items.reduce((s, i) => s + (Number(i.quantity)||0), 0) }} Total Batch Units
                    </span>
                  </div>
                </div>

                <!-- Category & Markup controls -->
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                  <div style="display:flex;align-items:center;gap:6px;background:#FAF7F2;border:1px solid #D2C5B8;border-radius:10px;padding:4px 10px">
                    <span style="font-size:11px;color:#766770;font-weight:800;text-transform:uppercase">Category:</span>
                    <select v-model="grp.category"
                      style="font-size:12px;border:none;outline:none;background:transparent;font-weight:700;color:#1D1419;cursor:pointer">
                      <option v-for="c in dynamicCategories" :key="c" :value="c">{{ c }}</option>
                    </select>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;background:#FAF7F2;border:1px solid #D2C5B8;border-radius:10px;padding:4px 10px">
                    <span style="font-size:11px;color:#766770;font-weight:800;text-transform:uppercase">Markup:</span>
                    <input v-model.number="grp.markupPct" type="number" min="0" max="500"
                      style="width:45px;border:none;outline:none;background:#fff;border-radius:6px;padding:2px 4px;font-size:12px;text-align:center;font-weight:800;color:#7A1E4E;box-shadow:inset 0 1px 2px rgba(0,0,0,0.06)" />
                    <span style="font-size:11px;color:#766770;font-weight:700">%</span>
                  </div>
                </div>
              </div>

              <!-- 3-Choice Product Name Resolver Box -->
              <div style="background:#FAF7F2;border:1px solid #E3DAD0;border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:12px">
                <div style="font-size:11px;font-weight:800;color:#4A3D44;text-transform:uppercase;letter-spacing:0.07em">
                  Standardized Catalog Title For This Series:
                </div>

                <!-- Option A: Link & Migrate Existing Store Title -->
                <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;padding:12px 14px;border-radius:12px;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.15s"
                  :style="grp.nameChoice === 'existing' ? 'background:#F0FDF4;border:1.5px solid #86EFAC;box-shadow:0 2px 6px rgba(22,163,74,0.08);' : 'background:#fff;border:1px solid #E3DAD0;'">
                  <input type="radio" :name="'grp_choice_' + grp.id" value="existing" v-model="grp.nameChoice" style="accent-color:#16A34A;margin-top:3px;width:16px;height:16px" />
                  <div style="flex:1">
                    <div style="font-size:13px;font-weight:800;color:#166534;display:flex;align-items:center;gap:8px">
                      <span style="display:inline-flex;align-items:center;gap:6px"><CheckCircle2 :size="14" style="color:#16A34A" /> Link to Existing Store Title</span>
                      <span v-if="grp.selectedExistingName" style="font-size:10px;background:#DCFCE7;color:#15803D;padding:2px 8px;border-radius:6px;font-weight:800">Auto-Matched</span>
                    </div>
                    <div style="font-size:11px;color:#766770;margin-top:2px">
                      Link all models in this series with an existing store product family (e.g. <em>Casing</em> or <em>Housing</em>).
                    </div>
                    <div v-if="grp.nameChoice === 'existing'" style="margin-top:10px;display:flex;flex-direction:column;gap:10px">
                      <div>
                        <div style="font-size:11px;font-weight:800;color:#166534;margin-bottom:4px">
                          1. Select Current Title in Store Catalog:
                        </div>
                        <select v-model="grp.selectedExistingName"
                          style="width:100%;max-width:480px;border:1.5px solid #86EFAC;border-radius:10px;padding:8px 12px;font-size:13px;background:#fff;font-weight:800;color:#1D1419;outline:none;box-shadow:0 1px 3px rgba(0,0,0,0.04)">
                          <option value="" disabled>Select Existing Store Title under {{ grp.category || 'this category' }}...</option>
                          <option v-for="name in getStoreProductNamesForCategory(grp.category, grp.selectedExistingName)" :key="name" :value="name">{{ name }}</option>
                        </select>
                      </div>

                      <!-- Migration Sub-Card -->
                      <div style="background:#fff;border:1.5px dashed #86EFAC;border-radius:12px;padding:12px 14px">
                        <label style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;color:#15803D;cursor:pointer">
                          <input type="checkbox" v-model="grp.renameExisting" style="accent-color:#16A34A;width:16px;height:16px" />
                          <span>Rename & Migrate "{{ grp.selectedExistingName || 'Current Store Item' }}" in store database to a new title</span>
                        </label>

                        <div v-if="grp.renameExisting" style="margin-top:10px;padding-top:10px;border-top:1px solid #DCFCE7;display:flex;flex-direction:column;gap:8px">
                          <div style="font-size:11px;font-weight:800;color:#166534">Choose New Name to Replace "{{ grp.selectedExistingName || 'old title' }}":</div>
                          
                          <!-- Radio 1: Cleaned Invoice Name -->
                          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:12px;font-weight:700;color:#334155">
                            <input type="radio" :name="'migrate_target_' + grp.id" value="cleaned" v-model="grp.migrationTargetChoice" style="accent-color:#16A34A" />
                            <span>Use Invoice Title: <strong style="color:#7A1E4E">"{{ grp.cleanName }}"</strong></span>
                          </label>

                          <!-- Radio 2: Custom Title -->
                          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:12px;font-weight:700;color:#334155">
                            <input type="radio" :name="'migrate_target_' + grp.id" value="custom" v-model="grp.migrationTargetChoice" style="accent-color:#16A34A" />
                            <span>Type Custom Title:</span>
                          </label>
                          <div v-if="grp.migrationTargetChoice === 'custom'" style="margin-left:22px">
                            <input v-model="grp.customName" :placeholder="grp.cleanName"
                              style="width:100%;max-width:420px;border:1.5px solid #86EFAC;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:800;color:#1D1419;outline:none" />
                          </div>

                          <!-- Live Visual Migration Banner -->
                          <div style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:8px;padding:8px 12px;font-size:12px;font-weight:800;color:#15803D;display:flex;align-items:center;gap:8px;margin-top:4px">
                            <span style="display:inline-flex;align-items:center;gap:4px"><ArrowRightLeft :size="13" /> Catalog Migration:</span>
                            <span style="background:#FEF2F2;color:#991B1B;padding:2px 8px;border-radius:6px;text-decoration:line-through">{{ grp.selectedExistingName || 'Old Name' }}</span>
                            <ArrowRight :size="12" />
                            <span style="background:#DCFCE7;color:#166534;padding:2px 8px;border-radius:6px">{{ getGroupTargetName(grp) }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </label>

                <!-- Option B: Use Cleaned Invoice Title -->
                <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;padding:10px 12px;border-radius:12px;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.15s"
                  :style="grp.nameChoice === 'cleaned' ? 'background:#F7EAF0;border:1.5px solid #E5CAD8;box-shadow:0 2px 6px rgba(122,30,78,0.08);' : 'background:#fff;border:1px solid #E3DAD0;'">
                  <input type="radio" :name="'grp_choice_' + grp.id" value="cleaned" v-model="grp.nameChoice" style="accent-color:#7A1E4E;margin-top:3px;width:16px;height:16px" />
                  <div style="flex:1">
                    <div style="font-size:13px;font-weight:800;color:#63173F;display:flex;align-items:center;gap:6px">
                      <Sparkles :size="14" style="color:#7A1E4E" /> Use Cleaned Invoice Title
                    </div>
                    <div style="font-size:12px;font-weight:800;color:#334155;margin-top:4px;background:#fff;border:1px solid #E5CAD8;border-radius:8px;padding:5px 10px;display:inline-block">
                      "{{ grp.cleanName }}"
                    </div>
                  </div>
                </label>

                <!-- Option C: Custom Title -->
                <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;padding:10px 12px;border-radius:12px;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.15s"
                  :style="grp.nameChoice === 'custom' ? 'background:#EFF6FF;border:1.5px solid #93C5FD;box-shadow:0 2px 6px rgba(37,99,235,0.08);' : 'background:#fff;border:1px solid #E3DAD0;'">
                  <input type="radio" :name="'grp_choice_' + grp.id" value="custom" v-model="grp.nameChoice" style="accent-color:#2563EB;margin-top:3px;width:16px;height:16px" />
                  <div style="flex:1">
                    <div style="font-size:13px;font-weight:800;color:#1D4ED8;display:flex;align-items:center;gap:6px">
                      <Pencil :size="14" style="color:#2563EB" /> Custom Product Title
                    </div>
                    <div v-if="grp.nameChoice === 'custom'" style="margin-top:8px">
                      <input v-model="grp.customName" :placeholder="grp.cleanName"
                        style="width:100%;max-width:440px;border:1.5px solid #93C5FD;border-radius:10px;padding:8px 12px;font-size:13px;background:#fff;font-weight:800;color:#1D1419;outline:none;box-shadow:0 1px 3px rgba(0,0,0,0.04)" />
                    </div>
                  </div>
                </label>

              </div>

              <!-- Collapsible child models preview table -->
              <div style="margin-top:12px">
                <button @click="grp.expanded = !grp.expanded"
                  style="background:#F4EFE8;border:1px solid #D2C5B8;border-radius:8px;color:#4A3D44;font-size:11px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:5px 12px;transition:background-color 0.15s,border-color 0.15s,color 0.15s,opacity 0.15s 0.12s">
                  <ChevronDown :size="13" :style="grp.expanded ? 'transform:rotate(180deg)' : ''" style="transition:transform 0.15s" />
                  <span>{{ grp.expanded ? 'Hide' : 'Inspect' }} all {{ grp.items.length }} child models in this series</span>
                </button>

                <div v-if="grp.expanded" style="margin-top:10px;border:1px solid #E3DAD0;border-radius:12px;overflow:hidden;background:#fff">
                  <table style="width:100%;border-collapse:collapse">
                    <thead>
                      <tr style="background:#FAF7F2;border-bottom:1px solid #E3DAD0">
                        <th style="padding:8px 14px;text-align:left;font-size:10px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.05em">Device Model</th>
                        <th style="padding:8px 14px;text-align:left;font-size:10px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.05em">Color / Variant</th>
                        <th style="padding:8px 14px;text-align:center;font-size:10px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.05em;width:80px">Quantity</th>
                        <th style="padding:8px 14px;text-align:right;font-size:10px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.05em;width:120px">Supplier Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(it, ii) in grp.items" :key="ii" style="border-top:1px solid #F4EFE8" class="hover:bg-slate-50">
                        <td style="padding:8px 14px;font-size:12px;font-weight:800;color:#1D1419">{{ it.model || '—' }}</td>
                        <td style="padding:8px 14px;font-size:12px;color:#766770">
                          <span v-if="it.variant" style="background:#F4EFE8;color:#334155;padding:2px 8px;border-radius:6px;font-weight:700">{{ it.variant }}</span>
                          <span v-else>—</span>
                        </td>
                        <td style="padding:8px 14px;text-align:center">
                          <span style="background:#F7EAF0;color:#63173F;padding:2px 8px;border-radius:6px;font-size:11px;font-weight:800">{{ it.quantity }}</span>
                        </td>
                        <td style="padding:8px 14px;text-align:right;font-size:12px;font-weight:800;color:#DC2626">
                          {{ batchCurrency === 'USD' ? '$' : batchCurrency === 'RMB' ? '¥' : '₦' }}{{ it.cost_price }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>

          <!-- Staged Rows Raw Table -->
          <div v-else-if="activeGroupTab === 'raw' || !productGroups.length" style="overflow-x:auto;border:1px solid #E3DAD0;border-radius:14px;box-shadow:0 2px 10px rgba(0,0,0,0.02)">
            <table style="width:100%;border-collapse:collapse;min-width:900px">
              <thead>
                <tr style="background:#FAF7F2;border-bottom:1.5px solid #E3DAD0">
                  <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Item Name *</th>
                  <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Model</th>
                  <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Variant / Color</th>
                  <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Category</th>
                  <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Subcategory</th>
                  <th style="padding:10px 14px;text-align:center;font-size:10px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.07em;width:80px">Qty *</th>
                  <th style="padding:10px 14px;text-align:right;font-size:10px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.07em;width:140px">
                    Cost ({{ batchCurrency === 'USD' ? '$' : batchCurrency === 'RMB' ? '¥' : '₦' }}) *
                  </th>
                  <th style="padding:10px 14px;text-align:right;font-size:10px;font-weight:800;color:#766770;text-transform:uppercase;letter-spacing:0.07em;width:140px">
                    Converted (₦)
                  </th>
                  <th style="padding:10px 14px;width:40px"></th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!batchRows.length">
                  <td colspan="9" style="padding:36px;text-align:center;color:#766770;font-size:13px">
                    Upload an Excel/CSV spreadsheet above or pick items manually to populate the batch.
                  </td>
                </tr>
                <tr v-for="(row, i) in batchRows" :key="i" style="border-top:1px solid #F4EFE8" class="hover:bg-slate-50">
                  <td style="padding:7px 10px">
                    <input v-model="row.name" placeholder="OLED Screen"
                      style="width:100%;border:1px solid #D2C5B8;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;color:#1D1419;outline:none;box-sizing:border-box;background:#fff" />
                  </td>
                  <td style="padding:7px 10px">
                    <input v-model="row.model" placeholder="iPhone 14 Pro"
                      style="width:100%;border:1px solid #D2C5B8;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;color:#1D1419;outline:none;box-sizing:border-box;background:#fff" />
                  </td>
                  <td style="padding:7px 10px">
                    <input v-model="row.variant" placeholder="Black…"
                      style="width:100%;border:1px solid #D2C5B8;border-radius:8px;padding:6px 10px;font-size:12px;color:#1D1419;outline:none;box-sizing:border-box;background:#fff" />
                  </td>
                  <td style="padding:7px 10px">
                    <select v-model="row.category"
                      style="width:100%;border:1px solid #D2C5B8;border-radius:8px;padding:6px 8px;font-size:12px;font-weight:700;color:#1D1419;outline:none;background:#fff">
                      <option value="General">General</option>
                      <option v-for="c in dynamicCategories.filter(x => String(x).toLowerCase() !== 'general')" :key="c" :value="c">{{ c }}</option>
                    </select>
                  </td>
                  <td style="padding:7px 10px">
                    <input v-model="row.subcategory" placeholder="Optional…"
                      style="width:100%;border:1px solid #D2C5B8;border-radius:8px;padding:6px 10px;font-size:12px;color:#1D1419;outline:none;box-sizing:border-box;background:#fff" />
                  </td>
                  <td style="padding:7px 10px">
                    <input v-model.number="row.quantity" type="number" min="1"
                      style="width:100%;border:1px solid #D2C5B8;border-radius:8px;padding:6px 8px;font-size:12px;font-weight:800;color:#1D1419;outline:none;text-align:center;box-sizing:border-box;background:#fff" />
                  </td>
                  <td style="padding:7px 10px">
                    <input v-model.number="row.cost_price" type="number" min="0" step="0.1"
                      style="width:100%;border:1px solid #D2C5B8;border-radius:8px;padding:6px 8px;font-size:12px;font-weight:800;color:#1D1419;outline:none;text-align:right;box-sizing:border-box;background:#fff" />
                  </td>
                  <td style="padding:7px 10px;text-align:right;font-size:13px;font-weight:900;color:#DC2626">
                    {{ admin.money(Number(row.cost_price || 0) * (batchCurrency === 'NGN' ? 1 : Number(batchExchangeRate || 1))) }}
                  </td>
                  <td style="padding:7px 10px;text-align:center">
                    <button @click="batchRows.splice(i, 1); rebuildProductGroupsFromRows(batchRows)"
                      style="background:#FEE2E2;border:none;color:#DC2626;border-radius:6px;cursor:pointer;padding:6px;display:flex;align-items:center;justify-content:center;transition:background 0.15s">
                      <Trash2 :size="13" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Sticky Step 1 Footer actions -->
          <div style="position:sticky;bottom:0;background:#fff;z-index:12;padding:14px 0 22px;border-top:1px solid #F4EFE8;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
            <button @click="addBatchRow"
              style="background:#F7EAF0;color:#7A1E4E;border:1px solid #E5CAD8;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px">
              <Plus :size="14" /> Add Row Manually
            </button>

            <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
              <div style="text-align:right">
                <div style="font-size:10px;font-weight:700;color:#766770;text-transform:uppercase">Total Cost (₦)</div>
                <div style="font-size:18px;font-weight:900;color:#DC2626">{{ admin.money(rawBatchTotalNaira) }}</div>
              </div>
              <div style="display:flex;gap:8px">
                <button @click="closeBatch"
                  style="background:#fff;color:#374151;border:1px solid #E3DAD0;border-radius:10px;padding:9px 16px;font-size:13px;font-weight:600;cursor:pointer">
                  Cancel
                </button>
                <button @click="goToPreview" :disabled="previewLoading || !batchRows.length"
                  :style="{ background:'#7A1E4E', color:'#fff', border:'none', borderRadius:'10px', padding:'10px 24px', fontSize:'13px', fontWeight:'800', cursor: previewLoading || !batchRows.length ? 'not-allowed' : 'pointer', opacity: previewLoading || !batchRows.length ? 0.6 : 1, display:'flex', alignItems:'center', gap:'8px', boxShadow:'0 2px 8px rgba(122,30,78,0.3)' }">
                  <LoaderCircle v-if="previewLoading" :size="15" class="animate-spin" />
                  <ArrowRight v-else :size="15" />
                  Match Models &amp; Preview ({{ batchRows.length }} items)
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- ══════════════════════════════════════════════════════════════════ -->
        <!-- STEP 2: GROUPED MODEL & VARIANT MATCHING MATRIX                    -->
        <!-- ══════════════════════════════════════════════════════════════════ -->
        <div v-else-if="importStep === 2" style="display:flex;flex-direction:column;gap:18px">

          <!-- KPI Summary Bar -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px">
            <div style="background:#F0FDF4;border:1.5px solid #BBF7D0;border-radius:16px;padding:14px 16px;box-shadow:0 2px 6px rgba(22,163,74,0.04)">
              <div style="font-size:11px;font-weight:800;color:#166534;text-transform:uppercase;letter-spacing:0.06em;display:flex;align-items:center;gap:5px">
                <CheckCircle2 :size="13" style="color:#16A34A" /> Exact Restocks
              </div>
              <div style="font-size:24px;font-weight:900;color:#15803D;margin-top:4px">{{ previewSummary.exact_matches || 0 }} items</div>
              <div style="font-size:11px;color:#166534;margin-top:2px">Directly increases current shop stock</div>
            </div>

            <div style="background:#EFF6FF;border:1.5px solid #BFDBFE;border-radius:16px;padding:14px 16px;box-shadow:0 2px 6px rgba(37,99,235,0.04)">
              <div style="font-size:11px;font-weight:800;color:#1E40AF;text-transform:uppercase;letter-spacing:0.06em;display:flex;align-items:center;gap:5px">
                <PlusCircle :size="13" style="color:#2563EB" /> Brand New Models
              </div>
              <div style="font-size:24px;font-weight:900;color:#1D4ED8;margin-top:4px">{{ previewSummary.new_items || 0 }} items</div>
              <div style="font-size:11px;color:#1E40AF;margin-top:2px">New SKUs created in catalog</div>
            </div>

            <div style="background:#FAF7F2;border:1.5px solid #E9D5FF;border-radius:16px;padding:14px 16px;box-shadow:0 2px 6px rgba(122,30,78,0.04)">
              <div style="font-size:11px;font-weight:800;color:#6B21A8;text-transform:uppercase;letter-spacing:0.06em">Total Cost Outlay</div>
              <div style="font-size:22px;font-weight:900;color:#7A1E4E;margin-top:4px">{{ admin.money(previewTotalCost) }}</div>
              <div style="font-size:11px;color:#6B21A8;margin-top:2px">Batch investment in Naira</div>
            </div>

            <div style="background:#F0FDF4;border:1.5px solid #BBF7D0;border-radius:16px;padding:14px 16px;box-shadow:0 2px 6px rgba(22,163,74,0.04)">
              <div style="font-size:11px;font-weight:800;color:#15803D;text-transform:uppercase;letter-spacing:0.06em">Projected Revenue</div>
              <div style="font-size:22px;font-weight:900;color:#16A34A;margin-top:4px">{{ admin.money(previewTotalRevenue) }}</div>
              <div style="font-size:11px;color:#15803D;margin-top:2px">Estimated retail turnover</div>
            </div>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
            <div style="font-size:14px;font-weight:800;color:#1D1419">
              Matched Series &amp; Models Matrix ({{ previewGrouped.length }} Product Groups):
            </div>
            <div style="font-size:12px;color:#766770">
              Supplier: <strong style="color:#1D1419">{{ batchSupplier || 'Standard Supplier' }}</strong> · Date: <strong style="color:#1D1419">{{ batchDate }}</strong>
            </div>
          </div>

          <!-- GROUPED MATRIX ACCORDIONS IN STEP 2 -->
          <div style="display:flex;flex-direction:column;gap:16px">
            <div v-for="g in previewGrouped" :key="g.name"
              style="background:#fff;border:1.5px solid #E3DAD0;border-radius:18px;overflow:hidden;box-shadow:0 4px 16px -4px rgba(15,23,42,0.05)">
              
              <!-- Group Header Accordion -->
              <div @click="g.expanded = !g.expanded"
                style="background:#FAF7F2;padding:14px 18px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;user-select:none;border-bottom:1px solid #E3DAD0">
                <div style="display:flex;align-items:center;gap:12px">
                  <div style="width:38px;height:38px;border-radius:12px;background:#F7EAF0;color:#7A1E4E;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:18px">
                    <Package :size="20" style="color:#7A1E4E" />
                  </div>
                  <div>
                    <div style="font-size:15px;font-weight:900;color:#1D1419;display:flex;align-items:center;gap:10px">
                      <span>{{ g.name }}</span>
                      <span style="font-size:11px;background:#F7EAF0;color:#63173F;padding:2px 8px;border-radius:6px;font-weight:800">{{ g.category }}</span>
                    </div>
                    <div style="font-size:12px;color:#766770;margin-top:3px;display:flex;align-items:center;gap:8px">
                      <span>{{ g.items.length }} Models</span>
                      <span style="color:#D2C5B8">·</span>
                      <span>{{ g.totalUnits }} Total Units</span>
                      <span style="color:#D2C5B8">·</span>
                      <span>Cost: <strong style="color:#DC2626">{{ admin.money(g.totalCost) }}</strong></span>
                      <span style="color:#D2C5B8">·</span>
                      <span>Est. Rev: <strong style="color:#16A34A">{{ admin.money(g.totalRevenue) }}</strong></span>
                    </div>
                  </div>
                </div>

                <!-- Group Quick Markup Applicator -->
                <div style="display:flex;align-items:center;gap:12px" @click.stop>
                  <div style="display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #D2C5B8;padding:4px 10px;border-radius:10px;box-shadow:0 1px 3px rgba(0,0,0,0.04)">
                    <span style="font-size:11px;font-weight:800;color:#766770;text-transform:uppercase">Markup:</span>
                    <input v-model.number="g.markupPct" @change="applyGroupMarkup(g, g.markupPct)" type="number" min="0" max="500"
                      style="width:42px;border:none;outline:none;font-size:12px;text-align:center;font-weight:900;color:#7A1E4E" />
                    <span style="font-size:11px;color:#766770;font-weight:700">%</span>
                    <button @click="applyGroupMarkup(g, g.markupPct)"
                      style="background:#7A1E4E;color:#fff;border:none;border-radius:6px;padding:3px 8px;font-size:11px;font-weight:800;cursor:pointer">
                      Apply
                    </button>
                  </div>
                  <ChevronDown :size="16" style="color:#766770;transition:transform 0.15s" :style="g.expanded ? 'transform:rotate(180deg)' : ''" />
                </div>
              </div>

              <!-- Items Table inside Accordion -->
              <div v-if="g.expanded" style="overflow-x:auto">
                <table style="width:100%;border-collapse:collapse">
                  <thead>
                    <tr style="background:#FAF7F2;border-bottom:1.5px solid #F3E8FF">
                      <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:800;color:#6B21A8;text-transform:uppercase;letter-spacing:0.06em">Model</th>
                      <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:800;color:#6B21A8;text-transform:uppercase;letter-spacing:0.06em">Color / Variant</th>
                      <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:800;color:#6B21A8;text-transform:uppercase;letter-spacing:0.06em">Catalog Match Result</th>
                      <th style="padding:10px 14px;text-align:center;font-size:10px;font-weight:800;color:#6B21A8;text-transform:uppercase;letter-spacing:0.06em;width:80px">Qty</th>
                      <th style="padding:10px 14px;text-align:right;font-size:10px;font-weight:800;color:#6B21A8;text-transform:uppercase;letter-spacing:0.06em;width:130px">Cost (₦)</th>
                      <th style="padding:10px 14px;text-align:right;font-size:10px;font-weight:800;color:#6B21A8;text-transform:uppercase;letter-spacing:0.06em;width:150px">Selling Price (₦) *</th>
                      <th style="padding:10px 14px;text-align:center;font-size:10px;font-weight:800;color:#6B21A8;text-transform:uppercase;letter-spacing:0.06em;width:80px">Margin</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in g.items" :key="item.index" style="border-top:1px solid #F4EFE8" class="hover:bg-slate-50">
                      <td style="padding:10px 14px;font-size:13px;font-weight:800;color:#1D1419">{{ item.model || '—' }}</td>
                      <td style="padding:10px 14px;font-size:12px;color:#766770">
                        <span v-if="item.variant" style="background:#F4EFE8;color:#334155;padding:3px 8px;border-radius:6px;font-weight:700">{{ item.variant }}</span>
                        <span v-else>—</span>
                      </td>
                      <td style="padding:10px 14px">
                        <div v-if="item.status === 'exact_match'" style="display:flex;flex-direction:column;gap:3px">
                          <div style="display:flex;align-items:center;gap:8px">
                            <span style="background:#DCFCE7;color:#166534;padding:3px 10px;border-radius:8px;font-size:11px;font-weight:800;display:inline-flex;align-items:center;gap:5px">
                              <CheckCircle :size="13" /> Restocks SKU #{{ item.inventory_id }}
                            </span>
                            <span style="font-size:11px;color:#766770;font-weight:600">({{ item.current_stock }} → <strong>{{ item.new_stock }} pcs</strong>)</span>
                          </div>
                          <div v-if="item.matched_item && item.matched_item.name !== item.name" style="font-size:11px;font-weight:800;color:#7A1E4E;display:flex;align-items:center;gap:4px">
                            <span style="display:inline-flex;align-items:center;gap:4px"><ArrowRightLeft :size="12" style="color:#7A1E4E" /> Renames: <del style="color:#766770;font-weight:600">{{ item.matched_item.name }}</del> <ArrowRight :size="11" /> <strong>{{ item.name }}</strong></span>
                          </div>
                        </div>
                        <div v-else style="display:flex;align-items:center;gap:8px">
                          <span style="background:#DBEAFE;color:#1E40AF;padding:3px 10px;border-radius:8px;font-size:11px;font-weight:800;display:inline-flex;align-items:center;gap:5px">
                            <Plus :size="13" /> New Model SKU
                          </span>
                          <span style="font-size:11px;color:#766770;font-weight:600">Initial: <strong>{{ item.quantity }} pcs</strong></span>
                        </div>
                      </td>
                      <td style="padding:10px 14px;text-align:center">
                        <span style="background:#F7EAF0;color:#63173F;padding:3px 10px;border-radius:8px;font-size:12px;font-weight:900">{{ item.quantity }}</span>
                      </td>
                      <td style="padding:10px 14px;text-align:right;font-size:13px;font-weight:900;color:#DC2626">{{ admin.money(item.cost_price) }}</td>
                      <td style="padding:10px 14px">
                        <div style="position:relative;display:flex;align-items:center">
                          <span style="position:absolute;left:8px;font-size:12px;font-weight:700;color:#766770">₦</span>
                          <input v-model.number="item.selling_price" type="number" min="0"
                            style="width:100%;border:1.5px solid #D2C5B8;border-radius:8px;padding:6px 10px 6px 22px;font-size:13px;text-align:right;outline:none;font-weight:800;color:#1D1419;box-sizing:border-box" />
                        </div>
                      </td>
                      <td style="padding:10px 14px;text-align:center">
                        <span v-if="item.cost_price && item.selling_price" :style="marginColor(rowMargin(item)) + ';font-size:11px;font-weight:900;padding:3px 8px;border-radius:6px;display:inline-block'">
                          {{ rowMargin(item) }}%
                        </span>
                        <span v-else style="color:#D2C5B8;font-size:11px">—</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

            </div>
          </div>

          <!-- Step 2 Footer actions -->
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;border-top:1px solid #E3DAD0;padding-top:16px">
            <button @click="importStep = 1"
              style="background:#F4EFE8;color:#374151;border:1px solid #D2C5B8;border-radius:10px;padding:10px 18px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px">
              <ArrowLeft :size="14" /> Back to Edit Rows
            </button>

            <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap">
              <div style="text-align:right">
                <div style="font-size:10px;font-weight:700;color:#766770;text-transform:uppercase">Projected Revenue</div>
                <div style="font-size:18px;font-weight:900;color:#16A34A">{{ admin.money(previewTotalRevenue) }}</div>
              </div>
              <div style="display:flex;gap:8px">
                <button @click="closeBatch"
                  style="background:#fff;color:#374151;border:1px solid #E3DAD0;border-radius:10px;padding:10px 18px;font-size:13px;font-weight:600;cursor:pointer">
                  Cancel
                </button>
                <button @click="commitBatch" :disabled="commitLoading || !previewItems.length"
                  :style="{ background:'#16A34A', color:'#fff', border:'none', borderRadius:'10px', padding:'10px 26px', fontSize:'13px', fontWeight:'900', cursor: commitLoading || !previewItems.length ? 'not-allowed' : 'pointer', opacity: commitLoading || !previewItems.length ? 0.55 : 1, display:'flex', alignItems:'center', gap:'8px', boxShadow:'0 2px 10px rgba(22,163,74,0.3)' }">
                  <LoaderCircle v-if="commitLoading" :size="16" class="animate-spin" />
                  <CheckCircle v-else :size="16" />
                  Confirm &amp; Commit {{ previewItems.length }} Items
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>

    <!-- ── EDIT BATCH SUPPLIER MODAL ─────────────────────────────────────── -->
    <div v-if="editBatchModal.open" @click.self="editBatchModal.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:50;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:420px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
          <div>
            <div style="font-size:16px;font-weight:800;color:#1D1419">Edit Batch Purchase Details</div>
            <div style="font-size:12px;color:#766770;margin-top:2px">Batch #{{ editBatchModal.batch?.id }}</div>
          </div>
          <button @click="editBatchModal.open = false" style="background:none;border:none;color:#766770;cursor:pointer;padding:4px;display:flex"><X :size="16" /></button>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px">
          <div>
            <label style="font-size:11px;font-weight:800;color:#4A3D44;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Supplier Name *</label>
            <input v-model="editBatchModal.supplier" placeholder="e.g. Guangzhou Apex Ltd."
              style="width:100%;border:1.5px solid #7A1E4E;border-radius:10px;padding:10px 14px;font-size:13px;font-weight:700;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>

          <div>
            <label style="font-size:11px;font-weight:800;color:#4A3D44;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:6px">Purchase Date</label>
            <input v-model="editBatchModal.date" type="date"
              style="width:100%;border:1px solid #D2C5B8;border-radius:10px;padding:10px 14px;font-size:13px;font-weight:600;color:#1D1419;outline:none;box-sizing:border-box" />
          </div>
        </div>

        <div style="display:flex;gap:10px;margin-top:20px;justify-content:flex-end">
          <button @click="editBatchModal.open = false"
            style="background:#fff;color:#374151;border:1px solid #E3DAD0;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:600;cursor:pointer">Cancel</button>
          <button @click="saveBatchDetails" :disabled="editBatchModal.loading || !editBatchModal.supplier.trim()"
            :style="{ background:'#7A1E4E', color:'#fff', border:'none', borderRadius:'10px', padding:'8px 20px', fontSize:'13px', fontWeight:'700', cursor: editBatchModal.loading || !editBatchModal.supplier.trim() ? 'not-allowed' : 'pointer', opacity: editBatchModal.loading || !editBatchModal.supplier.trim() ? 0.6 : 1, display:'flex', alignItems:'center', gap:'6px' }">
            <span v-if="editBatchModal.loading" style="width:13px;height:13px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Save Changes
          </button>
        </div>
      </div>
    </div>

    <!-- ── HEADER ───────────────────────────────────────────────────────────── -->
    <header style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E3DAD0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:34px;height:34px;border-radius:10px;background:#EFF6FF;color:#1D4ED8;display:flex;align-items:center;justify-content:center;flex-shrink:0">
          <ShoppingCart :size="16" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:700;color:#1D1419;line-height:1.2">Stock Purchases</div>
          <div style="font-size:11px;color:#766770;font-weight:500">{{ stockBatchesList.length }} batch{{ stockBatchesList.length !== 1 ? 'es' : '' }} · Supplier restocking history</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <MoneyToggleBtn />
        <button @click="exportCurrentInventory"
          style="background:#F4EFE8;color:#334155;border:1px solid #D2C5B8;border-radius:10px;padding:8px 14px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px">
          <Download :size="14" /> Export Stock to Excel
        </button>
        <button @click="openBatch"
          style="background:#7A1E4E;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px">
          <Upload :size="14" /> Import Batch
        </button>
      </div>
    </header>

    <div style="padding:24px;max-width:1400px;margin:0 auto;display:flex;flex-direction:column;gap:16px">

      <!-- STAT CARDS -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px">
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;display:flex;flex-direction:column;justify-content:space-between">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770">Total Batches</div>
          <div style="font-size:26px;font-weight:900;color:#1D1419;margin-top:6px">{{ stockBatchesList.length }}</div>
          <div style="font-size:11px;color:#766770;margin-top:3px">Recorded restock batches</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;display:flex;flex-direction:column;justify-content:space-between">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770">Total Spent</div>
          <div style="font-size:22px;font-weight:900;color:#DC2626;margin-top:6px">{{ admin.money(totalSpent) }}</div>
          <div style="font-size:11px;color:#766770;margin-top:3px">Cost of all recorded batches</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;display:flex;flex-direction:column;justify-content:space-between">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770">Total Items Imported</div>
          <div style="font-size:26px;font-weight:900;color:#1D1419;margin-top:6px">{{ totalItems }}</div>
          <div style="font-size:11px;color:#766770;margin-top:3px">Units added to inventory</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;display:flex;flex-direction:column;justify-content:space-between">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#766770">Unique Suppliers</div>
          <div style="font-size:26px;font-weight:900;color:#7A1E4E;margin-top:6px">{{ uniqueSuppliers }}</div>
          <div style="font-size:11px;color:#766770;margin-top:3px">Distinct stock suppliers</div>
        </div>
      </div>

      <!-- EMPTY STATE -->
      <div v-if="!stockBatchesList.length"
        style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:64px;text-align:center">
        <div style="width:56px;min-height:56px;height:auto;flex-wrap:wrap;gap:10px;border-radius:16px;background:#F7EAF0;display:flex;align-items:center;justify-content:center;margin:0 auto 16px">
          <FileSpreadsheet :size="24" style="color:#7A1E4E" />
        </div>
        <div style="font-size:15px;font-weight:700;color:#1D1419;margin-bottom:6px">No batches yet</div>
        <div style="font-size:13px;color:#766770;margin-bottom:20px">Import your supplier spreadsheet to restock inventory</div>
        <button @click="openBatch"
          style="background:#7A1E4E;color:#fff;border:none;border-radius:10px;padding:10px 20px;font-size:13px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:8px">
          <Upload :size="14" /> Import Batch
        </button>
      </div>

      <!-- BATCHES LIST -->
      <div v-if="stockBatchesList.length" style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;overflow:hidden">
        <div style="padding:16px 20px;border-bottom:1px solid #F4EFE8;display:flex;align-items:center;justify-content:space-between">
          <div style="font-size:14px;font-weight:700;color:#1D1419">Batch Purchase History</div>
          <div style="font-size:12px;color:#766770">Click a batch to inspect items or rollback</div>
        </div>

        <div style="overflow-x:auto;">
          <div style="min-width:800px;">
            <div v-for="(batch, bi) in stockBatchesList" :key="batch.id">
              <div
                @click="expandedId = expandedId === batch.id ? null : batch.id"
                style="display:grid;grid-template-columns:auto 1fr auto auto auto auto auto;gap:14px;padding:14px 20px;cursor:pointer;align-items:center;transition:background 0.1s"
                @mouseenter="e => e.currentTarget.style.background='#FAF7F2'"
                @mouseleave="e => e.currentTarget.style.background='transparent'">

                <div style="width:36px;height:36px;border-radius:10px;background:#EFF6FF;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#1D4ED8;flex-shrink:0">
                  #{{ stockBatchesList.length - bi }}
                </div>
                <div>
                  <div style="font-size:13px;font-weight:700;color:#1D1419;display:flex;align-items:center;gap:6px">
                    <span>{{ batch.supplier || 'Unknown Supplier' }}</span>
                    <button @click.stop="openEditBatchModal(batch)" title="Edit Supplier Name"
                      style="background:none;border:none;color:#766770;cursor:pointer;padding:2px;display:flex;align-items:center;border-radius:4px"
                      class="hover:text-primary">
                      <Pencil :size="12" />
                    </button>
                  </div>
                  <div style="font-size:11px;color:#766770;margin-top:2px">{{ batch.date }} · {{ batch.items?.length || 0 }} item{{ (batch.items?.length||0) !== 1 ? 's' : '' }} · By {{ batch.creatorName }}</div>
                </div>
                <div style="text-align:right">
                  <div style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase">Cost</div>
                  <div style="font-size:14px;font-weight:800;color:#DC2626">{{ admin.money(batch.totalCost) }}</div>
                </div>
                <div style="text-align:right">
                  <div style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase">Revenue</div>
                  <div style="font-size:14px;font-weight:800;color:#16A34A">{{ admin.money(batch.totalRevenue) }}</div>
                </div>
                <div style="text-align:right">
                  <div style="font-size:11px;font-weight:700;color:#766770;text-transform:uppercase">Margin</div>
                  <div style="font-size:14px;font-weight:800" :style="marginColor(batchMargin(batch))">{{ batchMargin(batch) }}%</div>
                </div>
                <div style="display:flex;gap:6px">
                  <button @click.stop="openEditBatchModal(batch)" title="Edit supplier or batch date"
                    style="background:#F7EAF0;color:#7A1E4E;border:1px solid #E5CAD8;padding:6px 10px;border-radius:8px;cursor:pointer;display:flex;align-items:center;gap:4px;font-size:11px;font-weight:700;flex-shrink:0">
                    <Pencil :size="12" /> Edit
                  </button>
                  <button @click.stop="exportBatchToExcel(batch)"
                    style="background:#F4EFE8;color:#334155;border:1px solid #D2C5B8;padding:6px 10px;border-radius:8px;cursor:pointer;display:flex;align-items:center;gap:4px;font-size:11px;font-weight:700;flex-shrink:0">
                    <Download :size="12" /> Export
                  </button>
                  <button @click.stop="openRollbackModal(batch)"
                    style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;padding:6px 10px;border-radius:8px;cursor:pointer;display:flex;align-items:center;gap:4px;font-size:11px;font-weight:700;flex-shrink:0">
                    <RotateCcw :size="12" /> Rollback
                  </button>
                </div>
                <ChevronDown :size="14" style="color:#766770;transition:transform 0.15s;flex-shrink:0"
                  :style="expandedId === batch.id ? 'transform:rotate(180deg)' : ''" />
              </div>

              <!-- Expanded items -->
              <div v-if="expandedId === batch.id" style="margin:0 20px 16px;border:1px solid #E3DAD0;border-radius:12px;overflow:hidden">
                <div style="display:grid;grid-template-columns:1fr 100px 80px 120px 120px 70px;gap:8px;padding:9px 14px;background:#FAF7F2;border-bottom:1px solid #E3DAD0">
                  <div style="font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Item &amp; Model</div>
                  <div style="font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em">Category</div>
                  <div style="font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;text-align:center">Qty</div>
                  <div style="font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;text-align:right">Cost</div>
                  <div style="font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;text-align:right">Selling</div>
                  <div style="font-size:10px;font-weight:700;color:#766770;text-transform:uppercase;letter-spacing:0.07em;text-align:center">Margin</div>
                </div>
                <div v-for="(item, ii) in batch.items" :key="ii"
                  style="display:grid;grid-template-columns:1fr 100px 80px 120px 120px 70px;gap:8px;padding:10px 14px"
                  :style="ii < batch.items.length-1 ? 'border-bottom:1px solid #F4EFE8' : ''">
                  <div>
                    <div style="font-size:13px;font-weight:600;color:#1D1419">{{ item.name }}</div>
                    <div v-if="item.model || item.variant" style="font-size:11px;color:#766770;margin-top:1px">
                      {{ item.model }}{{ item.variant ? ' · ' + item.variant : '' }}
                    </div>
                  </div>
                  <div style="font-size:12px;color:#766770;align-self:center">{{ item.category || '—' }}</div>
                  <div style="font-size:13px;font-weight:700;color:#1D1419;text-align:center;align-self:center">{{ item.quantity }}</div>
                  <div style="font-size:13px;color:#766770;text-align:right;align-self:center">{{ admin.money(item.cost_price) }}</div>
                  <div style="font-size:13px;font-weight:700;color:#1D1419;text-align:right;align-self:center">{{ admin.money(item.selling_price) }}</div>
                  <div style="text-align:center;align-self:center">
                    <span v-if="item.selling_price" :style="marginBadge(item)" style="font-size:11px;font-weight:700;padding:2px 7px;border-radius:5px;display:inline-block">
                      {{ itemMargin(item) }}%
                    </span>
                  </div>
                </div>
              </div>

              <div v-if="bi < stockBatchesList.length - 1" style="border-bottom:1px solid #F4EFE8;margin:0 4px"></div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import { ref, computed, reactive, onMounted } from 'vue'
import { useAdminStore } from '../../stores/adminStore'
import http from '../../api/http'
import {
  normalizeCategory,
  detectCategory,
  cleanPartName,
  parseStockSpreadsheetRows,
} from '../../api/firebase/stockSpreadsheetParser'
import {
  ShoppingCart, Plus, Upload, X, ChevronDown, Trash2, FileSpreadsheet,
  Search, CheckCircle, AlertTriangle, ArrowRight, ArrowLeft, Download, RotateCcw, LoaderCircle, RefreshCw, Pencil,
  Zap, Target, List, CheckCircle2, ArrowRightLeft, Sparkles, PlusCircle, Package
} from 'lucide-vue-next'
// ExcelJS is dynamically imported when reading/writing spreadsheets (replaces vulnerable xlsx)
async function downloadExcelRows(sheetName, allRows, filename) {
  const ExcelJS = (await import('exceljs')).default
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet(sheetName.slice(0, 31))
  allRows.forEach((r) => ws.addRow(r))
  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function parseCsvText(text) {
  const rows = []
  let row = [], cell = '', inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (ch === '"') inQuotes = false
      else cell += ch
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(cell); cell = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cell); rows.push(row); row = []; cell = ''
    } else {
      cell += ch
    }
  }
  if (cell.length > 0 || row.length > 0) { row.push(cell); rows.push(row) }
  return rows
}

const admin = useAdminStore()

onMounted(async () => {
  await Promise.all([
    admin.fetchStockBatches(),
    admin.fetchAllInventory(),
    loadStoreProductNames(),
  ])
  fetchLiveExchangeRates('USD')
})

const storeCategories = ref([])

const dynamicCategories = computed(() => {
  const storeCats = storeCategories.value.map(normalizeCategory).filter(Boolean)
  const statsCats = (admin.invStats?.categories || []).map(normalizeCategory).filter(Boolean)
  const rowCats = (batchRows.value || []).map(r => normalizeCategory(r.category)).filter(Boolean)
  const live = (admin.inventory || []).map(i => normalizeCategory(i.category || i.type)).filter(Boolean)
  const merged = [...new Set([...storeCats, ...statsCats, ...live, ...rowCats])].filter(Boolean).sort()
  return merged.length > 0 ? merged : ['Screens', 'Batteries', 'Housing', 'Cameras', 'Tools', 'Accessories']
})

// ── Batch Modal State ─────────────────────────────────────────────────────────
const batchOpen           = ref(false)
const importStep          = ref(1) // 1: Upload/Config, 2: Match Preview
const batchSupplier       = ref('')
const batchDate           = ref(new Date().toISOString().split('T')[0])
const batchCurrency       = ref('NGN')
const batchExchangeRate   = ref(1350)
const batchMarkupPct      = ref(50)
const splitVariantsToggle = ref(true)
const autoDetectedTag     = ref(false)
const batchRows           = ref([])
const productGroups       = ref([])
const activeGroupTab      = ref('groups')
const dragging            = ref(false)
const fileInput           = ref(null)

const FALLBACK_PRODUCT_NAMES = [
  'Screen', 'Screen (OLED)', 'Screen (Incell)', 'Screen (Follow Come)',
  'Battery', 'AY Battery Tag', 'JCID Battery Tag',
  'Housing', 'E-SIM HOUSING', 'Casing', 'Frame',
  'Back Glass', 'Touch', 'Glass + Polarizer', 'Glass+OCA', 'OCA Glass',
  'Camera', 'Rear Camera', 'Front Camera', 'Camera Module',
  'Charging Port', 'Charging Port Flex', 'Wireless Coil',
  'Earpiece', 'Up Speaker', 'Down Speaker', 'Loud Speaker',
  'JCID Receiver', 'JCID Face ID Tag', 'AY Face ID Tag', 'Face ID FPC Tag-On'
]

const storeProductNames = ref([])
const rawStoreCatalog = ref([])

async function loadStoreProductNames() {
  try {
    const [{ data: invData }, { data: catData }] = await Promise.all([
      http.get('/inventory', { params: { all: '1' } }),
      http.get('/categories')
    ])
    const items = Array.isArray(invData) ? invData : (invData.data || [])
    
    rawStoreCatalog.value = items.map(i => ({
      name: cleanPartName(i.name, i.model),
      category: normalizeCategory(i.category || i.type || 'General'),
    })).filter(i => !!i.name)

    const liveNames = [...new Set(rawStoreCatalog.value.map(i => i.name))].filter(Boolean)
    storeProductNames.value = (liveNames.length > 0 ? liveNames : FALLBACK_PRODUCT_NAMES).sort()

    const catList = (catData.categories || []).map(c => normalizeCategory(c.category_name)).filter(Boolean)
    const liveCats = items.map(i => normalizeCategory(i.category || i.type)).filter(Boolean)
    storeCategories.value = [...new Set([...catList, ...liveCats])].sort()
  } catch (e) {
    console.error('Failed to load full inventory names for dropdown:', e)
    storeProductNames.value = [...new Set(FALLBACK_PRODUCT_NAMES)].sort()
  }
}

const distinctStoreProductNames = computed(() => {
  if (rawStoreCatalog.value.length > 0) {
    return [...new Set(rawStoreCatalog.value.map(i => i.name))].filter(Boolean).sort()
  }
  if (storeProductNames.value.length > 0) return storeProductNames.value
  const names = (admin.inventory || []).map(i => cleanPartName(i.name, i.model)).filter(Boolean)
  return [...new Set(names.length > 0 ? names : FALLBACK_PRODUCT_NAMES)].sort()
})

function getStoreProductNamesForCategory(category, selectedName = '') {
  const normCat = normalizeCategory(category || '')
  let filtered = []

  if (rawStoreCatalog.value.length > 0) {
    filtered = rawStoreCatalog.value
      .filter(item => !normCat || normCat === 'General' || item.category === normCat)
      .map(item => item.name)
  } else {
    filtered = (admin.inventory || [])
      .filter(i => !normCat || normCat === 'General' || normalizeCategory(i.category || i.type) === normCat)
      .map(i => cleanPartName(i.name, i.model))
  }

  let result = [...new Set(filtered)].filter(Boolean).sort()

  // If no items are found under this specific category, fallback to distinctStoreProductNames
  if (result.length === 0) {
    return distinctStoreProductNames.value
  }

  return result
}

function rebuildProductGroupsFromRows(rows) {
  const groupMap = new Map()
  rows.forEach((r, idx) => {
    const cleanName = cleanPartName(r.name || 'Part', r.model)
    const category = r.category || detectCategory(cleanName)
    
    if (!groupMap.has(cleanName)) {
      const catNames = getStoreProductNamesForCategory(category)
      const closeExisting = catNames.find(n => 
        n.toLowerCase() === cleanName.toLowerCase() || 
        cleanName.toLowerCase().includes(n.toLowerCase()) || 
        n.toLowerCase().includes(cleanName.toLowerCase())
      ) || distinctStoreProductNames.value.find(n =>
        n.toLowerCase() === cleanName.toLowerCase() || 
        cleanName.toLowerCase().includes(n.toLowerCase()) || 
        n.toLowerCase().includes(cleanName.toLowerCase())
      ) || ''

      groupMap.set(cleanName, {
        id: 'grp_' + groupMap.size,
        cleanName,
        category,
        nameChoice: closeExisting ? 'existing' : 'cleaned',
        selectedExistingName: closeExisting,
        customName: '',
        renameExisting: false,
        migrationTargetChoice: 'cleaned',
        markupPct: Number(batchMarkupPct.value || 50),
        expanded: false,
        items: [],
      })
    }

    const grp = groupMap.get(cleanName)
    grp.items.push({ ...r, name: cleanName, _origIdx: idx })
  })

  productGroups.value = Array.from(groupMap.values())
}

function getGroupTargetName(grp) {
  if (grp.nameChoice === 'existing') {
    if (grp.renameExisting) {
      if (grp.migrationTargetChoice === 'custom') {
        return grp.customName?.trim() || grp.cleanName
      }
      return grp.cleanName
    }
    return grp.selectedExistingName || grp.cleanName
  }
  if (grp.nameChoice === 'custom') {
    return grp.customName?.trim() || grp.cleanName
  }
  return grp.cleanName
}

function getGroupMatchName(grp) {
  return grp.selectedExistingName || grp.cleanName
}

// Live Real-Time Exchange Rates State
const liveRatesLoading = ref(false)
const liveRates = reactive({
  USD: 1350,
  RMB: 200,
  EUR: 1460,
  GBP: 1720,
  lastUpdated: null,
})

const currencySymbol = computed(() => {
  if (batchCurrency.value === 'USD') return '$1'
  if (batchCurrency.value === 'RMB') return '¥1'
  if (batchCurrency.value === 'EUR') return '€1'
  if (batchCurrency.value === 'GBP') return '£1'
  return '₦1'
})

async function fetchLiveExchangeRates(targetCurrency = batchCurrency.value) {
  if (targetCurrency === 'NGN') {
    batchExchangeRate.value = 1
    return
  }
  liveRatesLoading.value = true
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD')
    const data = await res.json()
    if (data && data.rates && data.rates.NGN) {
      const usdNgn = Number(data.rates.NGN)
      const cnyRate = Number(data.rates.CNY || 7.2)
      liveRates.USD = Math.round(usdNgn * 100) / 100
      liveRates.RMB = Math.round((usdNgn / cnyRate) * 100) / 100
      if (data.rates.EUR) liveRates.EUR = Math.round((usdNgn / Number(data.rates.EUR)) * 100) / 100
      if (data.rates.GBP) liveRates.GBP = Math.round((usdNgn / Number(data.rates.GBP)) * 100) / 100
      liveRates.lastUpdated = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } else {
      throw new Error('Rate fetch failed')
    }
  } catch (err) {
    try {
      const fallback = await fetch('https://api.exchangerate-api.com/v4/latest/USD')
      const fbData = await fallback.json()
      if (fbData && fbData.rates && fbData.rates.NGN) {
        const usdNgn = Number(fbData.rates.NGN)
        const cnyRate = Number(fbData.rates.CNY || 7.2)
        liveRates.USD = Math.round(usdNgn * 100) / 100
        liveRates.RMB = Math.round((usdNgn / cnyRate) * 100) / 100
        liveRates.lastUpdated = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    } catch (e2) {
      console.warn('Could not fetch realtime exchange rates, keeping previous rate', e2)
    }
  } finally {
    liveRatesLoading.value = false
    if (targetCurrency === 'USD') batchExchangeRate.value = liveRates.USD
    else if (targetCurrency === 'RMB') batchExchangeRate.value = liveRates.RMB
    else if (targetCurrency === 'EUR') batchExchangeRate.value = liveRates.EUR
    else if (targetCurrency === 'GBP') batchExchangeRate.value = liveRates.GBP
  }
}

function onCurrencyChange() {
  autoDetectedTag.value = false
  if (batchCurrency.value === 'NGN') {
    batchExchangeRate.value = 1
  } else {
    fetchLiveExchangeRates(batchCurrency.value)
  }
}

// Step 2 Preview State
const previewLoading   = ref(false)
const commitLoading    = ref(false)
const previewItems     = ref([])
const previewSummary   = ref({})
const previewFilter    = ref('all') // all, exact, new

function blankRow() {
  return { name: '', model: '', variant: '', category: 'General', subcategory: '', quantity: 1, cost_price: '', selling_price: '', low_stock_threshold: 2 }
}

function openBatch() {
  loadStoreProductNames()
  importStep.value          = 1
  batchRows.value           = []
  productGroups.value       = []
  activeGroupTab.value      = 'groups'
  previewItems.value        = []
  previewSummary.value      = {}
  batchSupplier.value       = ''
  batchDate.value           = new Date().toISOString().split('T')[0]
  batchCurrency.value       = 'NGN'
  batchExchangeRate.value   = 1
  batchMarkupPct.value      = 50
  splitVariantsToggle.value = true
  autoDetectedTag.value     = false
  invSearch.value           = ''
  dragging.value            = false
  batchOpen.value           = true
}

function closeBatch() {
  batchOpen.value = false
}

function addBatchRow() {
  batchRows.value.push(blankRow())
  rebuildProductGroupsFromRows(batchRows.value)
  // Switch directly to Raw Rows Table so the user can immediately fill in the row they just added
  activeGroupTab.value = 'raw'
}

const rawBatchTotalNaira = computed(() => {
  const rate = batchCurrency.value === 'NGN' ? 1 : Number(batchExchangeRate.value || 1)
  return batchRows.value.reduce((s, r) => s + (Number(r.cost_price) || 0) * (Number(r.quantity) || 0) * rate, 0)
})

// ── Inventory picker ──────────────────────────────────────────────────────────
const invSearch = ref('')
const filteredInvItems = computed(() => {
  const q = invSearch.value.toLowerCase()
  return admin.inventory
    .filter(i => !q || i.name?.toLowerCase().includes(q) || i.model?.toLowerCase().includes(q) || i.variant?.toLowerCase().includes(q))
    .slice(0, 60)
})

function addFromInventory(item) {
  const exists = batchRows.value.find(r => r._invId === item.id)
  if (exists) {
    exists.quantity += 1
    admin.toast('success', `${item.name} quantity increased to ${exists.quantity}`)
    rebuildProductGroupsFromRows(batchRows.value)
    return
  }
  const rate = batchCurrency.value === 'NGN' ? 1 : Number(batchExchangeRate.value || 1)
  batchRows.value.push({
    _invId: item.id,
    name: item.name,
    model: item.model || '',
    variant: item.variant || '',
    category: item.category || detectCategory(item.name),
    subcategory: item.subcategory || '',
    quantity: 1,
    cost_price: rate > 1 ? Math.round((item.cost_price || 0) / rate * 100) / 100 : (item.cost_price || ''),
    selling_price: item.selling_price || '',
    low_stock_threshold: item.low_stock_threshold ?? 2,
  })
  rebuildProductGroupsFromRows(batchRows.value)
  admin.toast('success', `${item.name} added to batch`)
}

// ── Smart Excel / CSV import ──────────────────────────────────────────────────
function onFileChange(e) {
  const f = e.target.files[0]
  if (f) parseFile(f)
  e.target.value = ''
}

function onFileDrop(e) {
  dragging.value = false
  const f = e.dataTransfer.files[0]
  if (f) parseFile(f)
}

function parseFile(file) {
  const fileName = String(file.name || '').toLowerCase()
  const isCsv = fileName.endsWith('.csv')
  if (fileName.endsWith('.xls') && !fileName.endsWith('.xlsx')) {
    admin.toast('error', 'Legacy .xls format is not supported. Please save the file as .xlsx or .csv and upload again.')
    return
  }
  const reader = new FileReader()
  reader.onload = async (e) => {
    try {
      let rows = []
      if (isCsv) {
        rows = parseCsvText(String(e.target.result || ''))
      } else {
        const ExcelJS = (await import('exceljs')).default
        const wb = new ExcelJS.Workbook()
        await wb.xlsx.load(e.target.result)
        const ws = wb.worksheets[0]
        if (ws) {
          ws.eachRow({ includeEmpty: false }, (row) => {
            const vals = row.values.slice(1).map((v) => {
              if (v === null || v === undefined) return ''
              if (v instanceof Date) return v.toISOString().split('T')[0]
              if (typeof v === 'object') {
                if ('result' in v) return v.result ?? ''
                if (Array.isArray(v.richText)) return v.richText.map((t) => t.text || '').join('')
                if ('text' in v) return v.text ?? ''
              }
              return v
            })
            rows.push(vals)
          })
        }
      }

      if (!rows || rows.length < 2) {
        admin.toast('error', 'Spreadsheet is empty or invalid')
        return
      }

      const result = parseStockSpreadsheetRows(rows, { splitVariants: splitVariantsToggle.value })

      if (!result.items.length) {
        admin.toast('error', 'No valid product rows could be extracted from your file')
        return
      }

      if (result.detectedSupplier && !batchSupplier.value.trim()) {
        batchSupplier.value = result.detectedSupplier
      }
      if (result.detectedDate) {
        batchDate.value = result.detectedDate
      }
      if (result.detectedCurrency) {
        batchCurrency.value   = result.detectedCurrency
        autoDetectedTag.value = true
        fetchLiveExchangeRates(result.detectedCurrency)
      }

      batchRows.value = result.items
      rebuildProductGroupsFromRows(result.items)
      admin.toast('success', `Parsed ${result.items.length} items across ${productGroups.value.length} product groups!`)
    } catch (err) {
      console.error(err)
      admin.toast('error', 'Could not parse spreadsheet. Please ensure it is a valid .xlsx or .csv file.')
    }
  }
  if (isCsv) {
    reader.readAsText(file)
  } else {
    reader.readAsArrayBuffer(file)
  }
}

// ── Move to Step 2: Match Preview ─────────────────────────────────────────────
async function goToPreview() {
  if (!batchRows.value.length) return
  // Sync latest edits from Raw Rows Table into productGroups before building payload
  if (activeGroupTab.value === 'raw' || !productGroups.value.length) {
    rebuildProductGroupsFromRows(batchRows.value)
  }
  previewLoading.value = true

  try {
    const rate = batchCurrency.value === 'NGN' ? 1 : Number(batchExchangeRate.value || 1)

    // Build flattened items payload from the resolved groups
    const itemsPayload = []
    productGroups.value.forEach(grp => {
      const targetName = getGroupTargetName(grp)
      const matchName = getGroupMatchName(grp)
      const markupMult = 1 + (Number(grp.markupPct || batchMarkupPct.value || 50) / 100)

      grp.items.forEach(r => {
        const nairaCost = Math.round((Number(r.cost_price) || 0) * rate)
        const suggestedSelling = r.selling_price && Number(r.selling_price) > 0
          ? Number(r.selling_price)
          : Math.round(nairaCost * markupMult)

        itemsPayload.push({
          inventory_id: r._invId || null,
          name: targetName,
          match_name: matchName,
          model: r.model || null,
          variant: r.variant || null,
          category: grp.category || 'General',
          subcategory: (r.subcategory || '').trim(),
          quantity: Number(r.quantity) || 1,
          cost_price: nairaCost,
          selling_price: suggestedSelling,
          low_stock_threshold: Number(r.low_stock_threshold) || 2,
          rename_sku: !!grp.renameExisting || grp.nameChoice !== 'existing',
        })
      })
    })

    const res = await admin.previewStockBatch(itemsPayload)
    previewItems.value = res.items || []
    previewSummary.value = res.summary || {}
    importStep.value = 2
  } catch (err) {
    admin.toast('error', err.response?.data?.message || 'Failed to generate match preview')
  } finally {
    previewLoading.value = false
  }
}

const previewGrouped = computed(() => {
  const map = new Map()
  previewItems.value.forEach(item => {
    const key = item.name
    if (!map.has(key)) {
      map.set(key, {
        name: key,
        category: item.category,
        items: [],
        totalUnits: 0,
        totalCost: 0,
        totalRevenue: 0,
        markupPct: 50,
        expanded: true,
      })
    }
    const g = map.get(key)
    g.items.push(item)
    g.totalUnits += Number(item.quantity || 0)
    g.totalCost += (Number(item.cost_price || 0) * Number(item.quantity || 0))
    g.totalRevenue += (Number(item.selling_price || 0) * Number(item.quantity || 0))
  })
  return Array.from(map.values())
})

function applyGroupMarkup(grp, pct) {
  const mult = 1 + (Number(pct || 0) / 100)
  grp.items.forEach(i => {
    i.selling_price = Math.round((Number(i.cost_price) || 0) * mult)
  })
  grp.totalRevenue = grp.items.reduce((s, i) => s + (Number(i.selling_price)||0) * (Number(i.quantity)||0), 0)
  admin.toast('success', `Applied ${pct}% markup to ${grp.name}`)
}

const previewTotalCost = computed(() => previewItems.value.reduce((s, i) => s + (Number(i.cost_price)||0) * (Number(i.quantity)||0), 0))
const previewTotalRevenue = computed(() => previewItems.value.reduce((s, i) => s + (Number(i.selling_price)||0) * (Number(i.quantity)||0), 0))

// ── Commit Batch / Rollback with 0% -> 100% Animated Progress ────────────────
const importProgress = reactive({
  active: false,
  mode: 'import', // 'import' | 'rollback'
  done: false,
  targetPct: 0,
  displayPct: 0,
  processed: 0,
  total: 0,
  stage: 'Preparing batch…',
})

async function commitBatch() {
  if (!previewItems.value.length) return
  commitLoading.value = true

  importProgress.active = true
  importProgress.mode = 'import'
  importProgress.done = false
  importProgress.targetPct = 4
  importProgress.displayPct = 0
  importProgress.processed = 0
  importProgress.total = previewItems.value.length
  importProgress.stage = `Preparing ${previewItems.value.length} items for batch commit…`

  // Smoothly animate displayPct toward targetPct (0 -> 100%)
  const ticker = setInterval(() => {
    if (importProgress.displayPct < importProgress.targetPct) {
      const step = Math.max(1, Math.ceil((importProgress.targetPct - importProgress.displayPct) / 4))
      importProgress.displayPct = Math.min(importProgress.targetPct, importProgress.displayPct + step)
    } else if (!importProgress.done && importProgress.displayPct < 90) {
      // Gentle crawl while waiting on network so bar never feels frozen
      importProgress.displayPct = Math.min(90, importProgress.displayPct + 1)
    }
  }, 45)

  try {
    const items = previewItems.value.map(i => ({
      inventory_id: i.inventory_id || null,
      rename_sku: !!i.rename_sku,
      match_name: i.match_name || null,
      name: i.name,
      model: i.model || null,
      variant: i.variant || null,
      category: i.category || 'General',
      subcategory: (i.subcategory || '').trim(),
      quantity: Number(i.quantity),
      cost_price: Number(i.cost_price),
      selling_price: Number(i.selling_price),
      low_stock_threshold: Number(i.low_stock_threshold) || 2,
    }))

    await admin.batchImportInventory(
      batchSupplier.value,
      items,
      batchDate.value,
      batchCurrency.value,
      batchExchangeRate.value,
      ({ pct, processed, total, stage }) => {
        if (typeof pct === 'number') importProgress.targetPct = Math.max(importProgress.targetPct, pct)
        if (typeof processed === 'number') importProgress.processed = processed
        if (typeof total === 'number') importProgress.total = total
        if (stage) importProgress.stage = stage
      }
    )

    importProgress.targetPct = 100
    importProgress.processed = items.length
    importProgress.stage = `Successfully imported ${items.length} items!`

    // Glide cleanly to 100% before closing
    await new Promise((resolve) => {
      const finishCheck = setInterval(() => {
        if (importProgress.displayPct >= 100) {
          clearInterval(finishCheck)
          importProgress.done = true
          setTimeout(resolve, 600)
        }
      }, 30)
    })

    batchOpen.value = false
  } catch (err) {
    admin.toast('error', err.response?.data?.message || 'Batch import failed')
  } finally {
    clearInterval(ticker)
    importProgress.active = false
    commitLoading.value = false
  }
}

// ── Batch History & Actions ───────────────────────────────────────────────────
const expandedId = ref(null)
const stockBatchesList = computed(() => Array.isArray(admin.stockBatches) ? admin.stockBatches : (admin.stockBatches?.data || []))
const totalSpent      = computed(() => stockBatchesList.value.reduce((s, b) => s + (b.totalCost || 0), 0))
const totalItems      = computed(() => stockBatchesList.value.reduce((s, b) => s + (b.items?.length || 0), 0))
const uniqueSuppliers = computed(() => new Set(stockBatchesList.value.map(b => b.supplier).filter(Boolean)).size)

// ── Custom Rollback Modal State & Handlers ────────────────────────────────────
const rollbackModal = reactive({
  open: false,
  loading: false,
  batch: null,
})

const rollbackTotalUnits = computed(() => {
  if (!rollbackModal.batch?.items) return 0
  return rollbackModal.batch.items.reduce((s, i) => s + (Number(i.quantity) || 0), 0)
})

// ── Edit Batch Details Modal ──────────────────────────────────────────────────
const editBatchModal = reactive({
  open: false,
  batch: null,
  supplier: '',
  date: '',
  loading: false,
})

function openEditBatchModal(batch) {
  editBatchModal.batch = batch
  editBatchModal.supplier = batch.supplier === 'Unknown Supplier' ? '' : batch.supplier
  editBatchModal.date = batch.date || ''
  editBatchModal.loading = false
  editBatchModal.open = true
}

async function saveBatchDetails() {
  if (!editBatchModal.batch) return
  editBatchModal.loading = true
  try {
    await admin.updateStockBatch(editBatchModal.batch.id, {
      supplier_name: editBatchModal.supplier.trim(),
      purchase_date: editBatchModal.date || undefined,
    })
    editBatchModal.open = false
    editBatchModal.batch = null
  } catch (err) {
    admin.toast('error', err.response?.data?.message || 'Failed to update supplier details')
  } finally {
    editBatchModal.loading = false
  }
}

function openRollbackModal(batch) {
  rollbackModal.batch   = batch
  rollbackModal.loading = false
  rollbackModal.open    = true
}

function closeRollbackModal() {
  if (rollbackModal.loading) return
  rollbackModal.open    = false
  rollbackModal.batch   = null
}

async function confirmRollback() {
  if (!rollbackModal.batch) return
  const targetBatch = rollbackModal.batch
  const itemCount = (targetBatch.items || []).length
  rollbackModal.loading = true

  importProgress.active = true
  importProgress.mode = 'rollback'
  importProgress.done = false
  importProgress.targetPct = 6
  importProgress.displayPct = 0
  importProgress.processed = 0
  importProgress.total = itemCount
  importProgress.stage = `Preparing rollback for ${itemCount} items…`

  const ticker = setInterval(() => {
    if (importProgress.displayPct < importProgress.targetPct) {
      const step = Math.max(1, Math.ceil((importProgress.targetPct - importProgress.displayPct) / 4))
      importProgress.displayPct = Math.min(importProgress.targetPct, importProgress.displayPct + step)
    } else if (!importProgress.done && importProgress.displayPct < 90) {
      importProgress.displayPct = Math.min(90, importProgress.displayPct + 1)
    }
  }, 45)

  try {
    await admin.rollbackStockBatch(targetBatch.id, ({ pct, processed, total, stage }) => {
      if (typeof pct === 'number') importProgress.targetPct = Math.max(importProgress.targetPct, pct)
      if (typeof processed === 'number') importProgress.processed = processed
      if (typeof total === 'number' && total > 0) importProgress.total = total
      if (stage) importProgress.stage = stage
    })

    importProgress.targetPct = 100
    importProgress.processed = importProgress.total
    importProgress.stage = `Successfully reversed ${importProgress.total} items!`

    await new Promise((resolve) => {
      const finishCheck = setInterval(() => {
        if (importProgress.displayPct >= 100) {
          clearInterval(finishCheck)
          importProgress.done = true
          setTimeout(resolve, 600)
        }
      }, 30)
    })

    rollbackModal.open  = false
    rollbackModal.batch = null
  } catch (err) {
    admin.toast('error', err.response?.data?.message || 'Failed to rollback stock batch')
  } finally {
    clearInterval(ticker)
    importProgress.active = false
    rollbackModal.loading = false
  }
}

async function exportBatchToExcel(batch) {
  const headers = [['Item Name', 'Model', 'Variant', 'Category', 'Subcategory', 'Quantity', 'Cost Price (₦)', 'Selling Price (₦)', 'Total Cost (₦)']]
  const rows = (batch.items || []).map(i => [
    i.name,
    i.model || '',
    i.variant || '',
    i.category || 'General',
    i.subcategory || '',
    i.quantity,
    i.cost_price,
    i.selling_price,
    (i.cost_price * i.quantity)
  ])
  await downloadExcelRows(`Batch #${batch.id}`, [headers[0], ...rows], `Stock_Batch_${batch.id}_${batch.supplier || 'Supplier'}.xlsx`)
}

async function exportCurrentInventory() {
  const headers = [['name', 'model', 'variant', 'category', 'subcategory', 'quantity', 'cost_price', 'selling_price', 'low_stock_threshold']]
  const rows = admin.inventory.map(i => [
    i.name,
    i.model || '',
    i.variant || '',
    i.category || i.type || 'General',
    i.subcategory || '',
    i.quantity ?? 0,
    i.cost_price ?? 0,
    i.selling_price ?? 0,
    i.low_stock_threshold ?? 2,
  ])
  await downloadExcelRows('Current Inventory', [headers[0], ...rows], `FaroukTechWorld_Inventory_${new Date().toISOString().split('T')[0]}.xlsx`)
  admin.toast('success', 'Live inventory exported to Excel!')
}

async function downloadTemplate() {
  const headers = [['name', 'model', 'variant', 'category', 'subcategory', 'qty', 'cost_price', 'selling_price']]
  const items = [
    ['OLED Screen', 'iPhone 15 Pro Max', '', 'Screen', 'OLED', 4, 52000, 90000],
    ['OLED Screen', 'iPhone 15 Pro', '', 'Screen', 'OLED', 4, 48000, 85000],
    ['Battery', 'iPhone 15 Pro Max', '', 'Battery', 'Original', 6, 12000, 22000],
    ['Housing Back Glass', 'iPhone 15 Pro', 'Natural Titanium', 'Housing', '', 5, 9000, 18000],
    ['Charging Port', 'iPhone 15', 'USB-C', 'Charging', '', 10, 3500, 7000],
    ['Tempered Glass', 'iPhone 15 Pro Max', '', 'Accessory', '', 20, 800, 2500],
  ]
  await downloadExcelRows('Stock Import', [headers[0], ...items], 'farouktechworld_stock_template.xlsx')
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function rowMargin(row) {
  if (!row.selling_price || row.selling_price === 0) return 0
  return Math.round(((row.selling_price - row.cost_price) / row.selling_price) * 100)
}
function itemMargin(item) {
  if (!item.selling_price || item.selling_price === 0) return 0
  return Math.round(((item.selling_price - item.cost_price) / item.selling_price) * 100)
}
function batchMargin(batch) {
  if (!batch.totalRevenue) return 0
  return Math.round(((batch.totalRevenue - batch.totalCost) / batch.totalRevenue) * 100)
}
function marginColor(pct) {
  if (pct >= 40) return 'color:#15803D'
  if (pct >= 20) return 'color:#B45309'
  return 'color:#DC2626'
}
function marginBadge(item) {
  const pct = itemMargin(item)
  if (pct >= 40) return 'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0'
  if (pct >= 20) return 'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A'
  return 'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA'
}
</script>

<style scoped>
@keyframes spin { to { transform: rotate(360deg) } }
@keyframes modalPop {
  from { opacity: 0; transform: scale(0.96) translateY(6px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes spinBack {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(-25deg); }
}
.live-dot {
  box-shadow: 0 0 0 rgba(22, 163, 74, 0.4);
  animation: pulseDot 1.8s infinite;
}
@keyframes pulseDot {
  0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(22, 163, 74, 0.7); }
  70% { transform: scale(1.1); box-shadow: 0 0 0 6px rgba(22, 163, 74, 0); }
  100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(22, 163, 74, 0); }
}
.progress-shimmer {
  background-size: 200% 100%;
  animation: shimmerMove 1.4s linear infinite;
}
@keyframes shimmerMove {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
