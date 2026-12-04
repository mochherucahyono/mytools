<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useTheme } from '../../composables/useTheme'

const route = useRoute()
const isScrolled = ref(false)
const isMenuOpen = ref(false)
const { isDark, toggleTheme } = useTheme()

const showBackBtn = computed(() => route.path.startsWith('/tools/'))

// exact: true = hanya aktif jika path sama persis (wajib untuk "/" agar tidak aktif di semua halaman)
const navLinks = [
  { to: '/', label: 'Beranda', exact: true },
  { to: '/tools', label: 'Alat' },
  { to: '/service', label: 'Layanan' }
]

function isActive(link) {
  if (link.exact) return route.path === link.to
  return route.path === link.to || route.path.startsWith(`${link.to}/`)
}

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

const collapseRef = ref(null)
const togglerRef = ref(null)

function handleOutsideClick(event) {
  if (!isMenuOpen.value || window.innerWidth >= 992) return

  if (
    collapseRef.value?.contains(event.target) ||
    togglerRef.value?.contains(event.target)
  ) {
    return
  }

  closeMobileMenu()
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
  window.addEventListener('click', handleOutsideClick)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('click', handleOutsideClick)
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

      <RouterLink
        to="/settings"
        class="theme-toggle text-decoration-none ms-auto ms-lg-2 me-1 me-lg-0 order-lg-last"
        aria-label="Pengaturan"
        data-tooltip="Pengaturan"
        :aria-current="route.path === '/settings' ? 'page' : undefined"
        @click="closeMobileMenu"
      >
        <span class="material-symbols-outlined">settings</span>
      </RouterLink>

      <button
        type="button"
        class="theme-toggle ms-lg-2 me-2 me-lg-0 order-lg-last"
        :aria-label="isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'"
        :data-tooltip="isDark ? 'Mode terang' : 'Mode gelap'"
        @click="toggleTheme"
      >
        <span class="material-symbols-outlined">
          {{ isDark ? 'light_mode' : 'dark_mode' }}
        </span>
      </button>

      <button
        class="nav-toggler-btn d-lg-none"
        type="button"
        aria-controls="navbarNav"
        :aria-expanded="isMenuOpen ? 'true' : 'false'"
        :aria-label="isMenuOpen ? 'Tutup navigasi' : 'Buka menu navigasi'"
        :data-tooltip="isMenuOpen ? 'Tutup' : 'Menu'"
        @click="toggleMobileMenu"
        ref="togglerRef"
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
          ref="collapseRef"
        >
          <ul class="navbar-nav mx-auto gap-1">
            <li v-for="link in navLinks" :key="link.to" class="nav-item">
              <RouterLink
                class="nav-link"
                :class="{ active: isActive(link) }"
                :to="link.to"
                :aria-current="isActive(link) ? 'page' : undefined"
                @click="closeMobileMenu"
              >
                {{ link.label }}
              </RouterLink>
            </li>
          </ul>
        </div>
      </Transition>
    </div>
  </nav>
</template>