<script setup>
import { ref, reactive } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const MS_PER_DAY = 1000 * 60 * 60 * 24

function formatTodayISO() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function toUTCDateOnly(dateStr) {
  const parts = String(dateStr || '').split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null
  return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]))
}

const activeMode = ref('diff') // 'diff' | 'age'

const diffForm = reactive({
  startDate: formatTodayISO(),
  endDate: formatTodayISO()
})

const ageForm = reactive({
  birthDate: '',
  referenceDate: formatTodayISO()
})

const diffResult = ref(null)
const ageResult = ref(null)

function switchMode(mode) {
  activeMode.value = mode
}

function calculateDateDiff() {
  if (!diffForm.startDate || !diffForm.endDate) {
    showAlert(
      'Tanggal Belum Lengkap',
      'Pilih Tanggal Awal dan Tanggal Akhir terlebih dahulu.',
      'warning'
    )
    return
  }

  const startDate = toUTCDateOnly(diffForm.startDate)
  const endDate = toUTCDateOnly(diffForm.endDate)
  if (!startDate || !endDate) return

  const diffDays = Math.round((endDate - startDate) / MS_PER_DAY)
  const absDays = Math.abs(diffDays)
  const weeks = Math.floor(absDays / 7)
  const remDays = absDays % 7

  const directionLabel =
    diffDays > 0
      ? `${absDays.toLocaleString('id-ID')} hari ke depan`
      : diffDays < 0
        ? `${absDays.toLocaleString('id-ID')} hari yang lalu`
        : '0 hari (tanggal sama)'

  const detailLabel =
    absDays > 0
      ? `Setara ${weeks.toLocaleString('id-ID')} minggu ${remDays} hari`
      : 'Kedua tanggal berada pada hari yang sama.'

  diffResult.value = {
    directionLabel,
    detailLabel
  }
}

function calculateAge() {
  if (!ageForm.birthDate || !ageForm.referenceDate) {
    showAlert(
      'Tanggal Belum Lengkap',
      'Pilih Tanggal Lahir dan tanggal acuan perhitungan terlebih dahulu.',
      'warning'
    )
    return
  }

  const birth = toUTCDateOnly(ageForm.birthDate)
  const refDate = toUTCDateOnly(ageForm.referenceDate)
  if (!birth || !refDate) return

  if (birth > refDate) {
    showAlert(
      'Tanggal Lahir Tidak Valid',
      'Tanggal lahir tidak boleh melebihi tanggal acuan perhitungan.',
      'danger'
    )
    return
  }

  let years = refDate.getUTCFullYear() - birth.getUTCFullYear()
  let months = refDate.getUTCMonth() - birth.getUTCMonth()
  let days = refDate.getUTCDate() - birth.getUTCDate()

  if (days < 0) {
    months -= 1
    const prevMonthLastDay = new Date(
      Date.UTC(refDate.getUTCFullYear(), refDate.getUTCMonth(), 0)
    ).getUTCDate()
    days += prevMonthLastDay
  }

  if (months < 0) {
    years -= 1
    months += 12
  }

  const nextBdayYear = refDate.getUTCFullYear()
  const bMonth = birth.getUTCMonth()
  const bDay = birth.getUTCDate()

  const getBirthdayInYear = (yr) => {
    const lastDayOfMonth = new Date(Date.UTC(yr, bMonth + 1, 0)).getUTCDate()
    return new Date(Date.UTC(yr, bMonth, Math.min(bDay, lastDayOfMonth)))
  }

  let nextBday = getBirthdayInYear(nextBdayYear)
  if (nextBday < refDate) {
    nextBday = getBirthdayInYear(nextBdayYear + 1)
  }

  const daysUntilBday = Math.round((nextBday - refDate) / MS_PER_DAY)
  const nextBdayText =
    daysUntilBday === 0
      ? 'Selamat ulang tahun pada tanggal acuan ini!'
      : `${daysUntilBday.toLocaleString('id-ID')} hari lagi menuju ulang tahun berikutnya.`

  ageResult.value = {
    mainOutput: `${years} Tahun, ${months} Bulan, ${days} Hari`,
    nextBdayText
  }
}

function resetDiffForm() {
  const today = formatTodayISO()
  diffForm.startDate = today
  diffForm.endDate = today
  diffResult.value = null
}

