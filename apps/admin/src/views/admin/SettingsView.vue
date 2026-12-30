<template>
  <div style="min-height:100vh;background:#F1F5F9;padding-bottom:80px;">

    <!-- Header -->
    <div style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:32px;height:32px;border-radius:9px;background:#F8FAFC;border:1px solid #E2E8F0;display:flex;align-items:center;justify-content:center;">
          <Settings :size="16" style="color:#374151;" />
        </div>
        <div>
          <div style="font-size:14px;font-weight:700;color:#0F172A;line-height:1.2;">Settings</div>
          <div style="font-size:11px;color:#94A3B8;font-weight:500;">Shop configuration</div>
        </div>
      </div>
      <button @click="onSave" style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;">
        <Check :size="14" /> Save Changes
      </button>
    </div>

    <div style="max-width:760px;margin:0 auto;padding:24px;display:flex;flex-direction:column;gap:16px;">

      <!-- Shop Profile Card -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;">
        <div style="font-size:13px;font-weight:700;color:#0F172A;margin-bottom:16px;">Shop Profile</div>
        <div style="display:flex;flex-direction:column;gap:14px;">

          <!-- Shop Name -->
          <div>
            <label style="font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#64748B;display:block;margin-bottom:5px;">Shop Name</label>
            <input v-model="admin.settings.shopName" class="s-input" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
          </div>

          <!-- Phone + Currency (2-col) -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
            <div>
              <label style="font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#64748B;display:block;margin-bottom:5px;">Phone</label>
              <input v-model="admin.settings.phone" class="s-input" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
            </div>
            <div>
              <label style="font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#64748B;display:block;margin-bottom:5px;">Currency</label>
              <input v-model="admin.settings.currency" class="s-input" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
            </div>
          </div>

          <!-- Address -->
          <div>
            <label style="font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#64748B;display:block;margin-bottom:5px;">Address</label>
            <input v-model="admin.settings.address" class="s-input" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
          </div>

          <!-- Tax Rate + Receipt Footer (2-col) -->
          <div style="display:grid;grid-template-columns:1fr 2fr;gap:14px;">
            <div>
              <label style="font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#64748B;display:block;margin-bottom:5px;">Tax Rate (%)</label>
              <input v-model.number="admin.settings.taxRate" type="number" min="0" max="100" class="s-input" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
            </div>
            <div>
              <label style="font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#64748B;display:block;margin-bottom:5px;">Receipt Footer</label>
              <input v-model="admin.settings.receiptFooter" class="s-input" style="width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit;box-sizing:border-box;" />
            </div>
          </div>

        </div>
      </div>

      <!-- Notifications & Preferences Card -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;">
        <div style="font-size:13px;font-weight:700;color:#0F172A;margin-bottom:4px;">Notifications &amp; Preferences</div>

        <!-- SMS Reminders -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 0;border-top:1px solid #F1F5F9;margin-top:10px;">
          <div>
            <div style="font-size:13px;font-weight:600;color:#0F172A;">SMS Reminders</div>
            <div style="font-size:12px;color:#94A3B8;margin-top:2px;">Send debt reminders via SMS</div>
          </div>
          <div @click="admin.settings.smsReminders = !admin.settings.smsReminders" :style="`width:42px;height:24px;border-radius:20px;cursor:pointer;transition:all .2s;position:relative;${admin.settings.smsReminders?'background:#7C3AED':'background:#CBD5E1'}`">
            <div :style="`width:18px;height:18px;border-radius:50%;background:#fff;position:absolute;top:3px;transition:left .2s;${admin.settings.smsReminders?'left:21px':'left:3px'}`"></div>
          </div>
        </div>

        <!-- Low Stock Alerts -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 0;border-top:1px solid #F1F5F9;">
          <div>
            <div style="font-size:13px;font-weight:600;color:#0F172A;">Low Stock Alerts</div>
            <div style="font-size:12px;color:#94A3B8;margin-top:2px;">Notify when inventory falls below threshold</div>
          </div>
          <div @click="admin.settings.lowStockAlerts = !admin.settings.lowStockAlerts" :style="`width:42px;height:24px;border-radius:20px;cursor:pointer;transition:all .2s;position:relative;${admin.settings.lowStockAlerts?'background:#7C3AED':'background:#CBD5E1'}`">
            <div :style="`width:18px;height:18px;border-radius:50%;background:#fff;position:absolute;top:3px;transition:left .2s;${admin.settings.lowStockAlerts?'left:21px':'left:3px'}`"></div>
          </div>
        </div>

        <!-- Daily Summary -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 0;border-top:1px solid #F1F5F9;">
          <div>
            <div style="font-size:13px;font-weight:600;color:#0F172A;">Daily Summary</div>
            <div style="font-size:12px;color:#94A3B8;margin-top:2px;">Receive a daily business summary report</div>
          </div>
          <div @click="admin.settings.dailySummary = !admin.settings.dailySummary" :style="`width:42px;height:24px;border-radius:20px;cursor:pointer;transition:all .2s;position:relative;${admin.settings.dailySummary?'background:#7C3AED':'background:#CBD5E1'}`">
            <div :style="`width:18px;height:18px;border-radius:50%;background:#fff;position:absolute;top:3px;transition:left .2s;${admin.settings.dailySummary?'left:21px':'left:3px'}`"></div>
          </div>
        </div>

        <!-- Print Logo -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 0;border-top:1px solid #F1F5F9;">
          <div>
            <div style="font-size:13px;font-weight:600;color:#0F172A;">Print Logo</div>
            <div style="font-size:12px;color:#94A3B8;margin-top:2px;">Include shop logo on printed receipts</div>
          </div>
          <div @click="admin.settings.printLogo = !admin.settings.printLogo" :style="`width:42px;height:24px;border-radius:20px;cursor:pointer;transition:all .2s;position:relative;${admin.settings.printLogo?'background:#7C3AED':'background:#CBD5E1'}`">
            <div :style="`width:18px;height:18px;border-radius:50%;background:#fff;position:absolute;top:3px;transition:left .2s;${admin.settings.printLogo?'left:21px':'left:3px'}`"></div>
          </div>
        </div>

        <!-- Require Approval -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 0;border-top:1px solid #F1F5F9;">
          <div>
            <div style="font-size:13px;font-weight:600;color:#0F172A;">Require Approval</div>
            <div style="font-size:12px;color:#94A3B8;margin-top:2px;">Manager must approve large discounts</div>
          </div>
          <div @click="admin.settings.requireApproval = !admin.settings.requireApproval" :style="`width:42px;height:24px;border-radius:20px;cursor:pointer;transition:all .2s;position:relative;${admin.settings.requireApproval?'background:#7C3AED':'background:#CBD5E1'}`">
            <div :style="`width:18px;height:18px;border-radius:50%;background:#fff;position:absolute;top:3px;transition:left .2s;${admin.settings.requireApproval?'left:21px':'left:3px'}`"></div>
          </div>
        </div>

      </div>

    </div>
  </div>
</template>

<script setup>
import { useAdminStore } from '../../stores/adminStore'
import { Settings, Check } from 'lucide-vue-next'

const admin = useAdminStore()

function onSave() {
  admin.saveSettings()
  admin.toast('success', 'Settings saved')
}
</script>

<style scoped>
.s-input:focus {
  border-color: #7C3AED !important;
  box-shadow: 0 0 0 3px rgba(124,58,237,0.12);
}
</style>
