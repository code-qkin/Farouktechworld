<template>
  <div class="bg-white text-slate-900 min-h-screen font-['Manrope']">
    <!-- Header -->
    <div class="relative py-16 sm:py-20 px-[6vw] overflow-hidden border-b border-purple-100 bg-gradient-to-b from-purple-50/50 to-white">
      <div class="absolute -top-24 -right-16 w-96 h-96 rounded-full bg-purple-200/40 blur-3xl pointer-events-none"></div>
      <div class="relative max-w-7xl mx-auto">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/70 border border-purple-200 text-purple-700 text-xs font-bold uppercase tracking-wider font-mono">
          FREE ESTIMATE
        </div>
        <h1 class="ftw-h1-page">Tell us what's wrong.</h1>
        <p class="mt-4 text-slate-600 text-base sm:text-lg max-w-2xl leading-relaxed">
          Share a few details about your device and issue. We will respond with a transparent price estimate, usually within the hour.
        </p>
      </div>
    </div>

    <!-- Form & Sidebars -->
    <div class="py-14 sm:py-20 px-[6vw]">
      <div class="max-w-6xl mx-auto ftw-grid-quote items-start">
        <!-- Quote Form Card -->
        <div class="p-6 sm:p-10 rounded-3xl bg-white border border-purple-100 shadow-xl">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label class="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono block mb-2">Device Type</label>
              <select
                v-model="form.deviceType"
                class="w-full px-4 py-3.5 rounded-xl bg-purple-50/30 border border-purple-200 text-slate-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 focus:bg-white transition-all cursor-pointer"
              >
                <option>Smartphone</option>
                <option>Tablet / iPad</option>
                <option>Other Mobile Device</option>
              </select>
            </div>

            <div>
              <label class="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono block mb-2">Brand &amp; Model</label>
              <input
                v-model="form.model"
                placeholder="e.g. iPhone 13 Pro, Samsung S22"
                class="w-full px-4 py-3.5 rounded-xl bg-purple-50/30 border border-purple-200 text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div class="mt-5">
            <label class="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono block mb-2">Repair Issue</label>
            <select
              v-model="form.issue"
              class="w-full px-4 py-3.5 rounded-xl bg-purple-50/30 border border-purple-200 text-slate-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 focus:bg-white transition-all cursor-pointer"
            >
              <option>Cracked / Broken Screen (OLED / LCD)</option>
              <option>Battery Replacement / Rapid Draining</option>
              <option>Charging Port Issue / No Charge</option>
              <option>Liquid / Water Damage Recovery</option>
              <option>Software Bootloop, iCloud or Google FRP</option>
              <option>Camera / Earpiece / Speaker Malfunction</option>
              <option>Back Glass or Housing Chassis Damage</option>
              <option>Motherboard / Micro-Soldering Fix</option>
              <option>Other / Unsure (Diagnostics Needed)</option>
            </select>
          </div>

          <div class="mt-5">
            <label class="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono block mb-2">Describe the Problem</label>
            <textarea
              v-model="form.description"
              rows="4"
              placeholder="Tell us what happened (e.g. dropped in water, black display, charging only at an angle)..."
              class="w-full px-4 py-3.5 rounded-xl bg-purple-50/30 border border-purple-200 text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 focus:bg-white transition-all resize-y"
            ></textarea>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
            <div>
              <label class="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono block mb-2">Your Full Name</label>
              <input
                v-model="form.name"
                placeholder="e.g. Farouk Ahmed"
                class="w-full px-4 py-3.5 rounded-xl bg-purple-50/30 border border-purple-200 text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 focus:bg-white transition-all"
              />
            </div>
            <div>
              <label class="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono block mb-2">Phone / WhatsApp Number</label>
              <input
                v-model="form.phone"
                placeholder="e.g. +234 809 511 5931"
                class="w-full px-4 py-3.5 rounded-xl bg-purple-50/30 border border-purple-200 text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div v-if="submitted" class="mt-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold flex items-center justify-center gap-2">
            <CheckCircle2 class="w-5 h-5 text-emerald-600" />
            <span>Quote request received! We will reach out to you shortly.</span>
          </div>

          <button
            v-else
            @click="submit"
            class="w-full mt-7 py-4 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-base transition-all shadow-lg shadow-purple-500/25 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Submit Free Quote Request</span>
            <ArrowRight class="w-5 h-5" />
          </button>
        </div>

        <!-- Sidebar Info -->
        <div class="space-y-6">
          <div class="p-6 sm:p-7 rounded-3xl bg-white border border-purple-100 shadow-sm">
            <h3 class="text-lg font-bold text-slate-900 font-['Space_Grotesk'] mb-5">
              What happens next
            </h3>
            <div class="space-y-4">
              <div class="flex items-start gap-3.5">
                <div class="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 font-bold font-mono text-xs flex items-center justify-center flex-shrink-0 ring-1 ring-purple-100">
                  01
                </div>
                <div>
                  <h4 class="text-sm font-bold text-slate-900">Instant Review</h4>
                  <p class="text-xs text-slate-500 mt-0.5 leading-relaxed">Our technicians review your fault and send an estimated price range.</p>
                </div>
              </div>

              <div class="flex items-start gap-3.5">
                <div class="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 font-bold font-mono text-xs flex items-center justify-center flex-shrink-0 ring-1 ring-purple-100">
                  02
                </div>
                <div>
                  <h4 class="text-sm font-bold text-slate-900">Free 30-Min Diagnosis</h4>
                  <p class="text-xs text-slate-500 mt-0.5 leading-relaxed">Bring your device into our Mokola workshop to confirm exact component health.</p>
                </div>
              </div>

              <div class="flex items-start gap-3.5">
                <div class="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 font-bold font-mono text-xs flex items-center justify-center flex-shrink-0 ring-1 ring-purple-100">
                  03
                </div>
                <div>
                  <h4 class="text-sm font-bold text-slate-900">Approve &amp; Relax</h4>
                  <p class="text-xs text-slate-500 mt-0.5 leading-relaxed">You approve the exact quote before we begin work, backed by our warranty.</p>
                </div>
              </div>
            </div>
          </div>

          <div class="p-6 sm:p-7 rounded-3xl bg-purple-600 text-white shadow-xl shadow-purple-500/25">
            <h3 class="text-lg font-bold font-['Space_Grotesk']">
              Prefer immediate assistance?
            </h3>
            <p class="text-xs text-purple-100 mt-2 leading-relaxed">
              Connect directly with our master technicians on WhatsApp or phone call:
            </p>
            <a
              href="tel:+2348095115931"
              class="inline-block mt-4 text-base font-extrabold text-white hover:underline font-mono"
            >
              +234 809 511 5931
            </a>
            <div class="text-[11px] text-purple-200 mt-2">
              Mon–Sat: 9:00 AM – 6:00 PM · Mokola Hill, Ibadan
            </div>
          </div>
        </div>
      </div>
    </div>

    <Footer />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Footer from '../components/Footer.vue'
import { CheckCircle2, ArrowRight } from 'lucide-vue-next'

const submitted = ref(false)
const form = ref({
  deviceType: 'Smartphone',
  model: '',
  issue: 'Cracked / Broken Screen (OLED / LCD)',
  description: '',
  name: '',
  phone: ''
})

function submit() {
  if (!form.value.name || !form.value.phone) return
  submitted.value = true
}
</script>

