<template>
  <section id="about" class="font-dm text-slate-800">
    <!-- Section 1: Text Left, Image Right -->
    <div class="grid grid-cols-1 md:grid-cols-2 min-h-[500px]">
      <div class="flex flex-col justify-center px-6 py-16 md:px-12 lg:px-20 bg-purple-50">
        <div class="max-w-xl mx-auto md:mx-0">
          <div class="inline-block px-3 py-1 mb-4 text-xs font-bold tracking-wider text-purple-700 uppercase bg-purple-100 rounded-full">Who We Are</div>
          <h2 class="mb-6 text-3xl font-syne font-black text-purple-900 md:text-4xl lg:text-5xl">About Us.</h2>
          <div class="space-y-6 text-lg leading-relaxed text-slate-600">
            <p>At <span class="font-bold text-purple-900">FaroukTechWorld Limited</span>, we are dedicated to providing top-notch technology repair services. Our team of skilled technicians is committed to delivering fast, reliable, and affordable solutions for all your tech needs.</p>
            <p>Founded with the mission to help individuals and businesses stay connected in a rapidly evolving digital world, we pride ourselves on our customer-centric approach.</p>
            <p>Whether you're dealing with a cracked screen, battery problems, or software glitches, we are here to help you get back on track quickly and efficiently.</p>
          </div>
        </div>
      </div>
      <div class="relative h-72 md:h-auto min-h-[300px]">
        <img src="../assets/images/aboutimg1.jpeg" alt="Phone repair technician fixing iPhone screen at FaroukTechWorld Ibadan" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-cover" />
      </div>
    </div>

    <!-- Section 2: Image Left, Text Right -->
    <div class="grid grid-cols-1 md:grid-cols-2 min-h-[500px]">
      <div class="flex flex-col justify-center px-6 py-16 md:px-12 lg:px-20 bg-white md:order-last">
        <div class="max-w-xl mx-auto md:mx-0">
          <div class="inline-block px-3 py-1 mb-4 text-xs font-bold tracking-wider text-indigo-700 uppercase bg-indigo-100 rounded-full">Our Vision</div>
          <h2 class="mb-6 text-3xl font-syne font-black text-purple-900 md:text-4xl lg:text-5xl">Our Mission.</h2>
          <div class="space-y-6 text-lg leading-relaxed text-slate-600">
            <p>Our mission is to provide exceptional technology repair services that exceed our customers' expectations. We are committed to using high-quality parts and the latest techniques to ensure that every repair is done right the first time.</p>
            <p>We aim to build lasting relationships with our clients by offering transparent pricing, timely service, and unparalleled customer support.</p>
            <p>At <span class="font-bold text-purple-900">FaroukTechWorld Limited</span>, we believe that technology should enhance your life, not complicate it.</p>
          </div>
        </div>
      </div>
      <div class="relative h-72 md:h-auto min-h-[300px] md:order-first">
        <img src="../assets/images/aboutimg.jpeg" alt="FaroukTechWorld mission and quality phone repair tools in Ibadan" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-cover" />
      </div>
    </div>
  </section>
</template>
