<template>
  <div style="min-height:100vh;background:#F1F5F9;font-family:'Inter',system-ui,sans-serif;">

    <!-- Header -->
    <header style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;background:#fff;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;position:sticky;top:0;z-index:20;">
      <div style="display:flex;align-items:center;gap:10px;">
        <div style="width:32px;height:32px;border-radius:9px;background:#F5F3FF;color:#7C3AED;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <ListOrdered :size="16" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:700;color:#0F172A;line-height:1.2;">Job Queue</div>
          <div style="font-size:12px;color:#94A3B8;line-height:1.2;">Priority order of repairs on the bench</div>
        </div>
      </div>
    </header>

    <div style="padding:24px;">

      <!-- Empty state -->
      <div v-if="admin.jobQueueList.length === 0" style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,0.04);padding:48px;text-align:center;margin-top:20px;">
        <ListOrdered :size="40" style="color:#CBD5E1;margin:0 auto 12px;" />
        <div style="font-size:15px;font-weight:600;color:#64748B;">No active repair jobs</div>
        <div style="font-size:13px;color:#94A3B8;margin-top:4px;">Jobs appear here when repairs are pending or in progress.</div>
      </div>

      <!-- Queue list -->
      <div v-else style="margin-top:20px;display:flex;flex-direction:column;gap:10px;">
        <div
          v-for="(job, i) in admin.jobQueueList"
          :key="job.orderId"
          @click="$router.push('/admin/orders/' + job.orderId)"
          style="background:#fff;border:1px solid rgba(226,232,240,0.7);border-radius:14px;padding:14px 16px;display:flex;align-items:center;gap:14px;transition:box-shadow .15s;cursor:pointer;"
          @mouseenter="e => e.currentTarget.style.boxShadow='0 4px 16px rgba(15,23,42,0.08)'"
          @mouseleave="e => e.currentTarget.style.boxShadow='none'"
        >
          <!-- Priority badge -->
          <div style="width:32px;height:32px;border-radius:8px;background:#F5F3FF;color:#7C3AED;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            {{ i + 1 }}
          </div>

          <!-- Urgent tag -->
          <span v-if="job.urgent" style="background:#FEF2F2;color:#DC2626;font-size:10px;font-weight:700;padding:2px 6px;border-radius:5px;text-transform:uppercase;flex-shrink:0;">
            URGENT
          </span>

          <!-- Ticket chip -->
          <span style="font-family:'JetBrains Mono',monospace;color:#7C3AED;background:#F5F3FF;padding:3px 8px;border-radius:6px;font-size:12px;font-weight:600;flex-shrink:0;">
            {{ job.orderId }}
          </span>

          <!-- Device + services -->
          <div style="flex:1;min-width:0;">
            <div style="font-size:13px;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ job.device }}</div>
            <div style="font-size:12px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">{{ job.services }}</div>
          </div>

          <!-- Customer -->
          <div style="font-size:13px;color:#475569;font-weight:500;flex-shrink:0;display:none;" class="hide-sm">{{ job.customer }}</div>

          <!-- Status badge -->
          <span :style="statusStyle(job.status)" style="font-size:11px;font-weight:700;padding:3px 8px;border-radius:6px;flex-shrink:0;text-transform:capitalize;">
            {{ {pending:'Pending',in_progress:'In Progress',ready:'Ready for Pickup',completed:'Completed',collected:'Collected',void:'Void'}[job.status] || job.status }}
          </span>

          <!-- Worker avatar -->
          <div :title="job.worker" style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#7C3AED,#A476FF);color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            {{ job.worker.charAt(0).toUpperCase() }}
          </div>

          <!-- Up/down controls -->
          <div @click.stop style="display:flex;flex-direction:column;gap:4px;flex-shrink:0;">
            <button
              @click.stop="admin.moveJobUp(job.orderId)"
              :disabled="i === 0"
              style="background:#F1F5F9;border:none;border-radius:6px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;cursor:pointer;"
              :style="i === 0 ? 'opacity:0.3;cursor:not-allowed' : ''"
            >
              <ChevronUp :size="14" />
            </button>
            <button
              @click.stop="admin.moveJobDown(job.orderId)"
              :disabled="i === admin.jobQueueList.length - 1"
              style="background:#F1F5F9;border:none;border-radius:6px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;cursor:pointer;"
              :style="i === admin.jobQueueList.length - 1 ? 'opacity:0.3;cursor:not-allowed' : ''"
            >
              <ChevronDown :size="14" />
            </button>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { useAdminStore } from '../../stores/adminStore'
import { ListOrdered, ChevronUp, ChevronDown } from 'lucide-vue-next'

const admin = useAdminStore()

function statusStyle(status) {
  const map = {
    pending: 'background:#FFFBEB;color:#B45309;',
    in_progress: 'background:#EFF6FF;color:#1D4ED8;',
    ready: 'background:#F0FDF4;color:#15803D;',
  }
  return map[status] || 'background:#F1F5F9;color:#475569;'
}
</script>
