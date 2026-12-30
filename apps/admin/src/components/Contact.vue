<template>
  <section id="contact" class="py-20 bg-slate-50">
    <div class="max-w-7xl mx-auto px-6">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-0 bg-white rounded-[20px] shadow-xl overflow-hidden border border-slate-100">
        <!-- Info side -->
        <div class="bg-purple-900 p-10 text-white flex flex-col justify-between">
          <div>
            <h2 class="text-3xl font-syne font-black mb-6">Let's Talk Tech.</h2>
            <p class="text-purple-200 mb-10 text-lg">Visit our service center or drop us a message. We usually reply within an hour.</p>
            <div class="space-y-6">
              <div class="flex items-start gap-4">
                <MapPin class="w-6 h-6 text-purple-300 mt-1" />
                <div><h3 class="font-bold text-lg">Visit Us</h3><p class="text-purple-200">Mokola Rd, Mokola Hill,<br />Ibadan 200285, Oyo State</p></div>
              </div>
              <div class="flex items-start gap-4">
                <Phone class="w-6 h-6 text-purple-300 mt-1" />
                <div><h3 class="font-bold text-lg">Call Us</h3><p class="text-purple-200">+234 809 511 5931</p></div>
              </div>
              <div class="flex items-start gap-4">
                <Clock class="w-6 h-6 text-purple-300 mt-1" />
                <div><h3 class="font-bold text-lg">Opening Hours</h3><p class="text-purple-200">Mon - Sat: 9am - 6pm</p></div>
              </div>
            </div>
          </div>
          <div class="mt-10 rounded-[10px] overflow-hidden h-48 border border-purple-700/50">
            <iframe title="Map" width="100%" height="100%" frameBorder="0" src="https://maps.google.com/maps?q=FaroukTechWorld%20Ibadan&t=&z=13&ie=UTF8&iwloc=&output=embed"></iframe>
          </div>
        </div>

        <!-- Form side -->
        <div class="p-10 lg:p-16">
          <h2 class="text-2xl font-syne font-bold text-slate-900 mb-6">Send a Message</h2>
          <form @submit.prevent="handleSubmit" class="space-y-6">
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-2">Your Name</label>
              <input v-model="form.name" type="text" required placeholder="John Doe" class="w-full p-4 bg-slate-50 border border-slate-200 rounded-[10px] focus:ring-2 focus:ring-primary outline-none transition" />
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
              <input v-model="form.email" type="email" required placeholder="john@example.com" class="w-full p-4 bg-slate-50 border border-slate-200 rounded-[10px] focus:ring-2 focus:ring-primary outline-none transition" />
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-2">Message</label>
              <textarea v-model="form.message" rows="4" required placeholder="How can we help you?" class="w-full p-4 bg-slate-50 border border-slate-200 rounded-[10px] focus:ring-2 focus:ring-primary outline-none transition"></textarea>
            </div>
            <button type="submit" class="w-full bg-primary text-white font-bold py-4 rounded-[10px] hover:bg-primary-dark transition shadow-lg flex items-center justify-center gap-2">
              Send Message <Send :size="18" />
            </button>
          </form>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { MapPin, Phone, Clock, Send } from 'lucide-vue-next'

const form = ref({ name: '', email: '', message: '' })

function handleSubmit() {
  window.location.href = `mailto:farouktechworld@gmail.com?subject=Inquiry from ${form.value.name}&body=${form.value.message}`
}
</script>
