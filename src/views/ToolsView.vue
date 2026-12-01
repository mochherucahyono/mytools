<script setup>
import { toolCategories } from '../data/tools'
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
          Pilih alat yang Anda butuhkan berdasarkan kategori untuk perhitungan, konversi, maupun produktivitas harian.
        </p>
      </div>
    </header>

    <section class="py-3 mb-5">
      <div class="container">
        <div
          v-for="(category, index) in toolCategories"
          :key="category.id"
          :class="index === toolCategories.length - 1 ? 'mb-2' : 'mb-4 pb-2'"
        >
          <div class="category-header mb-3">
            <RouterLink
              :to="`/tools/category/${category.id}`"
              class="category-title-wrap category-link text-decoration-none"
            >
              <span class="category-icon">
                <i :class="category.icon"></i>
              </span>
              <h2 class="category-heading mb-0">{{ category.title }}</h2>
              <i class="fas fa-chevron-right fa-xs text-muted category-chevron"></i>
            </RouterLink>
            <span class="category-count">{{ category.items.length }} alat</span>
          </div>

          <div class="row g-3">
            <div
              v-for="tool in category.items"
              :key="tool.to"
              class="col-6 col-md-4 col-lg-3"
            >
              <div class="tool-card tool-card-compact h-100 d-flex flex-column text-start">
                <div class="tool-icon">
                  <i :class="tool.icon"></i>
                </div>
                <h3 class="card-title">{{ tool.title }}</h3>
                <p class="card-text flex-grow-1">{{ tool.description }}</p>
                <div>
                  <RouterLink :to="tool.to" class="btn btn-modern">
                    Buka alat <i class="fas fa-arrow-right fa-xs ms-1"></i>
                  </RouterLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>


</style>