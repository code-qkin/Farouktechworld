<template>
  <div style="min-height:100vh;background:#F1F5F9;font-family:'Inter',system-ui,sans-serif;">

    <!-- Header -->
    <header style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20;">
      <div style="display:flex;align-items:center;gap:10px;">
        <div style="width:32px;height:32px;border-radius:9px;background:#EFF6FF;color:#1D4ED8;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <MessageSquare :size="16" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:700;color:#0F172A;line-height:1.2;">Customer Messages</div>
          <div style="font-size:12px;color:#94A3B8;line-height:1.2;">Call &amp; message history</div>
        </div>
      </div>
      <button @click="showForm = !showForm" style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;">
        <Plus :size="14" /> Log Message
      </button>
    </header>

    <div style="padding:24px;">

      <!-- Stat cards -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;">
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;">
          <div style="font-size:11px;font-weight:600;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:8px;">Total Logs</div>
          <div style="font-size:26px;font-weight:800;color:#0F172A;line-height:1;">{{ admin.messages.length }}</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;">
          <div style="font-size:11px;font-weight:600;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:8px;">Today</div>
          <div style="font-size:26px;font-weight:800;color:#1D4ED8;line-height:1;">{{ todayCount }}</div>
        </div>
        <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;">
          <div style="font-size:11px;font-weight:600;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:8px;">Outgoing</div>
          <div style="font-size:26px;font-weight:800;color:#6D28D9;line-height:1;">{{ outgoingCount }}</div>
        </div>
      </div>

      <!-- Log Message form -->
      <div v-if="showForm" style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;margin-top:16px;">
        <div style="font-size:14px;font-weight:700;color:#0F172A;margin-bottom:16px;">New Message Log</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;">
          <div>
            <label style="font-size:12px;font-weight:600;color:#64748B;display:block;margin-bottom:5px;">Customer Name</label>
            <input v-model="form.customer" placeholder="e.g. Chinedu Okafor" style="width:100%;box-sizing:border-box;border:1px solid #E2E8F0;border-radius:9px;padding:8px 12px;font-size:13px;color:#0F172A;outline:none;font-family:inherit;" />
          </div>
          <div>
            <label style="font-size:12px;font-weight:600;color:#64748B;display:block;margin-bottom:5px;">Phone</label>
            <input v-model="form.phone" placeholder="e.g. 0803 412 7788" style="width:100%;box-sizing:border-box;border:1px solid #E2E8F0;border-radius:9px;padding:8px 12px;font-size:13px;color:#0F172A;outline:none;font-family:inherit;" />
          </div>
          <div>
            <label style="font-size:12px;font-weight:600;color:#64748B;display:block;margin-bottom:5px;">Order ID (optional)</label>
            <input v-model="form.orderId" placeholder="e.g. FT-1042" style="width:100%;box-sizing:border-box;border:1px solid #E2E8F0;border-radius:9px;padding:8px 12px;font-size:13px;color:#0F172A;outline:none;font-family:inherit;" />
          </div>
          <div>
            <label style="font-size:12px;font-weight:600;color:#64748B;display:block;margin-bottom:5px;">Type</label>
            <select v-model="form.type" style="width:100%;box-sizing:border-box;border:1px solid #E2E8F0;border-radius:9px;padding:8px 12px;font-size:13px;color:#0F172A;outline:none;font-family:inherit;background:#fff;">
              <option value="call">Call</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="sms">SMS</option>
            </select>
          </div>
          <div>
            <label style="font-size:12px;font-weight:600;color:#64748B;display:block;margin-bottom:5px;">Direction</label>
            <select v-model="form.direction" style="width:100%;box-sizing:border-box;border:1px solid #E2E8F0;border-radius:9px;padding:8px 12px;font-size:13px;color:#0F172A;outline:none;font-family:inherit;background:#fff;">
              <option value="outgoing">Outgoing</option>
              <option value="incoming">Incoming</option>
            </select>
          </div>
        </div>
        <div style="margin-top:12px;">
          <label style="font-size:12px;font-weight:600;color:#64748B;display:block;margin-bottom:5px;">Note</label>
          <textarea v-model="form.note" rows="3" placeholder="What was discussed or sent..." style="width:100%;box-sizing:border-box;border:1px solid #E2E8F0;border-radius:9px;padding:8px 12px;font-size:13px;color:#0F172A;outline:none;font-family:inherit;resize:vertical;"></textarea>
        </div>
        <div style="display:flex;gap:8px;margin-top:14px;justify-content:flex-end;">
          <button @click="showForm = false" style="background:#F1F5F9;color:#475569;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;">Cancel</button>
          <button @click="submitForm" style="background:#7C3AED;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;">
            <Save :size="14" /> Save Log
          </button>
        </div>
      </div>

      <!-- Messages list -->
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:18px;margin-top:16px;">
        <div style="font-size:14px;font-weight:700;color:#0F172A;margin-bottom:4px;">Message History</div>
        <div v-if="admin.messages.length === 0" style="text-align:center;padding:32px;color:#94A3B8;font-size:13px;">No messages logged yet.</div>
        <div v-for="(msg, i) in admin.messages" :key="msg.id">
          <div style="display:flex;align-items:flex-start;gap:12px;padding:14px 0;" :style="i < admin.messages.length - 1 ? 'border-bottom:1px solid #F1F5F9;' : ''">
            <!-- Type icon chip -->
            <div :style="typeChipStyle(msg.type)" style="width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px;">
              <component :is="msg.type === 'sms' ? MessageSquare : Phone" :size="13" />
            </div>

            <!-- Content -->
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <!-- Direction badge -->
                <span :style="msg.direction === 'outgoing' ? 'background:#F5F3FF;color:#6D28D9;' : 'background:#FFFBEB;color:#B45309;'" style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:5px;text-transform:uppercase;">
                  {{ msg.direction }}
                </span>
                <!-- Customer name -->
                <span style="font-size:13px;font-weight:700;color:#0F172A;">{{ msg.customer }}</span>
                <!-- Order ID chip -->
                <span v-if="msg.orderId" style="font-family:'JetBrains Mono',monospace;color:#7C3AED;background:#F5F3FF;padding:2px 6px;border-radius:5px;font-size:11px;font-weight:600;">{{ msg.orderId }}</span>
              </div>
              <!-- Note -->
              <div style="font-size:13px;color:#475569;margin-top:4px;line-height:1.5;">{{ msg.note }}</div>
            </div>

            <!-- Time + by -->
            <div style="text-align:right;flex-shrink:0;">
              <div style="color:#94A3B8;font-size:11px;">{{ msg.date }}</div>
              <div style="color:#94A3B8;font-size:11px;margin-top:2px;">{{ msg.time }}</div>
              <div style="color:#94A3B8;font-size:11px;margin-top:2px;">by {{ msg.by }}</div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { watch,  ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminStore } from '../../stores/adminStore'
import { MessageSquare, Phone, Plus, Save } from 'lucide-vue-next'

const admin = useAdminStore()
const route = useRoute()
const router = useRouter()

const showForm = ref(false)

const form = ref({
  customer: '',
  phone: '',
  orderId: '',
  type: 'call',
  direction: 'outgoing',
  note: '',
})

const todayLabel = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const todayCount = computed(() => admin.messages.filter(m => m.date === todayLabel).length)
const outgoingCount = computed(() => admin.messages.filter(m => m.direction === 'outgoing').length)

function typeChipStyle(type) {
  if (type === 'call') return 'background:#EFF6FF;color:#1D4ED8;'
  if (type === 'whatsapp') return 'background:#F0FDF4;color:#16A34A;'
  return 'background:#F5F3FF;color:#6D28D9;'
}

function submitForm() {
  if (!form.value.customer || !form.value.note) {
    admin.toast('error', 'Customer and note are required')
    return
  }
  admin.addMessage({ ...form.value })
  form.value = { customer: '', phone: '', orderId: '', type: 'call', direction: 'outgoing', note: '' }
  showForm.value = false
}
</script>