function resetAgeForm() {
  ageForm.birthDate = ''
  ageForm.referenceDate = formatTodayISO()
  ageResult.value = null
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-calendar-days"></i> Utilitas Waktu
        </div>
        <h1 class="h2 hero-title">Kalkulator Tanggal &amp; Usia</h1>
        <p class="text-muted mb-0">
          Hitung selisih hari antar tanggal maupun usia detail dalam tahun, bulan, dan hari.
        </p>
      </div>

      <div class="row justify-content-center">
        <div class="col-12 col-xl-10">
          <div class="tool-box">
            <div class="row g-4 align-items-stretch">
              <!-- KOLOM KIRI: Mode Tab & Form -->
              <div class="col-lg-6">
                <div class="btn-group w-100 mb-4" role="group" aria-label="Mode kalkulator tanggal">
                  <button
                    type="button"
                    :class="activeMode === 'diff' ? 'btn btn-accent active' : 'btn btn-soft-secondary'"
                    @click="switchMode('diff')"
                  >
                    Selisih Tanggal
                  </button>
                  <button
                    type="button"
                    :class="activeMode === 'age' ? 'btn btn-accent active' : 'btn btn-soft-secondary'"
                    @click="switchMode('age')"
                  >
                    Hitung Usia
                  </button>
                </div>

                <!-- Mode 1: Selisih Tanggal -->
                <form v-if="activeMode === 'diff'" @submit.prevent="calculateDateDiff">
                  <div class="mb-3">
                    <label for="startDate" class="form-label">Tanggal Awal</label>
                    <input
                      id="startDate"
                      v-model="diffForm.startDate"
                      type="date"
                      class="form-control"
                      required
                    />
                  </div>
                  <div class="mb-4">
                    <label for="endDate" class="form-label">Tanggal Akhir / Target</label>
                    <input
                      id="endDate"
                      v-model="diffForm.endDate"
                      type="date"
                      class="form-control"
                      required
                    />
                  </div>

                  <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-accent flex-grow-1">
                      <i class="fas fa-calculator me-1"></i> Hitung Selisih
                    </button>
                    <button
                      type="button"
                      class="btn btn-soft-secondary"
                      @click="resetDiffForm"
                    >
                      <i class="fas fa-rotate-left"></i> Reset
                    </button>
                  </div>
                </form>

                <!-- Mode 2: Hitung Usia -->
                <form v-else @submit.prevent="calculateAge">
                  <div class="mb-3">
                    <label for="birthDate" class="form-label">Tanggal Lahir</label>
                    <input
                      id="birthDate"
                      v-model="ageForm.birthDate"
                      type="date"
                      class="form-control"
                      required
                    />
                  </div>
                  <div class="mb-4">
                    <label for="referenceDate" class="form-label">Hitung Hingga Tanggal</label>
                    <input
                      id="referenceDate"
                      v-model="ageForm.referenceDate"
                      type="date"
                      class="form-control"
                      required
                    />
                  </div>

                  <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-accent flex-grow-1">
                      <i class="fas fa-cake-candles me-1"></i> Hitung Usia
                    </button>
                    <button
                      type="button"
                      class="btn btn-soft-secondary"
                      @click="resetAgeForm"
                    >
                      <i class="fas fa-rotate-left"></i> Reset
                    </button>
                  </div>
                </form>
              </div>

              <!-- KOLOM KANAN: Panel Hasil -->
              <div class="col-lg-6 result-column-divider d-flex flex-column justify-content-center">
                <!-- Hasil Mode 1: Selisih Tanggal -->
                <div v-if="activeMode === 'diff' && diffResult" class="result-panel">
                  <div class="small text-muted mb-1">Selisih Waktu</div>
                  <div class="h5 fw-bold mb-1" style="color: var(--accent-hover);">
                    {{ diffResult.directionLabel }}
                  </div>
                  <div class="small text-muted">{{ diffResult.detailLabel }}</div>
                </div>

                <!-- Hasil Mode 2: Hitung Usia -->
                <div v-else-if="activeMode === 'age' && ageResult" class="result-panel">
                  <div class="small text-muted mb-1">Usia Saat Ini</div>
                  <div class="h5 fw-bold mb-1" style="color: var(--accent-hover);">
                    {{ ageResult.mainOutput }}
                  </div>
                  <div class="small text-muted">{{ ageResult.nextBdayText }}</div>
                </div>

                <!-- Placeholder sebelum hasil muncul -->
                <div v-else class="text-center text-muted py-4">
                  <i class="fas fa-calendar-check fa-2x mb-2 opacity-50"></i>
                  <p class="small mb-0">
                    Pilih tanggal pada form di samping, lalu klik tombol hitung untuk melihat hasilnya di sini.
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
