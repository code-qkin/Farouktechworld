<template>
  <div class="ftw-home-page">
    <Hero />
    <Services />
    <HowWeWork />
    <FAQ />

    <div class="border-t border-purple-100">
      <ContactDirection />
    </div>

    <Footer />
  </div>
</template>

<script setup>
import Hero from '../components/Hero.vue'
import Services from '../components/Services.vue'
import HowWeWork from '../components/HowWeWork.vue'
import FAQ from '../components/FAQ.vue'
import ContactDirection from '../components/ContactDirection.vue'
import Footer from '../components/Footer.vue'
</script>

<style scoped>
.ftw-home-page {
  background: #ffffff;
  color: #0f172a;
  min-height: 100vh;
  font-family: 'Manrope', system-ui, sans-serif;
  overflow-x: hidden;
}
</style>
