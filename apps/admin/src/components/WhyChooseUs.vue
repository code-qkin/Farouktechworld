<template>
  <section class="py-20 bg-white">
    <div class="max-w-7xl mx-auto px-6">
      <div class="text-center mb-16">
        <h2 class="text-3xl md:text-4xl font-syne font-black text-slate-900 mb-4">Why Choose FaroukTechWorld?</h2>
        <p class="text-lg text-slate-600 max-w-2xl mx-auto">We combine speed, quality, and transparency to deliver the best repair experience in Ibadan.</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div
          v-for="feature in features"
          :key="feature.title"
          class="p-6 bg-slate-50 rounded-[20px] border border-slate-100 hover:border-purple-200 hover:shadow-lg transition-all duration-300 group text-center"
        >
          <div class="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm text-primary group-hover:bg-primary group-hover:text-white transition-colors">
            <component :is="feature.icon" :size="32" />
          </div>
          <h3 class="text-xl font-syne font-bold text-slate-900 mb-3">{{ feature.title }}</h3>
          <p class="text-slate-500 leading-relaxed text-sm">{{ feature.desc }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { Zap, Award, Lock } from 'lucide-vue-next'

const features = [
  { icon: Zap, title: 'Same Day Repair', desc: 'Most repairs, like screens and batteries, are completed in under 60 minutes.' },
  { icon: Award, title: 'Expert Technicians', desc: 'Our team has over 10 years of experience handling complex board-level repairs.' },
  { icon: Lock, title: 'Data Privacy', desc: 'Your data is safe with us. We adhere to strict privacy protocols during every repair.' },
]
</script>
