<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { toolCategories } from '../data/tools'

const route = useRoute()

const currentCategory = computed(() =>
  toolCategories.find(category =>
    category.items.some(tool => tool.to === route.path)
  )
)

const otherCategories = computed(() =>
  toolCategories.filter(category => category.id !== currentCategory.value?.id)
)

const recommendedTools = computed(() => {
  if (!currentCategory.value) return []

  return currentCategory.value.items
    .filter(tool => tool.to !== route.path)
    .slice(0, 3)
})
</script>

<template>
  <section class="mt-5">
    <!-- Alat terkait -->
    <template v-if="recommendedTools.length">
      <div class="section-header align-items-center mb-3">
        <h2 class="h5 fw-bold mb-0">Alat terkait</h2>

        <RouterLink
          v-if="currentCategory"
          :to="`/tools/category/${currentCategory.id}`"
          class="category-link link-accent small"
        >
          Lihat kategori
          <i class="fas fa-arrow-right fa-xs ms-1 category-chevron d-inline-block"></i>
        </RouterLink>
      </div>

      <div class="row g-3 mb-5">
        <div
          v-for="tool in recommendedTools"
          :key="tool.to"
          class="col-6 col-md-4"
        >
          <RouterLink
            :to="tool.to"
            class="tool-card tool-card-compact h-100 d-flex flex-column text-decoration-none"
          >
            <div class="tool-icon">
              <i :class="tool.icon"></i>
            </div>

            <h3 class="card-title">{{ tool.title }}</h3>
            <p class="card-text flex-grow-1">{{ tool.description }}</p>

            <span class="btn btn-modern align-self-start">
              Buka alat
              <i class="fas fa-arrow-right fa-xs"></i>
            </span>
          </RouterLink>
        </div>
      </div>
    </template>

    <!-- Kategori lain -->
    <div class="section-header mb-3">
      <h2 class="h5 fw-bold mb-0">Pilih kategori lain</h2>
    </div>

    <div class="row g-3">
      <div
        v-for="category in otherCategories"
        :key="category.id"
        class="col-6 col-md-3"
      >
        <RouterLink
          :to="`/tools/category/${category.id}`"
          class="category-card h-100 d-flex align-items-center gap-2 p-3 text-decoration-none"
        >
          <div class="category-card-icon flex-shrink-0 mb-0">
            <i :class="category.icon"></i>
          </div>

          <div>
            <h3 class="category-card-title mb-0">{{ category.title }}</h3>
            <p class="category-card-count mb-0">{{ category.items.length }} alat</p>
          </div>
        </RouterLink>
      </div>
    </div>
  </section>
</template>