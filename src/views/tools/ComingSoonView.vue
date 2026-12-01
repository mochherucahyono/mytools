<script setup>
defineProps({
  title: {
    type: String,
    default: 'Alat sedang disiapkan'
  }
})
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-md-8 col-lg-6">
          <div class="tool-box text-center py-5">
            <div class="badge-pill-soft mb-3">
              <i class="fas fa-clock"></i> Dalam pengembangan
            </div>
            <h1 class="h3 hero-title mb-2">{{ title }}</h1>
            <p class="text-muted mb-4">
              Halaman alat ini sedang dimigrasikan ke Vue 3. Silakan kembali ke daftar alat.
            </p>
            <RouterLink to="/tools" class="btn btn-modern">
              <i class="fas fa-arrow-left me-1"></i> Kembali ke daftar alat
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>