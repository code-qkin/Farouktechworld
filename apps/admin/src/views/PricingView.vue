<template>
  <div class="bg-white text-slate-900 min-h-screen font-['Manrope']">
    <!-- Hero Header -->
    <div class="relative py-16 sm:py-20 px-[6vw] overflow-hidden border-b border-purple-100 bg-gradient-to-b from-purple-50/50 to-white">
      <div class="absolute -top-24 -right-16 w-96 h-96 rounded-full bg-purple-200/40 blur-3xl pointer-events-none"></div>
      <div class="relative max-w-7xl mx-auto">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/70 border border-purple-200 text-purple-700 text-xs font-bold uppercase tracking-wider font-mono">
          CATALOG &amp; PRICING
        </div>
        <h1 class="ftw-h1-page">Transparent prices for repairs &amp; parts.</h1>
        <p class="mt-4 text-slate-600 text-base sm:text-lg max-w-2xl leading-relaxed">
          Browse exact repair costs by service and device model, or check original screens, batteries, and accessories available in store.
        </p>

        <!-- Main Tabs: Repair Services vs Store -->
        <div class="flex gap-3 mt-8">
          <button
            @click="activeMainTab = 'services'"
            :class="activeMainTab === 'services'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25'
              : 'bg-white text-slate-700 border border-purple-200 hover:bg-purple-50/50'"
            class="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all cursor-pointer"
          >
            <Wrench class="w-4 h-4" />
            Repair Services
          </button>
          <button
            @click="activeMainTab = 'store'"
            :class="activeMainTab === 'store'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25'
              : 'bg-white text-slate-700 border border-purple-200 hover:bg-purple-50/50'"
            class="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all cursor-pointer"
          >
            <ShoppingBag class="w-4 h-4" />
            Store Catalog
          </button>
        </div>
      </div>
    </div>

    <!-- TAB 1: REPAIR SERVICES -->
    <div v-if="activeMainTab === 'services'" class="py-12 sm:py-16 px-[6vw]">
      <div class="max-w-7xl mx-auto">
        <!-- Controls: Search Input & Category Dropdown -->
        <div class="flex flex-wrap gap-4 items-center justify-between mb-8">
          <div class="relative flex-1 min-w-[240px] max-w-md">
            <Search class="w-4 h-4 text-purple-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              v-model="serviceSearch"
              placeholder="Search service or model (e.g. Screen, Battery, iPhone 14)..."
              class="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-purple-200 text-slate-800 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all shadow-sm"
            />
          </div>

          <div class="relative min-w-[220px]">
            <select
              v-model="activeServiceCategory"
              class="w-full pl-4 pr-10 py-3 rounded-xl bg-white border border-purple-200 text-slate-800 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all cursor-pointer appearance-none shadow-sm"
            >
              <option value="All">All Services</option>
              <option v-for="cat in serviceCategories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
            <div class="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-purple-600 text-xs">▼</div>
          </div>
        </div>

        <!-- Services Loading Skeletons -->
        <div v-if="servicesLoading" class="space-y-4">
          <div v-for="i in 5" :key="i" class="bg-white border border-purple-100 rounded-2xl p-6 flex items-center gap-4 animate-pulse">
            <div class="w-10 h-10 rounded-xl bg-purple-100"></div>
            <div class="h-5 w-48 bg-purple-100 rounded"></div>
          </div>
        </div>

        <div v-else-if="!flatServiceList.length" class="p-16 text-center text-slate-500 text-sm bg-purple-50/30 rounded-3xl border border-purple-100">
          No repair services matched your search. <RouterLink to="/quote" class="text-purple-600 font-bold underline">Request a custom quote</RouterLink>
        </div>

        <!-- Flat List of Service Items (Collapsible Accordion) -->
        <div v-else class="space-y-4">
          <div
            v-for="svc in flatServiceList"
            :key="svc.name"
            class="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden transition-all hover:border-purple-200"
          >
            <!-- Service Header Bar -->
            <div
              @click="toggleService(svc.name)"
              class="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6 cursor-pointer select-none hover:bg-purple-50/40 transition-colors"
            >
              <div class="flex items-center gap-3.5">
                <div class="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0 ring-1 ring-purple-100">
                  <Wrench class="w-5 h-5" />
                </div>
                <div>
                  <h3 class="text-base sm:text-lg font-bold text-slate-900 font-['Space_Grotesk']">
                    {{ svc.name }}
                  </h3>
                  <div class="text-xs font-semibold text-purple-600 mt-0.5">{{ svc.price }}</div>
                </div>
              </div>

              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-sm">
                  <span v-if="isExpanded(svc.name)">−</span>
                  <span v-else>+</span>
                </div>
              </div>
            </div>

            <!-- Models & Specific Pricing Table -->
            <div v-show="isExpanded(svc.name)" class="px-5 sm:px-6 pb-6 pt-2 border-t border-purple-50">
              <p class="text-xs sm:text-sm text-slate-600 mb-4 leading-relaxed">{{ svc.desc }}</p>

              <div class="rounded-xl border border-purple-100 overflow-x-auto shadow-sm bg-white">
                <div class="grid grid-cols-4 bg-purple-50/70 text-slate-700 text-xs font-bold uppercase tracking-wider font-mono p-3 min-w-[500px]">
                  <div>Supported Device Model</div>
                  <div class="text-right">Repair Price</div>
                  <div class="text-right">Warranty</div>
                  <div class="text-right">Turnaround</div>
                </div>

                <!-- If DB price rules exist -->
                <template v-if="svc.hasCustomRules">
                  <div
                    v-for="rule in svc.modelRules"
                    :key="rule.model"
                    class="grid grid-cols-4 p-3.5 border-t border-purple-50 text-xs sm:text-sm items-center min-w-[500px] hover:bg-slate-50/80 transition-colors"
                  >
                    <div class="font-semibold text-slate-900">{{ rule.model }}</div>
                    <div class="text-right font-bold" :class="rule.price > 0 ? 'text-purple-600' : 'text-emerald-600 text-xs'">
                      <a v-if="!rule.price || rule.price <= 0" href="https://wa.me/2348095115931" target="_blank" class="text-emerald-600 underline">
                        Contact on WhatsApp
                      </a>
                      <span v-else>{{ formatPriceTag(rule.price) }}</span>
                    </div>
                    <div class="text-right font-semibold" :class="svc.warrantyDays > 0 ? 'text-emerald-600' : 'text-slate-400'">
                      {{ svc.warrantyDays > 0 ? (svc.warrantyDays + ' days') : 'Check repair' }}
                    </div>
                    <div class="text-right text-slate-500">{{ svc.turnaround || 'Same day' }}</div>
                  </div>
                </template>

                <!-- Default models -->
                <template v-else>
                  <div
                    v-for="modelName in svc.defaultModels"
                    :key="modelName"
                    class="grid grid-cols-4 p-3.5 border-t border-purple-50 text-xs sm:text-sm items-center min-w-[500px] hover:bg-slate-50/80 transition-colors"
                  >
                    <div class="font-semibold text-slate-900">{{ modelName }}</div>
                    <div class="text-right font-bold" :class="svc.rawPrice > 0 ? 'text-purple-600' : 'text-emerald-600 text-xs'">
                      <a v-if="!svc.rawPrice || svc.rawPrice <= 0" href="https://wa.me/2348095115931" target="_blank" class="text-emerald-600 underline">
                        Contact on WhatsApp
                      </a>
                      <span v-else>{{ formatPriceTag(svc.rawPrice) }}</span>
                    </div>
                    <div class="text-right font-semibold" :class="svc.warrantyDays > 0 ? 'text-emerald-600' : 'text-slate-400'">
                      {{ svc.warrantyDays > 0 ? (svc.warrantyDays + ' days') : 'Check repair' }}
                    </div>
                    <div class="text-right text-slate-500">{{ svc.turnaround || 'Same day' }}</div>
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: STORE PRODUCTS -->
    <div v-if="activeMainTab === 'store'" class="py-12 sm:py-16 px-[6vw]">
      <div class="max-w-7xl mx-auto">
        <!-- Controls: Search & Category Dropdown -->
        <div class="flex flex-wrap gap-4 items-center justify-between mb-8">
          <div class="relative flex-1 min-w-[240px] max-w-md">
            <Search class="w-4 h-4 text-purple-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              v-model="storeSearch"
              @input="onStoreFilterChange"
              placeholder="Search screen, battery, charger, model..."
              class="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-purple-200 text-slate-800 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all shadow-sm"
            />
          </div>

          <div class="relative min-w-[220px]">
            <select
              v-model="storeCategory"
              @change="onStoreFilterChange"
              class="w-full pl-4 pr-10 py-3 rounded-xl bg-white border border-purple-200 text-slate-800 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all cursor-pointer appearance-none shadow-sm"
            >
              <option v-for="cat in storeCategories" :key="cat" :value="cat">
                {{ cat === 'All' ? 'All Store Categories' : cat }}
              </option>
            </select>
            <div class="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-purple-600 text-xs">▼</div>
          </div>
        </div>

        <!-- Store Loading Skeletons -->
        <div v-if="storeLoading" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          <div v-for="i in 8" :key="i" class="p-6 rounded-2xl bg-white border border-purple-100 space-y-3 animate-pulse">
            <div class="h-4 w-20 bg-purple-100 rounded"></div>
            <div class="h-5 w-40 bg-purple-100 rounded"></div>
            <div class="h-4 w-28 bg-purple-100 rounded"></div>
          </div>
        </div>

        <div v-else-if="!storeItems.length" class="p-16 text-center text-slate-500 text-sm bg-purple-50/30 rounded-3xl border border-purple-100">
          No store products matched your search.
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          <div
            v-for="p in storeItems"
            :key="p.id"
            class="p-6 rounded-2xl bg-white border border-purple-100 shadow-sm hover:shadow-md hover:border-purple-200 hover:-translate-y-1 transition-all flex flex-col justify-between"
          >
            <div>
              <div class="flex items-center justify-between gap-2 mb-3">
                <span v-if="p.category" class="text-[11px] font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-100 uppercase tracking-wider font-mono">
                  {{ p.category }}
                </span>
                <span v-if="p.warranty_days > 0" class="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 whitespace-nowrap">
                  {{ p.warranty_days }}d Warranty
                </span>
                <span v-else class="text-[11px] font-medium text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md whitespace-nowrap">
                  Standard
                </span>
              </div>

              <h4 class="text-base font-bold text-slate-900 font-['Space_Grotesk'] leading-snug mb-1">
                {{ p.name }}
              </h4>
              <p class="text-xs text-slate-500 font-medium mb-4">
                {{ p.model ? p.model : 'Universal fitting' }}{{ p.variant ? ' · ' + p.variant : '' }}
              </p>
            </div>

            <div class="pt-4 border-t border-purple-50 flex items-center justify-between">
              <div class="text-lg font-extrabold text-purple-600 font-['Space_Grotesk']">
                {{ formatPriceTag(p.price) }}
              </div>
              <a
                href="https://wa.me/2348095115931"
                target="_blank"
                class="px-3.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white text-xs font-bold transition-all"
              >
                Inquire
              </a>
            </div>
          </div>
        </div>

        <!-- Store Pagination -->
        <div v-if="storeLastPage > 1" class="flex justify-between items-center mt-10 pt-6 border-t border-purple-100">
          <button
            @click="fetchStoreItems(storeCurrentPage - 1)"
            :disabled="storeCurrentPage === 1"
            class="px-5 py-2.5 rounded-xl border border-purple-200 bg-white text-slate-700 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-purple-50 transition-colors"
          >
            Previous
          </button>
          <span class="text-xs font-semibold text-slate-500">Page {{ storeCurrentPage }} of {{ storeLastPage }}</span>
          <button
            @click="fetchStoreItems(storeCurrentPage + 1)"
            :disabled="storeCurrentPage === storeLastPage"
            class="px-5 py-2.5 rounded-xl border border-purple-200 bg-white text-slate-700 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-purple-50 transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <!-- Guarantee Strip -->
    <div class="py-12 px-[6vw] bg-purple-50/40 border-y border-purple-100">
      <div class="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="p-6 rounded-2xl bg-white border border-purple-100 shadow-sm flex items-start gap-4">
          <div class="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
            <ShieldCheck class="w-5 h-5" />
          </div>
          <div>
            <h4 class="text-base font-bold text-slate-900 font-['Space_Grotesk']">Repair Warranty</h4>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">Protected repair coverage on replacement screens, batteries, and logic board services.</p>
          </div>
        </div>

        <div class="p-6 rounded-2xl bg-white border border-purple-100 shadow-sm flex items-start gap-4">
          <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 class="w-5 h-5" />
          </div>
          <div>
            <h4 class="text-base font-bold text-slate-900 font-['Space_Grotesk']">OEM-Grade Quality</h4>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">Only tested, manufacturer-equivalent parts fitted by our certified technicians.</p>
          </div>
        </div>

        <div class="p-6 rounded-2xl bg-white border border-purple-100 shadow-sm flex items-start gap-4">
          <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <Zap class="w-5 h-5" />
          </div>
          <div>
            <h4 class="text-base font-bold text-slate-900 font-['Space_Grotesk']">No Fix, No Fee</h4>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">If our technicians cannot resolve the issue, you don't pay for the repair.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Final CTA -->
    <div class="py-16 sm:py-20 px-[6vw] text-center bg-white">
      <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900 font-['Space_Grotesk'] tracking-tight">
        Need an exact price for your repair?
      </h2>
      <p class="mt-3 text-slate-600 text-base max-w-lg mx-auto">
        Select your phone model and fault for a free instant estimate and booking.
      </p>
      <div class="mt-8 flex items-center justify-center gap-4 flex-wrap">
        <RouterLink to="/quote" class="px-8 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-base shadow-lg shadow-purple-500/25 transition-all">
          Get a Free Quote
        </RouterLink>
        <RouterLink to="/track-order" class="px-6 py-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold text-base transition-all">
          Track Existing Order
        </RouterLink>
      </div>
    </div>

    <Footer />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import http from '../api/http'
