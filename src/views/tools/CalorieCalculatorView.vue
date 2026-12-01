<script setup>
import { ref, reactive, computed } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const selectedGender = ref('male')
const activity = ref(1.375)
const result = ref(null)

const form = reactive({
  age: '',
  weight: '',
  height: ''
})

const activityOptions = [
  { value: 1.2, label: 'Jarang olahraga (kerja duduk / minim gerak)' },
  { value: 1.375, label: 'Aktivitas ringan (olahraga 1–3 hari/minggu)' },
  { value: 1.55, label: 'Aktivitas sedang (olahraga 3–5 hari/minggu)' },
  { value: 1.725, label: 'Aktivitas berat (olahraga 6–7 hari/minggu)' },
  { value: 1.9, label: 'Sangat aktif (latihan fisik berat / pekerjaan fisik)' }
]

function formatNumber(num) {
  return Math.round(num).toLocaleString('id-ID')
}

function setGender(gender) {
  selectedGender.value = gender
}

function calculateCalories() {
  const age = parseFloat(form.age)
  const weight = parseFloat(form.weight)
  const height = parseFloat(form.height)
  const act = parseFloat(activity.value) || 1.375

  if (Number.isNaN(age) || age < 10 || age > 100) {
    showAlert(
      'Input Tidak Valid',
      'Masukkan usia yang valid antara 10 hingga 100 tahun.',
      'warning'
    )
    return
  }

  if (Number.isNaN(weight) || weight < 20 || weight > 300) {
    showAlert(
      'Input Tidak Valid',
      'Masukkan berat badan yang valid antara 20 hingga 300 kg.',
      'warning'
    )
    return
  }

  if (Number.isNaN(height) || height < 100 || height > 250) {
    showAlert(
      'Input Tidak Valid',
      'Masukkan tinggi badan yang valid antara 100 hingga 250 cm.',
      'warning'
    )
    return
  }

  // Rumus Mifflin-St Jeor
  const base = 10 * weight + 6.25 * height - 5 * age
  const bmr = selectedGender.value === 'male' ? base + 5 : base - 161
  const tdee = bmr * act

  // Target kalori (batas aman minimal 1200 kkal)
  const cutCalories = Math.max(1200, tdee - 500)
  const bulkCalories = tdee + 300

  // Estimasi makronutrien (Karbohidrat 4 kkal/g, Protein 4 kkal/g, Lemak 9 kkal/g)
  const carbGrams = (tdee * 0.5) / 4
  const proteinGrams = (tdee * 0.2) / 4
  const fatGrams = (tdee * 0.3) / 9

  result.value = {
    tdee: `${formatNumber(tdee)} kkal / hari`,
    bmr: `${formatNumber(bmr)} kkal / hari`,
    cut: `${formatNumber(cutCalories)} kkal`,
    maintain: `${formatNumber(tdee)} kkal`,
    bulk: `${formatNumber(bulkCalories)} kkal`,
    carb: `${formatNumber(carbGrams)} gram`,
    protein: `${formatNumber(proteinGrams)} gram`,
    fat: `${formatNumber(fatGrams)} gram`
  }
}

function resetCalorieForm() {
  form.age = ''
  form.weight = ''
  form.height = ''
  activity.value = 1.375
  selectedGender.value = 'male'
  result.value = null
}

const maleBtnClass = computed(() =>
  selectedGender.value === 'male'
    ? 'btn btn-accent flex-fill active'
    : 'btn btn-soft-secondary flex-fill'
)

