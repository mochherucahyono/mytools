<script setup>
import { ref } from 'vue'
import { toolCategories } from '../data/tools'

const featuredTools = [
  {
    category: 'Kesehatan',
    title: 'Kalkulator BMI',
    description: 'Hitung indeks massa tubuh untuk memantau berat badan ideal.',
    icon: 'fas fa-weight-scale',
    to: '/tools/weight'
  },
  {
    category: 'Perhitungan',
    title: 'Kalkulator matematika',
    description: 'Hitung operasi matematika dasar dengan cepat dan mudah.',
    icon: 'fas fa-calculator',
    to: '/tools/calculator'
  },
  {
    category: 'Keuangan',
    title: 'Konversi mata uang',
    description: 'Konversi nilai tukar Rupiah ke berbagai mata uang asing.',
    icon: 'fas fa-coins',
    to: '/tools/money-conversion'
  },
  {
    category: 'Produktivitas',
    title: 'Kalkulator tanggal & usia',
    description: 'Hitung selisih hari antar tanggal maupun usia detail.',
    icon: 'fas fa-calendar-days',
    to: '/tools/date-calculator'
  }
]

const benefits = [
  'Gratis & tanpa iklan mengganggu',
  'Desain responsif, nyaman di semua perangkat',
  'Pembaruan fitur secara berkala',
  'Dukungan komunitas & masukan pengguna'
]

const faqs = [
  {
    id: 'faqOne',
    question: 'Apakah seluruh alat di MyTools gratis?',
    answer: 'Ya. Semua alat yang tersedia dapat digunakan secara gratis tanpa perlu instalasi atau langganan.'
  },
  {
    id: 'faqTwo',
    question: 'Apakah data yang saya masukkan disimpan?',
    answer: 'Sebagian besar alat memproses data langsung di browser Anda. MyTools tidak menyimpan data perhitungan secara otomatis.'
  },
  {
    id: 'faqThree',
    question: 'Bisakah MyTools digunakan di ponsel?',
    answer: 'Bisa. Tampilan MyTools dirancang responsif agar tetap nyaman digunakan di ponsel, tablet, dan komputer.'
  },
  {
    id: 'faqFour',
    question: 'Bagaimana cara mengusulkan alat baru?',
    answer: 'Anda dapat mengirimkan ide atau masukan melalui halaman Kontak atau informasi kontak yang tersedia di MyTools.'
  }
]

// Statistik ringkas di hero, dihitung otomatis dari data kategori
const totalTools = toolCategories.reduce((sum, category) => sum + category.items.length, 0)
const totalCategories = toolCategories.length

const openFaqId = ref('faqOne')

function toggleFaq(id) {
  openFaqId.value = openFaqId.value === id ? null : id
}

function scrollToTools() {
  const target = document.getElementById('tools')
  if (target) {
    target.scrollIntoView({ behavior: 'smooth' })
  }
}
</script>

