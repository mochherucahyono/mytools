<script setup>
import { ref, computed } from 'vue'
import { useAlert } from '../../composables/useAlert.js'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const SATUAN = [
  'nol', 'satu', 'dua', 'tiga', 'empat', 'lima',
  'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'
]
// Indeks = kelompok tiga digit dari kanan (0 = satuan, 1 = ribu, dst.)
const SKALA = ['', 'ribu', 'juta', 'miliar', 'triliun', 'kuadriliun']
const MAKS_DIGIT = 18 // 6 kelompok x 3 digit = sampai ratusan kuadriliun

const modes = [
  { key: 'angka', label: 'Angka biasa' },
  { key: 'rupiah', label: 'Rupiah' }
]

const caseOptions = [
  { key: 'kalimat', label: 'Awal kalimat (Satu juta dua ratus ribu)' },
  { key: 'judul', label: 'Setiap kata (Satu Juta Dua Ratus Ribu)' },
  { key: 'kecil', label: 'huruf kecil (satu juta dua ratus ribu)' },
  { key: 'besar', label: 'HURUF BESAR (SATU JUTA DUA RATUS RIBU)' }
]

const modeKey = ref('angka')
const caseKey = ref('kalimat')
const angka = ref('')

// Menyimpan hasil dasar (huruf kecil). Tampilan akhir dihitung lewat computed
// sehingga mengganti gaya huruf langsung memperbarui hasil tanpa hitung ulang.
const hasilDasar = ref(null) // { teks, angkaTampil }

// ---------- Logika terbilang ----------

function tigaDigit(n) {
  const ratus = Math.floor(n / 100)
  const sisa = n % 100
  const bagian = []

  if (ratus === 1) bagian.push('seratus')
  else if (ratus > 1) bagian.push(`${SATUAN[ratus]} ratus`)

  if (sisa > 0) {
    if (sisa < 12) {
      bagian.push(SATUAN[sisa])
    } else if (sisa < 20) {
      bagian.push(`${SATUAN[sisa - 10]} belas`)
    } else {
      const puluh = Math.floor(sisa / 10)
      const satuan = sisa % 10
      bagian.push(`${SATUAN[puluh]} puluh${satuan ? ` ${SATUAN[satuan]}` : ''}`)
    }
  }

  return bagian.join(' ')
}

function bilanganBulat(digits) {
  if (/^0+$/.test(digits)) return 'nol'

  // Potong dari kanan per tiga digit, memakai string agar tidak kehilangan
  // presisi pada angka besar.
  const kelompok = []
  for (let i = digits.length; i > 0; i -= 3) {
    kelompok.push(parseInt(digits.slice(Math.max(0, i - 3), i), 10))
  }

  const hasil = []
  for (let i = kelompok.length - 1; i >= 0; i--) {
    const n = kelompok[i]
    if (n === 0) continue
    if (i === 1 && n === 1) {
      hasil.push('seribu')
    } else {
      hasil.push(`${tigaDigit(n)}${SKALA[i] ? ` ${SKALA[i]}` : ''}`)
    }
  }
  return hasil.join(' ')
}

function bacaDesimal(digits) {
  return digits.split('').map((d) => SATUAN[Number(d)]).join(' ')
}

// ---------- Pembacaan input ----------

// Format Indonesia: titik = pemisah ribuan, koma = desimal.
function bacaInput(raw) {
  const teks = raw.trim().replace(/\s+/g, '')
  const cocok = teks.match(/^(-)?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?$/)
  if (!cocok) return null

  return {
    negatif: Boolean(cocok[1]),
    bulat: cocok[2].replace(/\./g, '').replace(/^0+(?=\d)/, ''),
    desimal: cocok[3] || ''
  }
}

