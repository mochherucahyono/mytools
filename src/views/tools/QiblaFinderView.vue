<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

// ---------- Data ----------

// Koordinat Ka'bah (Masjidil Haram, Makkah)
const KAABA = { lat: 21.4225, lon: 39.8262 }
const RADIUS_BUMI_KM = 6371

const modes = [
  { key: 'gps', label: 'Lokasi saya', icon: 'fas fa-location-crosshairs' },
  { key: 'kota', label: 'Pilih kota', icon: 'fas fa-city' },
  { key: 'manual', label: 'Koordinat', icon: 'fas fa-pen' }
]

// Ibu kota provinsi. Koordinat pusat kota (perkiraan, cukup untuk arah kiblat).
// [kota, provinsi, lintang, bujur]
const DAFTAR_KOTA = [
  ['Banda Aceh', 'Aceh', 5.5483, 95.3238],
  ['Medan', 'Sumatera Utara', 3.5952, 98.6722],
  ['Padang', 'Sumatera Barat', -0.9471, 100.4172],
  ['Pekanbaru', 'Riau', 0.5071, 101.4478],
  ['Tanjungpinang', 'Kepulauan Riau', 0.9188, 104.4466],
  ['Jambi', 'Jambi', -1.6101, 103.6131],
  ['Palembang', 'Sumatera Selatan', -2.9761, 104.7754],
  ['Pangkalpinang', 'Kep. Bangka Belitung', -2.1316, 106.1169],
  ['Bengkulu', 'Bengkulu', -3.8004, 102.2655],
  ['Bandar Lampung', 'Lampung', -5.4294, 105.261],
  ['Serang', 'Banten', -6.1201, 106.1503],
  ['Jakarta', 'DKI Jakarta', -6.2088, 106.8456],
  ['Bandung', 'Jawa Barat', -6.9175, 107.6191],
  ['Semarang', 'Jawa Tengah', -6.9667, 110.4167],
  ['Yogyakarta', 'DI Yogyakarta', -7.7956, 110.3695],
  ['Surabaya', 'Jawa Timur', -7.2575, 112.7521],
  ['Denpasar', 'Bali', -8.6705, 115.2126],
  ['Mataram', 'Nusa Tenggara Barat', -8.5833, 116.1167],
  ['Kupang', 'Nusa Tenggara Timur', -10.1772, 123.607],
  ['Pontianak', 'Kalimantan Barat', -0.0263, 109.3425],
  ['Palangka Raya', 'Kalimantan Tengah', -2.2161, 113.9135],
  ['Banjarmasin', 'Kalimantan Selatan', -3.3194, 114.5908],
  ['Samarinda', 'Kalimantan Timur', -0.5022, 117.1536],
  ['Tanjung Selor', 'Kalimantan Utara', 2.8374, 117.3666],
  ['Manado', 'Sulawesi Utara', 1.4748, 124.8421],
  ['Gorontalo', 'Gorontalo', 0.5435, 123.0568],
  ['Palu', 'Sulawesi Tengah', -0.8917, 119.8707],
  ['Mamuju', 'Sulawesi Barat', -2.6748, 118.8883],
  ['Makassar', 'Sulawesi Selatan', -5.1477, 119.4327],
  ['Kendari', 'Sulawesi Tenggara', -3.9985, 122.5129],
  ['Ambon', 'Maluku', -3.6954, 128.1814],
  ['Sofifi', 'Maluku Utara', 0.7317, 127.5647],
  ['Jayapura', 'Papua', -2.5337, 140.7181],
  ['Manokwari', 'Papua Barat', -0.8615, 134.062],
  ['Sorong', 'Papua Barat Daya', -0.8762, 131.2558],
  ['Merauke', 'Papua Selatan', -8.4932, 140.4018],
  ['Nabire', 'Papua Tengah', -3.3667, 135.4833],
  ['Wamena', 'Papua Pegunungan', -4.0961, 138.9404]
]
  .map(([nama, provinsi, lat, lon]) => ({ key: nama, nama, provinsi, lat, lon }))
  .sort((a, b) => a.nama.localeCompare(b.nama, 'id'))

const ARAH_MATA_ANGIN = [
  'Utara', 'Timur Laut', 'Timur', 'Tenggara',
  'Selatan', 'Barat Daya', 'Barat', 'Barat Laut'
]

const TANDA_DIAL = Array.from({ length: 12 }, (_, i) => i * 30)

// ---------- State ----------

const modeKey = ref('kota')
const kotaKey = ref('Jakarta')
const lintangInput = ref('')
const bujurInput = ref('')

