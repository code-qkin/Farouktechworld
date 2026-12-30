<template>
  <div class="bg-white text-slate-900 min-h-screen font-['Manrope']">
    <!-- Header -->
    <div class="relative py-16 sm:py-20 px-[6vw] overflow-hidden border-b border-purple-100 bg-gradient-to-b from-purple-50/50 to-white">
      <div class="absolute -top-24 -right-16 w-96 h-96 rounded-full bg-purple-200/40 blur-3xl pointer-events-none"></div>
      <div class="relative max-w-7xl mx-auto">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/70 border border-purple-200 text-purple-700 text-xs font-bold uppercase tracking-wider font-mono">
          SERVICES CATALOG
        </div>
        <h1 class="ftw-h1-page">Everything your device needs.</h1>
        <p class="mt-4 text-slate-600 text-base sm:text-lg max-w-2xl leading-relaxed">
          From express screen replacements to micro-soldering motherboard recovery — every repair starts with a free 30-minute diagnosis.
        </p>
      </div>
    </div>

    <!-- Service groups -->
    <div class="py-14 sm:py-20 px-[6vw]">
      <div class="max-w-7xl mx-auto space-y-16">
        <div v-for="group in serviceGroups" :key="group.title">
          <div class="mb-8">
            <div class="flex items-center gap-3.5 mb-2">
              <div class="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center ring-1 ring-purple-100 shadow-sm">
                <component :is="group.icon" class="w-5 h-5" />
              </div>
              <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Space_Grotesk'] tracking-tight">
                {{ group.title }}
              </h2>
            </div>
            <p class="text-slate-500 text-sm sm:text-base ml-13 max-w-2xl">{{ group.desc }}</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div
              v-for="s in group.services"
              :key="s.name"
              class="p-6 rounded-2xl bg-white border border-purple-100/90 shadow-sm hover:shadow-md hover:border-purple-200 hover:-translate-y-1 transition-all flex flex-col justify-between"
            >
              <div>
                <h3 class="text-base font-bold text-slate-900 font-['Space_Grotesk']">{{ s.name }}</h3>
                <p class="text-slate-600 text-sm mt-2 leading-relaxed">{{ s.desc }}</p>
              </div>
              <div class="mt-5 pt-3 border-t border-purple-50 flex items-center justify-between">
                <span class="text-xs font-bold text-purple-600 uppercase tracking-wider font-mono">{{ s.price }}</span>
                <RouterLink to="/quote" class="text-xs font-bold text-slate-700 hover:text-purple-600 flex items-center gap-1 transition-colors">
                  Book Now →
                </RouterLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Guarantee strip -->
    <div class="py-12 px-[6vw] bg-purple-50/40 border-y border-purple-100">
      <div class="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="p-6 rounded-2xl bg-white border border-purple-100 shadow-sm flex items-start gap-4">
          <div class="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
            <ShieldCheck class="w-5 h-5" />
          </div>
          <div>
            <h4 class="text-base font-bold text-slate-900 font-['Space_Grotesk']">Repair Warranty</h4>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">Parts and labour protected with reliable warranty coverage on every repair.</p>
          </div>
        </div>

        <div class="p-6 rounded-2xl bg-white border border-purple-100 shadow-sm flex items-start gap-4">
          <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 class="w-5 h-5" />
          </div>
          <div>
            <h4 class="text-base font-bold text-slate-900 font-['Space_Grotesk']">OEM-Grade Parts</h4>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">Manufacturer-equivalent premium parts tested thoroughly before installation.</p>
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
        Need a specific repair or quote?
      </h2>
      <p class="mt-3 text-slate-600 text-base max-w-lg mx-auto">
        Select your device model and problem to receive an immediate estimate.
      </p>
      <div class="mt-8 flex items-center justify-center gap-4 flex-wrap">
        <RouterLink to="/quote" class="px-8 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-base shadow-lg shadow-purple-500/25 transition-all">
          Get a Free Quote
        </RouterLink>
        <RouterLink to="/pricing" class="px-6 py-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold text-base transition-all">
          View Price Catalog
        </RouterLink>
      </div>
    </div>

    <Footer />
  </div>
</template>

<script setup>
import Footer from '../components/Footer.vue'
import {
  Smartphone,
  BatteryCharging,
  Eye,
  Droplets,
  Cpu,
  Wrench,
  Headphones,
  ShieldCheck,
  CheckCircle2,
  Zap
} from 'lucide-vue-next'