<template>
  <main class="flex-grow-1">
    <!-- Hero -->
    <header class="hero-section text-center">
      <div class="container">
        <div class="badge-pill-soft">
          <i class="fas fa-bolt"></i> 100% gratis &amp; tanpa instalasi
        </div>

        <h1 class="display-5 hero-title">
          Selamat datang di <span class="hero-title-accent">MyTools</span>
        </h1>

        <p class="hero-subtitle">
          Platform web yang menyediakan berbagai alat fungsional seperti kalkulator matematis,
          konversi mata uang, dan alat bantu produktivitas harian dengan cepat dan praktis.
        </p>

        <div class="d-flex flex-wrap justify-content-center gap-2 mt-4">
          <a href="#tools" class="btn btn-accent" @click.prevent="scrollToTools">
            Mulai gunakan alat <i class="fas fa-arrow-down fa-xs ms-1"></i>
          </a>
          <RouterLink to="/tools" class="btn btn-outline-modern">
            Jelajahi semua alat
          </RouterLink>
        </div>

        <ul class="hero-stats list-unstyled">
          <li>
            <strong>{{ totalTools }}</strong>
            <span>Alat siap pakai</span>
          </li>
          <li>
            <strong>{{ totalCategories }}</strong>
            <span>Kategori</span>
          </li>
          <li>
            <strong>100%</strong>
            <span>Gratis</span>
          </li>
        </ul>
      </div>
    </header>

    <!-- Alat unggulan -->
    <section id="tools" class="py-5">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 class="section-title">Alat yang tersedia</h2>
            <p class="section-subtitle">Pilih alat yang Anda butuhkan untuk memulai</p>
          </div>
          <RouterLink to="/tools" class="btn btn-outline-modern">
            Lihat semua alat <i class="fas fa-arrow-right fa-xs"></i>
          </RouterLink>
        </div>

        <div class="row g-3">
          <div
            v-for="tool in featuredTools"
            :key="tool.to"
            class="col-6 col-lg-3"
          >
            <article class="tool-card tool-card-compact h-100 d-flex flex-column">
              <div class="tool-icon">
                <i :class="tool.icon"></i>
              </div>
              <span class="tool-card-tag">{{ tool.category }}</span>
              <h3 class="card-title">{{ tool.title }}</h3>
              <p class="card-text flex-grow-1">{{ tool.description }}</p>
              <div>
                <RouterLink :to="tool.to" class="btn btn-modern stretched-link">
                  Buka alat <i class="fas fa-arrow-right fa-xs"></i>
                </RouterLink>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- Kategori -->
    <section class="surface-section py-5">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 class="section-title">Kategori alat</h2>
            <p class="section-subtitle">Jelajahi kumpulan alat berdasarkan kebutuhan Anda</p>
          </div>
        </div>

        <div class="row g-3">
          <div
            v-for="category in toolCategories"
            :key="category.id"
            class="col-6 col-md-3"
          >
            <RouterLink
              :to="`/tools/category/${category.id}`"
              class="category-card h-100 d-block text-decoration-none"
            >
              <i class="fas fa-arrow-right category-card-arrow"></i>
              <div class="category-card-icon">
                <i :class="category.icon"></i>
              </div>
              <h3 class="category-card-title">{{ category.title }}</h3>
              <p class="category-card-count mb-0">{{ category.items.length }} alat tersedia</p>
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Keunggulan -->
    <section class="py-5">
      <div class="container">
        <div class="section-header section-header-center">
          <div>
            <h2 class="section-title">Mengapa memilih MyTools?</h2>
            <p class="section-subtitle">
              Dirancang untuk memudahkan aktivitas harian Anda dengan alat online yang ringan, aman, dan dapat diakses kapan saja.
            </p>
          </div>
        </div>

        <div class="row justify-content-center">
          <div class="col-lg-9">
            <div class="row g-3">
              <div
                v-for="(item, index) in benefits"
                :key="index"
                class="col-md-6"
              >
                <div class="feature-item h-100">
                  <i class="fas fa-circle-check"></i>
                  <span>{{ item }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="surface-section py-5">
      <div class="container">
        <div class="section-header section-header-center">
          <div>
            <h2 class="section-title">Pertanyaan yang sering diajukan</h2>
            <p class="section-subtitle">Temukan jawaban atas pertanyaan umum seputar MyTools.</p>
          </div>
        </div>

        <div class="row justify-content-center">
          <div class="col-lg-8">
            <div class="accordion faq-accordion">
              <div
                v-for="faq in faqs"
                :key="faq.id"
                class="accordion-item"
              >
                <h3 class="accordion-header">
                  <button
                    :id="`${faq.id}-btn`"
                    class="accordion-button"
                    :class="{ collapsed: openFaqId !== faq.id }"
                    type="button"
                    :aria-expanded="openFaqId === faq.id ? 'true' : 'false'"
                    :aria-controls="faq.id"
                    @click="toggleFaq(faq.id)"
                  >
                    {{ faq.question }}
                  </button>
                </h3>
                <div
                  :id="faq.id"
                  class="faq-panel"
                  :class="{ open: openFaqId === faq.id }"
                  role="region"
                  :aria-labelledby="`${faq.id}-btn`"
                >
                  <div class="faq-panel-inner">
                    <div class="accordion-body">{{ faq.answer }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>