const gpsLokasi = ref(null) // { lat, lon, akurasi }
const gpsMemuat = ref(false)

const kompasAktif = ref(false)
const heading = ref(null) // derajat dari utara, searah jarum jam
let timerKompas = null

const kompasDidukung = typeof window !== 'undefined' && 'DeviceOrientationEvent' in window

// ---------- Pembantu ----------

function toRad(derajat) {
  return (derajat * Math.PI) / 180
}
function toDeg(radian) {
  return (radian * 180) / Math.PI
}

function fmt(n, desimal = 1) {
  return n.toLocaleString('id-ID', {
    minimumFractionDigits: desimal,
    maximumFractionDigits: desimal
  })
}

function btnClass(aktif) {
  return aktif ? 'btn btn-accent flex-fill active' : 'btn btn-soft-secondary flex-fill'
}

// Arah awal (bearing) lingkaran besar dari titik pengguna ke Ka'bah,
// dan jarak lingkaran besar (haversine).
function hitungKiblat(lat, lon) {
  const p1 = toRad(lat)
  const p2 = toRad(KAABA.lat)
  const dLon = toRad(KAABA.lon - lon)

  const y = Math.sin(dLon) * Math.cos(p2)
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dLon)
  const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360

  const dLat = p2 - p1
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dLon / 2) ** 2
  const jarak = 2 * RADIUS_BUMI_KM * Math.asin(Math.min(1, Math.sqrt(a)))

  return { bearing, jarak }
}

function arahMataAngin(bearing) {
  return ARAH_MATA_ANGIN[Math.round(bearing / 45) % 8]
}

function selisihSudut(target, saatIni) {
  // Hasil -180..180 (positif = putar ke kanan / searah jarum jam)
  return ((target - saatIni + 540) % 360) - 180
}

// ---------- Lokasi aktif ----------

const lokasiKota = computed(() => DAFTAR_KOTA.find((k) => k.key === kotaKey.value))

const manualLokasi = computed(() => {
  const lat = parseFloat(lintangInput.value)
  const lon = parseFloat(bujurInput.value)
  if (Number.isNaN(lat) || Number.isNaN(lon)) return null
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null
  return { lat, lon }
})

const errorManual = computed(() => {
  if (modeKey.value !== 'manual') return ''
  const adaIsi = lintangInput.value.trim() !== '' || bujurInput.value.trim() !== ''
  if (!adaIsi) return ''
  const lat = parseFloat(lintangInput.value)
  const lon = parseFloat(bujurInput.value)
  if (Number.isNaN(lat) || Number.isNaN(lon)) return 'Isi lintang dan bujur dengan angka yang valid.'
  if (lat < -90 || lat > 90) return 'Lintang harus antara -90 dan 90.'
  if (lon < -180 || lon > 180) return 'Bujur harus antara -180 dan 180.'
  return ''
})

const lokasi = computed(() => {
  if (modeKey.value === 'gps') return gpsLokasi.value
  if (modeKey.value === 'kota') return lokasiKota.value || null
  return manualLokasi.value
})

const keteranganLokasi = computed(() => {
  const l = lokasi.value
  if (!l) return ''
  if (modeKey.value === 'kota') return `${l.nama}, ${l.provinsi}`
  if (modeKey.value === 'gps' && l.akurasi) {
    return `Lokasi Anda (akurasi ±${Math.round(l.akurasi).toLocaleString('id-ID')} m)`
  }
  return 'Koordinat yang dimasukkan'
})

// ---------- Hasil ----------

const hasil = computed(() => {
  const l = lokasi.value
  if (!l) return null

  const { bearing, jarak } = hitungKiblat(l.lat, l.lon)
  if (jarak < 1) return { dekat: true, bearing: 0, jarak }

  let alternatif = ''
  if (bearing >= 270 && bearing <= 360) {
    alternatif = `${fmt(bearing - 270)}° dari Barat ke arah Utara`
  }

  return {
    dekat: false,
    bearing,
    bearingText: `${fmt(bearing)}°`,
    arah: arahMataAngin(bearing),
    alternatif,
    jarakText: `${Math.round(jarak).toLocaleString('id-ID')} km`,
    koordinat: `${fmt(l.lat, 4)}, ${fmt(l.lon, 4)}`
  }
})

// ---------- Kompas visual ----------

const putarDial = computed(() =>
  kompasAktif.value && heading.value !== null ? -heading.value : 0
)

const dialStyle = computed(() => ({
  transformOrigin: '110px 120px',
  transform: `rotate(${putarDial.value}deg)`
}))

