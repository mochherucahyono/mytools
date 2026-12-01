<script setup>
import Navbar from './components/layouts/Navbar.vue'
import Footer from './components/layouts/Footer.vue'
import AlertModal from './components/AlertModal.vue'
</script>

<template>
  <div class="d-flex flex-column min-vh-100">
    <Navbar />
    <RouterView />
    <Footer />
    <AlertModal />
  </div>
</template>