<template>
  <section class="ftw-faq-section">
    <div class="ftw-faq-container">
      <div class="text-center max-w-2xl mx-auto mb-12">
        <div class="ftw-pill-tag">COMMON QUESTIONS</div>
        <h2 class="ftw-h2">Frequently Asked Questions</h2>
        <p class="text-slate-600 text-base mt-2 font-['Manrope']">
          Got questions? We've got answers. If you need more details, reach us via WhatsApp or call anytime.
        </p>
      </div>

      <div class="ftw-faq-list">
        <div
          v-for="(faq, i) in faqs"
          :key="i"
          class="ftw-faq-item"
          :class="{ 'ftw-faq-item-open': open === i }"
        >
          <button
            @click="open === i ? open = null : open = i"
            class="ftw-faq-button"
            :aria-expanded="open === i"
          >
            <span class="ftw-faq-question">{{ faq.q }}</span>
            <div class="ftw-faq-icon" :class="{ 'rotate-45 bg-purple-600 text-white': open === i }">
              <svg class="w-4 h-4 transition-transform duration-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 5v14"/>
                <path d="M5 12h14"/>
              </svg>
            </div>
          </button>
          <div
            class="ftw-faq-answer-wrap"
            :style="{ maxHeight: open === i ? '200px' : '0', opacity: open === i ? 1 : 0 }"
          >
            <div class="ftw-faq-answer">{{ faq.a }}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'

const open = ref(0) // open the first FAQ by default for immediate preview

const faqs = [
  {
    q: 'How long does a screen repair take?',
    a: 'Most iPhone and Samsung screen replacements are completed within 45–60 minutes. Tablets and complex board repairs may take 24–48 hours. We provide an exact time estimate during your free 30-minute diagnosis.'
  },
  {
    q: 'Will I lose my data during the repair?',
    a: 'In 99% of hardware repairs (screens, battery replacements, ports), your data stays 100% safe and intact. We always recommend an iCloud or Google backup beforehand, but we take strict privacy precautions.'
  },
  {
    q: 'Do you offer a warranty on repairs?',
    a: 'Yes, we offer warranty protection on all certified repairs! Warranty periods vary depending on the device and repair type (e.g., screen replacement vs battery swap or motherboard work). Check our Pricing page or ask our technicians during diagnosis for specific warranty terms.'
  },
  {
    q: 'Do I need an appointment or can I walk in?',
    a: 'Walk-ins are always warmly welcomed at our Mokola Hill service centre. Booking online via our Quote Form allows us to pre-reserve genuine parts so your repair is done immediately upon arrival.'
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept Cash, Bank Transfers, and POS Card Payments. Payment is only collected after you inspect and test your repaired device and confirm full satisfaction.'
  },
  {
    q: 'What if my device cannot be fixed?',
    a: 'You pay absolutely ₦0. Our initial 30-minute diagnostics are 100% free with no obligation.'
  }
]
</script>

<style scoped>
.ftw-faq-section {
  padding: 84px 6vw;
  background: #ffffff;
}

.ftw-faq-container {
  max-width: 860px;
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

.ftw-faq-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.ftw-faq-item {
  border-radius: 20px;
  background: #ffffff;
  border: 1px solid #ede9fe;
  overflow: hidden;
  box-shadow: 0 2px 8px -2px rgba(0, 0, 0, 0.02);
  transition: all 0.25s ease;
}

.ftw-faq-item:hover,
.ftw-faq-item-open {
  border-color: #c4b5fd;
  box-shadow: 0 10px 24px -6px rgba(124, 58, 237, 0.08);
}

.ftw-faq-button {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px 26px;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
  gap: 16px;
}

.ftw-faq-question {
  font-size: 17.5px;
  font-weight: 700;
  color: #0f172a;
  font-family: 'Space Grotesk', sans-serif;
  line-height: 1.4;
}

.ftw-faq-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: #f5f3ff;
  color: #7c3aed;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.25s ease;
}

.ftw-faq-answer-wrap {
  overflow: hidden;
  transition: max-height 0.3s cubic-bezier(0, 1, 0, 1), opacity 0.25s ease;
}

.ftw-faq-answer {
  padding: 0 26px 22px;
  font-size: 15.5px;
  color: #64748b;
  line-height: 1.7;
  font-family: 'Manrope', sans-serif;
  border-top: 1px solid #faf5ff;
  padding-top: 14px;
}
</style>