const statusKompas = computed(() => {
  if (!kompasAktif.value) return null
  if (heading.value === null) return { teks: 'Menunggu data kompas...', kelas: 'text-muted' }
  if (!hasil.value || hasil.value.dekat) return null

  const selisih = selisihSudut(hasil.value.bearing, heading.value)
  if (Math.abs(selisih) <= 5) {
    return { teks: 'Anda sudah menghadap kiblat', kelas: 'text-success fw-bold' }
  }
  const arah = selisih > 0 ? 'kanan' : 'kiri'
  return { teks: `Putar ke ${arah} sekitar ${Math.round(Math.abs(selisih))}°`, kelas: 'fw-bold' }
})

function onOrientation(event) {
  let nilai = null
  if (typeof event.webkitCompassHeading === 'number') {
    nilai = event.webkitCompassHeading // iOS: sudah searah jarum jam dari utara
  } else if (event.absolute && typeof event.alpha === 'number') {
    nilai = (360 - event.alpha) % 360 // Android: alpha berlawanan arah jarum jam
  }
  if (nilai === null) return

  const dibulatkan = Math.round(nilai) % 360
  if (dibulatkan !== heading.value) heading.value = dibulatkan
}

function matikanKompas() {
  window.removeEventListener('deviceorientationabsolute', onOrientation, true)
  window.removeEventListener('deviceorientation', onOrientation, true)
  clearTimeout(timerKompas)
  timerKompas = null
  kompasAktif.value = false
  heading.value = null
}

async function toggleKompas() {
  if (kompasAktif.value) {
    matikanKompas()
    return
  }

  // iOS 13+ mewajibkan izin eksplisit dari aksi pengguna
  if (
    typeof DeviceOrientationEvent !== 'undefined' &&
    typeof DeviceOrientationEvent.requestPermission === 'function'
  ) {
    try {
      const izin = await DeviceOrientationEvent.requestPermission()
      if (izin !== 'granted') {
        showAlert('Izin Ditolak', 'Izin sensor gerak diperlukan untuk memakai kompas ponsel.', 'danger')
        return
      }
    } catch {
      showAlert('Gagal Meminta Izin', 'Kompas ponsel tidak dapat diaktifkan di browser ini.', 'danger')
      return
    }
  }

  window.addEventListener('deviceorientationabsolute', onOrientation, true)
  window.addEventListener('deviceorientation', onOrientation, true)
  kompasAktif.value = true

  timerKompas = setTimeout(() => {
    if (heading.value === null) {
      matikanKompas()
      showAlert(
        'Data Kompas Tidak Tersedia',
        'Perangkat ini tidak mengirim data kompas. Fitur ini umumnya hanya ada di ponsel dan memerlukan koneksi HTTPS.',
        'warning'
      )
    }
  }, 2500)
}

// ---------- Lokasi GPS ----------

