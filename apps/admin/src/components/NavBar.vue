<template>
  <nav
    v-if="!isAdminRoute"
    class="ftw-navbar"
  >
    <div class="ftw-nav-inner">
      <!-- Brand Logo -->
      <RouterLink to="/" class="ftw-brand">
        <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-purple-600 flex items-center justify-center text-white font-extrabold text-base sm:text-lg tracking-tighter shadow-md shadow-purple-500/30 flex-shrink-0 font-['Space_Grotesk']">
          FT
        </div>
        <span class="ftw-brand-text">
          Farouk<span class="text-purple-600">Tech</span>World
        </span>
      </RouterLink>

      <!-- Desktop links -->
      <div class="ftw-nav-links">
        <RouterLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="ftw-nav-link"
          :class="{ 'ftw-nav-link-active': route.path === l.to }"
        >
          {{ l.label }}
          <span v-if="route.path === l.to" class="ftw-nav-active-indicator"></span>
        </RouterLink>
      </div>

      <!-- Desktop CTA -->
      <div class="ftw-nav-actions">
        <RouterLink to="/track-order" class="ftw-nav-secondary-btn">
          <svg class="w-4 h-4 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          Track Order
        </RouterLink>
        <RouterLink to="/quote" class="ftw-nav-cta">
          Get a Quote
        </RouterLink>
      </div>

      <!-- Hamburger -->
      <button class="ftw-hamburger" @click="open = !open" aria-label="Menu">
        <span :style="open ? 'transform:translateY(7px) rotate(45deg)' : ''"></span>
        <span :style="open ? 'opacity:0' : ''"></span>
        <span :style="open ? 'transform:translateY(-7px) rotate(-45deg)' : ''"></span>
      </button>
    </div>

    <!-- Mobile drawer -->
    <div :class="['ftw-mobile-menu', open ? 'open' : '']">
      <RouterLink
        v-for="l in links"
        :key="l.to"
        :to="l.to"
        @click="open = false"
        class="ftw-mobile-link"
        :class="{ 'ftw-mobile-link-active': route.path === l.to }"
      >
        {{ l.label }}
      </RouterLink>
      <div class="p-4 space-y-2.5 bg-slate-50/50">
        <RouterLink
          to="/track-order"
          @click="open = false"
          class="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-purple-200 bg-white font-bold text-slate-800 text-sm shadow-sm"
        >
          Track Repair Status
        </RouterLink>
        <RouterLink
          to="/quote"
          @click="open = false"
          class="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 font-bold text-white text-base shadow-md shadow-purple-500/25 transition-colors"
        >
          Get a Free Quote →
        </RouterLink>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const open = ref(false)
const isAdminRoute = computed(() => route.path.startsWith('/admin'))

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  { to: '/pricing', label: 'Pricing' },
  // { to: '/proof-of-work', label: 'Proof of Work' },
]
</script>

<style scoped>
.ftw-navbar {
  position: sticky;
  top: 0;
  z-index: 50;
  background: #ffffff !important;
  border-bottom: 1px solid #ede9fe;
  box-shadow: 0 2px 12px 0 rgba(124, 58, 237, 0.04);
  transition: all 0.2s ease;
}

.ftw-nav-inner {
  max-width: 1240px;
  margin: 0 auto;
  padding: 14px 6vw;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.ftw-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
}

.ftw-brand-badge {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #7c3aed;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px -2px rgba(124, 58, 237, 0.4);
}

.ftw-brand-text {
  font-family: 'Space Grotesk', system-ui, sans-serif;
  font-size: 20px;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.03em;
}

.ftw-nav-links {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ftw-nav-link {
  position: relative;
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  color: #475569;
  text-decoration: none;
  transition: all 0.2s ease;
  font-family: 'Manrope', system-ui, sans-serif;
}

.ftw-nav-link:hover {
  color: #7c3aed;
  background: #f5f3ff;
}

.ftw-nav-link-active {
  color: #7c3aed;
  background: #f5f3ff;
  font-weight: 700;
}

.ftw-nav-active-indicator {
  display: none;
}

.ftw-nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ftw-nav-secondary-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid #ede9fe;
  background: #ffffff;
  font-size: 13.5px;
  font-weight: 600;
  color: #334155;
  text-decoration: none;
  transition: all 0.2s ease;
}

.ftw-nav-secondary-btn:hover {
  background: #f5f3ff;
  border-color: #ddd6fe;
  color: #7c3aed;
}

.ftw-nav-cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 20px;
  border-radius: 999px;
  background: #7c3aed;
  font-size: 13.5px;
  font-weight: 700;
  color: #ffffff !important;
  text-decoration: none;
  box-shadow: 0 8px 20px -4px rgba(124, 58, 237, 0.4);
  transition: all 0.2s ease;
}

.ftw-nav-cta:hover {
  background: #6d28d9;
  transform: translateY(-1px);
  box-shadow: 0 10px 24px -4px rgba(124, 58, 237, 0.5);
}

.ftw-hamburger {
  display: none;
  flex-direction: column;
  gap: 5px;
  cursor: pointer;
  padding: 6px;
  background: none;
  border: none;
}

.ftw-hamburger span {
  display: block;
  width: 22px;
  height: 2.5px;
  background: #0f172a;
  border-radius: 2px;
  transition: transform .25s, opacity .2s;
}

.ftw-mobile-menu {
  display: none;
}

.ftw-mobile-link {
  display: block;
  padding: 13px 6vw;
  font-size: 15px;
  font-weight: 600;
  color: #334155;
  text-decoration: none;
  border-bottom: 1px solid #f8fafc;
  transition: background 0.15s ease;
}

.ftw-mobile-link:hover,
.ftw-mobile-link-active {
  color: #7c3aed !important;
  background: #faf5ff;
}

@media (max-width: 960px) {
  .ftw-nav-links { display: none; }
  .ftw-nav-actions { display: none; }
  .ftw-hamburger { display: flex; }
  .ftw-mobile-menu.open {
    display: flex;
    flex-direction: column;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: #ffffff;
    border-bottom: 1px solid #ede9fe;
    box-shadow: 0 20px 30px -10px rgba(0, 0, 0, 0.1);
  }
}
</style>
