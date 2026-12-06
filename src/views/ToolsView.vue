<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { toolCategories } from '../data/tools'

const searchQuery = ref('')
const activeCategoryId = ref('all')
const searchInput = ref(null)

// Referensi & state untuk navigasi scroll kategori
const categoryListRef = ref(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(false)
let resizeObserver = null

const normalizedQuery = computed(() =>
  searchQuery.value.trim().toLocaleLowerCase('id-ID')
)

// Pencarian per kata: semua kata yang diketik harus ada di judul, deskripsi,
// atau nama kategori alat (jadi "kesehatan" menemukan semua alat kesehatan).
const queryTokens = computed(() => normalizedQuery.value.split(/\s+/).filter(Boolean))

function matchesQuery(category, tool) {
  if (queryTokens.value.length === 0) return true
  const text = `${tool.title} ${tool.description} ${category.title}`.toLocaleLowerCase('id-ID')
  return queryTokens.value.every((token) => text.includes(token))
}

// Hasil pencarian untuk SEMUA kategori (dipakai juga untuk angka di tombol filter)
const searchedCategories = computed(() =>
  toolCategories
    .map((category) => ({
      ...category,
      items: category.items.filter((tool) => matchesQuery(category, tool))
    }))
    .filter((category) => category.items.length > 0)
)

const filteredCategories = computed(() =>
  searchedCategories.value.filter(
    (category) => activeCategoryId.value === 'all' || category.id === activeCategoryId.value
  )
)

const categoryCounts = computed(() =>
  Object.fromEntries(searchedCategories.value.map((c) => [c.id, c.items.length]))
)

const allCount = computed(() =>
  searchedCategories.value.reduce((total, category) => total + category.items.length, 0)
)

const totalResults = computed(() =>
  filteredCategories.value.reduce((total, category) => total + category.items.length, 0)
)

const isFiltering = computed(
  () => normalizedQuery.value !== '' || activeCategoryId.value !== 'all'
)

function updateScrollButtons() {
  const el = categoryListRef.value
  if (!el) return

  // Toleransi 2px untuk menghindari masalah pembulatan sub-pixel di beberapa browser
  canScrollLeft.value = el.scrollLeft > 2
  canScrollRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
}

function scrollCategories(direction) {
  const el = categoryListRef.value
  if (!el) return

  const scrollAmount = Math.max(200, el.clientWidth * 0.65)
  el.scrollBy({
    left: direction === 'left' ? -scrollAmount : scrollAmount,
    behavior: 'smooth'
  })
}

function selectCategory(id, event) {
  activeCategoryId.value = id
  // Pastikan tombol terpilih bergeser ke tengah area yang terlihat
  event?.currentTarget?.scrollIntoView?.({
    behavior: 'smooth',
    inline: 'center',
    block: 'nearest'
  })
}

function clearSearch() {
  searchQuery.value = ''
  searchInput.value?.focus()
}

function resetFilters() {
  searchQuery.value = ''
  activeCategoryId.value = 'all'
  nextTick(() => {
    categoryListRef.value?.scrollTo({ left: 0, behavior: 'smooth' })
  })
}

onMounted(() => {
  updateScrollButtons()
  if (categoryListRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      updateScrollButtons()
    })
    resizeObserver.observe(categoryListRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
})
</script>

<template>
  <main class="flex-grow-1">
    <header class="hero-section text-center pb-4">
      <div class="container">
        <div class="badge-pill-soft">
          <i class="fas fa-toolbox"></i> Koleksi alat digital
        </div>
        <h1 class="display-5 hero-title">Semua alat MyTools</h1>
        <p id="tools" class="hero-subtitle">
          Pilih alat berdasarkan kategori, dari keuangan dan kesehatan sampai konversi, teks, dan media.
        </p>
      </div>
    </header>

    <section class="py-3 mb-5">
      <div class="container">
        <div class="tool-filter-panel mb-4">
          <div class="tool-search-wrap">
            <i class="fas fa-magnifying-glass tool-search-icon" aria-hidden="true"></i>
            <label for="tool-search" class="visually-hidden">Cari alat</label>
            <input
              id="tool-search"
              ref="searchInput"
              v-model="searchQuery"
              type="search"
              class="tool-search-input"
              placeholder="Cari alat, misalnya pajak atau kalori..."
              autocomplete="off"
              enterkeyhint="search"
              @keydown.esc="clearSearch"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="tool-search-clear"
              aria-label="Hapus pencarian"
              @click="clearSearch"
            >
              <i class="fas fa-xmark" aria-hidden="true"></i>
            </button>
          </div>

          <!-- Wrapper kategori dengan tombol chevron kiri & kanan -->
          <div
            class="category-filter-wrapper"
            :class="{
              'has-left': canScrollLeft,
              'has-right': canScrollRight
            }"
          >
            <button
              v-show="canScrollLeft"
              type="button"
              class="category-nav-btn category-nav-prev"
              aria-label="Geser kategori ke kiri"
              @click="scrollCategories('left')"
            >
              <i class="fas fa-chevron-left" aria-hidden="true"></i>
            </button>

            <div
              ref="categoryListRef"
              class="category-filter"
              role="group"
              aria-label="Filter kategori"
              @scroll="updateScrollButtons"
            >
              <button
                type="button"
                class="category-filter-button"
                :class="{ active: activeCategoryId === 'all' }"
                :aria-pressed="activeCategoryId === 'all'"
                @click="selectCategory('all', $event)"
              >
                Semua
                <span class="category-filter-count">{{ allCount }}</span>
              </button>

              <button
                v-for="category in toolCategories"
                :key="category.id"
                type="button"
                class="category-filter-button"
                :class="{
                  active: activeCategoryId === category.id,
                  'is-empty': !categoryCounts[category.id]
                }"
                :aria-pressed="activeCategoryId === category.id"
                :disabled="!categoryCounts[category.id] && activeCategoryId !== category.id"
                @click="selectCategory(category.id, $event)"
              >
                {{ category.title }}
                <span class="category-filter-count">{{ categoryCounts[category.id] || 0 }}</span>
              </button>
            </div>

            <button
              v-show="canScrollRight"
              type="button"
              class="category-nav-btn category-nav-next"
              aria-label="Geser kategori ke kanan"
              @click="scrollCategories('right')"
            >
              <i class="fas fa-chevron-right" aria-hidden="true"></i>
            </button>
          </div>

          <div class="tool-filter-meta">
            <span class="tool-result-count" role="status" aria-live="polite">
              {{ totalResults }} hasil
            </span>
            <button
              v-if="isFiltering"
              type="button"
              class="tool-reset-link"
              @click="resetFilters"
            >
              <i class="fas fa-rotate-left me-1" aria-hidden="true"></i> Reset
            </button>
          </div>
        </div>

        <div
          v-for="(category, index) in filteredCategories"
          :key="category.id"
          :class="index === filteredCategories.length - 1 ? 'mb-2' : 'mb-4 pb-2'"
        >
          <div class="category-header mb-3">
            <div class="category-title-wrap">
              <span class="category-icon">
                <i :class="category.icon"></i>
              </span>
              <h2 class="category-heading mb-0">{{ category.title }}</h2>
            </div>

            <span class="category-count">
              {{ category.items.length }} alat
            </span>
          </div>
          
          <div class="row g-3">
            <RouterLink
              v-for="tool in category.items"
              :key="tool.to"
              :to="tool.to"
              class="col-6 col-md-4 col-lg-3 text-decoration-none"
            >
              <div class="tool-card tool-card-compact h-100 d-flex flex-column text-start">
                <div class="tool-icon">
                  <i :class="tool.icon"></i>
                </div>
                <h3 class="card-title">{{ tool.title }}</h3>
                <p class="card-text flex-grow-1">{{ tool.description }}</p>
                <i class="fas fa-arrow-up-right-from-square category-card-arrow"></i>
              </div>
            </RouterLink>
          </div>
        </div>

        <div v-if="filteredCategories.length === 0" class="tool-empty-state text-center py-5">
          <div class="tool-empty-icon">
            <i class="fas fa-magnifying-glass"></i>
          </div>
          <h2 class="h5 fw-bold mt-3 mb-2">Alat tidak ditemukan</h2>
          <p class="text-muted mb-3">Coba kata kunci lain atau pilih kategori yang berbeda.</p>
          <button type="button" class="btn btn-modern" @click="resetFilters">
            Reset pencarian
          </button>
        </div>
      </div>
    </section>
  </main>
</template>