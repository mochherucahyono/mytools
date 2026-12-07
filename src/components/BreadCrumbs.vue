<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { toolCategories } from '../data/tools'

const route = useRoute()

// Cadangan judul untuk halaman umum bila route belum punya meta.title
const JUDUL_HALAMAN = {
  '/about': 'Tentang',
  '/service': 'Layanan',
  '/contact': 'Kontak',
  '/settings': 'Pengaturan'
}

const breadcrumbs = computed(() => {
  const crumbs = [{ label: 'Beranda', to: '/' }]

  if (!route.path.startsWith('/tools')) {
    const judul = route.meta.title || JUDUL_HALAMAN[route.path]
    if (route.path !== '/' && judul) crumbs.push({ label: judul })
    return crumbs
  }

  crumbs.push({ label: 'Semua Alat', to: '/tools' })

  const categoryId = route.params.categoryId
  if (categoryId) {
    const category = toolCategories.find((item) => item.id === categoryId)
    if (category) crumbs.push({ label: category.title })
    return crumbs
  }

  const category = toolCategories.find((item) =>
    item.items.some((tool) => tool.to === route.path)
  )

  if (category) {
    const tool = category.items.find((item) => item.to === route.path)
    crumbs.push({ label: category.title, to: `/tools/category/${category.id}` })
    crumbs.push({ label: tool.title })
  }

  return crumbs
})

const lastIndex = computed(() => breadcrumbs.value.length - 1)

// Posisi: tepat di bawah navbar, mengikuti tinggi navbar yang sebenarnya
const top = ref(null)

function ukurPosisi() {
  const navbar = document.querySelector('.navbar')
  if (navbar) top.value = navbar.offsetHeight + 8
}

onMounted(() => {
  nextTick(ukurPosisi)
  window.addEventListener('resize', ukurPosisi)
})

onBeforeUnmount(() => window.removeEventListener('resize', ukurPosisi))
</script>

<template>
  <nav
    v-if="breadcrumbs.length > 1"
    class="breadcrumb-bar"
    :style="top !== null ? { top: `${top}px` } : null"
    aria-label="Breadcrumb"
  >
    <div class="container">
      <ol class="breadcrumb-list">
        <li v-for="(crumb, index) in breadcrumbs" :key="`${crumb.label}-${index}`">
          <RouterLink v-if="crumb.to && index !== lastIndex" :to="crumb.to">
            {{ crumb.label }}
          </RouterLink>
          <span v-else aria-current="page">{{ crumb.label }}</span>
        </li>
      </ol>
    </div>
  </nav>
</template>