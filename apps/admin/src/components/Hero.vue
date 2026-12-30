<template>
  <section class="ftw-hero-section">
    <!-- Ambient top glow -->
    <div class="ftw-hero-glow-1"></div>
    <div class="ftw-hero-glow-2"></div>

    <div class="ftw-hero-container relative z-10">
      <!-- Main Hero Top (Grid: Text + Image) -->
      <div class="ftw-grid-hero">
        <!-- Left text column -->
        <div class="ftw-hero-text">
          <!-- Trust badge pill -->
          <div class="ftw-hero-badge">
            <span class="ftw-badge-dot"></span>
            <span>Fast 30-Min Diagnostics &nbsp;·&nbsp; Repair Warranty Available</span>
          </div>

          <h1 class="ftw-h1-hero">
            Don't delay.<br>
            <span class="ftw-gradient-text">Repair today.</span>
          </h1>

          <p class="ftw-hero-subtitle">
            We breathe new life into your smartphones and mobile devices. Swift, transparent service by certified technicians in Ibadan.
          </p>

          <!-- CTA Action Buttons -->
          <div class="ftw-hero-actions">
            <RouterLink to="/quote" class="ftw-btn-primary">
              <span>Get a Free Quote</span>
              <svg class="w-4 h-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12h14"/>
                <path d="m12 5 7 7-7 7"/>
              </svg>
            </RouterLink>

            <RouterLink to="/track-order" class="ftw-btn-secondary">
              <svg class="w-4 h-4 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              <span>Track Repair Status</span>
            </RouterLink>
          </div>

          <!-- Social Proof Micro-row -->
          <div class="ftw-hero-proof">
            <div class="flex -space-x-2 overflow-hidden">
              <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-purple-100 text-purple-700 text-xs font-bold ring-2 ring-white">FT</span>
              <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold ring-2 ring-white">✓</span>
              <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold ring-2 ring-white">★</span>
            </div>
            <div class="text-xs font-semibold text-slate-600">
              <span class="text-slate-900 font-bold">10,000+</span> devices repaired in Ibadan with 4.9★ rating
            </div>
          </div>
        </div>

        <!-- Right image showcase with floating badges -->
        <div class="relative">
          <div class="ftw-hero-img">
            <img
              src="../assets/images/hero.jpeg"
              alt="Expert iPhone and Samsung phone repair technician fixing motherboard at FaroukTechWorld Ibadan"
              width="600"
              height="400"
              loading="eager"
              decoding="async"
              class="w-full h-full object-cover object-center"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-transparent pointer-events-none"></div>
          </div>

          <!-- Floating Badge 1: Top Right Rating -->
          <div class="ftw-floating-badge ftw-badge-top">
            <div class="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center font-bold text-base shadow-sm">
              ★
            </div>
            <div>
              <div class="text-xs font-bold text-slate-900 leading-tight">4.9 / 5.0 Rating</div>
              <div class="text-[11px] font-medium text-slate-500">Google & Walk-in Reviews</div>
            </div>
          </div>

          <!-- Floating Badge 2: Bottom Left Speed -->
          <div class="ftw-floating-badge ftw-badge-bottom">
            <div class="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shadow-sm">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
              </svg>
            </div>
            <div>
              <div class="text-xs font-bold text-slate-900 leading-tight">Same-Day Fixes</div>
              <div class="text-[11px] font-medium text-slate-500">Screen & Battery Swaps</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Integrated Hero Stats Bar -->
      <div class="ftw-hero-stats-bar">
        <div class="ftw-hero-stat-item">
          <div class="ftw-stat-icon-wrap bg-purple-50 text-purple-600">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <rect width="14" height="20" x="5" y="2" rx="2" ry="2"/>
              <path d="M12 18h.01"/>
            </svg>
          </div>
          <div>
            <div class="ftw-stat-value">10,000<span class="text-purple-600">+</span></div>
            <div class="ftw-stat-label">Devices Revived</div>
          </div>
        </div>

        <div class="ftw-hero-stat-item">
          <div class="ftw-stat-icon-wrap bg-blue-50 text-blue-600">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
          <div>
            <div class="ftw-stat-value">30<span class="text-xs font-bold text-slate-500 uppercase ml-1">mins</span></div>
            <div class="ftw-stat-label">Avg. Diagnostics</div>
          </div>
        </div>

        <RouterLink to="/pricing" class="ftw-hero-stat-item hover:no-underline cursor-pointer group">
          <div class="ftw-stat-icon-wrap bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-200">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>
              <path d="m9 12 2 2 4-4"/>
            </svg>
          </div>
          <div>
            <div class="ftw-stat-value text-slate-900 group-hover:text-purple-600 transition-colors">Warranty</div>
            <div class="ftw-stat-label text-purple-600 font-semibold group-hover:underline flex items-center gap-1">
              Check pricing page →
            </div>
          </div>
        </RouterLink>

        <div class="ftw-hero-stat-item">
          <div class="ftw-stat-icon-wrap bg-amber-50 text-amber-600">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </div>
          <div>
            <div class="ftw-stat-value">4.9<span class="text-amber-500 ml-0.5 text-lg">★</span></div>
            <div class="ftw-stat-label">Customer Rating</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ftw-hero-section {
  position: relative;
  padding: 56px 6vw 64px;
  overflow: hidden;
  background: radial-gradient(circle at 50% 0%, rgba(245, 243, 255, 0.9) 0%, rgba(255, 255, 255, 1) 75%);
}

