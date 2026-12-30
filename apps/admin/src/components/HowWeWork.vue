<template>
  <section class="ftw-how-section">
    <div class="ftw-how-container">
      <div class="text-center max-w-2xl mx-auto mb-14">
        <div class="ftw-pill-tag">SIMPLE PROCESS</div>
        <h2 class="ftw-h2">How we fix your device in 4 easy steps</h2>
        <p class="text-slate-600 text-base mt-2 font-['Manrope']">No long wait times, no hidden costs. Simple, reliable, and trackable.</p>
      </div>

      <div class="ftw-grid-4-steps relative">
        <!-- Step 1 -->
        <div class="ftw-step-card">
          <div class="ftw-step-number-wrap">
            <span class="ftw-step-num">01</span>
          </div>
          <h3 class="ftw-step-title">Book or Walk In</h3>
          <p class="ftw-step-desc">Fill our quick quote form or walk into our Mokola Hill service center directly.</p>
        </div>

        <!-- Step 2 -->
        <div class="ftw-step-card">
          <div class="ftw-step-number-wrap">
            <span class="ftw-step-num">02</span>
          </div>
          <h3 class="ftw-step-title">Free 30-Min Diagnosis</h3>
          <p class="ftw-step-desc">We test the device thoroughly and give you a transparent, fixed quote before repair.</p>
        </div>

        <!-- Step 3 -->
        <div class="ftw-step-card">
          <div class="ftw-step-number-wrap">
            <span class="ftw-step-num">03</span>
          </div>
          <h3 class="ftw-step-title">Precision Repair</h3>
          <p class="ftw-step-desc">Our certified technicians perform the fix with genuine OEM parts — mostly same day.</p>
        </div>

        <!-- Step 4 -->
        <div class="ftw-step-card">
          <div class="ftw-step-number-wrap">
            <span class="ftw-step-num">04</span>
          </div>
          <h3 class="ftw-step-title">Track &amp; Pick Up</h3>
          <p class="ftw-step-desc">Track progress online with your ticket ID and collect with repair warranty (check our pricing page for terms).</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ftw-how-section {
  padding: 80px 6vw;
  background: #faf8ff;
  border-top: 1px solid #ede9fe;
  border-bottom: 1px solid #ede9fe;
}

.ftw-how-container {
  max-width: 1240px;
  margin: 0 auto;
}

.ftw-pill-tag {
  display: inline-block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  font-weight: 700;
  color: #7c3aed;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.ftw-step-card {
  position: relative;
  padding: 30px 24px;
  border-radius: 22px;
  background: #ffffff;
  border: 1px solid #ede9fe;
  box-shadow: 0 4px 14px -4px rgba(124, 58, 237, 0.05);
  transition: all 0.25s ease;
}

.ftw-step-card:hover {
  transform: translateY(-4px);
  border-color: #c4b5fd;
  box-shadow: 0 16px 30px -8px rgba(124, 58, 237, 0.12);
}

.ftw-step-number-wrap {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: #7c3aed;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18px;
  box-shadow: 0 4px 12px -2px rgba(124, 58, 237, 0.4);
}

.ftw-step-num {
  font-family: 'JetBrains Mono', monospace;
  font-size: 16px;
  font-weight: 800;
  color: #ffffff;
}

.ftw-step-title {
  font-size: 19px;
  font-weight: 700;
  color: #0f172a;
  font-family: 'Space Grotesk', sans-serif;
  margin: 0 0 8px;
}

.ftw-step-desc {
  font-size: 15px;
  color: #64748b;
  line-height: 1.6;
  font-family: 'Manrope', sans-serif;
  margin: 0;
}
</style>

