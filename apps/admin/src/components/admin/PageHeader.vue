<template>
  <header style="min-height:56px;height:auto;flex-wrap:wrap;gap:10px;flex-shrink:0;background:#fff;border-bottom:1px solid #E2E8F0;box-shadow:0 1px 3px rgba(0,0,0,0.08);display:flex;align-items:center;justify-content:space-between;padding:10px 20px;gap:12px;z-index:20;position:sticky;top:0">
    <div style="display:flex;align-items:center;gap:12px;min-width:0">
      <!-- Mobile hamburger -->
      <button @click="sidebar.toggle()" class="lg:hidden" style="background:transparent;border:none;color:#64748B;cursor:pointer;padding:6px;border-radius:8px;display:flex" :class="'hover:bg-[#F1F5F9] hover:text-[#0F172A]'">
        <Menu :size="20" />
      </button>

      <!-- Back button -->
      <button v-if="back" @click="router.back()" style="background:#fff;border:1px solid #E2E8F0;color:#475569;cursor:pointer;padding:7px;border-radius:9px;display:flex" class="hover:bg-[#F8FAFC] hover:text-[#0F172A]">
        <ArrowLeft :size="18" />
      </button>

      <!-- Page icon -->
      <div v-if="icon" style="width:32px;height:32px;border-radius:9px;background:#F5F3FF;display:flex;align-items:center;justify-content:center;color:#7C3AED;flex-shrink:0">
        <component :is="icon" :size="16" />
      </div>

      <!-- Title + subtitle -->
      <div style="min-width:0">
        <div style="font-size:15px;font-weight:700;color:#0F172A;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-0.01em">{{ title }}</div>
        <div v-if="subtitle" style="font-size:12px;color:#94A3B8;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{ subtitle }}</div>
      </div>
    </div>

    <!-- Action slot -->
    <div style="display:flex;align-items:center;gap:9px;flex-shrink:0">
      <slot />
    </div>
  </header>
</template>

<script setup>
import { Menu, ArrowLeft } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useSidebarStore } from '../../stores/sidebarStore'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  icon: { type: Object, default: null },
  back: { type: Boolean, default: false },
})

const router = useRouter()
const sidebar = useSidebarStore()
</script>
