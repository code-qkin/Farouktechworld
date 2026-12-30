<template>
  <section class="ftw-location-section">
    <div class="ftw-location-container">
      <div class="mb-10">
        <div class="ftw-pill-tag">FIND OUR WORKSHOP</div>
        <h2 class="ftw-h2">Come in. We are ready to help.</h2>
        <p class="text-slate-600 text-base mt-2 font-['Manrope']">Located in the heart of Ibadan with easy parking and express diagnostics.</p>
      </div>

      <div class="ftw-grid-loc">
        <!-- Info cards column -->
        <div class="flex flex-col gap-4">
          <!-- Visit card -->
          <div class="ftw-loc-card">
            <div class="flex items-start gap-4">
              <div class="ftw-loc-icon-wrap bg-purple-50 text-purple-600">
                <MapPin class="w-5 h-5" />
              </div>
              <div>
                <h3 class="text-base font-bold text-slate-900 font-['Space_Grotesk']">Visit Our Workshop</h3>
                <p class="text-sm text-slate-600 mt-1 leading-relaxed font-['Manrope']">
                  Mokola Rd, Mokola Hill,<br>Ibadan 200285, Oyo State
                </p>
              </div>
            </div>
          </div>

          <!-- Dual sub-cards (Phone & Hours) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="ftw-loc-card">
              <div class="ftw-loc-icon-wrap bg-emerald-50 text-emerald-600 mb-3">
                <Phone class="w-5 h-5" />
              </div>
              <h3 class="text-sm font-bold text-slate-900 font-['Space_Grotesk']">Call / WhatsApp</h3>
              <a href="tel:+2348095115931" class="text-sm font-semibold text-purple-600 hover:text-purple-700 mt-1 block font-['Manrope']">+234 809 511 5931</a>
            </div>

            <div class="ftw-loc-card">
              <div class="ftw-loc-icon-wrap bg-blue-50 text-blue-600 mb-3">
                <Clock class="w-5 h-5" />
              </div>
              <h3 class="text-sm font-bold text-slate-900 font-['Space_Grotesk']">Working Hours</h3>
              <p class="text-xs text-slate-600 mt-1 font-semibold font-['Manrope']">Mon–Sat: 9:00 AM – 6:00 PM<br><span class="text-slate-400 font-normal">Sunday: Closed</span></p>
            </div>
          </div>

          <!-- Quick banner card -->
          <div class="ftw-loc-cta-banner">
            <h3 class="text-base font-bold text-white font-['Space_Grotesk']">Want to skip the queue?</h3>
            <p class="text-xs text-purple-100 mt-1 leading-relaxed font-['Manrope']">
              Book a 30-minute diagnosis slot online and we will have your technician ready.
            </p>
            <RouterLink to="/quote" class="ftw-loc-btn">
              Get Started Online →
            </RouterLink>
          </div>
        </div>

        <!-- Google Map with modern rounded frame -->
        <div class="ftw-map-frame">
          <iframe
            title="FaroukTechWorld location map"
            width="100%"
            height="100%"
            class="w-full h-full min-h-[360px] border-0"
            src="https://maps.google.com/maps?q=Mokola+Hill+Ibadan+Oyo+State&t=&z=15&ie=UTF8&iwloc=&output=embed"
          ></iframe>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { MapPin, Phone, Clock } from 'lucide-vue-next'
</script>

<style scoped>
.ftw-location-section {
  padding: 80px 6vw;
  background: #ffffff;
}

.ftw-location-container {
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

.ftw-loc-card {
  padding: 24px;
  border-radius: 20px;
  background: #ffffff;
  border: 1px solid #ede9fe;
  box-shadow: 0 4px 14px -4px rgba(124, 58, 237, 0.04);
  transition: all 0.2s ease;
}

.ftw-loc-card:hover {
  border-color: #ddd6fe;
  transform: translateY(-2px);
  box-shadow: 0 12px 24px -6px rgba(124, 58, 237, 0.08);
}

.ftw-loc-icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ftw-loc-cta-banner {
  padding: 26px 24px;
  border-radius: 20px;
  background: #7c3aed;
  color: #ffffff;
  box-shadow: 0 10px 25px -5px rgba(124, 58, 237, 0.35);
}

.ftw-loc-btn {
  display: inline-block;
  margin-top: 16px;
  padding: 11px 22px;
  border-radius: 999px;
  background: #ffffff;
  font-size: 14.5px;
  font-weight: 700;
  color: #6d28d9;
  text-decoration: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
}

.ftw-loc-btn:hover {
  background: #fdfcff;
  transform: translateX(2px);
}

.ftw-map-frame {
  border-radius: 24px;
  overflow: hidden;
  border: 1px solid #ede9fe;
  box-shadow: 0 10px 30px -10px rgba(124, 58, 237, 0.08);
  min-height: 380px;
}
</style>

