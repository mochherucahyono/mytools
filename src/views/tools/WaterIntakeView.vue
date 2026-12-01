<script setup>
import { ref, reactive } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const climateOptions = [
  { value: 0, label: 'Normal / Sejuk (ruangan AC atau suhu sedang)' },
  { value: 0.35, label: 'Cukup Panas / Lembap (+350 ml)' },
  { value: 0.6, label: 'Sangat Panas / Aktivitas Luar Ruangan (+600 ml)' }
]

const form = reactive({
  weight: '',
  exercise: 0,
  climate: 0
})

const result = ref(null)

function calculateWaterIntake() {
  const weight = parseFloat(form.weight)
  const exerciseMinutes = parseFloat(form.exercise) || 0
  const climateAddLiters = parseFloat(form.climate) || 0

  if (Number.isNaN(weight) || weight < 15 || weight > 300) {
    showAlert(
      'Input Tidak Valid',
      'Masukkan berat badan yang valid antara 15 hingga 300 kg.',
      'warning'
    )
    return
  }

  if (Number.isNaN(exerciseMinutes) || exerciseMinutes < 0 || exerciseMinutes > 600) {
    showAlert(
      'Input Tidak Valid',
      'Durasi olahraga harus antara 0 hingga 600 menit per hari.',
      'warning'
    )
    return
  }

  // Kebutuhan dasar: 33 ml per kg berat badan
  const baseLiters = weight * 0.033
  // Tambahan aktivitas: ~350 ml (0.35 L) per 30 menit olahraga
  const exerciseLiters = (exerciseMinutes / 30) * 0.35
  const totalLiters = baseLiters + exerciseLiters + climateAddLiters
  const totalMl = Math.round(totalLiters * 1000)

  const glasses = Math.ceil(totalMl / 250)
  const bottles = (totalMl / 600).toFixed(1).replace('.', ',')

  result.value = {
    literText: `${totalLiters.toFixed(2).replace('.', ',')} Liter / hari`,
    mlText: `${totalMl.toLocaleString('id-ID')} ml`,
    glassText: `${glasses} Gelas`,
    bottleText: `${bottles} Botol`,
    baseText: `${Math.round(baseLiters * 1000).toLocaleString('id-ID')} ml`,
    exerciseAddText: `+${Math.round(exerciseLiters * 1000).toLocaleString('id-ID')} ml`,
    climateAddText: `+${Math.round(climateAddLiters * 1000).toLocaleString('id-ID')} ml`
  }
}

function resetWaterForm() {
  form.weight = ''
  form.exercise = 0
  form.climate = 0
  result.value = null
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-droplet"></i> Kesehatan &amp; Hidrasi
        </div>
        <h1 class="h2 hero-title">Kalkulator Kebutuhan Air Minum</h1>
        <p class="text-muted mb-0">
          Hitung estimasi kebutuhan cairan harianmu berdasarkan berat badan, durasi olahraga, dan kondisi cuaca.
        </p>
      </div>

      <div class="row g-4 justify-content-center align-items-stretch">
        <!-- Kolom Kiri: Form Input -->
        <div class="col-lg-6">
          <div class="tool-box h-100 d-flex flex-column justify-content-between">
            <form novalidate @submit.prevent="calculateWaterIntake">
              <div class="mb-3">
                <label for="waterWeight" class="form-label">Berat Badan (kg)</label>
                <input
                  id="waterWeight"
                  v-model="form.weight"
                  type="number"
                  class="form-control"
                  min="15"
                  max="300"
                  step="0.1"
                  placeholder="60"
                  required
                />
              </div>

              <div class="mb-3">
                <label for="waterExercise" class="form-label">
                  Durasi Olahraga / Aktivitas Fisik (menit/hari)
                </label>
                <input
                  id="waterExercise"
                  v-model="form.exercise"
                  type="number"
                  class="form-control"
                  min="0"
                  max="600"
                  step="5"
                  placeholder="30"
                />
                <div class="form-text">Isi 0 jika tidak berolahraga hari ini.</div>
              </div>

              <div class="mb-4">
                <label for="waterClimate" class="form-label">Kondisi Cuaca / Lingkungan</label>
                <select id="waterClimate" v-model="form.climate" class="form-select">
                  <option
                    v-for="opt in climateOptions"
                    :key="opt.value"
                    :value="opt.value"
                  >
                    {{ opt.label }}
                  </option>
                </select>
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-accent flex-grow-1">
                  <i class="fas fa-calculator me-1"></i> Hitung Kebutuhan
                </button>
                <button
                  type="button"
                  class="btn btn-soft-secondary"
                  @click="resetWaterForm"
                >
                  <i class="fas fa-rotate-left"></i> Reset
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- Kolom Kanan: Panel Hasil -->
        <div class="col-lg-6">
          <div class="tool-box h-100 d-flex flex-column justify-content-center">
            <div v-if="!result" class="text-center py-4 text-muted">
              <div class="mb-2" style="color: var(--accent-color, #10b981);">
                <i class="fas fa-glass-water fa-2x"></i>
              </div>
              <div class="fw-semibold text-dark mb-1">Target Hidrasi Belum Dihitung</div>
              <p class="small mb-0">
                Masukkan berat badan dan aktivitas di samping lalu klik <strong>Hitung Kebutuhan</strong> untuk melihat target minum harian.
              </p>
            </div>

            <div v-else class="result-panel w-100">
              <div class="text-center pb-3 mb-3 border-bottom">
                <div class="small text-muted mb-1">Target Kebutuhan Air Harian</div>
                <div class="h3 fw-bold text-success mb-1">{{ result.literText }}</div>
                <div class="small text-muted">
                  Setara dengan <strong>{{ result.mlText }}</strong>
                </div>
              </div>

              <div class="row g-2 text-center mb-3">
                <div class="col-6">
                  <div class="p-3 rounded-3 bg-white border h-100">
                    <div class="small text-muted mb-1">
                      <i class="fas fa-mug-saucer me-1 text-success"></i> Gelas (250 ml)
                    </div>
                    <div class="h5 fw-bold text-dark mb-0">{{ result.glassText }}</div>
                  </div>
                </div>
                <div class="col-6">
                  <div class="p-3 rounded-3 bg-white border h-100">
                    <div class="small text-muted mb-1">
                      <i class="fas fa-bottle-water me-1 text-success"></i> Botol (600 ml)
                    </div>
                    <div class="h5 fw-bold text-dark mb-0">{{ result.bottleText }}</div>
                  </div>
                </div>
              </div>

              <div class="p-3 rounded-3 bg-white border">
                <div class="small fw-semibold mb-2">Rincian Kebutuhan Cairan</div>
                <div class="d-flex justify-content-between small text-muted mb-1">
                  <span>Kebutuhan Dasar (33 ml × berat)</span>
                  <strong class="text-dark">{{ result.baseText }}</strong>
                </div>
                <div class="d-flex justify-content-between small text-muted mb-1">
                  <span>Tambahan Aktivitas Fisik</span>
                  <strong class="text-dark">{{ result.exerciseAddText }}</strong>
                </div>
                <div class="d-flex justify-content-between small text-muted">
                  <span>Penyesuaian Cuaca</span>
                  <strong class="text-dark">{{ result.climateAddText }}</strong>
                </div>
              </div>

              <p class="text-muted mt-3 mb-0" style="font-size: 0.78rem;">
                *Estimasi umum untuk orang dewasa sehat; kebutuhan dapat berbeda pada kondisi medis tertentu atau ibu hamil/menyusui.
              </p>
            </div>
          </div>
        </div>
      </div>
      <ToolRecommendations />
    </div>
  </main>
</template>