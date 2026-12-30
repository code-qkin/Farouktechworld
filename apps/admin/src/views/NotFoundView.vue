<template>
  <div class="min-h-screen bg-white text-slate-900 flex items-center justify-center px-6 text-center font-['Manrope']">
    <div class="max-w-md mx-auto">
      <div class="w-16 h-16 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-6 ring-1 ring-purple-100">
        <AlertTriangle class="w-8 h-8" />
      </div>
      <h1 class="text-7xl font-extrabold font-['Space_Grotesk'] text-purple-600 mb-3 tracking-tight">404</h1>
      <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3 font-['Space_Grotesk']">Page Not Found</h2>
      <p class="text-slate-600 text-sm sm:text-base mb-8 leading-relaxed">
        The page you are looking for does not exist or has been moved.
      </p>
      <RouterLink to="/" class="inline-flex items-center justify-center px-8 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm shadow-lg shadow-purple-500/25 transition-all">
        Back to Home
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { AlertTriangle } from 'lucide-vue-next'
</script>
