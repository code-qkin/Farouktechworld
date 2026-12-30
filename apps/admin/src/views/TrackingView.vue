<template>
  <div class="bg-white text-slate-900 min-h-screen font-['Manrope'] flex flex-col justify-between selection:bg-purple-100 selection:text-purple-900">
    <div>
      <!-- ── 1. Hero Banner with Distinct Gradient & Glow ── -->
      <div class="relative py-14 sm:py-18 px-[6vw] overflow-hidden border-b border-purple-100 bg-gradient-to-b from-purple-100/60 via-purple-50/30 to-white">
        <div class="absolute -top-24 -right-16 w-96 h-96 rounded-full bg-purple-200/50 blur-3xl pointer-events-none"></div>
        <div class="absolute -bottom-16 -left-16 w-80 h-80 rounded-full bg-indigo-200/40 blur-3xl pointer-events-none"></div>
        
        <div class="relative max-w-3xl mx-auto text-center">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-purple-200 text-purple-700 text-xs font-black uppercase tracking-wider font-mono shadow-xs mb-3">
            <Sparkles class="w-3.5 h-3.5 text-purple-600" />
            LIVE ORDER &amp; REPAIR TRACKER
          </div>
          <h1 class="text-3xl sm:text-5xl font-black text-slate-900 font-['Space_Grotesk'] tracking-tight mb-3">
            Track Repair &amp; Order Status
          </h1>
          <p class="text-slate-600 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Enter your receipt ticket code to check real-time workshop progress, diagnostics, itemized costs, and warranty coverage.
          </p>
        </div>
      </div>

      <!-- ── 2. Content & Search Workspace (Soft Slate Background) ── -->
      <div class="bg-slate-50/90 py-10 px-[4vw] sm:px-[6vw] border-b border-slate-100">
        <div class="max-w-4xl mx-auto w-full">
          
          <!-- Search Box -->
          <div class="p-2 sm:p-2.5 rounded-2xl bg-white border border-slate-200/90 shadow-md shadow-purple-500/5 flex flex-col sm:flex-row gap-2 mb-8">
            <div class="relative flex-1">
              <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                v-model="ticketId"
                id="track-input"
                class="w-full pl-10 pr-9 py-2.5 rounded-xl bg-transparent text-slate-900 placeholder-slate-400 text-sm font-semibold focus:outline-none font-mono uppercase"
                placeholder="Enter Ticket ID (e.g. FTW-260821-112747100)"
                @keydown.enter="track"
              />
              <button v-if="ticketId" @click="ticketId = ''" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 p-0.5">
                <X class="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              class="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-[0.98] text-white font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              :disabled="loading"
              @click="track"
            >
              <LoaderCircle v-if="loading" class="w-4 h-4 animate-spin" />
              <span v-else class="flex items-center gap-1.5">
                <span>Track Order</span>
                <ArrowRight class="w-3.5 h-3.5" />
              </span>
            </button>
          </div>

          <!-- Error Alert -->
          <div v-if="error" class="mb-8 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-semibold flex items-center gap-2.5 shadow-2xs">
            <AlertCircle class="w-4 h-4 flex-shrink-0 text-rose-500" />
            <span>{{ error }}</span>
          </div>

          <!-- ── 3. Order Details Card ── -->
          <div v-if="order" class="rounded-2xl bg-white border border-slate-200 shadow-xl shadow-slate-900/5 overflow-hidden space-y-6 sm:space-y-8 p-6 sm:p-8">
            
            <!-- Order Header Bar -->
            <div class="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <div class="flex items-center gap-2">
                  <span class="font-mono font-extrabold text-lg sm:text-xl text-slate-900">{{ order.ticket_id }}</span>
                  <button @click="copyTicket" class="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors" title="Copy Ticket">
                    <Check v-if="copied" class="w-3.5 h-3.5 text-emerald-600" />
                    <Copy v-else class="w-3.5 h-3.5" />
                  </button>
                </div>
                <div class="text-xs text-slate-500 font-medium mt-1 flex items-center gap-2 flex-wrap">
                  <span class="font-bold text-slate-700">{{ order.customer_name }}</span>
                  <span v-if="order.customer_phone">· {{ order.customer_phone }}</span>
                  <span>· {{ order.created_at }}</span>
                </div>
              </div>

              <!-- Status Badges -->
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-3 py-1 rounded-full text-xs font-bold font-mono uppercase tracking-wider" :class="statusBadgeClass">
                  {{ order.status }}
                </span>
                <span class="px-3 py-1 rounded-full text-xs font-bold font-mono uppercase tracking-wider" :class="payBadgeClass">
                  {{ order.payment_status }}
                </span>
                <button @click="printReceipt" class="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors print:hidden" title="Print Receipt">
                  <Printer class="w-4 h-4" />
                </button>
              </div>
            </div>

            <!-- Connected Progress Timeline -->
            <div>
              <div class="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono mb-4">
                {{ order.order_type === 'product' ? 'Order Fulfillment Progress' : 'Repair Progress Timeline' }}
              </div>

              <!-- Horizontal Stepper -->
              <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 sm:gap-2 relative">
                <div
                  v-for="(step, i) in order.timeline"
                  :key="i"
                  class="p-3.5 sm:p-4 rounded-xl border transition-all flex flex-col justify-between gap-2.5"
                  :class="step.current
                    ? 'bg-purple-50/70 border-purple-300 shadow-2xs'
                    : step.done
                      ? 'bg-slate-50/80 border-slate-200 text-slate-900'
                      : 'bg-white border-slate-100 text-slate-400 opacity-60'"
                >
                  <div class="flex items-center justify-between">
                    <div
                      class="w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs"
                      :class="step.current
                        ? 'bg-purple-600 text-white'
                        : step.done
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-400'"
                    >
                      <Check v-if="step.done && !step.current" class="w-3.5 h-3.5" />
                      <span v-else>{{ i + 1 }}</span>
                    </div>
                    <span v-if="step.current" class="text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full font-mono">
                      Current
                    </span>
                  </div>

                  <div>
                    <div class="text-xs sm:text-sm font-bold leading-tight"
                      :class="step.current ? 'text-purple-900 font-extrabold' : step.done ? 'text-slate-800' : 'text-slate-400'">
                      {{ step.label }}
                    </div>
                    <div class="text-[11px] text-slate-500 font-medium leading-normal mt-0.5">
                      {{ step.description }}
                    </div>
                  </div>

                  <div class="text-[10.5px] font-mono pt-1.5 border-t border-slate-100 flex items-center gap-1.5"
                    :class="step.done ? 'text-slate-600 font-semibold' : 'text-slate-400'">
                    <Clock class="w-3 h-3 flex-shrink-0" :class="step.current ? 'text-purple-600' : 'text-slate-400'" />
                    <span>{{ step.date || (step.done ? 'Completed' : 'Pending stage') }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Two-Column Layout (Details & Financial Summary) -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
              
              <!-- Left Side: Devices, Services & Products (7 Cols) -->
              <div class="lg:col-span-7 space-y-6">
                
                <!-- Devices & Services List -->
                <div v-if="order.devices && order.devices.length" class="space-y-4">
                  <div class="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                    Device &amp; Service Details ({{ order.devices.length }})
                  </div>

                  <div
                    v-for="(dev, di) in order.devices"
                    :key="di"
                    class="p-4 sm:p-5 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-3.5"
                  >
                    <!-- Device Info -->
                    <div class="flex items-start justify-between gap-3 flex-wrap">
                      <div class="flex items-center gap-2.5">
                        <div class="w-8 h-8 rounded-lg bg-white border border-slate-200 text-purple-600 flex items-center justify-center flex-shrink-0">
                          <Smartphone class="w-4 h-4" />
                        </div>
                        <div>
                          <div class="text-sm font-bold text-slate-900">
                            {{ dev.device_model || dev.model || 'Device' }}
                          </div>
                          <div class="flex items-center gap-2 text-[11px] text-slate-500 font-medium mt-0.5 flex-wrap">
                            <span v-if="dev.color" class="text-slate-600">Color: {{ dev.color }}</span>
                            <span v-if="dev.imei" class="font-mono">IMEI: {{ dev.imei }}</span>
                            <span v-if="dev.condition">· {{ dev.condition }}</span>
                          </div>
                        </div>
                      </div>

                      <span class="px-2.5 py-0.5 rounded-md text-[11px] font-bold font-mono"
                        :class="dev.collected ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-purple-50 text-purple-700 border border-purple-200'">
                        {{ dev.collected ? 'Collected' : 'In Workshop' }}
                      </span>
                    </div>

                    <!-- Services Itemized -->
                    <div v-if="dev.services && dev.services.length" class="space-y-2 pt-2 border-t border-slate-200/60">
                      <div
                        v-for="(svc, si) in dev.services"
                        :key="si"
                        class="p-3 rounded-lg bg-white border border-slate-100 flex items-start justify-between gap-3 text-xs"
                      >
                        <div class="space-y-1">
                          <div class="font-bold text-slate-800">{{ svc.name }}</div>
                          <div class="text-[11px] text-slate-400 font-medium flex items-center gap-2">
                            <span class="font-mono px-1.5 py-0.2 rounded text-[10px] font-semibold" :class="svcStatusBadgeClass(svc.status)">
                              {{ svc.status }}
                            </span>
                            <span v-if="svc.technician">· Tech: {{ svc.technician }}</span>
                          </div>
                          <!-- Warranty Badge on Service -->
                          <div v-if="svc.warranty_status" class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium"
                            :class="svc.warranty_active ? 'text-emerald-700 bg-emerald-50/90 border border-emerald-200' : 'text-slate-600 bg-slate-100 border border-slate-200'">
                            <ShieldCheck class="w-3.5 h-3.5 flex-shrink-0" :class="svc.warranty_active ? 'text-emerald-600' : 'text-slate-400'" />
                            <span>Warranty: {{ svc.warranty_status }}</span>
                          </div>
                        </div>

                        <div class="text-right flex-shrink-0">
                          <div class="font-mono font-bold text-slate-900 text-xs sm:text-sm">
                            ₦{{ fmt(svc.net_cost) }}
                          </div>
                          <div v-if="svc.discount > 0" class="text-[10px] text-emerald-600 font-mono">
                            Saved ₦{{ fmt(svc.discount) }}
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Device Subtotal -->
                    <div v-if="dev.cost > 0" class="pt-2 flex items-center justify-between text-xs font-semibold text-slate-600 font-mono">
                      <span>Device Total:</span>
                      <span class="font-bold text-slate-900">₦{{ fmt(dev.net_cost) }}</span>
                    </div>
                  </div>
                </div>

                <!-- Purchased Products (if any) -->
                <div v-if="order.products && order.products.length" class="space-y-3">
                  <div class="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                    Purchased Items ({{ order.products.length }})
                  </div>

                  <div
                    v-for="(prod, pi) in order.products"
                    :key="pi"
                    class="p-3.5 rounded-xl border border-slate-200/80 bg-white flex items-start justify-between gap-3 text-xs"
                  >
                    <div class="flex items-start gap-2.5">
                      <div class="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <ShoppingBag class="w-4 h-4" />
                      </div>
                      <div class="space-y-1">
                        <div class="font-bold text-slate-900">{{ prod.name }}</div>
                        <div class="text-[11px] text-slate-400 font-mono">
                          {{ prod.qty }} × ₦{{ fmt(prod.unit_price) }}
                        </div>
                        <!-- Product Warranty Badge -->
                        <div v-if="prod.warranty_status" class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium"
                          :class="prod.warranty_active ? 'text-emerald-700 bg-emerald-50/90 border border-emerald-200' : 'text-slate-600 bg-slate-100 border border-slate-200'">
                          <ShieldCheck class="w-3.5 h-3.5 flex-shrink-0" :class="prod.warranty_active ? 'text-emerald-600' : 'text-slate-400'" />
                          <span>Warranty: {{ prod.warranty_status }}</span>
                        </div>
                      </div>
                    </div>

                    <div class="text-right flex-shrink-0">
                      <div class="font-mono font-bold text-slate-900 text-xs sm:text-sm">
                        ₦{{ fmt(prod.net_total) }}
                      </div>
                      <span class="text-[10px] font-mono px-2 py-0.5 rounded-md inline-block mt-1"
                        :class="prod.collected ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'">
                        {{ prod.collected ? 'Collected' : 'Pending Pickup' }}
                      </span>
                    </div>
                  </div>
                </div>

                <!-- Workshop Notes -->
                <div v-if="order.notes" class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
                  <MessageSquare class="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong class="text-slate-800">Workshop Note:</strong> {{ order.notes }}
                  </div>
                </div>

              </div>

              <!-- Right Side: Invoice & Payment Breakdown (5 Cols) -->
              <div class="lg:col-span-5 space-y-4">
                
                <!-- Payment Summary Card -->
                <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                  <div class="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono pb-2 border-b border-slate-200/60">
                    Payment Summary
                  </div>

                  <div class="space-y-2.5 text-xs text-slate-600">
                    <div class="flex items-center justify-between">
                      <span>Subtotal:</span>
                      <span class="font-mono font-semibold text-slate-900">₦{{ fmt(order.subtotal || order.total_cost) }}</span>
                    </div>

                    <div v-if="order.discount > 0" class="flex items-center justify-between text-emerald-600 font-semibold">
                      <span>Discount:</span>
                      <span class="font-mono">-₦{{ fmt(order.discount) }}</span>
                    </div>

                    <div class="pt-2 border-t border-slate-200/60 flex items-center justify-between text-sm font-bold text-slate-900">
                      <span>Total Cost:</span>
                      <span class="font-mono text-base">₦{{ fmt(order.total_cost) }}</span>
                    </div>

                    <div class="flex items-center justify-between text-slate-500">
                      <span>Amount Paid:</span>
                      <span class="font-mono font-semibold text-emerald-700">₦{{ fmt(order.amount_paid) }}</span>
                    </div>
                  </div>

                  <!-- Outstanding Balance Pill -->
                  <div class="p-3.5 rounded-xl border text-xs font-bold flex items-center justify-between gap-2"
                    :class="order.balance > 0 ? 'bg-amber-50/80 border-amber-200 text-amber-900' : 'bg-emerald-50/80 border-emerald-200 text-emerald-900'">
                    <div>
                      <div class="text-[10px] uppercase font-mono tracking-wider opacity-80">
                        {{ order.balance > 0 ? 'Balance Due on Pickup' : 'Settlement Status' }}
                      </div>
                      <div class="font-black font-mono text-base mt-0.5">
                        {{ order.balance > 0 ? `₦${fmt(order.balance)}` : 'Fully Paid (₦0.00)' }}
                      </div>
                    </div>
                    <CreditCard class="w-4 h-4 opacity-60" />
                  </div>
                </div>

                <!-- Quick Support Buttons -->
                <div class="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5 print:hidden">
                  <div class="text-xs font-bold text-slate-700">Need help with this order?</div>
                  <div class="grid grid-cols-2 gap-2">
                    <a href="tel:+2348095115931" class="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors flex items-center justify-center gap-1.5">
                      <Phone class="w-3.5 h-3.5 text-slate-600" /> Call Us
                    </a>
                    <a :href="`https://wa.me/2348095115931?text=Hello%20FaroukTechWorld,%20I%20am%20tracking%20my%20order%20${order.ticket_id}`" target="_blank" rel="noopener noreferrer"
                      class="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs">
                      <span>WhatsApp</span>
                    </a>
                  </div>
                  <div class="pt-2 border-t border-slate-100/80">
                    <div class="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-emerald-50/90 border border-emerald-200 text-xs text-emerald-900 font-medium text-center">
                      <ShieldCheck class="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>Repairs and products backed by <strong>FaroukTechWorld warranty</strong></span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>

          <!-- Clean Empty Prompt -->
          <div v-if="!order && !loading && !error" class="text-center py-12 px-4">
            <div class="w-12 h-12 mx-auto rounded-xl bg-white text-purple-600 flex items-center justify-center mb-3 border border-purple-100 shadow-sm">
              <Ticket class="w-6 h-6" />
            </div>
            <h3 class="text-sm font-bold text-slate-800">Ready to Track</h3>
            <p class="text-xs text-slate-400 max-w-xs mx-auto mt-1">
              Enter your repair ticket number above to view real-time workshop diagnostics and status.
            </p>
          </div>

        </div>
      </div>

    </div>

    <Footer />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Footer from '../components/Footer.vue'
import http from '../api/http'
import {
  Search, LoaderCircle, AlertCircle, Ticket, Check, Smartphone,
  ShoppingBag, CreditCard, Sparkles, ArrowRight, Copy, Printer, Phone, X, MessageSquare, ShieldCheck, Clock
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const ticketId = ref('')
const order = ref(null)
const error = ref('')
const loading = ref(false)
const copied = ref(false)

onMounted(() => {
  const initialId = route.params.ticketId || route.query.ticket || route.query.id || route.query.ticket_id
  if (initialId) {
    ticketId.value = String(initialId).trim()
    track()
  }
})

watch(() => [route.params.ticketId, route.query.ticket, route.query.id, route.query.ticket_id], () => {
  const newId = route.params.ticketId || route.query.ticket || route.query.id || route.query.ticket_id
  if (newId && String(newId).trim() !== ticketId.value) {
    ticketId.value = String(newId).trim()
    track()
  }
})

async function track() {
  const id = ticketId.value.trim()
  if (!id) { error.value = 'Please enter a valid ticket number.'; return }
  error.value = ''
  order.value = null
  loading.value = true
  try {
    const { data } = await http.get(`/track/${encodeURIComponent(id)}`)
    order.value = data
    if (route.params.ticketId !== id) {
      router.replace({ path: `/track-order/${encodeURIComponent(id)}` }).catch(() => {})
    }
  } catch (err) {
    error.value = err?.response?.data?.message || 'Order or repair ticket not found. Please verify the code on your receipt.'
  } finally {
    loading.value = false
  }
}

function fmt(n) {
  return Number(n || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function copyTicket() {
  if (!order.value?.ticket_id) return
  navigator.clipboard.writeText(order.value.ticket_id)
  copied.value = true
  setTimeout(() => { copied.value = false }, 2000)
}

function printReceipt() {
  window.print()
}

const statusBadgeClass = computed(() => {
  const s = order.value?.status
  if (s === 'Collected' || s === 'Completed') return 'bg-emerald-50 text-emerald-700 border border-emerald-200'
  if (s === 'Ready for Pickup') return 'bg-blue-50 text-blue-700 border border-blue-200'
  if (s === 'In Progress') return 'bg-amber-50 text-amber-700 border border-amber-200'
  if (s === 'Void') return 'bg-rose-50 text-rose-700 border border-rose-200'
  return 'bg-purple-50 text-purple-700 border border-purple-200'
})

const payBadgeClass = computed(() => {
  const p = order.value?.payment_status
  if (p === 'Paid') return 'bg-emerald-50 text-emerald-700 border border-emerald-200'
  if (p === 'Part Payment' || p === 'Partial') return 'bg-amber-50 text-amber-700 border border-amber-200'
  return 'bg-rose-50 text-rose-700 border border-rose-200'
})

function svcStatusBadgeClass(s) {
  if (s === 'Completed' || s === 'Done') return 'bg-emerald-50 text-emerald-700 border border-emerald-200'
  if (s === 'In Progress') return 'bg-amber-50 text-amber-700 border border-amber-200'
  if (s === 'Pending') return 'bg-purple-50 text-purple-700 border border-purple-200'
  return 'bg-slate-100 text-slate-600'
}
</script>

<style scoped>
@media print {
  body {
    background: white !important;
  }
}
</style>
