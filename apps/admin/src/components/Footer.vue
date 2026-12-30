<template>
  <footer class="ftw-footer">
    <div class="ftw-footer-container">
      <div class="ftw-grid-footer">
        <!-- Col 1: Brand & Bio -->
        <div>
          <RouterLink to="/" class="ftw-footer-brand">
            <div class="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center text-white font-extrabold text-sm sm:text-base tracking-tighter shadow-md shadow-purple-500/30 flex-shrink-0 font-['Space_Grotesk']">
              FT
            </div>
            <span class="text-xl font-extrabold text-white tracking-tight font-['Space_Grotesk']">
              Farouk<span class="text-purple-400">Tech</span>World
            </span>
          </RouterLink>
          <p class="mt-3.5 text-sm text-slate-400 leading-relaxed max-w-[280px] font-['Manrope']">
            Fast, certified phone repairs, genuine parts, and live repair tracking in Ibadan.
          </p>
          <RouterLink to="/pricing" class="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-purple-300 text-xs font-semibold hover:border-purple-500 hover:text-white transition-colors">
            <span>✦ Repair Warranty on Fixes (See Pricing →)</span>
          </RouterLink>
        </div>

        <!-- Col 2: Services -->
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4 font-['Space_Grotesk']">Services</div>
          <div class="flex flex-col gap-2.5 text-sm text-slate-400 font-['Manrope']">
            <RouterLink to="/services" class="hover:text-purple-400 transition-colors">Screen Replacement</RouterLink>
            <RouterLink to="/services" class="hover:text-purple-400 transition-colors">Battery Swap</RouterLink>
            <RouterLink to="/services" class="hover:text-purple-400 transition-colors">Water Damage Fix</RouterLink>
            <RouterLink to="/services" class="hover:text-purple-400 transition-colors">Software Unlocking</RouterLink>
            <RouterLink to="/services" class="hover:text-purple-400 transition-colors">Accessories Store</RouterLink>
          </div>
        </div>

        <!-- Col 3: Quick links -->
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4 font-['Space_Grotesk']">Quick Links</div>
          <div class="flex flex-col gap-2.5 text-sm text-slate-400 font-['Manrope']">
            <RouterLink to="/about" class="hover:text-purple-400 transition-colors">About Us</RouterLink>
            <RouterLink to="/services" class="hover:text-purple-400 transition-colors">Repair Services</RouterLink>
            <RouterLink to="/pricing" class="hover:text-purple-400 transition-colors">Pricing &amp; Catalog</RouterLink>
            <!-- <RouterLink to="/proof-of-work" class="hover:text-purple-400 transition-colors">Proof of Work</RouterLink> -->
            <RouterLink to="/quote" class="hover:text-purple-400 transition-colors">Get Free Quote</RouterLink>
            <RouterLink to="/track-order" class="hover:text-purple-400 transition-colors">Track Repair Status</RouterLink>
          </div>
        </div>

        <!-- Col 4: Visit -->
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4 font-['Space_Grotesk']">Contact &amp; Location</div>
          <div class="text-sm text-slate-400 leading-relaxed font-['Manrope'] space-y-2">
            <p><strong class="text-slate-200 block">Mokola Workshop:</strong> Mokola Rd, Mokola Hill, Ibadan, Oyo State</p>
            <p><strong class="text-slate-200 block">Direct Line:</strong> <a href="tel:+2348095115931" class="text-purple-400 hover:underline">+234 809 511 5931</a></p>
            <p><strong class="text-slate-200 block">Hours:</strong> Mon–Sat: 9:00 AM – 6:00 PM</p>
          </div>
        </div>
      </div>

      <!-- Bottom bar -->
      <div class="ftw-footer-bottom">
        <span>© 2026 FaroukTechWorld Limited. All rights reserved.</span>
        <span>Don't Delay, Repair Today.</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.ftw-footer {
  background: #0f172a;
  color: #f8fafc;
  padding: 68px 6vw 36px;
  border-top: 1px solid #1e293b;
}

.ftw-footer-container {
  max-width: 1240px;
  margin: 0 auto;
}

.ftw-footer-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
}

.ftw-footer-logo-badge {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: linear-gradient(135deg, #7c3aed, #9333ea);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ftw-footer-bottom {
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid #1e293b;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 13px;
  color: #64748b;
  font-family: 'Manrope', sans-serif;
}
</style>

