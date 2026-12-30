<template>
  <div style="min-height:100vh;background:#F8FAFC;font-family:'Inter',system-ui,sans-serif;padding-bottom:60px;">

    <!-- ── Header Strip ───────────────────────────────────────────────────── -->
    <header style="min-height:64px;height:auto;flex-wrap:wrap;gap:14px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:14px 24px;position:sticky;top:0;z-index:20;box-shadow:0 1px 3px rgba(15,23,42,0.03);">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,#7C3AED,#6D28D9);color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 12px rgba(124,58,237,0.25);">
          <LayoutGrid :size="20" />
        </div>
        <div>
          <div style="display:flex;align-items:center;gap:8px;">
            <h1 style="margin:0;font-size:17px;font-weight:900;color:#0F172A;letter-spacing:-0.02em;">
              {{ roleName }} Workspace
            </h1>
            <span style="font-size:10px;font-weight:800;background:#DCFCE7;color:#15803D;padding:2px 8px;border-radius:99px;display:inline-flex;align-items:center;gap:4px;">
              <span style="width:6px;height:6px;border-radius:50%;background:#16A34A;display:inline-block;animation:pulse 2s infinite;"></span>
              Active Session
            </span>
          </div>
          <div style="font-size:12px;color:#64748B;margin-top:2px;">
            {{ greeting }}, {{ auth.user?.name || 'there' }}. Welcome to Farouk Tech World.
          </div>
        </div>
      </div>

      <!-- Header Action Controls -->
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <div style="font-size:12px;font-weight:700;color:#64748B;background:#F1F5F9;padding:6px 12px;border-radius:10px;display:flex;align-items:center;gap:6px;">
          <Calendar :size="13" style="color:#64748B;" />
          <span>{{ todayFormatted }}</span>
        </div>

        <button @click="refreshData" :disabled="loading"
          style="background:#fff;border:1px solid #CBD5E1;color:#475569;border-radius:10px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:all .15s;">
          <RefreshCw :size="13" :class="loading ? 'animate-spin' : ''" />
          <span>{{ loading ? 'Refreshing...' : 'Refresh' }}</span>
        </button>

        <button v-if="auth.can('pos', 'write')" @click="$router.push('/admin/pos')"
          style="background:linear-gradient(135deg,#7C3AED,#6D28D9);color:#fff;border:none;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 2px 8px rgba(124,58,237,0.25);">
          <Plus :size="15" />
          <span>New Ticket</span>
        </button>
      </div>
    </header>

    <!-- ── Main Workspace Body ────────────────────────────────────────────── -->
    <div style="padding:24px;max-width:1440px;margin:0 auto;display:flex;flex-direction:column;gap:24px;">

      <!-- ── 1. Personalized Hero Banner ──────────────────────────────────── -->
      <div style="background:linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4338CA 100%);border-radius:20px;padding:28px;color:#fff;box-shadow:0 10px 30px rgba(49,46,129,0.2);position:relative;overflow:hidden;">
        <div style="position:absolute;right:-20px;top:-20px;width:240px;height:240px;border-radius:50%;background:rgba(255,255,255,0.05);blur:30px;pointer-events:none;"></div>
        
        <div style="position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
              <span style="background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.25);padding:3px 10px;border-radius:99px;font-size:11px;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;">
                {{ roleName }}
              </span>
              <span style="font-size:12px;color:rgba(255,255,255,0.7);font-weight:600;">
                {{ accessibleModules.length }} Permitted Workspace(s)
              </span>
            </div>
            <h2 style="font-size:24px;font-weight:900;margin:0 0 6px;letter-spacing:-0.02em;">
              Welcome back, {{ auth.user?.name || 'Staff Member' }}
            </h2>
            <p style="font-size:13px;color:rgba(255,255,255,0.85);max-width:640px;margin:0;line-height:1.5;">
              Here are your active tools, live workspace statistics, and quick shortcuts configured for your role.
            </p>
          </div>

          <div style="display:flex;align-items:center;gap:10px;">
            <div style="background:rgba(255,255,255,0.1);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.2);border-radius:14px;padding:12px 18px;text-align:right;">
              <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:rgba(255,255,255,0.7);">Role Type</div>
              <div style="font-size:14px;font-weight:800;color:#fff;margin-top:2px;">{{ roleName }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- ── 2. Permitted KPI Metrics (If Authorized) ─────────────────────── -->
      <div v-if="permittedStats.length" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;">
        <div v-for="st in permittedStats" :key="st.label"
          @click="st.to && $router.push(st.to)"
          :style="`background:#fff;border:1px solid #E2E8F0;border-radius:18px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,0.02);display:flex;flex-direction:column;justify-content:space-between;${st.to ? 'cursor:pointer;' : ''}`">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
              <div style="font-size:11px;font-weight:800;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;">{{ st.label }}</div>
              <div style="font-size:28px;font-weight:900;color:#0F172A;margin-top:6px;letter-spacing:-0.02em;">{{ st.value }}</div>
            </div>
            <div :style="`width:40px;height:40px;border-radius:12px;background:${st.bg};color:${st.color};display:flex;align-items:center;justify-content:center;flex-shrink:0;`">
              <component :is="st.icon" :size="20" />
            </div>
          </div>
          <div style="font-size:11px;color:#94A3B8;margin-top:8px;font-weight:600;">{{ st.sub }}</div>
        </div>
      </div>

      <!-- ── 3. Quick Actions Bar ─────────────────────────────────────────── -->
      <div v-if="quickActions.length">
        <div style="font-size:14px;font-weight:800;color:#0F172A;margin-bottom:12px;">Quick Actions</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;">
          <div v-for="act in quickActions" :key="act.title"
            @click="$router.push(act.to)"
            style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:16px;display:flex;align-items:center;gap:14px;cursor:pointer;transition:all .15s;box-shadow:0 1px 3px rgba(0,0,0,0.02);"
            onmouseover="this.style.borderColor='#7C3AED';this.style.transform='translateY(-2px)'"
            onmouseout="this.style.borderColor='#E2E8F0';this.style.transform='translateY(0)'">
            <div :style="`width:42px;height:42px;border-radius:12px;background:#F5F3FF;color:${act.color};display:flex;align-items:center;justify-content:center;flex-shrink:0;`">
              <component :is="act.icon" :size="20" />
            </div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:800;color:#0F172A;">{{ act.title }}</div>
              <div style="font-size:11px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ act.description }}</div>
            </div>
            <ArrowRight :size="14" style="color:#94A3B8;" />
          </div>
        </div>
      </div>

      <!-- ── 4. Permitted Workspaces Navigator Grid ───────────────────────── -->
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <div style="font-size:14px;font-weight:800;color:#0F172A;">
            Your Accessible Workspaces ({{ accessibleModules.length }})
          </div>
          <span style="font-size:11px;color:#64748B;font-weight:600;">Custom Role Matrix</span>
        </div>

        <div v-if="accessibleModules.length" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;">
          <div v-for="mod in accessibleModules" :key="mod.key"
            @click="$router.push(mod.to)"
            style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;gap:16px;cursor:pointer;transition:all .15s;box-shadow:0 1px 3px rgba(0,0,0,0.02);"
            onmouseover="this.style.borderColor='#7C3AED';this.style.boxShadow='0 10px 25px rgba(124,58,237,0.08)';this.style.transform='translateY(-2px)'"
            onmouseout="this.style.borderColor='#E2E8F0';this.style.boxShadow='none';this.style.transform='translateY(0)'">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
                <div :style="`width:40px;height:40px;border-radius:12px;background:${mod.bg};color:${mod.color};display:flex;align-items:center;justify-content:center;flex-shrink:0;`">
                  <component :is="mod.icon" :size="20" />
                </div>
                <div>
                  <div style="font-size:14px;font-weight:800;color:#0F172A;">{{ mod.label }}</div>
                  <span style="font-size:10.5px;font-weight:700;color:#64748B;font-family:monospace;">{{ mod.to }}</span>
                </div>
              </div>
              <p style="font-size:12px;color:#64748B;margin:0;line-height:1.5;">{{ mod.description }}</p>
            </div>
            
            <div style="display:flex;align-items:center;justify-content:space-between;padding-top:12px;border-top:1px solid #F1F5F9;font-size:12px;font-weight:700;color:#7C3AED;">
              <span>Open Tool</span>
              <ArrowRight :size="13" />
            </div>
          </div>
        </div>

        <!-- Empty State if No Modules Assigned -->
        <div v-else style="background:#fff;border:1px dashed #CBD5E1;border-radius:20px;padding:48px 24px;text-align:center;">
          <div style="width:48px;height:48px;border-radius:14px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;">
            <Shield :size="24" />
          </div>
          <h3 style="font-size:16px;font-weight:800;color:#0F172A;margin:0 0 6px;">No Special Workspaces Configured</h3>
          <p style="font-size:12px;color:#64748B;max-width:400px;margin:0 auto;">
            Your account is active. Please contact your system administrator to assign module access for your role in <strong>Manage Roles</strong>.
          </p>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAdminStore } from '../../stores/adminStore'
import { useAuthStore } from '../../stores/authStore'
import { useRoleDashboard } from '../../composables/useRoleDashboard'
import {
  LayoutGrid, Calendar, RefreshCw, Plus, ArrowRight, Shield
} from 'lucide-vue-next'

const admin = useAdminStore()
const auth = useAuthStore()
const {
  roleName,
  accessibleModules,
  quickActions,
  permittedStats,
} = useRoleDashboard()

const loading = ref(false)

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
    // Force refresh session permissions if not loaded
    if (!auth.user?.permissions) {
      await auth.init(true)
    }
    const promises = [admin.fetchRoles()]
    if (auth.can('orders', 'view')) promises.push(admin.fetchOrders({ perPage: 50 }))
    if (auth.can('store', 'view')) promises.push(admin.fetchInventory())
    if (auth.can('customers', 'view') && admin.fetchCustomers) promises.push(admin.fetchCustomers())
    await Promise.allSettled(promises)
  } finally {
    loading.value = false
  }
}

onMounted(refreshData)
</script>
