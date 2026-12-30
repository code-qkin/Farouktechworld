<template>
  <section class="py-20 px-[6vw] bg-slate-50/60 border-t border-purple-100/80">
    <div class="max-w-7xl mx-auto">
      <!-- Section Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
        <div>
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/70 border border-purple-200 text-purple-700 text-xs font-bold uppercase tracking-wider font-mono">
            WHAT WE FIX
          </div>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-['Space_Grotesk'] mt-3">
            Services Built for Speed &amp; Precision
          </h2>
          <p class="text-slate-600 text-base mt-2 max-w-2xl font-['Manrope']">
            Certified repair solutions with warranty protection — check our pricing page for warranty terms by device.
          </p>
        </div>
        <RouterLink
          to="/services"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-purple-200 text-purple-700 font-bold text-sm hover:bg-purple-50 hover:border-purple-300 transition-all shadow-sm self-start md:self-auto"
        >
          <span>View all services</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
      </div>

      <!-- Services Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <!-- Card 1: Screen Replacement -->
        <RouterLink
          to="/services"
          class="group bg-white rounded-3xl p-7 border border-purple-100 hover:border-purple-300 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div class="flex items-center justify-between mb-5">
              <div class="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white ring-1 ring-purple-100 flex items-center justify-center transition-all duration-200 shadow-sm">
                <Smartphone class="w-6 h-6 transition-transform group-hover:scale-110" />
              </div>
              <span class="text-xs font-bold px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-100">
                Same-Day
              </span>
            </div>
            <h3 class="text-xl font-bold text-slate-900 font-['Space_Grotesk'] group-hover:text-purple-700 transition-colors">
              Screen Replacement
            </h3>
            <p class="text-slate-600 text-sm mt-2.5 leading-relaxed font-['Manrope']">
              Cracked, shattered, or unresponsive OLED/LCD displays swapped with factory-grade precision.
            </p>
          </div>
          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-purple-600">
            <span>Book Screen Swap</span>
            <ArrowRight class="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
          </div>
        </RouterLink>

        <!-- Card 2: Battery & Charging -->
        <RouterLink
          to="/services"
          class="group bg-white rounded-3xl p-7 border border-purple-100 hover:border-purple-300 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div class="flex items-center justify-between mb-5">
              <div class="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white ring-1 ring-blue-100 flex items-center justify-center transition-all duration-200 shadow-sm">
                <BatteryCharging class="w-6 h-6 transition-transform group-hover:scale-110" />
              </div>
              <span class="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                30-45 Mins
              </span>
            </div>
            <h3 class="text-xl font-bold text-slate-900 font-['Space_Grotesk'] group-hover:text-blue-700 transition-colors">
              Battery &amp; Charging Port
            </h3>
            <p class="text-slate-600 text-sm mt-2.5 leading-relaxed font-['Manrope']">
              Fresh OEM battery cells, charging IC repairs, and port fixes to restore full day battery longevity.
            </p>
          </div>
          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-purple-600">
            <span>Replace Battery</span>
            <ArrowRight class="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
          </div>
        </RouterLink>

        <!-- Card 3: Water Damage -->
        <RouterLink
          to="/services"
          class="group bg-white rounded-3xl p-7 border border-purple-100 hover:border-purple-300 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div class="flex items-center justify-between mb-5">
              <div class="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 group-hover:bg-cyan-600 group-hover:text-white ring-1 ring-cyan-100 flex items-center justify-center transition-all duration-200 shadow-sm">
                <Droplets class="w-6 h-6 transition-transform group-hover:scale-110" />
              </div>
              <span class="text-xs font-bold px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-100">
                Ultrasonic
              </span>
            </div>
            <h3 class="text-xl font-bold text-slate-900 font-['Space_Grotesk'] group-hover:text-cyan-700 transition-colors">
              Water Damage &amp; Board Fix
            </h3>
            <p class="text-slate-600 text-sm mt-2.5 leading-relaxed font-['Manrope']">
              Specialized ultrasonic chemical cleaning and micro-soldering to salvage wet and dead motherboards.
            </p>
          </div>
          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-purple-600">
            <span>Salvage Device</span>
            <ArrowRight class="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
          </div>
        </RouterLink>

        <!-- Card 4: Software & OS -->
        <RouterLink
          to="/services"
          class="group bg-white rounded-3xl p-7 border border-purple-100 hover:border-purple-300 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div class="flex items-center justify-between mb-5">
              <div class="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white ring-1 ring-indigo-100 flex items-center justify-center transition-all duration-200 shadow-sm">
                <Cpu class="w-6 h-6 transition-transform group-hover:scale-110" />
              </div>
              <span class="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                Express
              </span>
            </div>
            <h3 class="text-xl font-bold text-slate-900 font-['Space_Grotesk'] group-hover:text-indigo-700 transition-colors">
              Software &amp; OS Flashing
            </h3>
            <p class="text-slate-600 text-sm mt-2.5 leading-relaxed font-['Manrope']">
              Bootloop recovery, FRP bypass, factory network unlock, and secure emergency data backup.
            </p>
          </div>
          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-purple-600">
            <span>Unlock &amp; Restore</span>
            <ArrowRight class="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
          </div>
        </RouterLink>

        <!-- Card 5: Accessories & Parts -->
        <RouterLink
          to="/services"
          class="group bg-white rounded-3xl p-7 border border-purple-100 hover:border-purple-300 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div class="flex items-center justify-between mb-5">
              <div class="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white ring-1 ring-rose-100 flex items-center justify-center transition-all duration-200 shadow-sm">
                <Headphones class="w-6 h-6 transition-transform group-hover:scale-110" />
              </div>
              <span class="text-xs font-bold px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-100">
                In-Store
              </span>
            </div>
            <h3 class="text-xl font-bold text-slate-900 font-['Space_Grotesk'] group-hover:text-rose-700 transition-colors">
              Accessories &amp; Parts Store
            </h3>
            <p class="text-slate-600 text-sm mt-2.5 leading-relaxed font-['Manrope']">
              Heavy-duty armor cases, fast PD chargers, tempered glass, and certified replacement parts.
            </p>
          </div>
          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-purple-600">
            <span>Explore Store</span>
            <ArrowRight class="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
          </div>
        </RouterLink>

        <!-- Card 6: Tablet & iPad Repairs -->
        <RouterLink
          to="/services"
          class="group bg-white rounded-3xl p-7 border border-purple-100 hover:border-purple-300 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div class="flex items-center justify-between mb-5">
              <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white ring-1 ring-amber-100 flex items-center justify-center transition-all duration-200 shadow-sm">
                <Tablet class="w-6 h-6 transition-transform group-hover:scale-110" />
              </div>
              <span class="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-100">
                Tablets &amp; iPads
              </span>
            </div>
            <h3 class="text-xl font-bold text-slate-900 font-['Space_Grotesk'] group-hover:text-amber-700 transition-colors">
              Tablet &amp; iPad Repairs
            </h3>
            <p class="text-slate-600 text-sm mt-2.5 leading-relaxed font-['Manrope']">
              iPad, Samsung Galaxy Tab, and Android tablet screen replacements, battery renewal, and charging repairs.
            </p>
          </div>
          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-purple-600">
            <span>Fix Tablet / iPad</span>
            <ArrowRight class="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
          </div>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<script setup>
import {
  Smartphone,
  BatteryCharging,
  Droplets,
  Cpu,
  Headphones,
  Tablet,
  ArrowRight
} from 'lucide-vue-next'
</script>

