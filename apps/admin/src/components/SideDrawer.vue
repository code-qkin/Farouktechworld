<template>
  <div v-if="modelValue" class="drawer-backdrop" @click.self="close">
    <div class="drawer-panel" :class="{ 'drawer-open': modelValue }">
      <!-- Header -->
      <div class="drawer-header">
        <div>
          <div class="drawer-title">{{ title }}</div>
          <div v-if="subtitle" class="drawer-subtitle">{{ subtitle }}</div>
        </div>
        <button class="drawer-close" @click="close">
          <X :size="20" />
        </button>
      </div>
      
      <!-- Content -->
      <div class="drawer-content">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script setup>
import { X } from 'lucide-vue-next'
import { watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  modelValue: Boolean,
  title: String,
  subtitle: String,
  width: {
    type: String,
    default: '440px'
  }
})

const emit = defineEmits(['update:modelValue'])

function close() {
  emit('update:modelValue', false)
}

// Prevent body scroll when drawer is open
watch(() => props.modelValue, (isOpen) => {
  if (isOpen) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

onUnmounted(() => {
  document.body.style.overflow = ''
})
</script>

<style scoped>
.drawer-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(2px);
  z-index: 100;
  display: flex;
  justify-content: flex-end;
  animation: fadeIn 0.2s ease-out;
}

.drawer-panel {
  width: 100%;
  max-width: v-bind('props.width');
  background: #ffffff;
  height: 100%;
  box-shadow: -4px 0 24px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.drawer-header {
  padding: 20px 24px;
  border-bottom: 1px solid #E2E8F0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #F8FAFC;
}

.drawer-title {
  font-size: 16px;
  font-weight: 800;
  color: #0F172A;
}

.drawer-subtitle {
  font-size: 12px;
  color: #64748B;
  margin-top: 2px;
}

.drawer-close {
  background: none;
  border: none;
  color: #94A3B8;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: all 0.2s;
}

.drawer-close:hover {
  background: #E2E8F0;
  color: #0F172A;
}

.drawer-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideIn {
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
}

@media (max-width: 600px) {
  .drawer-panel {
    max-width: 95vw !important;
  }
  .drawer-content {
    padding: 16px;
  }
  .drawer-header {
    padding: 16px;
  }
}
</style>
