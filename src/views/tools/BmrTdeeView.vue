<script setup>
import { ref, computed } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const genders = [
  { key: 'pria', label: 'Pria' },
  { key: 'wanita', label: 'Wanita' }
]

// Rumus BMR. Menambah rumus baru cukup menambah satu objek di sini.
const formulas = [
  {
    key: 'mifflin',
    label: 'Mifflin-St Jeor (disarankan)',
    hitung: ({ gender, berat, tinggi, usia }) =>
      10 * berat + 6.25 * tinggi - 5 * usia + (gender === 'pria' ? 5 : -161)
  },
  {
    key: 'harris',
    label: 'Harris-Benedict (revisi)',
    hitung: ({ gender, berat, tinggi, usia }) =>
      gender === 'pria'
        ? 88.362 + 13.397 * berat + 4.799 * tinggi - 5.677 * usia
        : 447.593 + 9.247 * berat + 3.098 * tinggi - 4.33 * usia
  }
]

const activities = [
  { key: 'sedentari', label: 'Sangat jarang bergerak', desc: 'Kerja duduk, hampir tanpa olahraga', factor: 1.2 },
  { key: 'ringan', label: 'Aktivitas ringan', desc: 'Olahraga 1–3 hari per minggu', factor: 1.375 },
  { key: 'sedang', label: 'Aktivitas sedang', desc: 'Olahraga 3–5 hari per minggu', factor: 1.55 },
  { key: 'berat', label: 'Aktivitas berat', desc: 'Olahraga 6–7 hari per minggu', factor: 1.725 },
  { key: 'sangatBerat', label: 'Sangat berat', desc: 'Latihan intens atau kerja fisik berat', factor: 1.9 }
]

const gender = ref('pria')
const usia = ref('')
const berat = ref('')
const tinggi = ref('')
const formulaKey = ref('mifflin')
const activityKey = ref('sedentari')

const hasil = ref(null) // { bmr, tdee, faktor }

const activityAktif = computed(() => activities.find((a) => a.key === activityKey.value))

function formatKalori(value) {
  return `${Math.round(value).toLocaleString('id-ID')} kkal`
}

function hitung() {
  const u = parseFloat(usia.value)
  const b = parseFloat(berat.value)
  const t = parseFloat(tinggi.value)

  if ([u, b, t].some((n) => Number.isNaN(n))) {
    hasil.value = null
    showAlert(
      'Data Belum Lengkap',
      'Pastikan usia, berat badan, dan tinggi badan sudah diisi dengan angka yang valid.',
      'warning'
    )
    return
  }

  if (u < 15 || u > 80) {
    hasil.value = null
    showAlert(
      'Usia Di Luar Jangkauan',
      'Rumus ini dirancang untuk usia 15–80 tahun. Untuk anak-anak, konsultasikan dengan tenaga kesehatan.',
      'danger'
    )
    return
  }

  if (b < 20 || b > 300 || t < 100 || t > 250) {
    hasil.value = null
    showAlert(
      'Nilai Tidak Wajar',
      'Berat badan harus 20–300 kg dan tinggi badan 100–250 cm.',
      'danger'
    )
    return
  }

  const formula = formulas.find((f) => f.key === formulaKey.value)
  const bmr = formula.hitung({ gender: gender.value, berat: b, tinggi: t, usia: u })
  const faktor = activityAktif.value.factor

  hasil.value = { bmr, tdee: bmr * faktor, faktor }
}

function resetForm() {
  gender.value = 'pria'
  usia.value = ''
  berat.value = ''
  tinggi.value = ''
  formulaKey.value = 'mifflin'
  activityKey.value = 'sedentari'
  hasil.value = null
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-heart-pulse"></i> Alat Kesehatan
        </div>
        <h1 class="h2 hero-title">Kalkulator BMR &amp; TDEE</h1>
        <p class="text-muted mb-0">Perkirakan kalori yang dibakar tubuh saat istirahat dan sepanjang hari.</p>
      </div>

      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-5">
          <div class="tool-box">
            <form @submit.prevent="hitung">
              <div class="mb-3">
                <label class="form-label d-block">Jenis Kelamin</label>
                <div class="row row-cols-2 g-2">
                  <div v-for="g in genders" :key="g.key" class="col">
                    <input
                      :id="`gender-${g.key}`"
                      v-model="gender"
                      type="radio"
                      class="btn-check"
                      name="gender"
                      :value="g.key"
                    />
                    <label class="btn btn-op w-100" :for="`gender-${g.key}`">{{ g.label }}</label>
                  </div>
                </div>
              </div>

              <div class="row g-2 mb-3">
                <div class="col-4">
                  <label for="usia" class="form-label">Usia</label>
                  <input
                    id="usia"
                    v-model="usia"
                    type="number"
                    step="any"
                    min="0"
                    class="form-control"
                    name="usia"
                    placeholder="tahun"
                  />
                </div>
                <div class="col-4">
                  <label for="berat" class="form-label">Berat</label>
                  <input
                    id="berat"
                    v-model="berat"
                    type="number"
                    step="any"
                    min="0"
                    class="form-control"
                    name="berat"
                    placeholder="kg"
                  />
                </div>
                <div class="col-4">
                  <label for="tinggi" class="form-label">Tinggi</label>
                  <input
                    id="tinggi"
                    v-model="tinggi"
                    type="number"
                    step="any"
                    min="0"
                    class="form-control"
                    name="tinggi"
                    placeholder="cm"
                  />
                </div>
              </div>

              <div class="mb-3">
                <label for="activity" class="form-label">Tingkat Aktivitas</label>
                <select
                  id="activity"
                  v-model="activityKey"
                  class="form-select"
                  name="activity"
                >
                  <option v-for="a in activities" :key="a.key" :value="a.key">
                    {{ a.label }}
                  </option>
                </select>
                <div class="form-text">{{ activityAktif.desc }}</div>
              </div>

              <div class="mb-4">
                <label for="formula" class="form-label">Rumus</label>
                <select id="formula" v-model="formulaKey" class="form-select" name="formula">
                  <option v-for="f in formulas" :key="f.key" :value="f.key">
                    {{ f.label }}
                  </option>
                </select>
              </div>

              <div class="d-grid mb-4">
                <button type="submit" class="btn btn-accent">Hitung</button>
              </div>

              <div class="mb-4">
                <label class="form-label">Hasil</label>
                <ul class="list-group">
                  <li class="list-group-item d-flex justify-content-between">
                    <span>BMR (kalori saat istirahat)</span>
                    <span class="fw-bold">{{ hasil ? formatKalori(hasil.bmr) : '-' }}</span>
                  </li>
                  <li
                    class="list-group-item d-flex justify-content-between"
                    style="background-color: var(--bg-surface);"
                  >
                    <span>TDEE (kalori harian total)</span>
                    <span class="fw-bold">{{ hasil ? formatKalori(hasil.tdee) : '-' }}</span>
                  </li>
                </ul>
                <div v-if="hasil" class="form-text">
                  TDEE = BMR × {{ hasil.faktor }} (faktor aktivitas)
                </div>
                <div class="form-text">
                  Ini hanya perkiraan. Kebutuhan kalori tiap orang berbeda, dan hasil ini
                  bukan pengganti saran dokter atau ahli gizi.
                </div>
              </div>

              <div class="d-grid">
                <button
                  type="button"
                  class="btn btn-soft-secondary"
                  @click="resetForm"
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