.ftw-hero-container {
  max-width: 1240px;
  margin: 0 auto;
}

.ftw-hero-glow-1 {
  position: absolute;
  top: -140px;
  right: -80px;
  width: 480px;
  height: 480px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(168, 85, 247, 0.16), transparent 70%);
  filter: blur(40px);
  pointer-events: none;
}

.ftw-hero-glow-2 {
  position: absolute;
  bottom: -160px;
  left: -100px;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(124, 58, 237, 0.12), transparent 70%);
  filter: blur(40px);
  pointer-events: none;
}

.ftw-hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid #ede9fe;
  background: #ffffff;
  box-shadow: 0 2px 10px -2px rgba(124, 58, 237, 0.08);
  font-size: 13.5px;
  font-weight: 700;
  color: #7c3aed;
  margin-bottom: 22px;
  font-family: 'Manrope', sans-serif;
}

.ftw-badge-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
}

.ftw-gradient-text {
  background: linear-gradient(135deg, #7c3aed 0%, #9333ea 50%, #4f46e5 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.ftw-hero-subtitle {
  margin: 18px 0 28px;
  font-size: 17px;
  line-height: 1.65;
  color: #475569;
  max-width: 520px;
  font-family: 'Manrope', sans-serif;
}

.ftw-hero-actions {
  display: flex;
  gap: 14px;
  align-items: center;
  flex-wrap: wrap;
}

.ftw-btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 15px 28px;
  border-radius: 14px;
  background: #7c3aed;
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
  text-decoration: none;
  box-shadow: 0 10px 24px -4px rgba(124, 58, 237, 0.4);
  transition: all 0.2s ease;
  font-family: 'Manrope', sans-serif;
}

.ftw-btn-primary:hover {
  background: #6d28d9;
  transform: translateY(-2px);
  box-shadow: 0 14px 28px -4px rgba(124, 58, 237, 0.55);
}

.ftw-btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 15px 24px;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  font-size: 16px;
  font-weight: 700;
  color: #1e293b;
  text-decoration: none;
  box-shadow: 0 2px 8px -2px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
  font-family: 'Manrope', sans-serif;
}

.ftw-btn-secondary:hover {
  border-color: #cbd5e1;
  background: #f8fafc;
  color: #7c3aed;
  transform: translateY(-1px);
}

.ftw-hero-proof {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid #f1f5f9;
  font-size: 14px;
}

.ftw-floating-badge {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  border: 1px solid #ede9fe;
  box-shadow: 0 14px 30px -8px rgba(124, 58, 237, 0.15);
  animation: badgeFloat 4s ease-in-out infinite alternate;
}

.ftw-badge-top {
  top: -18px;
  right: -14px;
}

.ftw-badge-bottom {
  bottom: -18px;
  left: -14px;
  animation-delay: -2s;
}

@keyframes badgeFloat {
  0% { transform: translateY(0); }
  100% { transform: translateY(-6px); }
}

/* Integrated Hero Stats Bar */
.ftw-hero-stats-bar {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  padding: 18px;
  margin-top: 48px;
  border-radius: 22px;
  background: #ffffff;
  border: 1px solid #ede9fe;
  box-shadow: 0 16px 36px -12px rgba(124, 58, 237, 0.08), 0 4px 12px -2px rgba(0, 0, 0, 0.02);
}

.ftw-hero-stat-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  border-radius: 16px;
  background: #faf8ff;
  border: 1px solid #f3e8ff;
  transition: all 0.2s ease;
}

.ftw-hero-stat-item:hover {
  background: #ffffff;
  border-color: #ddd6fe;
  transform: translateY(-2px);
  box-shadow: 0 10px 20px -5px rgba(124, 58, 237, 0.1);
}

.ftw-stat-icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ftw-stat-value {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #0f172a;
  line-height: 1.1;
}

.ftw-stat-label {
  font-size: 13.5px;
  font-weight: 600;
  color: #64748b;
  margin-top: 2px;
  font-family: 'Manrope', sans-serif;
}

@media (max-width: 960px) {
  .ftw-badge-top { top: 10px; right: 10px; }
  .ftw-badge-bottom { bottom: 10px; left: 10px; }
  .ftw-hero-stats-bar {
    grid-template-columns: repeat(2, 1fr);
    margin-top: 36px;
  }
}

@media (max-width: 560px) {
  .ftw-hero-actions {
    flex-direction: column;
    width: 100%;
  }
  .ftw-btn-primary, .ftw-btn-secondary {
    width: 100%;
  }
  .ftw-hero-subtitle {
    font-size: 16px;
    margin: 14px 0 24px;
  }
  .ftw-hero-stats-bar {
    grid-template-columns: 1fr;
    padding: 14px;
    gap: 12px;
  }
  .ftw-hero-stat-item {
    padding: 14px 16px;
  }
  .ftw-stat-value {
    font-size: 24px;
  }
  .ftw-stat-label {
    font-size: 14px;
  }
}
</style>

