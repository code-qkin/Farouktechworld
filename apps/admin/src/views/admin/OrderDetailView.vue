<template>
  <div style="min-height:100vh;background:#F1F5F9;font-family:'Inter',system-ui,sans-serif;padding-bottom:80px">

    <!-- Void Request Modal (secretary) -->
    <div v-if="voidReq.open" @click.self="voidReq.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:50;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:420px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="font-size:15px;font-weight:700;color:#DC2626;margin-bottom:4px">Request Void</div>
        <div style="font-size:12px;color:#94A3B8;margin-bottom:16px">{{ voidReq.label }} — admin approval required</div>
        <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">Reason *</label>
        <textarea v-model="voidReq.reason" rows="3" placeholder="Explain why this should be voided..."
          style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 13px;font-size:13px;color:#0F172A;outline:none;resize:none;box-sizing:border-box;font-family:inherit"></textarea>
        <div style="display:flex;gap:10px;margin-top:16px;justify-content:flex-end">
          <button @click="voidReq.open = false"
            style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer">Cancel</button>
          <button @click="submitVoidRequest" :disabled="!voidReq.reason.trim() || voidReq.loading"
            style="background:#DC2626;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px"
            :style="{ opacity: !voidReq.reason.trim() || voidReq.loading ? 0.5 : 1 }">
            <span v-if="voidReq.loading" style="width:13px;height:13px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Submit Request
          </button>
        </div>
      </div>
    </div>

    <!-- Request Edit Modal (secretary) -->
    <div v-if="editReqModal.open" @click.self="editReqModal.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:50;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:420px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="font-size:15px;font-weight:700;color:#0F172A;margin-bottom:4px">Request Order Edit</div>
        <div style="font-size:12px;color:#94A3B8;margin-bottom:16px">Admin approval required before changes can be made</div>
        <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">Reason *</label>
        <textarea v-model="editReqModal.reason" rows="3" placeholder="Why does this order need to be edited?"
          style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 13px;font-size:13px;color:#0F172A;outline:none;resize:none;box-sizing:border-box;font-family:inherit"></textarea>
        <div style="display:flex;gap:10px;margin-top:16px;justify-content:flex-end">
          <button @click="editReqModal.open = false"
            style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer">Cancel</button>
          <button @click="submitEditRequest" :disabled="!editReqModal.reason.trim() || editReqModal.loading"
            style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px"
            :style="{ opacity: !editReqModal.reason.trim() || editReqModal.loading ? 0.5 : 1 }">
            <span v-if="editReqModal.loading" style="width:13px;height:13px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Submit Request
          </button>
        </div>
      </div>
    </div>

    <!-- Confirm Dialog -->
    <div v-if="admin.confirm"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:50;display:flex;align-items:center;justify-content:center">
      <div style="background:#fff;border-radius:18px;padding:24px;width:360px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="font-size:16px;font-weight:700;color:#0F172A;margin-bottom:8px">{{ admin.confirm.title }}</div>
        <div style="font-size:13px;color:#64748B;margin-bottom:20px">{{ admin.confirm.message }}</div>
        <div style="display:flex;gap:10px;justify-content:flex-end">
          <button @click="admin.hideConfirm()"
            style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer">
            Cancel
          </button>
          <button @click="admin.confirmCallback(); admin.hideConfirm()"
            style="background:#DC2626;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer">
            {{ admin.confirm.confirmLabel || 'Confirm' }}
          </button>
        </div>
      </div>
    </div>

    <!-- HEADER -->
    <header style="min-min-height:56px;height:auto;flex-wrap:wrap;gap:10px;height:auto;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 16px;position:sticky;top:0;z-index:20;flex-wrap:wrap;gap:10px">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <button @click="goBack"
          style="background:#F1F5F9;border:none;border-radius:10px;padding:8px;color:#475569;cursor:pointer;display:flex;align-items:center;justify-content:center">
          <ArrowLeft :size="18" />
        </button>
        <span v-if="order" style="font-family:'JetBrains Mono',monospace;color:#7C3AED;background:#F5F3FF;padding:3px 8px;border-radius:6px;font-size:12px;font-weight:600">
          {{ order.id }}
        </span>
        <span v-if="order" style="font-size:15px;font-weight:700;color:#0F172A">{{ order.customer?.name }}</span>
      </div>

      <div v-if="order" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <MoneyToggleBtn />
        <span :style="statusBadge(order.status)">{{ admin.statusLabel(order.status) }}</span>
        <span v-if="order.status !== 'collected' && (order.items || []).length > 0 && (order.items || []).every(i => i.collected)"
          style="background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0;border-radius:6px;padding:3px 8px;font-size:11px;font-weight:700;display:inline-flex;align-items:center;gap:4px">
          <CheckCheck :size="12" /> Collected
        </span>
        <span :style="statusBadge(order.pay)">{{ order.pay === 'void' ? 'Void' : order.pay === 'settled' ? 'Settled' : order.pay === 'part' ? 'Part Paid' : order.pay === 'refund_due' ? 'Refund Due' : (order.pay || '').toUpperCase() }}</span>

        <!-- Primary CTA: Mark All Collected -->
        <button
          v-if="order.status !== 'collected' && canMarkAllCollected"
          @click="confirmMarkAllCollected()"
          style="background:#15803D;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;box-shadow:0 1px 2px rgba(21,128,61,0.2);transition:all 0.15s">
          <CheckCheck :size="14" />
          Mark All Collected
        </button>

        <!-- Edit Order: only available if order is NOT collected -->
        <template v-if="order.status !== 'collected'">
          <!-- Admin/CEO: direct edit -->
          <button v-if="isAdminOrCeo" @click="handleEditOrder"
            style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
            <Pencil :size="14"/> Edit Order
          </button>
          <!-- Secretary: edit if unlocked, request if locked -->
          <button v-else-if="!order.is_locked" @click="handleEditOrder"
            style="background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
            <Pencil :size="14"/> Edit Order
          </button>
          <button v-else @click="editReqModal.open = true; editReqModal.reason = ''"
            style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
            <Pencil :size="14"/> Request Edit
          </button>
        </template>

        <!-- Print Receipt Button -->
        <button @click="printReceipt"
          style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
          <Printer :size="14"/> Print
        </button>

        <!-- More Actions Dropdown (•••) -->
        <div v-if="hasHeaderMoreOptions" class="dropdown-container">
          <button @click.stop="headerMenuOpen = !headerMenuOpen" class="dropdown-trigger"
            style="background:#fff;color:#475569;border:1px solid #E2E8F0;border-radius:10px;padding:8px 10px;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center"
            title="More order actions">
            <MoreHorizontal :size="16" />
          </button>
          <div v-if="headerMenuOpen" class="dropdown-menu-box">
            <!-- Return Order -->
            <button
              v-if="order.status === 'collected' && !order.is_returned && (order.items || []).some(i => i.collected && !i.is_returned && !i.voided)"
              @click="closeAllMenus(); confirmReturnOrder()"
              class="dropdown-item">
              <RotateCcw :size="14" style="color:#2563EB" /> Return Order
            </button>
            <!-- Undo Collection -->
            <button
              v-if="isAdminOrCeo && (order.status === 'collected' || ((order.items || []).length > 0 && (order.items || []).every(i => i.collected)))"
              @click="closeAllMenus(); confirmUndoAllCollected()"
              class="dropdown-item">
              <RotateCcw :size="14" style="color:#D97706" /> Undo Collection
            </button>
            <!-- Reset Payments -->
            <button
              v-if="isAdminOrCeo && ((order.payments && order.payments.length > 0) || (order.paid || 0) > 0)"
              @click="closeAllMenus(); confirmResetPayments()"
              class="dropdown-item danger">
              <Trash2 :size="14" /> Reset Payments
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Page Loading Spinner -->
    <div v-if="pageLoading" style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:500px;gap:12px;">
      <LoaderCircle :size="32" style="color:#7C3AED;animation:spin 1s linear infinite;" />
      <span style="font-size:13px;font-weight:600;color:#64748B;">Loading order details...</span>
    </div>

    <div v-else-if="!order" style="padding:48px;text-align:center;color:#94A3B8;font-size:14px;font-weight:500">Order not found.</div>

    <main v-else style="max-width:1100px;margin:0 auto;padding:16px;display:flex;flex-direction:column;gap:16px">

      <!-- FINANCIAL SUMMARY -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px">
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8">Subtotal (Gross)</div>
          <div class="stat-amount" style="font-size:22px;font-weight:900;color:#0F172A;margin-top:5px;word-break:break-word">{{ admin.formatMoney(order.subtotal || order.total) }}</div>
        </div>
        <div v-if="totalItemDiscounts > 0" style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8">Item Discounts</div>
          <div class="stat-amount" style="font-size:22px;font-weight:900;color:#16A34A;margin-top:5px;word-break:break-word">-{{ admin.formatMoney(totalItemDiscounts) }}</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8">Order Discount</div>
            <button v-if="isAdminCeoOrSecretary && !discountEdit.active" @click="openDiscountEdit"
              style="background:#F5F3FF;border:1px solid #DDD6FE;color:#7C3AED;font-size:11px;font-weight:700;cursor:pointer;padding:3px 8px;border-radius:6px;display:inline-flex;align-items:center;gap:4px"
              title="Edit global order discount">
              <Pencil :size="11" /> Edit
            </button>
          </div>
          <div v-if="!discountEdit.active" style="font-size:23px;font-weight:900;color:#0F172A">
            {{ admin.formatMoney(order.discount) }}
          </div>
          <div v-else style="display:flex;flex-direction:column;gap:6px;margin-top:6px">
            <div style="display:flex;gap:6px;align-items:center">
              <input v-model.number="discountEdit.value"
                @keyup.enter="saveDiscount"
                @keyup.esc="discountEdit.active = false"
                type="number" placeholder="0" min="0" autofocus
                style="flex:1;min-width:70px;border:1.5px solid #7C3AED;border-radius:8px;padding:7px 10px;font-size:14px;font-weight:700;color:#0F172A;outline:none;box-sizing:border-box;box-shadow:0 0 0 2px rgba(124,58,237,0.12)" />
              <button @click="saveDiscount" :disabled="discountEdit.loading"
                style="background:#7C3AED;color:#fff;border:none;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:4px">
                <LoaderCircle v-if="discountEdit.loading" :size="13" class="animate-spin" />
                <span>Save</span>
              </button>
              <button @click="discountEdit.active = false"
                style="background:#F1F5F9;color:#64748B;border:1px solid #E2E8F0;border-radius:8px;padding:7px 10px;font-size:12px;font-weight:700;cursor:pointer"
                title="Cancel (Esc)">✕</button>
            </div>
            <div style="font-size:10.5px;color:#64748B;font-weight:600">
              New Net Total: <strong style="color:#7C3AED">{{ admin.formatMoney(Math.max(0, (order.subtotal || order.total) - totalItemDiscounts - (Number(discountEdit.value) || 0))) }}</strong>
              <span style="color:#94A3B8;margin-left:4px">(Press Enter to save)</span>
            </div>
          </div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8">Net Total</div>
          <div class="stat-amount" style="font-size:22px;font-weight:900;color:#0F172A;margin-top:5px;word-break:break-word">{{ admin.formatMoney(order.total) }}</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8">Paid</div>
          <div class="stat-amount" style="font-size:22px;font-weight:900;color:#16A34A;margin-top:5px;word-break:break-word">{{ admin.formatMoney(order.paid) }}</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:16px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8">
            {{ balance < 0 ? 'Overpaid (Change Due)' : 'Balance' }}
          </div>
          <div class="stat-amount" :style="balance > 0 ? 'color:#DC2626' : 'color:#16A34A'" style="font-size:22px;font-weight:900;margin-top:5px;word-break:break-word">
            {{ admin.formatMoney(Math.abs(balance)) }}
          </div>
        </div>
      </div>

      <!-- CUSTOMER CARD -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-bottom:12px">Customer</div>
        <div style="display:flex;align-items:center;gap:12px">
          <div style="width:38px;height:38px;border-radius:50%;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;flex-shrink:0">
            {{ order.customer?.name?.[0]?.toUpperCase() || '?' }}
          </div>
          <div>
            <div style="font-size:15px;font-weight:700;color:#0F172A">{{ order.customer?.name || '—' }}</div>
            <div style="display:flex;align-items:center;gap:5px;margin-top:3px">
              <Phone :size="12" style="color:#94A3B8" />
              <span style="font-size:12px;color:#94A3B8">{{ order.customer?.phone || '—' }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ITEMS -->
      <div v-for="(item, idx) in (order.items || [])" :key="idx"
        style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">

        <!-- Repair item -->
        <template v-if="item.kind === 'repair' || item.type === 'repair' || (item.services && item.services.length > 0)">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:200px">
              <div style="width:34px;height:34px;border-radius:10px;background:#EFF6FF;color:#1D4ED8;display:flex;align-items:center;justify-content:center;flex-shrink:0">
                <Smartphone :size="16" />
              </div>
              <div>
                <div style="display:flex;align-items:center;gap:8px">
                  <div style="font-size:15px;font-weight:700;color:#0F172A" :style="item.voided ? 'text-decoration:line-through;color:#94A3B8' : ''">{{ item.deviceName || item.device || '—' }}</div>
                  <span v-if="item.voided" style="font-size:10px;font-weight:700;background:#F1F5F9;color:#94A3B8;border:1px solid #E2E8F0;padding:2px 7px;border-radius:5px">VOID</span>
                  <span style="font-size:12px;font-weight:800;color:#7C3AED;background:#F5F3FF;padding:2px 8px;border-radius:6px;border:1px solid #DDD6FE">
                    {{ admin.formatMoney(item.net_total || item.total) }}
                  </span>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
                  <span style="font-size:11px;color:#64748B;background:#F1F5F9;padding:3px 8px;border-radius:6px;font-weight:500;font-family:'JetBrains Mono',monospace">IMEI: {{ item.imei || '—' }}</span>
                  <span v-if="item.device_color || item.color" style="font-size:11px;color:#64748B;background:#F1F5F9;padding:3px 8px;border-radius:6px;font-weight:500">Color: {{ item.device_color || item.color }}</span>
                  <span style="font-size:11px;color:#64748B;background:#F1F5F9;padding:3px 8px;border-radius:6px;font-weight:500">Passcode: {{ item.passcode || '—' }}</span>
                  <span v-if="item.condition" style="font-size:11px;color:#64748B;background:#F1F5F9;padding:3px 8px;border-radius:6px;font-weight:500">{{ item.condition }}</span>
                </div>
              </div>
            </div>
            <!-- Device action buttons -->
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <!-- Paid badge / Mark Paid button -->
              <span v-if="item.is_paid || balance <= 0"
                style="background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;white-space:nowrap;display:inline-flex;align-items:center;gap:4px">
                <CheckCheck :size="13" /> Paid
              </span>
              <button v-else-if="isAdminCeoOrSecretary && !item.voided && !item.is_returned"
                @click="openMarkPaidModal(item)"
                style="background:#F5F3FF;color:#7C3AED;border:1px solid #DDD6FE;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:4px"
                title="Mark this device as Paid">
                <Wallet :size="13" /> Mark Paid
              </button>

              <!-- Collected badge / Mark Collected button -->
              <span v-if="item.collected"
                style="background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;white-space:nowrap;display:inline-flex;align-items:center;gap:4px">
                <CheckCheck :size="13" /> Collected
                <span v-if="item.collected_at" style="font-size:11px;font-weight:500;color:#16A34A">({{ new Date(item.collected_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) }})</span>
              </span>
              <button v-else-if="canCollectItem(item)"
                @click="confirmCollectItem(item)"
                style="background:#15803D;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;box-shadow:0 1px 2px rgba(21,128,61,0.2)">
                <CheckCheck :size="13" /> Mark Collected
              </button>
              <span v-else-if="item.is_returned"
                style="background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;white-space:nowrap">
                Returned
              </span>

              <!-- Device Actions Dropdown (•••) -->
              <div v-if="hasDeviceMoreOptions(item)" class="dropdown-container">
                <button @click.stop="toggleItemMenu(item.id)" class="dropdown-trigger"
                  style="background:#fff;color:#64748B;border:1px solid #E2E8F0;border-radius:8px;padding:6px 8px;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center"
                  title="Device actions">
                  <MoreHorizontal :size="15" />
                </button>
                <div v-if="activeItemMenu === item.id" class="dropdown-menu-box">
                  <!-- Warranty Repair -->
                  <button v-if="isAdminCeoOrSecretary && !item.voided && !item.is_returned && (item.services || []).some(s => s.status === 'Completed' && getServiceWarrantyInfo(s, item).days > 0 && !getServiceWarrantyInfo(s, item).isExpired)"
                    @click="closeAllMenus(); confirmReworkDevice(item)"
                    class="dropdown-item">
                    <Wrench :size="13" style="color:#D97706" /> Warranty Repair
                  </button>
                  <!-- Undo Collected -->
                  <button v-if="isAdminOrCeo && item.collected"
                    @click="closeAllMenus(); confirmUndoCollectItem(item)"
                    class="dropdown-item">
                    <RotateCcw :size="13" style="color:#D97706" /> Undo Collected
                  </button>
                  <!-- Return Device (if collected) -->
                  <button v-if="item.collected && !item.is_returned && !item.voided"
                    @click="closeAllMenus(); confirmReturnItem(item)"
                    class="dropdown-item">
                    <RotateCcw :size="13" style="color:#2563EB" /> Return Device
                  </button>
                  <!-- Void Device -->
                  <template v-if="!item.voided && !item.is_returned && !item.collected">
                    <button v-if="isAdminOrCeo"
                      @click="closeAllMenus(); confirmVoidItem(item)"
                      class="dropdown-item danger">
                      <XCircle :size="13" /> Void Device
                    </button>
                    <button v-else
                      @click="closeAllMenus(); openVoidReqItem(item)"
                      class="dropdown-item danger">
                      <XCircle :size="13" /> Request Void
                    </button>
                  </template>
                </div>
              </div>
            </div>
          </div>

          <!-- Services table -->
          <div v-if="item.services && item.services.length" style="border:1px solid #F1F5F9;border-radius:12px;overflow-x:auto">
            <div style="min-width:780px">
              <!-- Header -->
              <div style="display:grid;grid-template-columns:1fr 85px 125px 85px 110px 140px 150px;padding:10px 16px;background:#F8FAFC;font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;align-items:center">
                <div>Service</div>
                <div style="text-align:right">Cost</div>
                <div style="text-align:right">Discount</div>
                <div style="text-align:right">Net</div>
                <div style="padding-left:10px">Status</div>
                <div style="padding-left:10px">Technician</div>
                <div style="text-align:center">Actions</div>
              </div>

            <!-- Service rows -->
            <div v-for="(svc, si) in item.services" :key="si"
              style="display:grid;grid-template-columns:1fr 85px 125px 85px 110px 140px 150px;padding:12px 16px;border-top:1px solid #F1F5F9;align-items:center"
              :style="svc.status === 'Void' ? 'opacity:0.5' : ''">

              <!-- Name & Warranty status badge -->
              <div style="font-size:13px;font-weight:600;color:#334155;text-decoration:inherit;padding-right:8px"
                :style="svc.status === 'Void' ? 'text-decoration:line-through;color:#94A3B8' : ''">
                <div>{{ svc.name || svc.service_name }}</div>
                <div v-if="svc.status !== 'Void' && svc.status !== 'Returned'" style="margin-top:3px">
                  <span :style="{ background: getServiceWarrantyInfo(svc, item).bg, color: getServiceWarrantyInfo(svc, item).color, border: '1px solid ' + (getServiceWarrantyInfo(svc, item).border || '#E2E8F0') }"
                    style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:5px;display:inline-flex;align-items:center;gap:4px">
                    <ShieldCheck :size="11" /> {{ getServiceWarrantyInfo(svc, item).label }}
                  </span>
                </div>
              </div>

              <!-- Base Cost -->
              <div style="text-align:right;font-size:13px;font-weight:600;color:#64748B">{{ admin.formatMoney(svc.cost) }}</div>

              <!-- Discount Column with Inline Edit -->
              <div style="text-align:right">
                <div v-if="svcDiscountEdit.activeId === svc.id" style="display:flex;align-items:center;justify-content:flex-end;gap:3px">
                  <input v-model.number="svcDiscountEdit.value"
                    @keyup.enter="saveSvcDiscount(svc)"
                    @keyup.esc="svcDiscountEdit.activeId = null"
                    type="number" min="0" placeholder="0" autofocus
                    style="width:62px;border:1.5px solid #7C3AED;border-radius:6px;padding:4px 6px;font-size:11px;font-weight:700;outline:none;text-align:right;box-shadow:0 0 0 2px rgba(124,58,237,0.12)" />
                  <button @click="saveSvcDiscount(svc)" :disabled="svcDiscountEdit.loading"
                    style="background:#7C3AED;color:#fff;border:none;border-radius:6px;padding:4px 7px;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center"
                    title="Save (Enter)">
                    <LoaderCircle v-if="svcDiscountEdit.loading" :size="11" class="animate-spin" />
                    <span v-else>✓</span>
                  </button>
                  <button @click="svcDiscountEdit.activeId = null"
                    style="background:#F1F5F9;color:#64748B;border:1px solid #E2E8F0;border-radius:6px;padding:4px 6px;font-size:11px;cursor:pointer"
                    title="Cancel (Esc)">✕</button>
                </div>
                <div v-else style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600">
                  <span :style="svc.discount > 0 ? 'color:#16A34A;font-weight:700;background:#F0FDF4;padding:2px 6px;border-radius:5px;border:1px solid #BBF7D0' : 'color:#94A3B8'">
                    {{ svc.discount > 0 ? ('-' + admin.formatMoney(svc.discount)) : '₦0' }}
                  </span>
                  <button v-if="isAdminCeoOrSecretary && svc.status !== 'Void' && svc.status !== 'Returned' && !item.collected"
                    @click="openSvcDiscountEdit(svc)"
                    title="Edit service discount"
                    style="background:#F5F3FF;border:1px solid #DDD6FE;color:#7C3AED;cursor:pointer;padding:2px 5px;border-radius:5px;display:inline-flex;align-items:center">
                    <Pencil :size="10" />
                  </button>
                </div>
              </div>

              <!-- Net Cost -->
              <div style="text-align:right;font-size:13px;font-weight:800;color:#0F172A">
                {{ admin.formatMoney(svc.net_cost ?? Math.max(0, (svc.cost || 0) - (svc.discount || 0))) }}
              </div>

              <!-- Status badge -->
              <div style="padding-left:10px">
                <span :style="svcBadge(svc.status)">{{ svc.status || 'Pending' }}</span>
              </div>

              <!-- Technician assignment -->
              <div style="padding-left:10px">
                <div v-if="svc.status === 'Completed' || svc.status === 'Void' || svc.status === 'Returned' || item.collected"
                  style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#334155;background:#F8FAFC;border:1px solid #E2E8F0;padding:6px 9px;border-radius:8px;">
                  <User :size="13" style="color:#7C3AED;flex-shrink:0;" />
                  <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                    {{ svc.technician?.name || svc.technician_name || svc.worker || getTechName(svc.technician_id) || 'Unassigned' }}
                  </span>
                </div>
                <select v-else
                  :value="svc.technician_id || ''"
                  @change="(e) => onAssignTech(svc, e.target.value)"
                  style="width:100%;background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:6px 9px;font-size:12px;color:#475569;font-weight:600;outline:none;cursor:pointer;">
                  <option value="">Unassigned</option>
                  <option v-for="tech in admin.technicians" :key="tech.id" :value="tech.id">{{ tech.name }}</option>
                  <option v-if="svc.technician_id && !admin.technicians.some(t => t.id == svc.technician_id)" :value="svc.technician_id">
                    {{ svc.technician?.name || svc.technician_name || svc.worker || getTechName(svc.technician_id) || ('Staff #' + svc.technician_id) }}
                  </option>
                </select>
              </div>

              <!-- Actions -->
              <div style="display:flex;gap:6px;justify-content:center;align-items:center">
                <template v-if="svc.status !== 'Void' && svc.status !== 'Returned'">
                  <!-- Actions for completed services: Warranty Repair or Expired Badge or No Warranty (admin/ceo/secretary only) -->
                  <template v-if="svc.status === 'Completed'">
                    <button v-if="isAdminCeoOrSecretary && getServiceWarrantyInfo(svc, item).days > 0 && !getServiceWarrantyInfo(svc, item).isExpired"
                      @click="confirmReworkService(svc, item)"
                      style="background:#FFFBEB;color:#D97706;border:1px solid #FDE68A;border-radius:8px;padding:5px 11px;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:5px;white-space:nowrap"
                      title="Re-open service for technician warranty repair">
                      <Wrench :size="12" /> Warranty Repair
                    </button>
                    <span v-else-if="getServiceWarrantyInfo(svc, item).days > 0 && getServiceWarrantyInfo(svc, item).isExpired"
                      style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:8px;padding:5px 11px;font-size:11px;font-weight:700;display:inline-flex;align-items:center;gap:4px;white-space:nowrap"
                      title="Warranty expired. Repair cannot be processed under warranty.">
                      <XCircle :size="12" /> Warranty Expired
                    </span>
                    <span v-else-if="getServiceWarrantyInfo(svc, item).days <= 0"
                      style="background:#F1F5F9;color:#64748B;border:1px solid #E2E8F0;border-radius:8px;padding:5px 11px;font-size:11px;font-weight:600;display:inline-flex;align-items:center;gap:4px;white-space:nowrap"
                      title="This service has no warranty coverage.">
                      No Warranty
                    </span>
                  </template>
                  <!-- Void: admin direct, secretary request (only allowed if not completed & not collected) -->
                  <template v-if="svc.status !== 'Completed' && !item.collected">
                    <button v-if="isAdminOrCeo"
                      @click="confirmVoidService(svc)"
                      style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:8px;padding:5px 11px;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px">
                      <XCircle :size="12" /> Void
                    </button>
                    <button v-else
                      @click="openVoidReqService(svc)"
                      style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:8px;padding:5px 11px;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px">
                      <XCircle :size="12" /> Req. Void
                    </button>
                  </template>
                </template>
                <span v-else-if="svc.status === 'Returned'" style="font-size:11px;color:#1D4ED8;font-weight:700;background:#EFF6FF;padding:4px 9px;border-radius:6px;border:1px solid #BFDBFE">Returned</span>
                <span v-else style="font-size:11px;color:#94A3B8;font-weight:600">—</span>
              </div>
            </div>
          </div>
        </div>
      </template>

        <!-- Product item -->
        <template v-else>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:#F8FAFC;border-radius:10px;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:10px;min-width:180px;flex:1">
              <div style="width:32px;height:32px;border-radius:9px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;flex-shrink:0">
                <Package :size="15" />
              </div>
              <div>
                <div style="font-size:13px;font-weight:700;color:#0F172A" :style="item.is_returned ? 'text-decoration:line-through;color:#94A3B8' : ''">{{ item.name }}</div>
                <div style="font-size:11px;color:#94A3B8;margin-top:2px">
                  Qty: {{ item.qty }} &times; {{ admin.formatMoney(item.price) }}
                  <span v-if="item.returned_qty > 0" style="color:#1D4ED8;font-weight:700;margin-left:6px">
                    ({{ item.returned_qty }} of {{ item.qty }} returned)
                  </span>
                </div>
                <!-- Product Discount Edit -->
                <div style="margin-top:4px">
                  <div v-if="itemDiscountEdit.activeId === item.id" style="display:flex;align-items:center;gap:4px">
                    <input v-model.number="itemDiscountEdit.value"
                      @keyup.enter="saveItemDiscount(item)"
                      @keyup.esc="itemDiscountEdit.activeId = null"
                      type="number" min="0" placeholder="0" autofocus
                      style="width:70px;border:1.5px solid #7C3AED;border-radius:6px;padding:3px 6px;font-size:11px;font-weight:700;outline:none;box-shadow:0 0 0 2px rgba(124,58,237,0.12)" />
                    <button @click="saveItemDiscount(item)" :disabled="itemDiscountEdit.loading"
                      style="background:#7C3AED;color:#fff;border:none;border-radius:6px;padding:3px 7px;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center"
                      title="Save (Enter)">
                      <LoaderCircle v-if="itemDiscountEdit.loading" :size="11" class="animate-spin" />
                      <span v-else>✓</span>
                    </button>
                    <button @click="itemDiscountEdit.activeId = null"
                      style="background:#F1F5F9;color:#64748B;border:1px solid #E2E8F0;border-radius:6px;padding:3px 6px;font-size:11px;cursor:pointer"
                      title="Cancel (Esc)">✕</button>
                  </div>
                  <div v-else style="display:inline-flex;align-items:center;gap:5px;font-size:11px">
                    <span :style="item.discount > 0 ? 'color:#16A34A;font-weight:700;background:#F0FDF4;padding:2px 6px;border-radius:5px;border:1px solid #BBF7D0' : 'color:#94A3B8'">
                      Discount: {{ item.discount > 0 ? ('-' + admin.formatMoney(item.discount)) : '₦0' }}
                    </span>
                    <button v-if="isAdminCeoOrSecretary && !item.voided && !item.is_returned"
                      @click="openItemDiscountEdit(item)"
                      title="Edit product discount"
                      style="background:#F5F3FF;border:1px solid #DDD6FE;color:#7C3AED;cursor:pointer;padding:2px 5px;border-radius:5px;display:inline-flex;align-items:center">
                      <Pencil :size="10" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            <div style="display:flex;align-items:center;gap:10px;margin-right:auto">
              <span v-if="getProductWarrantyInfo(item).status === 'active' || getProductWarrantyInfo(item).status === 'expiring'"
                style="background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0;font-size:11px;font-weight:700;padding:4px 8px;border-radius:6px;display:flex;align-items:center;gap:4px">
                <ShieldCheck :size="12" /> {{ getProductWarrantyInfo(item).daysRemaining }}d left
              </span>
              <span v-else-if="getProductWarrantyInfo(item).status === 'expired'"
                style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;font-size:11px;font-weight:700;padding:4px 8px;border-radius:6px;display:flex;align-items:center;gap:4px">
                <ShieldAlert :size="12" /> Expired
              </span>
              <span v-else-if="getProductWarrantyInfo(item).status === 'pending'"
                style="background:#FFFBEB;color:#D97706;border:1px solid #FDE68A;font-size:11px;font-weight:700;padding:4px 8px;border-radius:6px;display:flex;align-items:center;gap:4px">
                <ShieldCheck :size="12" /> {{ getProductWarrantyInfo(item).warrantyDays }}d pending
              </span>
            </div>

            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <div style="font-size:15px;font-weight:800;color:#7C3AED;margin-right:4px">{{ admin.formatMoney(item.net_total || item.total) }}</div>

              <!-- Paid badge / Mark Paid button -->
              <span v-if="item.is_paid || balance <= 0"
                style="background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0;border-radius:8px;padding:5px 10px;font-size:11px;font-weight:700;display:inline-flex;align-items:center;gap:4px">
                <CheckCheck :size="12" /> Paid
              </span>
              <button v-else-if="isAdminCeoOrSecretary && !item.voided && !item.is_returned"
                @click="openMarkPaidModal(item)"
                style="background:#F5F3FF;color:#7C3AED;border:1px solid #DDD6FE;border-radius:8px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px">
                <Wallet :size="12" /> Mark Paid
              </button>

              <!-- Collected badge / Mark Collected button -->
              <span v-if="item.collected"
                style="background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0;border-radius:8px;padding:5px 10px;font-size:11px;font-weight:700;display:inline-flex;align-items:center;gap:4px">
                <CheckCheck :size="12" /> Collected
              </span>
              <button v-else-if="canCollectItem(item)"
                @click="confirmCollectItem(item)"
                style="background:#15803D;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;box-shadow:0 1px 2px rgba(21,128,61,0.2)">
                <CheckCheck :size="12" /> Mark Collected
              </button>

              <!-- Fully Returned Badge -->
              <span v-if="item.is_returned || (item.returned_qty >= item.qty)"
                style="font-size:11px;font-weight:700;background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE;padding:5px 10px;border-radius:8px">
                Returned (All {{ item.qty }})
              </span>
              <span v-else-if="item.returned_qty > 0"
                style="font-size:11px;font-weight:700;background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE;padding:5px 10px;border-radius:8px">
                Returned ({{ item.returned_qty }}/{{ item.qty }})
              </span>

              <!-- Product Actions Dropdown (•••) -->
              <div v-if="hasProductMoreOptions(item)" class="dropdown-container">
                <button @click.stop="toggleItemMenu(item.id)" class="dropdown-trigger"
                  style="background:#fff;color:#64748B;border:1px solid #E2E8F0;border-radius:8px;padding:5px 7px;font-size:11px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center"
                  title="Product actions">
                  <MoreHorizontal :size="14" />
                </button>
                <div v-if="activeItemMenu === item.id" class="dropdown-menu-box">
                  <!-- Return Product -->
                  <button v-if="!item.voided && item.collected && (!item.is_returned && item.returned_qty < item.qty)"
                    @click="closeAllMenus(); confirmReturnItem(item)"
                    class="dropdown-item">
                    <RotateCcw :size="13" style="color:#2563EB" /> Return Product
                  </button>
                  <!-- Undo Collected -->
                  <button v-if="isAdminOrCeo && item.collected"
                    @click="closeAllMenus(); confirmUndoCollectItem(item)"
                    class="dropdown-item">
                    <RotateCcw :size="13" style="color:#D97706" /> Undo Collected
                  </button>
                  <!-- Void Product -->
                  <template v-if="!item.collected && !item.voided && !item.is_returned">
                    <button v-if="isAdminOrCeo"
                      @click="closeAllMenus(); confirmVoidItem(item)"
                      class="dropdown-item danger">
                      <XCircle :size="13" /> Void Item
                    </button>
                    <button v-else
                      @click="closeAllMenus(); openVoidReqItem(item)"
                      class="dropdown-item danger">
                      <XCircle :size="13" /> Request Void
                    </button>
                  </template>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>

      <!-- PAYMENT HISTORY -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap;gap:8px">
          <div style="font-size:13px;font-weight:700;color:#0F172A">Payment History</div>
          <div style="display:flex;align-items:center;gap:8px">
            <button v-if="isAdminOrCeo && ((order.payments && order.payments.length > 0) || (order.paid || 0) > 0)"
              @click="confirmResetPayments"
              style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:5px"
              title="Reset all payments on this order to ₦0">
              <RotateCcw :size="13" /> Reset Payments
            </button>
            <button v-if="order.pay !== 'paid' && order.status !== 'void'"
              @click="admin.openPayment(order.id)"
              style="background:#16A34A;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:5px">
              <Plus :size="13" /> Add Payment
            </button>
          </div>
        </div>
        <div v-if="!order.payments?.length" style="text-align:center;padding:24px;color:#94A3B8;font-size:13px">No payments recorded yet</div>
        <div v-for="(p, i) in order.payments" :key="i"
          style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid #F1F5F9">
          <div style="display:flex;align-items:center;gap:10px">
            <div style="width:32px;height:32px;border-radius:9px;background:#F0FDF4;color:#16A34A;display:flex;align-items:center;justify-content:center;flex-shrink:0">
              <Wallet :size="14" />
            </div>
            <div>
              <div style="font-size:13px;font-weight:600;color:#334155">
                {{ p.method }}
                <span v-if="p.sender_name" style="font-weight:normal;color:#64748B;font-size:11px"> (from {{ p.sender_name }})</span>
              </div>
              <div style="font-size:11px;color:#94A3B8">
                {{ p.date ? new Date(p.date).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'2-digit' }) : '—' }}
                {{ p.note ? ' · ' + p.note : '' }}
                <span v-if="p.transaction_reference" style="font-family:'JetBrains Mono',monospace;color:#64748B"> · Ref: {{ p.transaction_reference }}</span>
              </div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px">
            <div style="font-size:15px;font-weight:800;color:#16A34A">{{ admin.formatMoney(p.amount) }}</div>
            <button v-if="isAdminOrCeo && (p.id || p.order_id)"
              @click="confirmDeletePayment(p)"
              style="background:#FEF2F2;border:1px solid #FECACA;color:#DC2626;border-radius:6px;padding:5px 9px;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px"
              title="Delete this payment record">
              <Trash2 :size="13" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>

      <!-- REPAIR TIMELINE -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px">
        <div style="font-size:13px;font-weight:700;color:#0F172A;margin-bottom:14px;display:flex;align-items:center;gap:8px">
          <div style="width:28px;height:28px;border-radius:8px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center">
            <Clock :size="14"/>
          </div>
          Repair Timeline
        </div>
        <div style="display:flex;flex-direction:column;gap:0">
          <div v-for="(event, i) in timelineEvents" :key="i" style="display:flex;gap:12px;padding-bottom:16px;position:relative">
            <div style="display:flex;flex-direction:column;align-items:center;flex-shrink:0">
              <div style="width:10px;height:10px;border-radius:50%;background:#7C3AED;flex-shrink:0;margin-top:3px"></div>
              <div v-if="i < timelineEvents.length-1" style="width:2px;flex:1;background:#E2E8F0;margin-top:4px"></div>
            </div>
            <div style="flex:1;min-width:0">
              <div style="font-size:13px;font-weight:600;color:#0F172A">{{ event.msg }}</div>
              <div style="font-size:11px;color:#94A3B8;margin-top:2px">{{ event.date }} · {{ event.time }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- DANGER ZONE -->
      <div style="border:1px solid #FECACA;border-radius:16px;padding:18px">
        <div style="display:flex;align-items:center;gap:7px;margin-bottom:4px">
          <AlertTriangle :size="14" style="color:#DC2626" />
          <div style="font-size:13px;font-weight:700;color:#DC2626">Danger Zone</div>
        </div>
        <div style="font-size:12px;color:#94A3B8;margin-bottom:14px">These actions cannot be undone without owner approval.</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px">
          <template v-if="order.status !== 'collected' && order.status !== 'void'">
            <!-- Admin/CEO: direct void -->
            <template v-if="isAdminOrCeo">
              <button
                @click="admin.showConfirm({ title: 'Void Order', message: 'This entire order will be marked as void. Continue?', confirmLabel: 'Void Order', onConfirm: () => admin.voidOrder(order.id) })"
                style="background:#fff;color:#DC2626;border:1px solid #FECACA;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
                <XCircle :size="14" /> Void Order
              </button>
            </template>
            <!-- Secretary: must request void -->
            <template v-else>
              <button
                @click="openVoidReq('order', null, 'Entire order')"
                style="background:#fff;color:#DC2626;border:1px solid #FECACA;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
                <XCircle :size="14" /> Request Void Order
              </button>
            </template>
          </template>
          <span v-else style="font-size:12px;color:#94A3B8;font-weight:600;display:flex;align-items:center;gap:6px">
            <XCircle :size="14" style="color:#CBD5E1" />
            Order is {{ order.status === 'collected' ? 'collected' : 'voided' }} and cannot be modified.
          </span>
        </div>
      </div>

    </main>

    <!-- CUSTOM QUANTITY RETURN MODAL -->
    <div v-if="returnQtyModal.open" @click.self="returnQtyModal.open = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:50;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:380px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="font-size:16px;font-weight:700;color:#0F172A;margin-bottom:4px">Return Item Quantity</div>
        <div style="font-size:12px;color:#94A3B8;margin-bottom:18px">
          Select how many units of <strong>{{ returnQtyModal.item?.product_name || returnQtyModal.item?.name }}</strong> to return.
        </div>

        <div style="display:flex;flex-direction:column;gap:12px">
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">
              Quantity to Return (Max: {{ (returnQtyModal.item?.qty || 1) - (returnQtyModal.item?.returned_qty || 0) }})
            </label>
            <input v-model.number="returnQtyModal.qty" type="number" min="1" :max="(returnQtyModal.item?.qty || 1) - (returnQtyModal.item?.returned_qty || 0)"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 13px;font-size:14px;font-weight:700;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
          <div v-if="returnQtyModal.error" style="font-size:12px;color:#DC2626;font-weight:600">
            {{ returnQtyModal.error }}
          </div>
        </div>

        <div style="display:flex;gap:10px;margin-top:24px;justify-content:flex-end">
          <button @click="returnQtyModal.open = false"
            style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer">
            Cancel
          </button>
          <button @click="submitReturnQty" :disabled="returnQtyModal.loading"
            style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
            <span v-if="returnQtyModal.loading" style="width:14px;height:14px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Confirm Return
          </button>
        </div>
      </div>
    </div>

    <!-- RECORD PAYMENT MODAL -->
    <div v-if="admin.payOpen" @click.self="admin.payOpen = false"
      style="position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:50;display:flex;align-items:center;justify-content:center;padding:16px">
      <div style="background:#fff;border-radius:18px;padding:24px;width:100%;max-width:400px;box-shadow:0 8px 24px rgba(15,23,42,0.18)">
        <div style="font-size:16px;font-weight:700;color:#0F172A;margin-bottom:4px">Record Payment</div>
        <div style="font-size:12px;color:#94A3B8;margin-bottom:18px">
          Record manual cash, POS, or transfer payment for ticket <strong>{{ order?.id }}</strong>.
        </div>

        <div style="display:flex;flex-direction:column;gap:14px">
          <!-- Amount -->
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">
              Payment Amount (₦)
            </label>
            <input v-model="admin.payAmount" type="number" min="1" placeholder="Enter amount..."
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 13px;font-size:14px;font-weight:700;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>

          <!-- Method -->
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">
              Payment Method
            </label>
            <select v-model="admin.payMethod"
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 13px;font-size:13px;font-weight:600;color:#0F172A;outline:none;box-sizing:border-box;background:#fff">
              <option value="Cash">Cash</option>
              <option value="POS">POS / Card</option>
              <option value="Transfer">Bank Transfer</option>
            </select>
          </div>

          <!-- Note / Reference -->
          <div>
            <label style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.07em;display:block;margin-bottom:5px">
              Note / Reference (Optional)
            </label>
            <input v-model="admin.payNote" type="text" placeholder="e.g. Cash collected by secretary..."
              style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:10px 13px;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box" />
          </div>
        </div>

        <div style="display:flex;gap:10px;margin-top:24px;justify-content:flex-end">
          <button @click="admin.payOpen = false"
            style="background:#fff;color:#374151;border:1px solid #E2E8F0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer">
            Cancel
          </button>
          <button @click="admin.submitPayment(admin.payOrderId)" :disabled="admin.payLoading || !admin.payAmount"
            style="background:#16A34A;color:#fff;border:none;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px">
            <span v-if="admin.payLoading" style="width:14px;height:14px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
            Save Payment
          </button>
        </div>
      </div>
    </div>

  </div>

  <!-- PRINTABLE RECEIPT -->
  <div id="printable-receipt" style="display:none;font-family:'Inter',sans-serif;padding:20px;max-width:300px;margin:0 auto;">
    <div style="text-align:center;margin-bottom:16px;">
      <div style="font-size:18px;font-weight:800;color:#0F172A">{{ admin.settings.shopName }}</div>
      <div style="font-size:12px;color:#64748B">{{ admin.settings.address }}</div>
      <div style="font-size:12px;color:#64748B">{{ admin.settings.phone }}</div>
      <div style="border-top:1px dashed #E2E8F0;margin:10px 0"></div>
    </div>
    <div v-if="order">
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
        <span style="color:#64748B">Ticket</span>
        <span style="font-family:'JetBrains Mono',monospace;font-weight:700;color:#7C3AED">{{ order.id }}</span>
      </div>
      <!--
      <div v-if="order.payment_code" style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
        <span style="color:#64748B">Pay Code</span>
        <span style="font-family:'JetBrains Mono',monospace;font-weight:700;color:#DC2626">{{ order.payment_code }}</span>
      </div>
      -->
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
        <span style="color:#64748B">Date</span><span>{{ order.date }}</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
        <span style="color:#64748B">Customer</span><span style="font-weight:600">{{ order.customer?.name }}</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:10px;">
        <span style="color:#64748B">Phone</span><span>{{ order.customer?.phone }}</span>
      </div>
      <div style="border-top:1px dashed #E2E8F0;padding-top:10px;margin-bottom:10px;">
        <template v-for="item in order.items" :key="item.device||item.name">
          <div v-if="item.kind==='repair'">
            <div style="font-size:11px;font-weight:700;color:#7C3AED;margin-bottom:4px;">{{ item.device }}</div>
            <div v-for="svc in item.services" :key="svc.name" style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:2px;">
              <span>{{ svc.name }}</span><span style="font-weight:600">{{ admin.money(svc.cost) }}</span>
            </div>
          </div>
          <div v-else style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:2px;">
            <span>{{ item.name }} ×{{ item.qty }}</span><span style="font-weight:600">{{ admin.money(item.total) }}</span>
          </div>
        </template>
      </div>
      <div style="border-top:1px dashed #E2E8F0;padding-top:10px;">
        <div v-if="order.discount>0" style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px;">
          <span style="color:#64748B">Subtotal</span><span>{{ admin.money(order.subtotal || order.total) }}</span>
        </div>
        <div v-if="order.discount>0" style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px;">
          <span style="color:#64748B">Discount</span><span style="color:#16A34A">-{{ admin.money(order.discount) }}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:14px;font-weight:800;margin-bottom:3px;">
          <span>Total</span><span>{{ admin.money(order.total) }}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px;">
          <span style="color:#64748B">Paid</span><span style="color:#16A34A;font-weight:600">{{ admin.money(order.paid) }}</span>
        </div>
        <div v-if="order.total - order.paid > 0" style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;">
          <span style="color:#DC2626">Balance Due</span><span style="color:#DC2626">{{ admin.money(order.total - order.paid) }}</span>
        </div>
        <div v-else-if="order.total - order.paid < 0" style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;">
          <span style="color:#16A34A">Overpaid (Change Due)</span><span style="color:#16A34A">{{ admin.money(Math.abs(order.total - order.paid)) }}</span>
        </div>
      </div>
      <!--
      <div v-if="order.payment_code && (order.total - order.paid > 0)" style="margin-top:16px;background:#FEF2F2;border:1px dashed #FECACA;border-radius:8px;padding:12px;text-align:center;">
        <div style="font-size:11px;font-weight:700;color:#DC2626;margin-bottom:4px;text-transform:uppercase;letter-spacing:0.05em;">Bank Transfer</div>
        <div style="font-size:10px;color:#991B1B;line-height:1.4;">Please include code <strong style="font-family:'JetBrains Mono',monospace;font-size:12px;">{{ order.payment_code }}</strong> in your transfer narration.</div>
      </div>
      -->
      <div style="text-align:center;margin-top:16px;font-size:11px;color:#64748B;border-top:1px dashed #E2E8F0;padding-top:12px;">
        {{ admin.settings.receiptFooter }}
      </div>
    </div>
  </div>
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import { ref, computed, reactive, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Plus, Package, Phone, Wallet, Smartphone, XCircle, AlertTriangle, Printer, Clock, RotateCcw, Pencil, CheckCheck, Banknote, Wrench, ShieldCheck, ShieldAlert, LoaderCircle, Copy, Check, User, Trash2, MoreHorizontal } from 'lucide-vue-next'

import { useAdminStore } from '../../stores/adminStore'
import { useAuthStore } from '../../stores/authStore'

const route = useRoute()
const router = useRouter()
const admin = useAdminStore()
const auth  = useAuthStore()

// ── Dropdown Menus ─────────────────────────────────────────────────────────
const headerMenuOpen = ref(false)
const activeItemMenu = ref(null)

function toggleItemMenu(itemId) {
  activeItemMenu.value = activeItemMenu.value === itemId ? null : itemId
}

function closeAllMenus() {
  headerMenuOpen.value = false
  activeItemMenu.value = null
}

onMounted(() => {
  window.addEventListener('click', (e) => {
    if (!e.target.closest('.dropdown-trigger') && !e.target.closest('.dropdown-menu-box')) {
      closeAllMenus()
    }
  })
})

const hasHeaderMoreOptions = computed(() => {
  if (!order.value) return false
  const isCollected = order.value.status === 'collected' || ((order.value.items || []).length > 0 && (order.value.items || []).every(i => i.collected))
  const canUndo = isAdminOrCeo.value && isCollected
  const canReturn = isCollected && !order.value.is_returned && (order.value.items || []).some(i => i.collected && !i.is_returned && !i.voided)
  const canReset = isAdminOrCeo.value && ((order.value.payments && order.value.payments.length > 0) || (order.value.paid || 0) > 0)
  return Boolean(canUndo || canReturn || canReset)
})

function hasDeviceMoreOptions(item) {
  if (!item) return false
  const canUndo = isAdminOrCeo.value && item.collected
  const canWarranty = isAdminCeoOrSecretary.value && !item.voided && !item.is_returned && (item.services || []).some(s => s.status === 'Completed' && getServiceWarrantyInfo(s, item).days > 0 && !getServiceWarrantyInfo(s, item).isExpired)
  const canReturn = item.collected && !item.is_returned && !item.voided
  const canVoid = !item.voided && !item.is_returned && !item.collected
  return Boolean(canUndo || canWarranty || canReturn || canVoid)
}

function hasProductMoreOptions(item) {
  if (!item) return false
  const canUndo = isAdminOrCeo.value && item.collected
  const canReturn = item.collected && !item.is_returned && !item.voided && ((item.qty || 1) - (item.returned_qty || 0) > 0)
  const canVoid = !item.collected && !item.voided && !item.is_returned
  return Boolean(canUndo || canReturn || canVoid)
}

function goBack() {
  if (window.history.state && window.history.state.back) {
    router.back()
  } else {
    router.push(auth.user?.role === 'secretary' ? '/secretary/orders' : '/admin/orders')
  }
}

const isAdminOrCeo = computed(() => ['admin', 'ceo'].includes((auth.viewRole || auth.role || auth.user?.role || '').toLowerCase()))
const isAdminCeoOrSecretary = computed(() => ['admin', 'ceo', 'secretary'].includes((auth.viewRole || auth.role || auth.user?.role || '').toLowerCase()))

const ticketId = computed(() => String(route.params.ticketId || '').trim())
const localOrder = ref(null)
const order = computed(() => {
  if (localOrder.value) {
    return localOrder.value
  }
  const tId = ticketId.value.toLowerCase()
  const found = admin.orders.find(o => 
    String(o.id || '').toLowerCase() === tId || 
    String(o.ticket_id || '').toLowerCase() === tId || 
    String(o.rawId || '').toLowerCase() === tId
  )
  return found || null
})
const pageLoading = ref(true)

function getTechName(id) {
  if (!id) return null
  const t = (admin.technicians || []).find(tech => tech.id == id)
  if (t) return t.name
  const s = (admin.staff || []).find(u => u.id == id)
  if (s) return s.name
  return null
}

async function loadCurrentOrder() {
  const tId = ticketId.value
  if (!tId) return
  localOrder.value = null
  pageLoading.value = true
  try {
    const promises = [
      admin.reloadOrder(tId),
    ]
    if (!admin.technicians.length) promises.push(admin.fetchTechnicians())
    if (!admin.services.length) promises.push(admin.fetchServices())
    if (isAdminOrCeo.value && !admin.staff.length) promises.push(admin.fetchUsers())
    
    const [res] = await Promise.all(promises)
    if (res) {
      localOrder.value = res
    }
  } catch (err) {
    console.error('Failed to load order details:', err)
  } finally {
    pageLoading.value = false
  }
}

onMounted(loadCurrentOrder)
watch(() => route.params.ticketId, (newId, oldId) => {
  if (newId && newId !== oldId) {
    loadCurrentOrder()
  }
})
const balance = computed(() => (order.value?.total || 0) - (order.value?.paid || 0))

// ── Line Discounts Total ─────────────────────────────────────────────────────
const totalItemDiscounts = computed(() => {
  if (!order.value?.items) return 0
  let total = 0
  for (const item of order.value.items) {
    if (item.kind === 'repair' || item.type === 'repair' || (item.services && item.services.length > 0)) {
      for (const svc of (item.services || [])) {
        if (!['Void', 'Voided', 'Returned'].includes(svc.status)) {
          total += Number(svc.discount || 0)
        }
      }
    } else {
      if (!item.voided && !item.is_returned) {
        total += Number(item.discount || 0)
      }
    }
  }
  return total
})

// ── Technician assignment ────────────────────────────────────────────────────
async function onAssignTech(svc, techId) {
  const currentTicketId = ticketId.value || order.value?.ticket_id
  const updated = await admin.assignTechnician(svc.id, techId || null, currentTicketId)
  if (updated) localOrder.value = updated
}

// ── Edit Order (admin) → navigate to POS pre-filled ─────────────────────────
function handleEditOrder() {
  admin.openPosForEdit(order.value)
  router.push(auth.role === 'secretary' ? '/secretary/pos' : '/admin/pos')
}

// ── Inline order discount edit ─────────────────────────────────────────────────
const discountEdit = reactive({ active: false, value: 0, loading: false })

function openDiscountEdit() {
  discountEdit.value = order.value?.discount || 0
  discountEdit.active = true
}

async function saveDiscount() {
  discountEdit.loading = true
  try {
    const currentTicketId = ticketId.value || order.value?.ticket_id
    const updated = await admin.updateOrderDiscount(currentTicketId, Number(discountEdit.value) || 0)
    if (updated) localOrder.value = updated
    discountEdit.active = false
  } finally {
    discountEdit.loading = false
  }
}

// ── Inline service discount edit ───────────────────────────────────────────────
const svcDiscountEdit = reactive({ activeId: null, value: 0, loading: false })

function openSvcDiscountEdit(svc) {
  svcDiscountEdit.activeId = svc.id
  svcDiscountEdit.value = svc.discount || 0
}

async function saveSvcDiscount(svc) {
  svcDiscountEdit.loading = true
  try {
    const currentTicketId = ticketId.value || order.value?.ticket_id
    const updated = await admin.updateServiceDiscount(svc.id, svcDiscountEdit.value, currentTicketId)
    if (updated) localOrder.value = updated
    svcDiscountEdit.activeId = null
  } finally {
    svcDiscountEdit.loading = false
  }
}

// ── Inline product discount edit ───────────────────────────────────────────────
const itemDiscountEdit = reactive({ activeId: null, value: 0, loading: false })

function openItemDiscountEdit(item) {
  itemDiscountEdit.activeId = item.id
  itemDiscountEdit.value = item.discount || 0
}

async function saveItemDiscount(item) {
  itemDiscountEdit.loading = true
  try {
    const currentTicketId = ticketId.value || order.value?.ticket_id
    const updated = await admin.updateItemDiscount(item.id, itemDiscountEdit.value, currentTicketId)
    if (updated) localOrder.value = updated
    itemDiscountEdit.activeId = null
  } finally {
    itemDiscountEdit.loading = false
  }
}

// ── Available Global Payment Pool ───────────────────────────────────────────
const availableGlobalPool = computed(() => {
  if (!order.value) return 0
  const totalPaid = Number(order.value.paid || order.value.amount_paid || 0)
  const otherItemsPaid = (order.value.items || [])
    .filter(i => i.is_paid && !i.voided && !i.is_returned)
    .reduce((s, i) => s + Number(i.paid_amount || i.net_total || i.total || 0), 0)
  return Math.max(0, totalPaid - otherItemsPaid)
})

function getItemNetCost(item) {
  if (item.kind === 'repair' || item.type === 'repair' || (item.services && item.services.length > 0)) {
    const activeSvcs = (item.services || []).filter(s => s.status !== 'Void' && s.status !== 'Voided' && s.status !== 'Returned')
    const gross = activeSvcs.reduce((sum, s) => sum + Number(s.cost || 0), 0)
    const disc = activeSvcs.reduce((sum, s) => sum + Number(s.discount || 0), 0)
    return Math.max(0, gross - disc)
  }
  const qty = Math.max(0, (item.qty || 1) - (item.returned_qty || 0))
  const gross = qty * Number(item.unit_price || item.price || 0)
  const disc = Number(item.discount || 0)
  return Math.max(0, gross - disc)
}

function openMarkPaidModal(item) {
  const itemCost = getItemNetCost(item)
  const name = item.deviceName || item.device || item.name || 'this device'
  const currentTicketId = ticketId.value || order.value?.ticket_id
  const pool = availableGlobalPool.value

  if (pool <= 0) {
    admin.toast('warning', `No unassigned funds recorded on this order (₦0 available in pool). Please use "Add Payment" to record customer payment first.`, 6000)
    return
  }

  if (pool < itemCost) {
    admin.toast('warning', `Insufficient funds! Only ${admin.formatMoney(pool)} available in order pool vs ${admin.formatMoney(itemCost)} required for "${name}". Please record remaining payment via "Add Payment" first.`, 6500)
    return
  }

  admin.showConfirm({
    title: 'Mark Device as Paid',
    message: `Allocate ${admin.formatMoney(itemCost)} from the available order funds (${admin.formatMoney(pool)} available in pool) to mark "${name}" as Paid?`,
    confirmLabel: 'Mark as Paid',
    onConfirm: async () => {
      const updated = await admin.markItemPaid(item.id, {}, currentTicketId)
      if (updated) localOrder.value = updated
    },
  })
}

// ── Request Edit (secretary) ─────────────────────────────────────────────────
const editReqModal = reactive({ open: false, loading: false, reason: '' })

async function submitEditRequest() {
  if (!editReqModal.reason.trim()) return
  editReqModal.loading = true
  try {
    await admin.requestEditOrder(order.value.id, editReqModal.reason)
    editReqModal.open = false
  } finally {
    editReqModal.loading = false
  }
}

// ── Void request (secretary) ─────────────────────────────────────────────────
const voidReq = reactive({ open: false, loading: false, targetType: '', targetId: null, label: '', reason: '' })

function getProductWarrantyInfo(item) {
  const product = item.inventory || admin.inventory.find(p => p.id === item.inventory_id)
  const rawDays = product?.warranty_days ?? 0
  const days = Math.max(0, parseInt(rawDays, 10) || 0)

  if (days <= 0) {
    return { status: 'none', daysRemaining: 0, warrantyDays: 0 }
  }

  const collectedDateRaw = item.collected_at || order.value?.created_at
  const isCollected = Boolean(item.collected || item.collected_at)

  if (!isCollected) {
    return { status: 'pending', daysRemaining: days, warrantyDays: days }
  }

  const startDate = collectedDateRaw ? new Date(collectedDateRaw) : new Date()
  const expiryDate = new Date(startDate.getTime())
  expiryDate.setDate(expiryDate.getDate() + days)

  const today = new Date()
  const diffMs = expiryDate.getTime() - today.getTime()
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

  if (daysRemaining < 0) {
    return { status: 'expired', daysRemaining, warrantyDays: days }
  } else if (daysRemaining <= 7) {
    return { status: 'expiring', daysRemaining, warrantyDays: days }
  } else {
    return { status: 'active', daysRemaining, warrantyDays: days }
  }
}

function openVoidReq(targetType, targetId, label) {
  Object.assign(voidReq, { open: true, loading: false, targetType, targetId, label, reason: '' })
}

function confirmReturnService(svc, item) {
  const info = getServiceWarrantyInfo(svc, item)
  if (info.isExpired) {
    admin.toast('error', `Warranty Expired! The ${info.days}-day warranty for "${svc.name}" expired ${Math.abs(info.daysRemaining)} days ago on ${info.expiryFormatted}. Return or refund cannot be processed.`)
    return
  }

  admin.showConfirm({
    title: 'Return Service & Refund',
    message: `Return "${svc.name}" (${admin.money(svc.cost)})? This amount will be deducted from the order total.`,
    confirmLabel: 'Return & Refund',
    onConfirm: () => admin.returnService(svc.id, order.value.id),
  })
}

function getServiceWarrantyInfo(svc, item) {
  const svcName = String(svc?.service_name || svc?.name || 'Repair Service').trim().toLowerCase()
  const svcDef = (admin.services || []).find(s =>
    String(s.name || '').trim().toLowerCase() === svcName ||
    (svc?.service_id && String(s.id) === String(svc.service_id))
  )
  const rawDays = svcDef?.warranty_days ?? svc?.warranty_days ?? svc?.service?.warranty_days ?? 0
  const days = Math.max(0, parseInt(rawDays, 10) || 0)

  if (days <= 0) {
    return {
      days: 0,
      daysRemaining: 0,
      expiryFormatted: 'No Warranty',
      label: 'No Warranty',
      status: 'none',
      color: '#64748B',
      bg: '#F1F5F9',
      border: '#E2E8F0',
      isExpired: false
    }
  }

  const isCollected = Boolean(item?.collected || item?.collected_at || order.value?.status === 'collected')
  const collectedDateRaw = item?.collected_at || order.value?.collected_at || order.value?.created_at

  if (!isCollected) {
    return {
      days,
      daysRemaining: days,
      expiryFormatted: 'Starts on Collection',
      label: `${days}d Warranty (Starts on collection)`,
      status: 'pending',
      color: '#2563EB',
      bg: '#EFF6FF',
      border: '#BFDBFE',
      isExpired: false
    }
  }

  const startDate = collectedDateRaw ? new Date(collectedDateRaw) : new Date()
  const expiryDate = new Date(startDate.getTime())
  expiryDate.setDate(expiryDate.getDate() + days)

  const today = new Date()
  const diffMs = expiryDate.getTime() - today.getTime()
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  const expiryFormatted = expiryDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

  if (daysRemaining < 0) {
    return {
      days,
      daysRemaining,
      expiryFormatted,
      label: `Warranty Expired (${Math.abs(daysRemaining)}d ago)`,
      status: 'expired',
      color: '#DC2626',
      bg: '#FEF2F2',
      border: '#FECACA',
      isExpired: true
    }
  } else if (daysRemaining <= 7) {
    return {
      days,
      daysRemaining,
      expiryFormatted,
      label: `Warranty Expiring (${daysRemaining}d left)`,
      status: 'expiring',
      color: '#D97706',
      bg: '#FFFBEB',
      border: '#FDE68A',
      isExpired: false
    }
  } else {
    return {
      days,
      daysRemaining,
      expiryFormatted,
      label: `Warranty Active (${daysRemaining}d left)`,
      status: 'active',
      color: '#15803D',
      bg: '#F0FDF4',
      border: '#BBF7D0',
      isExpired: false
    }
  }
}

function confirmReworkService(svc, item) {
  const info = getServiceWarrantyInfo(svc, item)

  if (!info.days || info.days <= 0 || info.status === 'none') {
    admin.toast('error', `No Warranty! "${svc.name}" has no warranty coverage and cannot be processed for warranty repair.`)
    return
  }

  if (info.isExpired) {
    admin.toast('error', `Warranty Expired! The ${info.days}-day warranty for "${svc.name}" expired ${Math.abs(info.daysRemaining)} days ago on ${info.expiryFormatted}. Warranty repair cannot be processed.`)
    return
  }

  const title = '🛡️ Active Warranty Repair'
  const timeDesc = info.status === 'pending'
    ? `${info.days}-day warranty (starts on collection)`
    : `${info.daysRemaining} days remaining, expires ${info.expiryFormatted}`
  const message = `"${svc.name}" (${timeDesc}).\n\nRe-open for technician warranty repair?`

  const currentTicketId = ticketId.value || order.value?.ticket_id
  admin.showConfirm({
    title,
    message,
    confirmLabel: 'Start Warranty Repair',
    onConfirm: async () => {
      const updated = await admin.reworkService(svc.id, currentTicketId)
      if (updated) localOrder.value = updated
    },
  })
}

function confirmReworkDevice(item) {
  const activeSvcs = (item.services || []).filter(s => s.status !== 'Void')
  const validWarrantySvcs = activeSvcs.filter(s => getServiceWarrantyInfo(s, item).days > 0 && !getServiceWarrantyInfo(s, item).isExpired)
  const deviceName = item.deviceName || item.device || item.name || 'this device'

  if (!validWarrantySvcs.length) {
    admin.toast('error', `No Warranty! None of the services on "${deviceName}" have active warranty coverage.`)
    return
  }

  if (validWarrantySvcs.length === 1) {
    confirmReworkService(validWarrantySvcs[0], item)
    return
  }

  const currentTicketId = ticketId.value || order.value?.ticket_id
  admin.showConfirm({
    title: 'Warranty Repair for Device',
    message: `Send "${deviceName}" back for warranty repair? All eligible services on this device will revert to "In Progress" for the technician.`,
    confirmLabel: 'Start Warranty Repair',
    onConfirm: async () => {
      for (const s of validWarrantySvcs) {
        const updated = await admin.reworkService(s.id, currentTicketId)
        if (updated) localOrder.value = updated
      }
    }
  })
}

function confirmVoidService(svc) {
  const currentTicketId = ticketId.value || order.value?.ticket_id
  admin.showConfirm({
    title: 'Void Service',
    message: 'Void "' + svc.name + '"? This cannot be undone.',
    confirmLabel: 'Void',
    onConfirm: async () => {
      const updated = await admin.voidService(svc.id, currentTicketId)
      if (updated) localOrder.value = updated
    },
  })
}

const returnQtyModal = reactive({ open: false, loading: false, item: null, qty: 1, error: '' })

function openReturnQtyModal(item) {
  returnQtyModal.item = item
  returnQtyModal.qty = 1
  returnQtyModal.error = ''
  returnQtyModal.open = true
}

async function submitReturnQty() {
  const item = returnQtyModal.item
  const max = (item?.qty || 1) - (item?.returned_qty || 0)
  const qty = Number(returnQtyModal.qty)

  if (!qty || qty < 1 || qty > max) {
    returnQtyModal.error = `Please enter a valid quantity between 1 and ${max}.`
    return
  }

  returnQtyModal.loading = true
  try {
    const currentTicketId = ticketId.value || order.value?.ticket_id
    const updated = await admin.returnItem(item.id, currentTicketId, qty)
    if (updated) localOrder.value = updated
    returnQtyModal.open = false
  } finally {
    returnQtyModal.loading = false
  }
}

function confirmReturnItem(item) {
  const isRepairDevice = item.kind === 'repair' || item.type === 'repair' || (item.services && item.services.length > 0)
  const name = item.deviceName || item.device || item.name || 'this device'
  const currentTicketId = ticketId.value || order.value?.ticket_id

  if (isRepairDevice) {
    const activeSvcs = (item.services || []).filter(s => s.status !== 'Returned' && s.status !== 'Void')
    const hasActiveWarranty = activeSvcs.some(s => getServiceWarrantyInfo(s, item).days > 0 && !getServiceWarrantyInfo(s, item).isExpired)
    if (!hasActiveWarranty && activeSvcs.length > 0) {
      admin.toast('error', `Warranty Expired! The warranty period for "${name}" has expired or has no warranty. Returns or refunds cannot be processed.`)
      return
    }

    if (activeSvcs.length === 1) {
      const singleSvc = activeSvcs[0]
      admin.showConfirm({
        title: 'Return Service',
        message: `Return "${singleSvc.name || singleSvc.service_name}" (${admin.money(singleSvc.cost)}) on "${name}"?`,
        confirmLabel: 'Return Service',
        onConfirm: async () => {
          const updated = await admin.returnService(singleSvc.id, currentTicketId)
          if (updated) localOrder.value = updated
        },
      })
      return
    }

    const serviceListStr = activeSvcs.map(s => `• ${s.name || s.service_name} (${admin.money(s.cost)})`).join('\n')
    const message = serviceListStr
      ? `This device has ${activeSvcs.length} active services:\n${serviceListStr}\n\nTo return a PARTICULAR service, click "Return" next to that specific service in the table.\n\nDo you want to return ALL ${activeSvcs.length} services for "${name}"?`
      : `Return device "${name}" and all its services?`

    admin.showConfirm({
      title: 'Return All Services on Device',
      message,
      confirmLabel: 'Return All Services',
      onConfirm: async () => {
        const updated = await admin.returnItem(item.id, currentTicketId, 1)
        if (updated) localOrder.value = updated
      },
    })
    return
  }

  const pInfo = getProductWarrantyInfo(item)
  if (pInfo.status === 'expired') {
    admin.toast('error', `Warranty Expired! The warranty period for "${name}" has expired. Return cannot be processed.`)
    return
  }

  const maxAvailable = (item.qty || 1) - (item.returned_qty || 0)
  if (maxAvailable > 1) {
    openReturnQtyModal(item)
  } else {
    admin.showConfirm({
      title: 'Return Product Item',
      message: `Return "${name}"? Stock will be restored to store inventory.`,
      confirmLabel: 'Return Product',
      onConfirm: async () => {
        const updated = await admin.returnItem(item.id, currentTicketId, 1)
        if (updated) localOrder.value = updated
      },
    })
  }
}

function confirmReturnOrder() {
  const returnableItems = (order.value?.items || []).filter(i => i.collected && !i.is_returned && !i.voided)
  if (!returnableItems.length) {
    admin.toast('error', 'No collected items eligible to return')
    return
  }

  const eligibleWithWarranty = returnableItems.filter(i => {
    if (i.kind === 'repair' || i.type === 'repair' || (i.services && i.services.length > 0)) {
      return (i.services || []).some(s => getServiceWarrantyInfo(s, i).days > 0 && !getServiceWarrantyInfo(s, i).isExpired)
    }
    return getProductWarrantyInfo(i).status !== 'expired'
  })

  if (!eligibleWithWarranty.length) {
    admin.toast('error', 'Warranty Expired! All items on this order have expired or have no warranties. Returns cannot be processed.')
    return
  }

  const currentTicketId = ticketId.value || order.value?.ticket_id
  admin.showConfirm({
    title: 'Return Entire Order',
    message: `Return all ${returnableItems.length} collected item(s)? Stock will be restored for product items.`,
    confirmLabel: 'Return All',
    onConfirm: async () => {
      for (const item of returnableItems) {
        const updated = await admin.returnItem(item.id, currentTicketId)
        if (updated) localOrder.value = updated
      }
    },
  })
}

function confirmVoidItem(item) {
  const name = item.deviceName || item.device || 'this device'
  const currentTicketId = ticketId.value || order.value?.ticket_id
  admin.showConfirm({
    title: 'Void Device',
    message: 'Void "' + name + '" and all its services? This cannot be undone.',
    confirmLabel: 'Void Device',
    onConfirm: async () => {
      const updated = await admin.voidItem(item.id, currentTicketId)
      if (updated) localOrder.value = updated
    },
  })
}

// ── Collect ───────────────────────────────────────────────────────────────────
// An item can be collected when services are Completed, OR if it's voided (unrepaired pickup), even if unpaid (on debt/credit)
function canCollectItem(item) {
  if (item.collected || item.is_returned) return false
  if (item.voided) return true

  if (item.kind === 'repair' || item.type === 'repair' || (item.services && item.services.length > 0)) {
    const active = (item.services || []).filter(s => s.status !== 'Void' && s.status !== 'Returned')
    if (!active.length && (item.services || []).length > 0) {
      // All services are void -> can be collected as unrepaired pickup
      return true
    }
    return active.length > 0 && active.every(s => s.status === 'Completed')
  }
  // product items — no service check needed
  return true
}

const canMarkAllCollected = computed(() => {
  if (!order.value) return false
  const uncollected = (order.value.items || []).filter(i => !i.collected && !i.is_returned)
  if (!uncollected.length) return false
  return uncollected.every(i => canCollectItem(i))
})

function confirmCollectItem(item) {
  const name = item.deviceName || item.device || item.name || 'this item'
  const currentTicketId = ticketId.value || order.value?.ticket_id
  const isItemPaid = item.is_paid || (balance.value <= 0 && (order.value?.paid || 0) > 0)
  
  let message = `Confirm that "${name}" has been collected by the customer?`
  if (!isItemPaid && balance.value > 0) {
    message += `\n\n⚠️ Note: There is an outstanding balance of ${admin.money(balance.value)} remaining on this order.`
  }

  admin.showConfirm({
    title: 'Mark as Collected',
    message,
    confirmLabel: (!isItemPaid && balance.value > 0) ? 'Collect (Unpaid / Debt)' : 'Mark Collected',
    onConfirm: async () => {
      const updated = await admin.markItemCollected(item.id, currentTicketId)
      if (updated) localOrder.value = updated
    },
  })
}

function confirmMarkAllCollected() {
  const count = (order.value.items || []).filter(i => !i.collected && !i.voided && !i.is_returned).length
  const currentTicketId = ticketId.value || order.value?.ticket_id
  
  let message = `Mark all ${count} item(s) as collected by the customer? This will lock the order.`
  if (balance.value > 0) {
    message += `\n\n⚠️ Note: There is an outstanding balance of ${admin.money(balance.value)} remaining on this order.`
  }

  admin.showConfirm({
    title: 'Mark All as Collected',
    message,
    confirmLabel: (balance.value > 0) ? 'Collect All (Unpaid / Debt)' : 'Mark All Collected',
    onConfirm: async () => {
      const updated = await admin.markAllCollected(order.value)
      if (updated) localOrder.value = updated
    },
  })
}

function confirmUndoCollectItem(item) {
  const name = item.deviceName || item.device || item.name || 'this item'
  const currentTicketId = ticketId.value || order.value?.ticket_id
  admin.showConfirm({
    title: 'Undo Collection',
    message: `Undo collection status for "${name}"? The device and order will be unlocked for further handling.`,
    confirmLabel: 'Undo Collection',
    onConfirm: async () => {
      const updated = await admin.unmarkItemCollected(item.id, currentTicketId)
      if (updated) localOrder.value = updated
    },
  })
}

function confirmUndoAllCollected() {
  const currentTicketId = ticketId.value || order.value?.ticket_id
  admin.showConfirm({
    title: 'Undo Entire Order Collection',
    message: `Undo collection for all items on this order? The order will be unlocked.`,
    confirmLabel: 'Undo Collection',
    onConfirm: async () => {
      const updated = await admin.unmarkAllCollected(order.value)
      if (updated) localOrder.value = updated
    },
  })
}

function confirmDeletePayment(p) {
  const currentTicketId = ticketId.value || order.value?.ticket_id
  admin.showConfirm({
    title: 'Delete Payment Entry',
    message: `Delete this ${admin.formatMoney(p.amount)} (${p.method}) payment entry? Order balance and totals will be updated.`,
    confirmLabel: 'Delete Payment',
    onConfirm: async () => {
      const updated = await admin.deletePayment(p.id, currentTicketId)
      if (updated) localOrder.value = updated
    },
  })
}

function confirmResetPayments() {
  const currentTicketId = ticketId.value || order.value?.ticket_id
  admin.showConfirm({
    title: 'Reset All Payments',
    message: `Erase all recorded payment entries for this order? Amount paid will be set to ₦0 and order marked as Unpaid.`,
    confirmLabel: 'Reset All Payments',
    onConfirm: async () => {
      const updated = await admin.resetOrderPayments(currentTicketId)
      if (updated) localOrder.value = updated
    },
  })
}

function openVoidReqService(svc) {
  openVoidReq('service', svc.id, 'Service: ' + svc.name)
}

function openVoidReqItem(item) {
  openVoidReq('item', item.id, 'Device: ' + (item.deviceName || item.device || 'device'))
}

async function submitVoidRequest() {
  if (!voidReq.reason.trim()) return
  voidReq.loading = true
  await admin.requestVoid(order.value.id, voidReq.targetType, voidReq.targetId, voidReq.reason)
  voidReq.open = false
  voidReq.loading = false
}

// ── Copy payment code ────────────────────────────────────────────────────────
const codeCopied = ref(false)
let codeCopyTimer = null

function copyPaymentCode() {
  const code = order.value?.payment_code
  if (!code) return
  navigator.clipboard.writeText(code).then(() => {
    codeCopied.value = true
    clearTimeout(codeCopyTimer)
    codeCopyTimer = setTimeout(() => { codeCopied.value = false }, 2000)
  })
}

// ── Print ────────────────────────────────────────────────────────────────────
function printReceipt() {

  const el = document.getElementById('printable-receipt')
  if (!el) return
  el.style.display = 'block'
  window.print()
  el.style.display = 'none'
}

// ── Timeline ─────────────────────────────────────────────────────────────────
const timelineEvents = computed(() => {
  if (!order.value) return []
  const events = []
  order.value.payments.forEach(p => {
    events.push({ msg: `Payment received: ${admin.money(p.amount)} via ${p.method}`, date: '—', time: p.date })
  })
  const statusMap = {
    pending:     'Order created & waiting for technician',
    in_progress: 'Work started on device',
    ready:       'Device ready for pickup',
    completed:   'Repair completed',
    collected:   'Device collected by customer',
    void:        'Order voided',
  }
  events.push({ msg: statusMap[order.value.status] || 'Status: ' + order.value.status, date: order.value.date, time: '—' })
  const log = admin.activityLog?.[order.value.id] || []
  return [...log, ...events.reverse()]
})

// ── Helpers ──────────────────────────────────────────────────────────────────
function svcBadge(status) {
  const s = (status || 'pending').toLowerCase().replace(' ', '_')
  const m = {
    pending:     'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
    in_progress: 'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
    completed:   'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
    void:        'background:#F1F5F9;color:#94A3B8;border:1px solid #E2E8F0',
  }
  return (m[s] || m.pending) + ';display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700'
}

function statusBadge(s) {
  const m = {
    pending:     'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
    in_progress: 'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
    ready:       'background:#F5F3FF;color:#6D28D9;border:1px solid #DDD6FE',
    completed:   'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
    collected:   'background:#1E293B;color:#fff;border:1px solid #334155',
    void:        'background:#F1F5F9;color:#94A3B8;border:1px solid #E2E8F0',
    voided:      'background:#F1F5F9;color:#94A3B8;border:1px solid #E2E8F0',
    settled:     'background:#F1F5F9;color:#475569;border:1px solid #E2E8F0',
    paid:        'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
    part:        'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
    unpaid:      'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA',
    refunded:    'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
    refund_due:  'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA',
  }
  const key = (s || '').toLowerCase().replace(/\s+/g, '_')
  return (m[key] || m.void) + ';display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700'
}
</script>

<style scoped>
@keyframes spin { to { transform: rotate(360deg) } }

.dropdown-container {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.dropdown-menu-box {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  background: #ffffff;
  border: 1px solid #E2E8F0;
  border-radius: 12px;
  box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.15), 0 8px 10px -6px rgba(15, 23, 42, 0.1);
  min-width: 175px;
  padding: 6px;
  z-index: 60;
  display: flex;
  flex-direction: column;
  gap: 2px;
  animation: dropdownFadeIn 0.15s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes dropdownFadeIn {
  from {
    opacity: 0;
    transform: translateY(-4px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.dropdown-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: #334155;
  font-size: 12px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.12s, color 0.12s;
}

.dropdown-item:hover {
  background: #F1F5F9;
  color: #0F172A;
}

.dropdown-item.danger {
  color: #DC2626;
}

.dropdown-item.danger:hover {
  background: #FEF2F2;
  color: #B91C1C;
}
</style>