const serviceGroups = [
  {
    title: 'Screen & Display Services',
    icon: Smartphone,
    desc: 'Display problems of every kind — from shattered front glass to OLED lines and touch dead zones.',
    services: [
      { name: 'Screen Replacement (OLED)', desc: 'Highest-quality OLED panel with True-Tone, original brightness, and 120Hz refresh restored.', price: 'from ₦15,000' },
      { name: 'Screen Replacement (Incell)', desc: 'Budget-friendly LCD Incell option — reliable quality at a lower price point.', price: 'from ₦10,000' },
      { name: 'Screen Glass Lamination / Rebonding', desc: 'Replaces only the cracked outer glass while preserving your original internal OLED display.', price: 'from ₦8,000' },
      { name: 'Screen Disease & Green Line Treatment', desc: 'Fixes discolouration, green screen lines, bleed, and ghost images caused by pressure or heat.', price: 'from ₦6,000' },
      { name: 'Touch Panel / Digitizer Fix', desc: 'Restores unresponsive or ghost touch issues when the digitiser fails independently.', price: 'from ₦9,000' },
      { name: 'Rear Back Glass Replacement', desc: 'Laser-precision removal and replacement of cracked or shattered back glass panels.', price: 'from ₦18,000' },
    ],
  },
  {
    title: 'Battery & Power Diagnostics',
    icon: BatteryCharging,
    desc: 'All-day battery life and reliable charging restored with health-tested cells and port repairs.',
    services: [
      { name: 'Battery Replacement', desc: 'Fresh high-capacity cell — 100% health tested before installation. iPhone 6 through latest models.', price: 'from ₦8,000' },
      { name: 'Charging Port Replacement', desc: 'Fixes loose cables, slow charging, moisture detection errors, and damaged connector pins.', price: 'from ₦7,500' },
      { name: 'Wireless Charging Coil Repair', desc: 'Restores Qi and MagSafe wireless charging on devices where the induction coil is damaged.', price: 'from ₦10,000' },
      { name: 'Battery Health Tag Programming', desc: 'JCID / AY battery tag programming to restore 100% health display and remove Unknown Part alerts.', price: 'from ₦5,000' },
    ],
  },
  {
    title: 'Biometrics & Audio / Camera',
    icon: Eye,
    desc: 'Face ID, front/rear camera modules, and acoustic audio components repaired and calibrated.',
    services: [
      { name: 'Face ID / TrueDepth Repair', desc: 'Restores facial recognition using specialized dot-projector tags without losing original biometric data.', price: 'from ₦15,000' },
      { name: 'Camera Module Replacement', desc: 'Front and rear camera modules replaced. Covers ultra-wide, telephoto zoom, and selfie sensors.', price: 'from ₦12,000' },
      { name: 'Camera Sensor Tag Programming', desc: 'Reprogrammes camera tags so the replacement sensor is natively recognised by iOS without errors.', price: 'from ₦5,000' },
      { name: 'Earpiece Speaker / Receiver Fix', desc: 'Fixes muffled, distorted, or completely silent call audio on the top earpiece speaker.', price: 'from ₦6,000' },
    ],
  },
  {
    title: 'Water Damage & Logic Board Recovery',
    icon: Droplets,
    desc: 'Ultrasonic cleaning and micro-soldering to rescue liquid-damaged phones and unbootable boards.',
    services: [
      { name: 'Ultrasonic Board Cleaning', desc: 'Full motherboard immersed in specialized chemical bath to remove oxidation, corrosion, and deposits.', price: 'from ₦12,000' },
      { name: 'Micro-Soldering & IC Chip Replacement', desc: 'Precision board-level micro-soldering to replace blown power ICs, capacitors, or broken circuit traces.', price: 'from ₦18,000' },
      { name: 'Critical Data Extraction', desc: 'Emergency board recovery to safely retrieve photos, messages, contacts, and documents from dead devices.', price: 'from ₦15,000' },
    ],
  },
  {
    title: 'Software, Flashing & Unlocking',
    icon: Cpu,
    desc: 'OS restores, firmware repair, and network unlocking handled safely without data loss where possible.',
    services: [
      { name: 'OS Recovery & Bootloop Fix', desc: 'Resolves Apple logo freeze, Samsung bootloops, bricked devices, and corrupted system partitions.', price: 'from ₦5,000' },
      { name: 'Malware & Spyware Removal', desc: 'Cleans infected devices and removes malicious configuration profiles, spyware, and rogue apps.', price: 'from ₦4,000' },
      { name: 'Carrier / Network Unlocking', desc: 'Permanent SIM unlocking so your device connects seamlessly to any Nigerian or global network.', price: 'from ₦6,000' },
      { name: 'Account / FRP Bypass & Reset', desc: 'Assistance with locked accounts, Google FRP lock, and forgotten passcode resets.', price: 'from ₦8,000' },
    ],
  },
  {
    title: 'Housing, Frame & Hardware',
    icon: Wrench,
    desc: 'Bent chassis, damaged housings, loose buttons, and vibration motors restored to showroom condition.',
    services: [
      { name: 'Chassis & Frame Straightening', desc: 'Straightens or replaces bent and cracked aluminium or titanium frames to ensure water seals fit.', price: 'from ₦14,000' },
      { name: 'Full Housing Assembly Swap', desc: 'Complete cosmetic rebuild: outer frame, back glass, SIM tray, and side keys in pristine OEM colors.', price: 'from ₦22,000' },
      { name: 'Hardware Buttons & Switches', desc: 'Fixes unresponsive power buttons, volume rockers, mute switches, and haptic Taptic engines.', price: 'from ₦5,000' },
      { name: 'Loudspeaker / Subwoofer Replacement', desc: 'Restores clear, punchy audio when the bottom speaker is rattling, buzzing, or silent.', price: 'from ₦7,000' },
    ],
  },
  {
    title: 'Accessories & In-Store Parts',
    icon: Headphones,
    desc: 'Genuine accessories, protective cases, chargers, and replacement components in stock.',
    services: [
      { name: 'Tempered Glass Installation', desc: 'Premium 9D edge-to-edge tempered glass and matte privacy screens installed bubble-free.', price: 'from ₦2,500' },
      { name: 'Shockproof Armor & MagSafe Cases', desc: 'Military-grade drop protection cases and slim magnetic cases for iPhone, Samsung, and Pixel.', price: 'from ₦3,000' },
      { name: 'Fast Chargers & Braided Cables', desc: 'High-wattage PD USB-C fast chargers, MFi certified Lightning cables, and 3-in-1 charging hubs.', price: 'from ₦4,500' },
      { name: 'Wireless Bluetooth Earbuds', desc: 'Noise-cancelling wireless earbuds and studio headphones tested in-store prior to checkout.', price: 'from ₦5,000' },
      { name: 'OEM Replacement Screens & Parts', desc: 'Replacement displays, batteries, and camera tags in stock for DIY technicians and retail.', price: 'in store' },
    ],
  },
]
</script>

