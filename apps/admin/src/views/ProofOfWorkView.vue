<template>
  <div class="bg-white text-slate-900 min-h-screen font-['Manrope']">
    <!-- Header -->
    <div class="relative py-16 sm:py-20 px-[6vw] overflow-hidden border-b border-purple-100 bg-gradient-to-b from-purple-50/50 to-white">
      <div class="absolute -top-24 -right-16 w-96 h-96 rounded-full bg-purple-200/40 blur-3xl pointer-events-none"></div>
      <div class="relative max-w-7xl mx-auto">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/70 border border-purple-200 text-purple-700 text-xs font-bold uppercase tracking-wider font-mono">
          PROOF OF WORK
        </div>
        <h1 class="ftw-h1-page">Real devices. Real recoveries.</h1>
        <p class="mt-4 text-slate-600 text-base sm:text-lg max-w-2xl leading-relaxed">
          A showcase of recent repair transformations in Ibadan — from shattered OLEDs and waterlogged motherboards to flawless restorations.
        </p>
      </div>
    </div>

    <!-- Gallery Grid -->
    <div class="py-14 sm:py-20 px-[6vw]">
      <div class="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="item in workItems"
          :key="item.title"
          class="rounded-3xl overflow-hidden border border-purple-100 bg-white shadow-sm hover:shadow-lg hover:border-purple-200 hover:-translate-y-1 transition-all flex flex-col justify-between"
        >
          <div class="h-56 bg-gradient-to-br from-purple-50 via-indigo-50/40 to-purple-100/30 flex items-end p-5 relative border-b border-purple-100">
            <div class="absolute top-4 right-4">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-purple-100 text-purple-700 text-xs font-bold font-mono shadow-sm">
                <CheckCircle2 class="w-3.5 h-3.5 text-emerald-500" /> Restored
              </span>
            </div>
            <span class="text-xs font-bold text-slate-600 font-mono tracking-tight bg-white/80 px-2.5 py-1 rounded-md border border-purple-100">
              {{ item.caption }}
            </span>
          </div>

          <div class="p-6 bg-white">
            <h3 class="text-lg font-bold text-slate-900 font-['Space_Grotesk']">{{ item.title }}</h3>
            <p class="text-xs font-semibold text-purple-600 mt-1.5 flex items-center gap-1.5">
              <Clock class="w-3.5 h-3.5" /> {{ item.sub }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Testimonial Quote -->
    <div class="py-12 sm:py-16 px-[6vw] bg-purple-50/40 border-y border-purple-100">
      <div class="max-w-3xl mx-auto p-8 sm:p-10 rounded-3xl bg-white border border-purple-100 shadow-sm text-center">
        <div class="flex items-center justify-center gap-1 text-amber-400 text-lg mb-4">
          <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
        </div>
        <p class="text-xl sm:text-2xl font-bold text-slate-900 font-['Space_Grotesk'] leading-snug">
          "They fixed my liquid-damaged smartphone in an afternoon when two other repair shops said it was impossible."
        </p>
        <div class="mt-4 text-xs sm:text-sm font-semibold text-slate-500">
          Aisha B., Ibadan · <span class="text-purple-600 font-bold">Verified Customer</span>
        </div>
      </div>
    </div>

    <!-- CTA -->
    <div class="py-16 sm:py-20 px-[6vw] text-center bg-white">
      <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900 font-['Space_Grotesk'] tracking-tight">
        Have a device in need of repair?
      </h2>
      <p class="mt-3 text-slate-600 text-base max-w-lg mx-auto">
        Walk into our workshop at Mokola Hill or get a fast repair quote online.
      </p>
      <div class="mt-8 flex items-center justify-center gap-4 flex-wrap">
        <RouterLink to="/quote" class="px-8 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-base shadow-lg shadow-purple-500/25 transition-all">
          Get a Free Quote
        </RouterLink>
        <RouterLink to="/track-order" class="px-6 py-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold text-base transition-all">
          Track Repair Status
        </RouterLink>
      </div>
    </div>

    <Footer />
  </div>
</template>

<script setup>
import Footer from '../components/Footer.vue'
import { CheckCircle2, Clock } from 'lucide-vue-next'

const workItems = [
  { caption: 'Shattered iPhone OLED → Restored with TrueTone', title: 'iPhone 12 Pro Screen Assembly', sub: 'Fixed in 45 minutes · Same day turnaround' },
  { caption: 'Corroded Motherboard → Ultrasonic & Micro-Soldering', title: 'Samsung S22 Ultra Board Recovery', sub: 'Logic board repaired · 100% Data saved' },
  { caption: 'Degraded Battery & Housing Bulge → New High Capacity Cell', title: 'Tecno Camon Battery Swap', sub: 'Installed in 30 minutes · Tested' },
  { caption: 'Broken Connector & Slow Charging → Port Module Replaced', title: 'iPhone 11 Lightning Connector', sub: 'Cleaned & re-soldered · Same day' },
  { caption: 'Cracked Rear Glass → Laser Precision Replacement', title: 'iPhone 14 Pro Max Back Glass', sub: 'Restored in 2 hours · OEM fitment' },
  { caption: 'Apple Logo Bootloop & Crash → Safe Firmware Recovery', title: 'Infinix Note OS Software Flashing', sub: 'OS restored · Zero data loss' },
]
</script>

