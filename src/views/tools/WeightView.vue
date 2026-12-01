<script setup>
import { ref, reactive } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const form = reactive({
  berat: '',
  tinggi: ''
})

const result = ref(null)

function hitungBMI() {
  const berat = parseFloat(form.berat)
  const tinggiCm = parseFloat(form.tinggi)

  if (Number.isNaN(berat) || Number.isNaN(tinggiCm) || berat <= 0 || tinggiCm <= 0) {
    showAlert(
      'Input Tidak Valid',
      'Masukkan angka yang lebih besar dari nol untuk berat badan (kg) dan tinggi badan (cm).',
      'warning'
    )
    return
  }

  const tinggiM = tinggiCm / 100
  const bmi = berat / (tinggiM * tinggiM)
  const bmiFix = bmi.toFixed(2)

  let kategori = ''
  let badgeColor = '#0f172a'

  if (bmi < 18.5) {
    kategori = 'Kekurangan berat badan'
    badgeColor = '#d97706'
  } else if (bmi < 25) {
    kategori = 'Berat badan normal'
    badgeColor = '#059669'
  } else if (bmi < 30) {
    kategori = 'Kelebihan berat badan'
    badgeColor = '#ea580c'
  } else {
    kategori = 'Obesitas'
    badgeColor = '#dc2626'
  }

  result.value = {
    nilaiText: `BMI Anda: ${bmiFix}`,
    kategoriText: `Kategori: ${kategori}`,
    badgeColor
  }
}

function resetBMIForm() {
  form.berat = ''
  form.tinggi = ''
  result.value = null
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-weight-scale"></i> Kesehatan
        </div>
        <h1 class="h2 hero-title">Kalkulator BMI</h1>
        <p class="text-muted mb-0">
          Hitung Body Mass Index untuk mengetahui kategori berat badan Anda.
        </p>
      </div>

      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-5">
          <div class="tool-box">
            <form @submit.prevent="hitungBMI">
              <div class="mb-3">
                <label for="berat" class="form-label">Berat Badan (kg)</label>
                <input
                  id="berat"
                  v-model="form.berat"
                  type="number"
                  class="form-control"
                  placeholder="Contoh: 60"
                  required
                />
              </div>

              <div class="mb-4">
                <label for="tinggi" class="form-label">Tinggi Badan (cm)</label>
                <input
                  id="tinggi"
                  v-model="form.tinggi"
                  type="number"
                  class="form-control"
                  placeholder="Contoh: 170"
                  required
                />
              </div>

              <div v-if="result" class="result-panel mb-4">
                <div class="small text-muted mb-1">Hasil Perhitungan</div>
                <div class="h5 fw-bold mb-1">{{ result.nilaiText }}</div>
                <div
                  class="small fw-medium mb-0"
                  :style="{ color: result.badgeColor }"
                >
                  {{ result.kategoriText }}
                </div>
              </div>

              <div class="d-grid gap-2">
                <button type="submit" class="btn btn-accent">
                  <i class="fas fa-check me-1"></i> Hitung BMI
                </button>
                <button
                  type="button"
                  class="btn btn-soft-secondary"
                  @click="resetBMIForm"
                >
                  <i class="fas fa-rotate-left me-1"></i> Reset
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    <ToolRecommendations />
    </div>
  </main>
</template>