function ambilLokasi() {
  if (!('geolocation' in navigator)) {
    showAlert(
      'Lokasi Tidak Didukung',
      'Browser ini tidak mendukung pencarian lokasi. Pilih kota atau masukkan koordinat.',
      'danger'
    )
    return
  }

  gpsMemuat.value = true
  navigator.geolocation.getCurrentPosition(
    (posisi) => {
      gpsLokasi.value = {
        lat: posisi.coords.latitude,
        lon: posisi.coords.longitude,
        akurasi: posisi.coords.accuracy
      }
      gpsMemuat.value = false
    },
    (galat) => {
      gpsMemuat.value = false
      const pesan = {
        1: 'Izin lokasi ditolak. Aktifkan izin lokasi untuk situs ini di pengaturan browser, atau pilih kota secara manual.',
        2: 'Lokasi tidak dapat ditentukan. Pastikan GPS aktif, atau pilih kota secara manual.',
        3: 'Pencarian lokasi memakan waktu terlalu lama. Coba lagi atau pilih kota secara manual.'
      }
      showAlert('Lokasi Gagal Didapat', pesan[galat.code] || 'Terjadi kesalahan saat mengambil lokasi.', 'danger')
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
  )
}

// ---------- Aksi lain ----------

function setMode(key) {
  modeKey.value = key
}

function resetForm() {
  modeKey.value = 'kota'
  kotaKey.value = 'Jakarta'
  lintangInput.value = ''
  bujurInput.value = ''
  gpsLokasi.value = null
  matikanKompas()
}

onUnmounted(matikanKompas)
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-compass"></i> Islami &amp; Budaya
        </div>
        <h1 class="h2 hero-title">Arah Kiblat</h1>
        <p class="text-muted mb-0">
          Cari arah kiblat dari lokasi Anda, lengkap dengan kompas dan jarak ke Ka'bah.
        </p>
      </div>

      <div class="row justify-content-center">
        <div class="col-12 col-xl-10">
          <div class="tool-box">
            <div class="row g-4 align-items-stretch">
              <!-- KOLOM KIRI: Pilih lokasi -->
              <div class="col-lg-6">
                <form novalidate @submit.prevent>
                  <div class="mb-3">
                    <label class="form-label">Sumber Lokasi</label>
                    <div class="d-flex gap-2" role="group" aria-label="Pilih sumber lokasi">
                      <button
                        v-for="m in modes"
                        :key="m.key"
                        type="button"
                        :class="btnClass(modeKey === m.key)"
                        :aria-pressed="modeKey === m.key"
                        @click="setMode(m.key)"
                      >
                        <i :class="[m.icon, 'me-1']"></i> {{ m.label }}
                      </button>
                    </div>
                  </div>

                  <!-- Lokasi saya -->
                  <div v-if="modeKey === 'gps'" class="mb-3">
                    <div class="d-grid mb-2">
                      <button
                        type="button"
                        class="btn btn-accent"
                        :disabled="gpsMemuat"
                        @click="ambilLokasi"
                      >
                        <span
                          v-if="gpsMemuat"
                          class="spinner-border spinner-border-sm me-2"
                          aria-hidden="true"
                        ></span>
                        <i v-else class="fas fa-location-crosshairs me-1"></i>
                        {{ gpsMemuat ? 'Mencari lokasi...' : 'Gunakan lokasi saya' }}
                      </button>
                    </div>
                    <div class="form-text">
                      Browser akan meminta izin lokasi. Lokasi hanya dipakai di perangkat Anda untuk
                      menghitung arah dan tidak dikirim ke server. Fitur ini butuh koneksi HTTPS.
                    </div>
                  </div>

                  <!-- Pilih kota -->
                  <div v-else-if="modeKey === 'kota'" class="mb-3">
                    <label for="kota" class="form-label">Kota</label>
                    <select id="kota" v-model="kotaKey" class="form-select" name="kota">
                      <option v-for="k in DAFTAR_KOTA" :key="k.key" :value="k.key">
                        {{ k.nama }} ({{ k.provinsi }})
                      </option>
                    </select>
                    <div class="form-text">
                      Ibu kota provinsi, memakai koordinat pusat kota. Untuk lokasi yang lebih
                      tepat, gunakan "Lokasi saya" atau "Koordinat".
                    </div>
                  </div>

                  <!-- Koordinat manual -->
                  <div v-else class="mb-3">
                    <div class="row g-2">
                      <div class="col-6">
                        <label for="lintang" class="form-label">Lintang</label>
                        <input
                          id="lintang"
                          v-model="lintangInput"
                          type="number"
                          step="any"
                          class="form-control"
                          :class="{ 'is-invalid': errorManual }"
                          name="lintang"
                          placeholder="-6.2088"
                        />
                      </div>
                      <div class="col-6">
                        <label for="bujur" class="form-label">Bujur</label>
                        <input
                          id="bujur"
                          v-model="bujurInput"
                          type="number"
                          step="any"
                          class="form-control"
                          :class="{ 'is-invalid': errorManual }"
                          name="bujur"
                          placeholder="106.8456"
                        />
                      </div>
                      <div v-if="errorManual" class="col-12">
                        <div class="text-danger small">{{ errorManual }}</div>
                      </div>
                    </div>
                    <div class="form-text">
                      Gunakan titik sebagai desimal. Lintang Selatan dan bujur Barat bernilai negatif.
                    </div>
                  </div>

                  <div v-if="keteranganLokasi" class="small text-muted mb-3">
                    <i class="fas fa-location-dot me-1"></i> {{ keteranganLokasi }}
                  </div>

                  <div class="d-grid mt-4">
                    <button type="button" class="btn btn-soft-secondary" @click="resetForm">
                      <i class="fas fa-rotate-left me-1"></i> Reset
                    </button>
                  </div>

                  <div class="form-text mt-3">
                    Hasil berupa perkiraan berdasarkan rumus lingkaran besar ke Ka'bah
                    (sekitar 21,4225° LU, 39,8262° BT). Untuk kepastian, cocokkan dengan arah
                    masjid setempat atau rujukan resmi Kementerian Agama.
                  </div>
                </form>
              </div>

              <!-- KOLOM KANAN: Hasil -->
              <div class="col-lg-6">
                <div v-if="hasil && hasil.dekat" class="text-center text-muted py-5 h-100 d-flex flex-column justify-content-center">
                  <i class="fas fa-kaaba fa-2x mb-3"></i>
                  <p class="mb-0">Anda berada di sekitar Ka'bah, jadi arah kiblat tidak dapat dihitung.</p>
                </div>

                <div v-else-if="hasil" class="h-100">
                  <!-- Kompas -->
                  <div class="text-center mb-3">
                    <svg
                      viewBox="0 0 220 240"
                      class="w-100"
                      style="max-width: 250px;"
                      role="img"
                      :aria-label="`Kompas arah kiblat ${hasil.bearingText} dari utara, ke arah ${hasil.arah}`"
                    >
                      <!-- Penanda arah hadap perangkat -->
                      <polygon points="110,3 102,17 118,17" fill="currentColor" />

                      <g :style="dialStyle">
                        <circle cx="110" cy="120" r="92" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="2" />
                        <line
                          v-for="t in TANDA_DIAL"
                          :key="t"
                          x1="110"
                          y1="30"
                          x2="110"
                          :y2="t % 90 === 0 ? 44 : 37"
                          :transform="`rotate(${t} 110 120)`"
                          stroke="currentColor"
                          stroke-opacity="0.5"
                          stroke-width="2"
                        />

                        <!-- Huruf mata angin tetap tegak -->
                        <text x="110" y="64" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor" :transform="`rotate(${-putarDial} 110 60)`">U</text>
                        <text x="168" y="125" text-anchor="middle" font-size="14" fill="currentColor" fill-opacity="0.7" :transform="`rotate(${-putarDial} 168 120)`">T</text>
                        <text x="110" y="184" text-anchor="middle" font-size="14" fill="currentColor" fill-opacity="0.7" :transform="`rotate(${-putarDial} 110 180)`">S</text>
                        <text x="52" y="125" text-anchor="middle" font-size="14" fill="currentColor" fill-opacity="0.7" :transform="`rotate(${-putarDial} 52 120)`">B</text>

                        <!-- Panah kiblat -->
                        <g :transform="`rotate(${hasil.bearing} 110 120)`">
                          <line x1="110" y1="120" x2="110" y2="46" stroke-width="5" stroke-linecap="round" style="stroke: var(--bs-success, #198754);" />
                          <polygon points="110,22 99,48 121,48" style="fill: var(--bs-success, #198754);" />
                        </g>

                        <circle cx="110" cy="120" r="6" fill="currentColor" />
                      </g>
                    </svg>

                    <div v-if="statusKompas" class="mt-1" :class="statusKompas.kelas">
                      {{ statusKompas.teks }}
                    </div>
                  </div>

                  <div class="border rounded p-3 text-center mb-3">
                    <div class="small text-muted mb-1">Arah kiblat dari utara</div>
                    <div class="h3 fw-bold mb-0">{{ hasil.bearingText }}</div>
                    <div v-if="hasil.alternatif" class="small text-muted mt-1">
                      {{ hasil.alternatif }}
                    </div>
                  </div>

                  <div class="row row-cols-2 g-2 mb-3">
                    <div class="col">
                      <div class="border rounded p-3 text-center h-100">
                        <div class="small text-muted mb-1">Arah mata angin</div>
                        <div class="h6 fw-bold mb-0">{{ hasil.arah }}</div>
                      </div>
                    </div>
                    <div class="col">
                      <div class="border rounded p-3 text-center h-100">
                        <div class="small text-muted mb-1">Jarak ke Ka'bah</div>
                        <div class="h6 fw-bold mb-0">{{ hasil.jarakText }}</div>
                      </div>
                    </div>
                  </div>

                  <div class="d-grid mb-2">
                    <button
                      v-if="kompasDidukung"
                      type="button"
                      class="btn btn-soft-secondary"
                      :aria-pressed="kompasAktif"
                      @click="toggleKompas"
                    >
                      <i class="fas fa-compass me-1"></i>
                      {{ kompasAktif ? 'Matikan kompas ponsel' : 'Aktifkan kompas ponsel' }}
                    </button>
                  </div>
                  <div class="form-text">
                    Kompas ponsel menunjuk utara magnetik, sedangkan hasil di atas ke utara sejati
                    (selisihnya di Indonesia kecil). Letakkan ponsel mendatar, jauhi logam dan
                    magnet, dan kalibrasi kompas bila perlu.
                  </div>
                </div>

                <div v-else class="text-center text-muted py-5 h-100 d-flex flex-column justify-content-center">
                  <i class="fas fa-compass fa-2x mx-auto mb-3"></i>
                  <p class="mb-0">
                    {{ modeKey === 'gps' ? 'Tekan "Gunakan lokasi saya" untuk melihat arah kiblat.' : 'Pilih atau isi lokasi untuk melihat arah kiblat.' }}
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