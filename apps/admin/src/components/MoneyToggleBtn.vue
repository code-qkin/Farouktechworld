<template>
  <button
    type="button"
    @click="admin.toggleHideMoney()"
    :title="admin.hideMoney ? 'Show financial amounts' : 'Hide financial amounts'"
    style="background:#fff;color:#475569;border:1px solid #E2E8F0;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;"
  >
    <Eye v-if="admin.hideMoney" :size="14" />
    <EyeOff v-else :size="14" />
    <span>{{ admin.hideMoney ? 'Show Amounts' : 'Hide Amounts' }}</span>
  </button>
</template>

<script setup>
import { Eye, EyeOff } from 'lucide-vue-next'
import { useAdminStore } from '../stores/adminStore'

const admin = useAdminStore()
</script>
