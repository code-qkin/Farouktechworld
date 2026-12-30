<template>
  <div style="padding:24px;max-width:1100px;margin:0 auto">

    <!-- Header -->
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:24px;flex-wrap:wrap;gap:12px">
      <div>
        <div style="font-size:22px;font-weight:800;color:#0F172A">Good day, {{ firstName }} 👋</div>
        <div style="font-size:13px;color:#94A3B8;margin-top:3px">{{ today }} · Secretary Dashboard</div>
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <MoneyToggleBtn />
        <button @click="$router.push('/secretary/pos')"
          style="display:flex;align-items:center;gap:8px;background:#7C3AED;color:#fff;border:none;border-radius:12px;padding:11px 20px;font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(124,58,237,0.35)">
          <Plus :size="16" /> New Order
        </button>
      </div>
    </div>

    <!-- Stat cards -->
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:24px">
      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;box-shadow:0 1px 3px rgba(15,23,42,0.05)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8">Today's Orders</div>
          <div style="width:32px;height:32px;border-radius:9px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center"><ClipboardList :size="15" /></div>
        </div>
        <div style="font-size:26px;font-weight:900;color:#0F172A">{{ todayOrders }}</div>
      </div>

      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;box-shadow:0 1px 3px rgba(15,23,42,0.05)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8">Pending Payment</div>
          <div style="width:32px;height:32px;border-radius:9px;background:#FEF2F2;color:#DC2626;display:flex;align-items:center;justify-content:center"><AlertCircle :size="15" /></div>
        </div>
        <div style="font-size:26px;font-weight:900;color:#DC2626">{{ admin.money(admin.unpaidBalance) }}</div>
      </div>

      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;box-shadow:0 1px 3px rgba(15,23,42,0.05)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8">Ready for Pickup</div>
          <div style="width:32px;height:32px;border-radius:9px;background:#F0FDF4;color:#16A34A;display:flex;align-items:center;justify-content:center"><CheckCircle :size="15" /></div>
        </div>
        <div style="font-size:26px;font-weight:900;color:#16A34A">{{ admin.readyCount }}</div>
      </div>

      <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;padding:18px;box-shadow:0 1px 3px rgba(15,23,42,0.05)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8">Active Repairs</div>
          <div style="width:32px;height:32px;border-radius:9px;background:#EFF6FF;color:#1D4ED8;display:flex;align-items:center;justify-content:center"><Wrench :size="15" /></div>
        </div>
        <div style="font-size:26px;font-weight:900;color:#1D4ED8">{{ admin.activeTickets }}</div>
      </div>
    </div>

    <!-- Recent orders -->
    <div style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 3px rgba(15,23,42,0.05);overflow:hidden">
      <div style="padding:16px 20px;border-bottom:1px solid #F1F5F9;display:flex;align-items:center;justify-content:space-between">
        <div style="font-size:14px;font-weight:700;color:#0F172A">Recent Orders</div>
        <RouterLink to="/secretary/orders" style="font-size:12px;font-weight:600;color:#7C3AED;text-decoration:none">View all →</RouterLink>
      </div>

      <div v-if="!admin.orders.length" style="padding:40px;text-align:center;color:#94A3B8;font-size:13px">No orders yet</div>

      <div v-for="order in recentOrders" :key="order.id"
        @click="$router.push('/secretary/orders/' + order.id)"
        style="display:flex;align-items:center;justify-content:space-between;padding:13px 20px;border-bottom:1px solid #F8FAFC;cursor:pointer;transition:background 0.1s"
        @mouseenter="e => e.currentTarget.style.background='#F8FAFC'"
        @mouseleave="e => e.currentTarget.style.background='#fff'">
        <div style="display:flex;align-items:center;gap:12px;min-width:0">
          <div style="width:34px;height:34px;border-radius:50%;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;flex-shrink:0">
            {{ order.customer?.name?.[0]?.toUpperCase() || '?' }}
          </div>
          <div style="min-width:0">
            <div style="font-size:13px;font-weight:600;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{ order.customer?.name }}</div>
            <div style="font-size:11px;color:#94A3B8;margin-top:2px;font-family:'JetBrains Mono',monospace">{{ order.id }}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex-shrink:0">
          <span :style="statusBadge(order.status)">{{ {pending:'Pending',in_progress:'In Progress',ready:'Ready for Pickup',completed:'Completed',collected:'Collected',void:'Void'}[order.status] || order.status }}</span>
          <span :style="statusBadge(order.pay)">{{ order.pay }}</span>
          <div style="font-size:13px;font-weight:700;color:#0F172A">{{ admin.money(order.total) }}</div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import MoneyToggleBtn from '../../components/MoneyToggleBtn.vue'
import { computed, onMounted } from 'vue'
import { Plus, ClipboardList, AlertCircle, CheckCircle, Wrench } from 'lucide-vue-next'
import { useAdminStore } from '../../stores/adminStore'
import { useAuthStore } from '../../stores/authStore'

const admin = useAdminStore()
onMounted(() => { if (!admin.orders.length) admin.fetchOrders({ perPage: 100 }) })
const auth = useAuthStore()

const firstName = computed(() => auth.user?.name?.split(' ')[0] || 'there')
const today = computed(() => new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))

const todayOrders = computed(() => {
  const todayStr = new Date().toDateString()
  return admin.orders.filter(o => new Date(o.created_at).toDateString() === todayStr).length
})

const recentOrders = computed(() => admin.orders.slice(0, 10))

function statusBadge(s) {
  const m = {
    pending:     'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
    in_progress: 'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
    ready:       'background:#F5F3FF;color:#6D28D9;border:1px solid #DDD6FE',
    completed:   'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
    collected:   'background:#1E293B;color:#fff;border:1px solid #334155',
    void:        'background:#F1F5F9;color:#94A3B8;border:1px solid #E2E8F0',
    paid:        'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
    part:        'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A',
    unpaid:      'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA',
  }
  const key = (s || '').toLowerCase().replace(/\s+/g, '_')
  return (m[key] || m.void) + ';display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700'
}
</script>
