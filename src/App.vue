<script setup>
import Navbar from './components/layouts/Navbar.vue'
import Footer from './components/layouts/Footer.vue'
import AlertModal from './components/AlertModal.vue'
import BreadCrumbs from './components/BreadCrumbs.vue'
</script>

<template>
  <!-- position-relative: acuan posisi breadcrumb (mode overlay) -->
  <div class="d-flex flex-column min-vh-100 position-relative">
    <Navbar />
    <BreadCrumbs />
    <RouterView />
    <Footer />
    <AlertModal />
  </div>
</template>