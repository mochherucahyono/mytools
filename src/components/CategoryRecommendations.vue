<script setup>
import { computed } from 'vue'
import { toolCategories } from '../data/tools'

const props = defineProps({
  currentCategory: {
    type: Object,
    default: null
  }
})

const otherCategories = computed(() =>
  toolCategories.filter(
    category => category.id !== props.currentCategory?.id
  )
)
</script>

<template>
  <section v-if="otherCategories.length" class="mt-5 border-top pt-4">
    <h2 class="h5 fw-bold mb-3">Jelajahi kategori lain</h2>

    <div class="row g-3">
      <RouterLink
        v-for="category in otherCategories"
        :key="category.id"
        :to="`/tools/category/${category.id}`"
        class="col-6 col-md-3 text-decoration-none"
      >
        <div class="category-card h-100 d-flex align-items-center gap-2 p-3">
          <div class="category-card-icon flex-shrink-0 mb-0">
            <i :class="category.icon"></i>
          </div>
          <div>
            <h3 class="category-card-title mb-0">{{ category.title }}</h3>
            <p class="category-card-count mb-0">
              {{ category.items.length }} alat
            </p>
          </div>
        </div>
      </RouterLink>
    </div>
  </section>
</template>