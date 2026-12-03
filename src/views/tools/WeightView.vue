<script setup>
import { ref, reactive, computed } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

// Acuan klasifikasi. Setiap kategori punya batas atas `sampai` yang dipakai
// pada nilai BMI yang sudah dibulatkan 1 desimal (sama seperti tabel resminya).
// Menambah acuan baru (misalnya Asia Pasifik) cukup menambah satu objek di sini.
const standards = [
  {
    key: 'kemenkes',
    label: 'Kemenkes RI (disarankan untuk Indonesia)',
    sumber: 'Permenkes RI No. 4 Tahun 2014 tentang Pedoman Gizi Seimbang',
    normalMin: 18.5,
    normalMax: 25.0,
    kategori: [
      { sampai: 16.9, label: 'Kekurangan berat badan tingkat berat', color: '#b45309' },
      { sampai: 18.4, label: 'Kekurangan berat badan tingkat ringan', color: '#d97706' },
      { sampai: 25.0, label: 'Berat badan normal', color: '#059669' },
      { sampai: 27.0, label: 'Kelebihan berat badan tingkat ringan', color: '#ea580c' },
      { sampai: Infinity, label: 'Kelebihan berat badan tingkat berat (obesitas)', color: '#dc2626' }
    ]
  },
  {
    key: 'who',
    label: 'WHO (internasional)',
    sumber: 'Klasifikasi WHO (2004)',
    normalMin: 18.5,
    normalMax: 24.9,
    kategori: [
      { sampai: 18.4, label: 'Kekurangan berat badan', color: '#d97706' },
      { sampai: 24.9, label: 'Berat badan normal', color: '#059669' },
      { sampai: 29.9, label: 'Kelebihan berat badan', color: '#ea580c' },
      { sampai: Infinity, label: 'Obesitas', color: '#dc2626' }
    ]
  }
]

const form = reactive({
  berat: '',
  tinggi: ''
})
const acuanKey = ref('kemenkes')

// Hanya menyimpan input yang sudah tervalidasi. Hasil dihitung ulang otomatis
// lewat computed, jadi mengganti acuan langsung memperbarui kategori.
const input = ref(null)

const acuanAktif = computed(() => standards.find((s) => s.key === acuanKey.value))

function format1(value) {
  return value.toLocaleString('id-ID', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  })
}

const result = computed(() => {
  if (!input.value) return null

  const { berat, tinggiCm } = input.value
  const tinggiM = tinggiCm / 100
  const bmi = berat / (tinggiM * tinggiM)
  const bmiBulat = Math.round(bmi * 10) / 10

  const standar = acuanAktif.value
  const kategori = standar.kategori.find((k) => bmiBulat <= k.sampai)

  const minKg = standar.normalMin * tinggiM * tinggiM
  const maxKg = standar.normalMax * tinggiM * tinggiM

  return {
    nilaiText: `BMI Anda: ${format1(bmiBulat)}`,
    kategoriText: `Kategori: ${kategori.label}`,
    badgeColor: kategori.color,
    rentangText: `Rentang berat normal untuk tinggi ${tinggiCm} cm: ${format1(minKg)}–${format1(maxKg)} kg`,
    sumber: standar.sumber
  }
})

function hitungBMI() {
  const berat = parseFloat(form.berat)
  const tinggiCm = parseFloat(form.tinggi)

  if (Number.isNaN(berat) || Number.isNaN(tinggiCm) || berat <= 0 || tinggiCm <= 0) {
    input.value = null
    showAlert(
      'Input Tidak Valid',
      'Masukkan angka yang lebih besar dari nol untuk berat badan (kg) dan tinggi badan (cm).',
      'warning'
    )
    return
  }

  if (berat < 20 || berat > 300 || tinggiCm < 100 || tinggiCm > 250) {
    input.value = null
    showAlert(
      'Nilai Tidak Wajar',
      'Berat badan harus 20–300 kg dan tinggi badan 100–250 cm.',
      'danger'
    )
    return
  }

  input.value = { berat, tinggiCm }
}

function resetBMIForm() {
  form.berat = ''
  form.tinggi = ''
  acuanKey.value = 'kemenkes'
  input.value = null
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
                  step="any"
                  min="0"
                  class="form-control"
                  name="berat"
                  placeholder="Contoh: 60"
                  required
                />
              </div>

              <div class="mb-3">
                <label for="tinggi" class="form-label">Tinggi Badan (cm)</label>
                <input
                  id="tinggi"
                  v-model="form.tinggi"
                  type="number"
                  step="any"
                  min="0"
                  class="form-control"
                  name="tinggi"
                  placeholder="Contoh: 170"
                  required
                />
              </div>

              <div class="mb-4">
                <label for="acuan" class="form-label">Acuan Klasifikasi</label>
                <select id="acuan" v-model="acuanKey" class="form-select" name="acuan">
                  <option v-for="s in standards" :key="s.key" :value="s.key">
                    {{ s.label }}
                  </option>
                </select>
              </div>

              <div v-if="result" class="result-panel mb-4">
                <div class="small text-muted mb-1">Hasil Perhitungan</div>
                <div class="h5 fw-bold mb-1">{{ result.nilaiText }}</div>
                <div
                  class="small fw-medium mb-2"
                  :style="{ color: result.badgeColor }"
                >
                  {{ result.kategoriText }}
                </div>
                <div class="small mb-1">{{ result.rentangText }}</div>
                <div class="small text-muted mb-0">Acuan: {{ result.sumber }}</div>
              </div>

              <div class="d-grid gap-2 mb-3">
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

              <div class="form-text">
                BMI hanya gambaran kasar dan berlaku untuk orang dewasa. Hasilnya kurang
                tepat untuk anak-anak, ibu hamil, dan atlet dengan massa otot tinggi, serta
                bukan pengganti saran dokter atau ahli gizi.
              </div>
            </form>
          </div>
        </div>
      </div>
      <ToolRecommendations />
    </div>
  </main>
</template>