<template>
  <section class="ftw-stats-section">
    <div class="ftw-stats-container">
      <div class="ftw-stat-card">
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

      <div class="ftw-stat-card">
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

      <div class="ftw-stat-card">
        <div class="ftw-stat-icon-wrap bg-emerald-50 text-emerald-600">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>
            <path d="m9 12 2 2 4-4"/>
          </svg>
        </div>
        <div>
          <div class="ftw-stat-value">90<span class="text-xs font-bold text-slate-500 uppercase ml-1">days</span></div>
          <div class="ftw-stat-label">Parts & Labor Warranty</div>
        </div>
      </div>

      <div class="ftw-stat-card">
        <div class="ftw-stat-icon-wrap bg-amber-50 text-amber-600">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        </div>
        <div>
          <div class="ftw-stat-value">4.9<span class="text-amber-500 ml-0.5 text-lg">★</span></div>
          <div class="ftw-stat-label">Customer Satisfaction</div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ftw-stats-section {
  padding: 0 6vw 48px;
  background: #ffffff;
  position: relative;
  z-index: 20;
}

.ftw-stats-container {
  max-width: 1240px;
  margin: -24px auto 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  padding: 20px;
  border-radius: 24px;
  background: #ffffff;
  border: 1px solid #ede9fe;
  box-shadow: 0 20px 40px -15px rgba(124, 58, 237, 0.08), 0 4px 12px -2px rgba(0, 0, 0, 0.03);
}

.ftw-stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  border-radius: 18px;
  background: #faf5ff/40;
  border: 1px solid #f3e8ff;
  transition: all 0.2s ease;
}

.ftw-stat-card:hover {
  background: #ffffff;
  border-color: #ddd6fe;
  transform: translateY(-2px);
  box-shadow: 0 10px 25px -5px rgba(124, 58, 237, 0.1);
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
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #0f172a;
  line-height: 1.1;
}

.ftw-stat-label {
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  margin-top: 3px;
  font-family: 'Manrope', sans-serif;
}

@media (max-width: 960px) {
  .ftw-stats-container {
    grid-template-columns: repeat(2, 1fr);
    margin-top: 0;
  }
}

@media (max-width: 560px) {
  .ftw-stats-container {
    grid-template-columns: 1fr;
    padding: 12px;
    gap: 10px;
  }
  .ftw-stat-card {
    padding: 12px 16px;
  }
  .ftw-stat-value {
    font-size: 24px;
  }
}
</style>

