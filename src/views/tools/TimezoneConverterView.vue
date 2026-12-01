<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const zoneOptions = [
  { value: 'Asia/Jakarta', label: 'WIB — Jakarta / Jawa / Sumatra (UTC+7)' },
  { value: 'Asia/Makassar', label: 'WITA — Makassar / Bali / Kalimantan (UTC+8)' },
  { value: 'Asia/Jayapura', label: 'WIT — Jayapura / Papua (UTC+9)' },
  { value: 'Asia/Singapore', label: 'Singapura / Kuala Lumpur — SGT/MYT (UTC+8)' },
  { value: 'Asia/Tokyo', label: 'Tokyo — JST (UTC+9)' },
  { value: 'UTC', label: 'UTC — Coordinated Universal Time (UTC+0)' },
  { value: 'Europe/London', label: 'London — GMT/BST' },
  { value: 'America/New_York', label: 'New York — EST/EDT' }
]

const ZONE_LABELS = {
  'Asia/Jakarta': 'WIB (Jakarta)',
  'Asia/Makassar': 'WITA (Makassar / Bali)',
  'Asia/Jayapura': 'WIT (Jayapura)',
  'Asia/Singapore': 'Singapura / KL (SGT/MYT)',
  'Asia/Tokyo': 'Tokyo (JST)',
  'UTC': 'UTC',
  'Europe/London': 'London',
  'America/New_York': 'New York'
}

const form = reactive({
  sourceZone: 'Asia/Jakarta',
  date: '',
  time: '',
  targetZone: 'Asia/Makassar'
})

const result = ref(null)

function getZoneOffsetMinutes(timeZone, dateObj) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(dateObj)

  const map = {}
  parts.forEach((p) => {
    if (p.type !== 'literal') map[p.type] = parseInt(p.value, 10)
  })

  const hour = map.hour === 24 ? 0 : map.hour
  const asUtcMs = Date.UTC(map.year, map.month - 1, map.day, hour, map.minute, map.second)
  const realUtcMs = Date.UTC(
    dateObj.getUTCFullYear(),
    dateObj.getUTCMonth(),
    dateObj.getUTCDate(),
    dateObj.getUTCHours(),
    dateObj.getUTCMinutes(),
    dateObj.getUTCSeconds()
  )

  return Math.round((asUtcMs - realUtcMs) / 60000)
}

function parseLocalDateTimeInZone(dateStr, timeStr, timeZone) {
  const [year, month, day] = dateStr.split('-').map(Number)
  const [hour, minute] = timeStr.split(':').map(Number)

  const initialUtc = new Date(Date.UTC(year, month - 1, day, hour, minute, 0))
  const offsetMin = getZoneOffsetMinutes(timeZone, initialUtc)

  const correctedUtc = new Date(initialUtc.getTime() - offsetMin * 60000)
  const secondOffsetMin = getZoneOffsetMinutes(timeZone, correctedUtc)

  if (secondOffsetMin !== offsetMin) {
    return new Date(initialUtc.getTime() - secondOffsetMin * 60000)
  }
  return correctedUtc
}

function formatTimeInZone(dateObj, timeZone) {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
    .format(dateObj)
    .replace('.', ':')
}

function formatDateInZone(dateObj, timeZone) {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(dateObj)
}

function formatShortZoneTime(dateObj, timeZone) {
  const time = formatTimeInZone(dateObj, timeZone)
  const dayMonth = new Intl.DateTimeFormat('id-ID', {
    timeZone,
    day: 'numeric',
    month: 'short'
  }).format(dateObj)
  return `${time} (${dayMonth})`
}

function fillCurrentDateTime() {
  const now = new Date()
  const sourceZone = form.sourceZone || 'Asia/Jakarta'

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: sourceZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(now)

  const map = {}
  parts.forEach((p) => {
    if (p.type !== 'literal') map[p.type] = p.value
  })

  const hr = map.hour === '24' ? '00' : map.hour
  form.date = `${map.year}-${map.month}-${map.day}`
  form.time = `${hr}:${map.minute}`
}

function convertTimeZone() {
  const { sourceZone, targetZone, date: dateStr, time: timeStr } = form

  if (!dateStr || !timeStr) {
    showAlert(
      'Data Belum Lengkap',
      'Pilih tanggal dan jam terlebih dahulu sebelum melakukan konversi.',
      'warning'
    )
    return
  }

  const utcDate = parseLocalDateTimeInZone(dateStr, timeStr, sourceZone)
  if (Number.isNaN(utcDate.getTime())) {
    showAlert(
      'Format Tidak Valid',
      'Periksa kembali tanggal dan jam yang dimasukkan.',
      'warning'
    )
    return
  }

  const sourceOffset = getZoneOffsetMinutes(sourceZone, utcDate)
  const targetOffset = getZoneOffsetMinutes(targetZone, utcDate)
  const diffHours = (targetOffset - sourceOffset) / 60

  let diffText = 'Selisih waktu: 0 jam (sama persis)'
  if (diffHours > 0) {
    diffText = `Lebih cepat ${diffHours} jam dibanding ${ZONE_LABELS[sourceZone] || sourceZone}`
  } else if (diffHours < 0) {
    diffText = `Lebih lambat ${Math.abs(diffHours)} jam dibanding ${ZONE_LABELS[sourceZone] || sourceZone}`
  }

  result.value = {
    targetLabel: `Waktu di ${ZONE_LABELS[targetZone] || targetZone}`,
    convertedTime: formatTimeInZone(utcDate, targetZone),
    convertedDate: formatDateInZone(utcDate, targetZone),
    diffNote: diffText,
    compare: {
      wib: formatShortZoneTime(utcDate, 'Asia/Jakarta'),
      wita: formatShortZoneTime(utcDate, 'Asia/Makassar'),
      wit: formatShortZoneTime(utcDate, 'Asia/Jayapura'),
      utc: formatShortZoneTime(utcDate, 'UTC')
    }
  }
}