import Footer from '../components/Footer.vue'
import {
  Wrench,
  ShoppingBag,
  Search,
  ShieldCheck,
  CheckCircle2,
  Zap
} from 'lucide-vue-next'

// Main Tabs State: 'services' | 'store'
const activeMainTab = ref('services')

// Repair Services State
const servicesLoading = ref(true)
const serviceSearch = ref('')
const activeServiceCategory = ref('All')
const expandedServices = ref([])
const dbServicesMap = ref({})

const serviceCategories = computed(() => {
  const cats = new Set()
  Object.values(dbServicesMap.value).forEach(s => {
    if (s.name) cats.add(s.name)
  })
  return Array.from(cats).sort()
})

// Store State
const storeLoading = ref(false)
const storeSearch = ref('')
const storeCategory = ref('All')
const storeCategories = ref(['All'])
const storeItems = ref([])
const storeCurrentPage = ref(1)
const storeLastPage = ref(1)

const defaultModelList = [
  'iPhone 16 Pro Max',
  'iPhone 16 Pro',
  'iPhone 16 Plus',
  'iPhone 16',
  'iPhone 15 Pro Max',
  'iPhone 15 Pro',
  'iPhone 15 Plus',
  'iPhone 15',
  'iPhone 14 Pro Max',
  'iPhone 14 Pro',
  'iPhone 14 Plus',
  'iPhone 14',
  'iPhone 13 Pro Max',
  'iPhone 13 Pro',
  'iPhone 13 Mini',
  'iPhone 13',
  'iPhone 12 Pro Max',
  'iPhone 12 Pro',
  'iPhone 12 Mini',
  'iPhone 12',
  'iPhone 11 Pro Max',
  'iPhone 11 Pro',
  'iPhone 11',
  'iPhone XS Max',
  'iPhone XS',
  'iPhone XR',
  'iPhone X',
  'iPhone 8 Plus',
  'iPhone 8',
  'iPhone 7 Plus',
  'iPhone 7',
  'iPhone 6s',
  'iPhone 6',
  'Samsung Galaxy S24 Ultra',
  'Samsung Galaxy S24+',
  'Samsung Galaxy S24',
  'Samsung Galaxy S23 Ultra',
  'Samsung Galaxy S23+',
  'Samsung Galaxy S23',
  'Samsung Galaxy S22 Ultra',
  'Samsung Galaxy S22+',
  'Samsung Galaxy S22',
  'Samsung Galaxy S21 Ultra',
  'Samsung Galaxy S21+',
  'Samsung Galaxy S21',
  'Samsung Galaxy A54',
  'Samsung Galaxy A34',
  'Samsung Galaxy A14',
]

