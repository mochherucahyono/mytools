<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const isScrolled = ref(false)
const isMenuOpen = ref(false)

const showBackBtn = computed(() => route.path.startsWith('/tools/'))

function handleScroll() {
  isScrolled.value = window.scrollY > 10
}

function toggleMobileMenu() {
  isMenuOpen.value = !isMenuOpen.value
}

function closeMobileMenu() {
  isMenuOpen.value = false
}

function runTransition(el, done) {
  let finished = false
  const finish = (e) => {
    if (e && e.target !== el) return
    if (finished) return
    finished = true
    el.removeEventListener('transitionend', finish)
    done()
  }
  el.addEventListener('transitionend', finish)
  setTimeout(finish, 400) // cadangan kalau transitionend tidak terpicu
}

function onEnter(el, done) {
  el.style.height = '0px'
  el.style.opacity = '0'
  el.style.overflow = 'hidden'
  el.style.transition = 'height 0.28s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.22s ease'

  void el.offsetHeight

  el.style.height = `${el.scrollHeight}px`
  el.style.opacity = '1'
  runTransition(el, done)
}

function onAfterEnter(el) {
  el.style.height = ''
  el.style.opacity = ''
  el.style.overflow = ''
  el.style.transition = ''
}

function onLeave(el, done) {
  el.style.height = `${el.scrollHeight}px`
  el.style.opacity = '1'
  el.style.overflow = 'hidden'
  el.style.transition = 'height 0.24s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.18s ease'

  void el.offsetHeight

  el.style.height = '0px'
  el.style.opacity = '0'
  runTransition(el, done)
}

function onAfterLeave(el) {
  // JANGAN reset display di sini, biar display: none dari v-show tetap berlaku
  el.style.height = ''
  el.style.opacity = ''
  el.style.overflow = ''
  el.style.transition = ''
}
// Tutup menu otomatis saat berpindah rute
watch(
  () => route.fullPath,
  () => {
    isMenuOpen.value = false
  }
)

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <nav class="navbar navbar-expand-lg fixed-top" :class="{ scrolled: isScrolled }">
    <div class="container">
      <RouterLink
        v-if="showBackBtn"
        to="/tools"
        class="nav-back-btn"
        data-tooltip="Kembali"
        aria-label="Kembali ke daftar alat"
        @click="closeMobileMenu"
      >
        <span class="material-symbols-outlined">arrow_back</span>
      </RouterLink>
      <RouterLink
        v-else
        class="navbar-brand"
        to="/"
        @click="closeMobileMenu"
      >
        <span class="material-symbols-outlined">construction</span> MyTools
      </RouterLink>

      <button
        class="nav-toggler-btn d-lg-none"
        type="button"
        aria-controls="navbarNav"
        :aria-expanded="isMenuOpen ? 'true' : 'false'"
        :aria-label="isMenuOpen ? 'Tutup navigasi' : 'Buka menu navigasi'"
        :data-tooltip="isMenuOpen ? 'Tutup' : 'Menu'"
        @click="toggleMobileMenu"
      >
        <span class="nav-toggler-line"></span>
        <span class="nav-toggler-line"></span>
        <span class="nav-toggler-line"></span>
      </button>

      <Transition
        :css="false"
        @enter="onEnter"
        @after-enter="onAfterEnter"
        @leave="onLeave"
        @after-leave="onAfterLeave"
      >
        <div
          v-show="isMenuOpen"
          id="navbarNav"
          class="navbar-collapse"
        >
          <ul class="navbar-nav ms-auto gap-1">
            <li class="nav-item">
              <RouterLink class="nav-link" to="/" @click="closeMobileMenu">Beranda</RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" to="/tools" @click="closeMobileMenu">Alat</RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" to="/about" @click="closeMobileMenu">Tentang</RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" to="/service" @click="closeMobileMenu">Layanan</RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" to="/contact" @click="closeMobileMenu">Kontak</RouterLink>
            </li>
          </ul>
        </div>
      </Transition>
    </div>
  </nav>
</template>

<style scoped>
@media (min-width: 992px) {
  .navbar-expand-lg .navbar-collapse {
    display: flex !important;
    height: auto !important;
    opacity: 1 !important;
  }
}
</style>