function kelompokkanRibuan(digits) {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

// ---------- Aksi ----------

function hitung() {
  if (!angka.value.trim()) {
    hasilDasar.value = null
    showAlert('Data Belum Lengkap', 'Masukkan angka yang ingin diubah menjadi terbilang.', 'warning')
    return
  }

  const data = bacaInput(angka.value)
  if (!data) {
    hasilDasar.value = null
    showAlert(
      'Format Angka Tidak Valid',
      'Gunakan titik untuk pemisah ribuan dan koma untuk desimal, contoh: 1.250.000 atau 12,5.',
      'warning'
    )
    return
  }

  if (data.bulat.length > MAKS_DIGIT) {
    hasilDasar.value = null
    showAlert(
      'Angka Terlalu Besar',
      `Maksimal ${MAKS_DIGIT} digit (sampai ratusan kuadriliun).`,
      'danger'
    )
    return
  }

  const desimalBermakna = data.desimal.replace(/0+$/, '')

  if (modeKey.value === 'rupiah' && desimalBermakna) {
    hasilDasar.value = null
    showAlert(
      'Mode Rupiah',
      'Mode Rupiah hanya untuk bilangan bulat. Gunakan mode Angka biasa untuk desimal.',
      'warning'
    )
    return
  }

  const bagian = []
  const hanyaNol = /^0+$/.test(data.bulat) && !desimalBermakna
  if (data.negatif && !hanyaNol) bagian.push('minus')
  bagian.push(bilanganBulat(data.bulat))

  if (modeKey.value === 'angka' && desimalBermakna) {
    bagian.push('koma', bacaDesimal(data.desimal))
  }
  if (modeKey.value === 'rupiah') bagian.push('rupiah')

  const angkaTampil =
    `${data.negatif && !hanyaNol ? '-' : ''}${kelompokkanRibuan(data.bulat)}` +
    (modeKey.value === 'angka' && desimalBermakna ? `,${data.desimal}` : '')

  hasilDasar.value = {
    teks: bagian.join(' '),
    angkaTampil: modeKey.value === 'rupiah' ? `Rp ${angkaTampil}` : angkaTampil
  }
}

function terapkanHuruf(teks, gaya) {
  switch (gaya) {
    case 'besar':
      return teks.toUpperCase()
    case 'judul':
      return teks.replace(/(^|\s)(\S)/g, (_, spasi, huruf) => spasi + huruf.toUpperCase())
    case 'kalimat':
      return teks.charAt(0).toUpperCase() + teks.slice(1)
    default:
      return teks
  }
}

const hasilTampil = computed(() =>
  hasilDasar.value ? terapkanHuruf(hasilDasar.value.teks, caseKey.value) : ''
)

function gantiMode() {
  // Hasil lama dibuat dengan mode lain, jadi dikosongkan agar tidak menyesatkan
  hasilDasar.value = null
}

function resetForm() {
  angka.value = ''
  modeKey.value = 'angka'
  caseKey.value = 'kalimat'
  hasilDasar.value = null
}

async function salinHasil() {
  if (!hasilTampil.value) return
  try {
    await navigator.clipboard.writeText(hasilTampil.value)
    showAlert('Berhasil Disalin', 'Teks terbilang sudah disalin ke clipboard.', 'success')
  } catch {
    showAlert('Gagal Menyalin', 'Browser tidak mengizinkan akses clipboard.', 'danger')
  }
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-spell-check"></i> Konversi
        </div>
        <h1 class="h2 hero-title">Angka ke Terbilang</h1>
        <p class="text-muted mb-0">
          Ubah angka menjadi tulisan terbilang bahasa Indonesia, cocok untuk kuitansi dan dokumen.
        </p>
      </div>

      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-5">
          <div class="tool-box">
            <form @submit.prevent="hitung">
              <div class="mb-3">
                <label for="mode" class="form-label">Jenis Terbilang</label>
                <select
                  id="mode"
                  v-model="modeKey"
                  class="form-select"
                  name="mode"
                  @change="gantiMode"
                >
                  <option v-for="m in modes" :key="m.key" :value="m.key">
                    {{ m.label }}
                  </option>
                </select>
              </div>

              <div class="mb-3">
                <label for="angka" class="form-label">Angka</label>
                <input
                  id="angka"
                  v-model="angka"
                  type="text"
                  inputmode="decimal"
                  autocomplete="off"
                  class="form-control"
                  name="angka"
                  placeholder="Contoh: 1.250.000"
                />
                <div class="form-text">
                  Gunakan titik untuk ribuan dan koma untuk desimal (12,5). Boleh diawali minus.
                </div>
              </div>

              <div class="mb-4">
                <label for="gaya" class="form-label">Gaya Huruf</label>
                <select id="gaya" v-model="caseKey" class="form-select" name="gaya">
                  <option v-for="c in caseOptions" :key="c.key" :value="c.key">
                    {{ c.label }}
                  </option>
                </select>
              </div>

              <div class="d-grid mb-4">
                <button type="submit" class="btn btn-accent">
                  <i class="fas fa-check me-1"></i> Ubah ke Terbilang
                </button>
              </div>

              <div class="mb-4">
                <label class="form-label">Hasil</label>
                <div v-if="hasilDasar" class="result-panel">
                  <div class="small text-muted mb-1">{{ hasilDasar.angkaTampil }}</div>
                  <div class="fw-bold" style="overflow-wrap: anywhere;">{{ hasilTampil }}</div>
                </div>
                <div v-else class="form-control text-muted" style="min-height: 3.5rem;">-</div>
              </div>

              <div class="row row-cols-2 g-2">
                <div class="col">
                  <button
                    type="button"
                    class="btn btn-soft-secondary w-100"
                    :disabled="!hasilDasar"
                    @click="salinHasil"
                  >
                    <i class="fas fa-copy me-1"></i> Salin
                  </button>
                </div>
                <div class="col">
                  <button
                    type="button"
                    class="btn btn-soft-secondary w-100"
                    @click="resetForm"
                  >
                    <i class="fas fa-rotate-left me-1"></i> Reset
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
      <ToolRecommendations />
    </div>
  </main>
</template>