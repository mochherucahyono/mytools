<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { toolCategories } from '../data/tools'
import CategoryRecommendations from '../components/CategoryRecommendations.vue'

const route = useRoute()

const category = computed(() =>
  toolCategories.find((item) => item.id === route.params.categoryId)
)
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">

      <template v-if="category">
        <div class="category-header mb-4">
          <div class="category-title-wrap">
            <span class="category-icon">
              <i :class="category.icon"></i>
            </span>
            <h1 class="h3 category-heading mb-0">{{ category.title }}</h1>
          </div>
          <span class="category-count">{{ category.items.length }} alat</span>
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
              <p class="card-text flex-grow-1">
                {{ tool.description }}
              </p>
              <i class="fas fa-arrow-up-right-from-square category-card-arrow"></i>
            </div>
          </RouterLink>
        </div>
      </template>

      <div v-else class="tool-box text-center py-5">
        <div class="badge-pill-soft mb-3">
          <i class="fas fa-circle-exclamation"></i> Kategori tidak ditemukan
        </div>
        <h1 class="h4 hero-title mb-2">Kategori tidak tersedia</h1>
        <p class="text-muted mb-4">
          Kategori yang Anda cari tidak ditemukan atau sudah dipindahkan.
        </p>
        <RouterLink to="/tools" class="btn btn-modern">
          Kembali ke semua alat
        </RouterLink>
      </div>
      <CategoryRecommendations :currentCategory="category" />
    </div>
  </main>
</template>