function formatPriceTag(n) {
  if (!n || isNaN(n) || Number(n) <= 0) return 'Contact on WhatsApp'
  return '₦' + Number(n).toLocaleString('en-US')
}

function toggleService(id) {
  const idx = expandedServices.value.indexOf(id)
  if (idx > -1) {
    expandedServices.value.splice(idx, 1)
  } else {
    expandedServices.value.push(id)
  }
}

function isExpanded(id) {
  if (serviceSearch.value.trim().length > 0) return true
  if (activeServiceCategory.value !== 'All') return true
  return expandedServices.value.includes(id)
}

// Flat List of all individual Services (Un-grouped)
const flatServiceList = computed(() => {
  const q = serviceSearch.value.trim().toLowerCase()
  const result = []

  Object.values(dbServicesMap.value).forEach(dbMatch => {
    // Filter by active service name
    if (activeServiceCategory.value !== 'All' && dbMatch.name !== activeServiceCategory.value) {
      return
    }

    const modelRules = dbMatch.price_rules || dbMatch.priceRules || []
    const turnaround = dbMatch.turnaround || 'Same day'
    const rawPrice = dbMatch.price ? Number(dbMatch.price) : 0
    const warrantyDays = dbMatch.warranty_days ? Number(dbMatch.warranty_days) : 0
    
    const hasCustomRules = modelRules.length > 0
    let finalModelRules = modelRules
    let finalDefaultModels = hasCustomRules ? [] : defaultModelList

    const qNoSpace = q.replace(/\s+/g, '')
    const serviceNameMatches = !qNoSpace || (dbMatch.name || '').toLowerCase().replace(/\s+/g, '').includes(qNoSpace)

    if (!serviceNameMatches && qNoSpace) {
      finalModelRules = modelRules.filter(r => (r.model || '').toLowerCase().replace(/\s+/g, '').includes(qNoSpace))
      finalDefaultModels = finalDefaultModels.filter(m => m.toLowerCase().replace(/\s+/g, '').includes(qNoSpace))
    }

    const qMatch = serviceNameMatches || finalModelRules.length > 0 || finalDefaultModels.length > 0

    if (qMatch) {
      result.push({
        name: dbMatch.name,
        desc: dbMatch.description || 'Professional repair service',
        icon: null,
        hasCustomRules,
        modelRules: finalModelRules,
        defaultModels: finalDefaultModels,
        rawPrice,
        turnaround,
        warrantyDays,
        price: dbMatch.price > 0 ? ('from ' + formatPriceTag(dbMatch.price)) : 'Contact on WhatsApp'
      })
    }
  })

  return result
})

