<script setup>
import { toolCategories } from '../../data/tools'

const currentYear = new Date().getFullYear()

const navLinks = [
  { to: '/', label: 'Beranda' },
  { to: '/tools', label: 'Alat' },
  { to: '/about', label: 'Tentang'},
  { to: '/service', label: 'Layanan' },
  { to: '/contact', label: 'Kontak' }
]

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="footer mt-auto">
    <div class="container">
      <div class="row g-4">
        <!-- Brand -->
        <div class="col-12 col-lg-5">
          <RouterLink to="/" class="footer-brand">
            <span class="material-symbols-outlined">construction</span>
            MyTools
          </RouterLink>
          <p class="footer-about">
            Kumpulan alat online gratis untuk kalkulator keuangan dan kesehatan, konverter, serta alat bantu teks, QR, dan gambar.
            Cepat, ringan, dan bisa dipakai kapan saja.
          </p>
        </div>

        <!-- Navigasi -->
        <nav class="col-6 col-lg-3" aria-labelledby="footerNavTitle">
          <h2 id="footerNavTitle" class="footer-heading">Navigasi</h2>
          <ul class="footer-links">
            <li v-for="link in navLinks" :key="link.to">
              <RouterLink :to="link.to">{{ link.label }}</RouterLink>
            </li>
          </ul>
        </nav>

        <!-- Kategori -->
        <nav class="col-6 col-lg-4" aria-labelledby="footerCategoryTitle">
          <h2 id="footerCategoryTitle" class="footer-heading">Kategori alat</h2>
          <ul class="footer-links">
            <li v-for="category in toolCategories" :key="category.id">
              <RouterLink :to="`/tools/category/${category.id}`">{{ category.title }}</RouterLink>
            </li>
          </ul>
        </nav>
      </div>

      <!-- Bar bawah -->
      <div class="footer-bottom">
        <p>&copy; {{ currentYear }} MyTools. Dibuat oleh Heru Cahyono.</p>
        <button type="button" class="footer-top-btn" @click="scrollToTop">
          Kembali ke atas <i class="fas fa-arrow-up fa-xs"></i>
        </button>
      </div>
    </div>
  </footer>
</template>