function swapZones() {
  const temp = form.sourceZone
  form.sourceZone = form.targetZone
  form.targetZone = temp
}

function resetTzForm() {
  form.sourceZone = 'Asia/Jakarta'
  form.targetZone = 'Asia/Makassar'
  fillCurrentDateTime()
  result.value = null
}

onMounted(() => {
  fillCurrentDateTime()
})
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-clock"></i> Konversi Waktu
        </div>
        <h1 class="h2 hero-title">Konverter Zona Waktu</h1>
        <p class="text-muted mb-0">
          Konversi tanggal dan jam antar zona waktu Indonesia (WIB, WITA, WIT) serta zona waktu dunia.
        </p>
      </div>

      <div class="row g-4 justify-content-center align-items-stretch">
        <!-- Kolom Kiri: Form Input -->
        <div class="col-lg-6">
          <div class="tool-box h-100 d-flex flex-column justify-content-between">
            <form novalidate @submit.prevent="convertTimeZone">
              <div class="mb-3">
                <label for="tzSourceZone" class="form-label">Zona Waktu Asal</label>
                <select id="tzSourceZone" v-model="form.sourceZone" class="form-select">
                  <option
                    v-for="zone in zoneOptions"
                    :key="zone.value"
                    :value="zone.value"
                  >
                    {{ zone.label }}
                  </option>
                </select>
              </div>

              <div class="row g-3 mb-3">
                <div class="col-sm-6">
                  <label for="tzDateInput" class="form-label">Tanggal</label>
                  <input
                    id="tzDateInput"
                    v-model="form.date"
                    type="date"
                    class="form-control"
                    required
                  />
                </div>
                <div class="col-sm-6">
                  <label for="tzTimeInput" class="form-label">Jam</label>
                  <input
                    id="tzTimeInput"
                    v-model="form.time"
                    type="time"
                    class="form-control"
                    required
                  />
                </div>
              </div>

              <div class="mb-4">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <label for="tzTargetZone" class="form-label mb-0">Zona Waktu Tujuan</label>
                  <button
                    type="button"
                    class="btn btn-link btn-sm p-0 text-decoration-none text-success"
                    @click="swapZones"
                  >
                    <i class="fas fa-right-left me-1"></i> Tukar Zona
                  </button>
                </div>
                <select id="tzTargetZone" v-model="form.targetZone" class="form-select">
                  <option
                    v-for="zone in zoneOptions"
                    :key="zone.value"
                    :value="zone.value"
                  >
                    {{ zone.label }}
                  </option>
                </select>
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-accent flex-grow-1">
                  <i class="fas fa-arrow-right-arrow-left me-1"></i> Konversi Waktu
                </button>
                <button
                  type="button"
                  class="btn btn-soft-secondary"
                  data-tooltip="Isi Waktu Saat Ini"
                  @click="fillCurrentDateTime"
                >
                  <i class="fas fa-wand-magic-sparkles"></i> Sekarang
                </button>
                <button
                  type="button"
                  class="btn btn-soft-secondary"
                  @click="resetTzForm"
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
            <!-- Placeholder Sebelum Dikonversi -->
            <div v-if="!result" class="text-center py-4 text-muted">
              <div class="mb-2" style="color: var(--accent-color, #10b981);">
                <i class="fas fa-globe fa-2x"></i>
              </div>
              <div class="fw-semibold text-dark mb-1">Hasil Konversi Belum Ditampilkan</div>
              <p class="small mb-0">
                Pilih zona waktu asal, tanggal, jam, dan zona tujuan lalu klik <strong>Konversi Waktu</strong>.
              </p>
            </div>

            <!-- Hasil Setelah Dikonversi -->
            <div v-else class="result-panel w-100">
              <div class="text-center pb-3 mb-3 border-bottom">
                <div class="small text-muted mb-1">{{ result.targetLabel }}</div>
                <div class="h3 fw-bold text-success mb-1">{{ result.convertedTime }}</div>
                <div class="small text-dark fw-medium">{{ result.convertedDate }}</div>
                <div class="small text-muted mt-1">{{ result.diffNote }}</div>
              </div>

              <!-- Ringkasan Cepat Indonesia & Populer -->
              <div class="p-3 rounded-3 bg-white border">
                <div class="small fw-semibold mb-2">Perbandingan Zona Waktu Sekitarnya</div>
                <div class="d-flex justify-content-between small text-muted py-1 border-bottom">
                  <span>WIB (Jakarta)</span>
                  <strong class="text-dark">{{ result.compare.wib }}</strong>
                </div>
                <div class="d-flex justify-content-between small text-muted py-1 border-bottom">
                  <span>WITA (Makassar / Bali)</span>
                  <strong class="text-dark">{{ result.compare.wita }}</strong>
                </div>
                <div class="d-flex justify-content-between small text-muted py-1 border-bottom">
                  <span>WIT (Jayapura)</span>
                  <strong class="text-dark">{{ result.compare.wit }}</strong>
                </div>
                <div class="d-flex justify-content-between small text-muted pt-1">
                  <span>UTC</span>
                  <strong class="text-dark">{{ result.compare.utc }}</strong>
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