// Fetch repair services dynamically from GET /api/services/public
async function fetchServices() {
  servicesLoading.value = true
  try {
    const { data } = await http.get('/services/public')
    if (Array.isArray(data) && data.length > 0) {
      const map = {}
      data.forEach(s => {
        if (s.name) map[s.name.toLowerCase()] = s
      })
      dbServicesMap.value = map
    }
  } catch (err) {
    console.warn('Could not sync live DB services:', err)
  } finally {
    servicesLoading.value = false
  }
}

// Fetch dynamic store categories from GET /api/inventory/public/categories
async function fetchStoreCategories() {
  try {
    const { data } = await http.get('/inventory/public/categories')
    if (Array.isArray(data) && data.length > 0) {
      const cats = ['All', ...data]
      storeCategories.value = cats
    } else {
      storeCategories.value = ['All', 'Screen', 'Battery', 'Accessories', 'Part', 'Phone', 'Tag']
    }
  } catch (err) {
    console.warn('Could not fetch dynamic store categories:', err)
    storeCategories.value = ['All', 'Screen', 'Battery', 'Accessories', 'Part', 'Phone', 'Tag']
  }
}

// Fetch store products from GET /api/inventory/public
async function fetchStoreItems(page = 1) {
  storeLoading.value = true
  try {
    const params = {
      page,
      per_page: 24,
      search: storeSearch.value.trim(),
      category: storeCategory.value === 'All' ? '' : storeCategory.value,
    }
    const { data } = await http.get('/inventory/public', { params })
    if (data && Array.isArray(data.data)) {
      storeItems.value = data.data
      storeCurrentPage.value = data.current_page || 1
      storeLastPage.value = data.last_page || 1
    }
  } catch (err) {
    console.warn('Error fetching store items from API:', err)
  } finally {
    storeLoading.value = false
  }
}

function onStoreFilterChange() {
  fetchStoreItems(1)
}

onMounted(() => {
  fetchServices()
  fetchStoreCategories()
  fetchStoreItems()
  expandedServices.value = []
})
</script>

<style scoped>
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
</style>
