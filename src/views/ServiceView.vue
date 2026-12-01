<script setup>
const services = [
  {
    iconType: 'material',
    icon: 'build_circle',
    title: 'Akses Alat Digital',
    description:
      'Gunakan berbagai alat digital secara gratis melalui browser, tanpa instalasi atau proses pemesanan yang rumit.'
  },
  {
    iconType: 'material',
    icon: 'headset_mic',
    title: 'Panduan & Dukungan',
    description:
      'Kami membantu Anda memahami cara menggunakan setiap alat dan memilih fitur yang sesuai dengan kebutuhan.'
  },
  {
    iconType: 'fa',
    icon: 'fas fa-cog',
    title: 'Pembaruan & Pemeliharaan',
    description:
      'Fitur dan perhitungan diperbarui secara berkala agar tetap akurat, aman, cepat, dan mudah digunakan.'
  }
]
</script>

<template>
  <div class="d-flex flex-column flex-grow-1">
    <!-- Header -->
    <header class="hero-section text-center pb-4">
      <div class="container">
        <div class="badge-pill-soft">
          <i class="fas fa-cogs"></i> Solusi Digital
        </div>
        <h1 class="display-5 hero-title">Layanan Kami</h1>
        <p class="hero-subtitle">
          Kami menyediakan berbagai layanan digital untuk memudahkan kebutuhan Anda, mulai dari akses alat online, bantuan teknis, hingga pemeliharaan sistem.
        </p>
      </div>
    </header>

    <!-- Layanan Section -->
    <section id="layanan" class="py-4 mb-5 flex-grow-1">
      <div class="container">
        <div class="row g-4 justify-content-center">
          <div
            v-for="service in services"
            :key="service.title"
            class="col-md-4"
          >
            <div class="service-card h-100 text-start">
              <div class="tool-icon">
                <span v-if="service.iconType === 'material'" class="material-symbols-outlined">
                  {{ service.icon }}
                </span>
                <i v-else :class="service.icon"></i>
              </div>
              <h2 class="card-title">{{ service.title }}</h2>
              <p class="card-text">
                {{ service.description }}
              </p>
            </div>
          </div>
        </div>

        <div class="mt-5 text-center">
          <p class="text-muted mb-0">
            Punya pertanyaan atau butuh informasi lebih lanjut?
            <router-link
              to="/contact"
              class="fw-semibold text-decoration-none"
              style="color: var(--accent-hover);"
            >
              Hubungi kami di sini <i class="fas fa-arrow-right fa-xs ms-1"></i>
            </router-link>
          </p>
        </div>
      </div>
    </section>
  </div>
</template>