const femaleBtnClass = computed(() =>
  selectedGender.value === 'female'
    ? 'btn btn-accent flex-fill active'
    : 'btn btn-soft-secondary flex-fill'
)
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-fire-flame-curved"></i> Kesehatan &amp; Nutrisi
        </div>
        <h1 class="h2 hero-title">Kalkulator Kalori Harian</h1>
        <p class="text-muted mb-0">
          Hitung estimasi kebutuhan kalori harian (BMR &amp; TDEE) sesuai profil tubuh dan tingkat aktivitas.
        </p>
      </div>

      <div class="row justify-content-center">
        <div class="col-12 col-xl-10">
          <div class="tool-box">
            <div class="row g-4 align-items-stretch">
              <!-- KOLOM KIRI: Form Input -->
              <div class="col-lg-6">
                <form novalidate @submit.prevent="calculateCalories">
                  <div class="mb-3">
                    <label class="form-label">Jenis Kelamin</label>
                    <div class="d-flex gap-2" role="group" aria-label="Pilih jenis kelamin">
                      <button
                        type="button"
                        :class="maleBtnClass"
                        @click="setGender('male')"
                      >
                        <i class="fas fa-mars me-1"></i> Laki-laki
                      </button>
                      <button
                        type="button"
                        :class="femaleBtnClass"
                        @click="setGender('female')"
                      >
                        <i class="fas fa-venus me-1"></i> Perempuan
                      </button>
                    </div>
                  </div>

                  <div class="row g-3 mb-3">
                    <div class="col-sm-4">
                      <label for="calAge" class="form-label">Usia (tahun)</label>
                      <input
                        id="calAge"
                        v-model="form.age"
                        type="number"
                        class="form-control"
                        min="10"
                        max="100"
                        placeholder="22"
                        required
                      />
                    </div>
                    <div class="col-sm-4">
                      <label for="calWeight" class="form-label">Berat (kg)</label>
                      <input
                        id="calWeight"
                        v-model="form.weight"
                        type="number"
                        class="form-control"
                        min="20"
                        max="300"
                        step="0.1"
                        placeholder="60"
                        required
                      />
                    </div>
                    <div class="col-sm-4">
                      <label for="calHeight" class="form-label">Tinggi (cm)</label>
                      <input
                        id="calHeight"
                        v-model="form.height"
                        type="number"
                        class="form-control"
                        min="100"
                        max="250"
                        step="0.1"
                        placeholder="170"
                        required
                      />
                    </div>
                  </div>

                  <div class="mb-4">
                    <label for="calActivity" class="form-label">Tingkat Aktivitas Fisik</label>
                    <select id="calActivity" v-model="activity" class="form-select">
                      <option
                        v-for="opt in activityOptions"
                        :key="opt.value"
                        :value="opt.value"
                      >
                        {{ opt.label }}
                      </option>
                    </select>
                  </div>

                  <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-accent flex-grow-1">
                      <i class="fas fa-calculator me-1"></i> Hitung Kalori
                    </button>
                    <button
                      type="button"
                      class="btn btn-soft-secondary"
                      @click="resetCalorieForm"
                    >
                      <i class="fas fa-rotate-left"></i> Reset
                    </button>
                  </div>
                </form>
              </div>

              <!-- KOLOM KANAN: Panel Hasil -->
              <div class="col-lg-6 result-column-divider d-flex flex-column justify-content-center">
                <div v-if="!result" class="text-center text-muted py-4">
                  <i class="fas fa-chart-pie fa-2x mb-2 opacity-50"></i>
                  <p class="small mb-0">
                    Isi data profil tubuh di samping, lalu klik <strong>Hitung Kalori</strong> untuk melihat hasil analisis di sini.
                  </p>
                </div>

                <div v-else class="result-panel">
                  <div class="text-center pb-3 mb-3 border-bottom">
                    <div class="small text-muted mb-1">Kebutuhan Kalori Harian (TDEE)</div>
                    <div class="h3 fw-bold text-success mb-1">{{ result.tdee }}</div>
                    <div class="small text-muted">
                      Metabolisme Basal (BMR): <strong>{{ result.bmr }}</strong>
                    </div>
                  </div>

                  <div class="row g-2 text-center mb-3">
                    <div class="col-4">
                      <div class="p-2 rounded-3 bg-white border h-100">
                        <div class="small text-muted">Turun Berat</div>
                        <div class="fw-bold text-dark">{{ result.cut }}</div>
                        <div class="text-muted" style="font-size: 0.72rem;">-500 kkal</div>
                      </div>
                    </div>
                    <div class="col-4">
                      <div class="p-2 rounded-3 bg-white border border-success h-100">
                        <div class="small text-success fw-semibold">Jaga Berat</div>
                        <div class="fw-bold text-dark">{{ result.maintain }}</div>
                        <div class="text-muted" style="font-size: 0.72rem;">TDEE</div>
                      </div>
                    </div>
                    <div class="col-4">
                      <div class="p-2 rounded-3 bg-white border h-100">
                        <div class="small text-muted">Naik Berat</div>
                        <div class="fw-bold text-dark">{{ result.bulk }}</div>
                        <div class="text-muted" style="font-size: 0.72rem;">+300 kkal</div>
                      </div>
                    </div>
                  </div>

                  <div class="p-3 rounded-3 bg-white border">
                    <div class="small fw-semibold mb-2">
                      Estimasi Makronutrien Harian (Pola Seimbang 50/20/30)
                    </div>
                    <div class="d-flex justify-content-between small text-muted mb-1">
                      <span>Karbohidrat (50%)</span>
                      <strong class="text-dark">{{ result.carb }}</strong>
                    </div>
                    <div class="d-flex justify-content-between small text-muted mb-1">
                      <span>Protein (20%)</span>
                      <strong class="text-dark">{{ result.protein }}</strong>
                    </div>
                    <div class="d-flex justify-content-between small text-muted">
                      <span>Lemak (30%)</span>
                      <strong class="text-dark">{{ result.fat }}</strong>
                    </div>
                  </div>

                  <p class="text-muted mt-3 mb-0" style="font-size: 0.78rem;">
                    *Perhitungan menggunakan rumus Mifflin-St Jeor sebagai estimasi umum, bukan pengganti saran medis atau ahli gizi.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ToolRecommendations />
    </div>
  </main>
</template>

<style scoped>
@media (min-width: 992px) {
  .result-column-divider {
    border-left: 1px solid rgba(0, 0, 0, 0.08);
    padding-left: 1.75rem;
  }
}
</style>