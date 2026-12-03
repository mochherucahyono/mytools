<script setup>
import { reactive, ref, computed } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

// ---------- Data ----------

// Menambah jenis perhitungan baru: tambah objek di sini + satu fungsi hitung.
const modes = [
  { key: 'keramik', label: 'Keramik', icon: 'fas fa-border-all', cadanganBawaan: 10 },
  { key: 'cat', label: 'Cat', icon: 'fas fa-paint-roller', cadanganBawaan: 10 },
  { key: 'bata', label: 'Bata', icon: 'fas fa-cubes', cadanganBawaan: 5 }
]

// Ukuran nominal dalam cm (panjang x lebar).
const ukuranKeramik = [
  { key: '20x20', p: 20, l: 20 },
  { key: '25x25', p: 25, l: 25 },
  { key: '30x30', p: 30, l: 30 },
  { key: '40x40', p: 40, l: 40 },
  { key: '50x50', p: 50, l: 50 },
  { key: '60x60', p: 60, l: 60 },
  { key: '80x80', p: 80, l: 80 },
  { key: '30x60', p: 30, l: 60 },
  { key: '60x120', p: 60, l: 120 }
]

// Ukuran sisi yang terlihat di dinding (cm) dan tebal spesi/perekat (cm).
const jenisBata = [
  { key: 'merah', label: 'Bata merah (22 × 5 cm)', p: 22, t: 5, spesi: 1 },
  { key: 'ringan', label: 'Bata ringan / hebel (60 × 20 cm)', p: 60, t: 20, spesi: 0.3 },
  { key: 'batako', label: 'Batako (40 × 20 cm)', p: 40, t: 20, spesi: 1 }
]

// ---------- State ----------

const modeKey = ref('keramik')
const form = reactive({
  panjang: '',
  lebar: '',
  tinggi: '',
  bukaan: '',
  ukuranKey: '40x40',
  ukuranP: '',
  ukuranL: '',
  isiDus: '',
  lapis: '2',
  daya: '10',
  plafon: false,
  bataKey: 'merah',
  cadangan: ''
})
const hasil = ref(null) // { judul, baris: [{ label, value, tebal }], catatan }

const modeAktif = computed(() => modes.find((m) => m.key === modeKey.value))

// Hasil utama (baris bertanda tebal) tampil sebagai kartu besar, sisanya sebagai rincian
const ringkasan = computed(() => (hasil.value ? hasil.value.baris.filter((b) => b.tebal) : []))
const rincian = computed(() => (hasil.value ? hasil.value.baris.filter((b) => !b.tebal) : []))

// ---------- Pembantu ----------

class InputError extends Error {
  constructor(tipe, judul, pesan) {
    super(pesan)
    this.tipe = tipe
    this.judul = judul
  }
}

// Membaca angka dari isian. Jika kosong dan ada `bawaan`, memakai nilai bawaan.
function bacaAngka(value, label, min, max, bawaan = null) {
  const teks = String(value).trim()
  if (teks === '') {
    if (bawaan !== null) return bawaan
    throw new InputError('warning', 'Data Belum Lengkap', `${label} belum diisi.`)
  }
  const n = parseFloat(teks)
  if (Number.isNaN(n)) {
    throw new InputError('warning', 'Input Tidak Valid', `${label} harus berupa angka.`)
  }
  if (n < min || n > max) {
    throw new InputError('danger', 'Nilai Tidak Wajar', `${label} harus antara ${min} dan ${max}.`)
  }
  return n
}

function fmt(n, maks = 2) {
  return n.toLocaleString('id-ID', { maximumFractionDigits: maks })
}

function bacaCadangan() {
  return bacaAngka(form.cadangan, 'Cadangan (%)', 0, 50, modeAktif.value.cadanganBawaan)
}

function bacaBukaan(luasKotor) {
  const bukaan = bacaAngka(form.bukaan, 'Luas bukaan (m²)', 0, 10000, 0)
  if (bukaan >= luasKotor) {
    throw new InputError(
      'danger',
      'Bukaan Terlalu Besar',
      'Luas pintu dan jendela tidak boleh sama atau lebih besar dari luas dinding.'
    )
  }
  return bukaan
}

// ---------- Perhitungan per mode ----------

function hitungKeramik() {
  const p = bacaAngka(form.panjang, 'Panjang ruangan (m)', 0.1, 500)
  const l = bacaAngka(form.lebar, 'Lebar ruangan (m)', 0.1, 500)

  let ukP
  let ukL
  if (form.ukuranKey === 'custom') {
    ukP = bacaAngka(form.ukuranP, 'Panjang keramik (cm)', 5, 300)
    ukL = bacaAngka(form.ukuranL, 'Lebar keramik (cm)', 5, 300)
  } else {
    const u = ukuranKeramik.find((x) => x.key === form.ukuranKey)
    ukP = u.p
    ukL = u.l
  }

  const cadangan = bacaCadangan()
  const isiDus = bacaAngka(form.isiDus, 'Isi per dus', 1, 1000, 0)

  const luasRuang = p * l
  const luasUbin = (ukP / 100) * (ukL / 100)
  const jumlah = Math.ceil((luasRuang * (1 + cadangan / 100)) / luasUbin)

  const baris = [
    { label: 'Luas ruangan', value: `${fmt(luasRuang)} m²` },
    { label: 'Ukuran keramik', value: `${fmt(ukP)} × ${fmt(ukL)} cm (${fmt(luasUbin, 4)} m²)` },
    { label: 'Cadangan', value: `${fmt(cadangan)}%` },
    { label: 'Kebutuhan keramik', value: `${fmt(jumlah, 0)} lembar`, tebal: true },
    { label: 'Total luas keramik', value: `${fmt(jumlah * luasUbin)} m²` }
  ]
  if (isiDus > 0) {
    baris.push({
      label: `Jumlah dus (isi ${fmt(isiDus, 0)})`,
      value: `${fmt(Math.ceil(jumlah / isiDus), 0)} dus`,
      tebal: true
    })
  }

  return {
    judul: 'Kebutuhan Keramik',
    baris,
    catatan:
      'Ukuran keramik adalah ukuran nominal dan lebar nat tidak dihitung. Untuk pola diagonal atau ruangan banyak sudut, naikkan cadangan ke sekitar 15%.'
  }
}

function hitungCat() {
  const p = bacaAngka(form.panjang, 'Panjang ruangan (m)', 0.1, 500)
  const l = bacaAngka(form.lebar, 'Lebar ruangan (m)', 0.1, 500)
  const t = bacaAngka(form.tinggi, 'Tinggi dinding (m)', 0.5, 50)
  const lapis = bacaAngka(form.lapis, 'Jumlah lapis', 1, 5)
  const daya = bacaAngka(form.daya, 'Daya sebar (m² per liter)', 3, 20)
  const cadangan = bacaCadangan()

  const luasKotor = 2 * (p + l) * t
  const bukaan = bacaBukaan(luasKotor)
  const luasPlafon = form.plafon ? p * l : 0
  const luasDicat = luasKotor - bukaan + luasPlafon
  const liter = ((luasDicat * lapis) / daya) * (1 + cadangan / 100)

  const baris = [
    { label: 'Luas dinding (kotor)', value: `${fmt(luasKotor)} m²` },
    { label: 'Dikurangi bukaan', value: `${fmt(bukaan)} m²` }
  ]
  if (form.plafon) baris.push({ label: 'Ditambah plafon', value: `${fmt(luasPlafon)} m²` })
  baris.push(
    { label: 'Luas yang dicat', value: `${fmt(luasDicat)} m²` },
    { label: 'Jumlah lapis', value: `${fmt(lapis, 0)} lapis` },
    { label: 'Daya sebar', value: `${fmt(daya)} m² per liter` },
    { label: 'Cadangan', value: `${fmt(cadangan)}%` },
    { label: 'Kebutuhan cat', value: `${fmt(liter, 1)} liter`, tebal: true }
  )

  return {
    judul: 'Kebutuhan Cat',
    baris,
    catatan:
      'Daya sebar berbeda tiap merek dan jenis cat, serta tergantung kondisi permukaan. Cek angka di kemasan produk yang akan dibeli, lalu ubah isian daya sebar.'
  }
}

function hitungBata() {
  const p = bacaAngka(form.panjang, 'Panjang dinding (m)', 0.1, 1000)
  const t = bacaAngka(form.tinggi, 'Tinggi dinding (m)', 0.5, 50)
  const cadangan = bacaCadangan()

  const luasKotor = p * t
  const bukaan = bacaBukaan(luasKotor)
  const luasBersih = luasKotor - bukaan

  const jenis = jenisBata.find((b) => b.key === form.bataKey)
  // Jumlah per m² = 1 / (luas satu bata + spesi di sekelilingnya)
  const perM2 = 1 / (((jenis.p + jenis.spesi) / 100) * ((jenis.t + jenis.spesi) / 100))
  const total = Math.ceil(luasBersih * perM2 * (1 + cadangan / 100))

  return {
    judul: 'Kebutuhan Bata',
    baris: [
      { label: 'Luas dinding (kotor)', value: `${fmt(luasKotor)} m²` },
      { label: 'Dikurangi bukaan', value: `${fmt(bukaan)} m²` },
      { label: 'Luas dinding bersih', value: `${fmt(luasBersih)} m²` },
      { label: 'Jenis', value: jenis.label },
      { label: 'Kebutuhan per m²', value: `±${fmt(perM2, 1)} buah` },
      { label: 'Cadangan', value: `${fmt(cadangan)}%` },
      { label: 'Kebutuhan bata', value: `${fmt(total, 0)} buah`, tebal: true }
    ],
    catatan:
      'Dihitung untuk dinding satu lapis bata dengan posisi memanjang (setengah bata untuk bata merah). Dinding satu bata penuh membutuhkan sekitar dua kali lipat. Kebutuhan semen dan pasir tidak dihitung.'
  }
}

// ---------- Aksi ----------

function hitung() {
  try {
    if (modeKey.value === 'keramik') hasil.value = hitungKeramik()
    else if (modeKey.value === 'cat') hasil.value = hitungCat()
    else hasil.value = hitungBata()
  } catch (err) {
    if (err instanceof InputError) {
      hasil.value = null
      showAlert(err.judul, err.message, err.tipe)
    } else {
      throw err
    }
  }
}

function resetIsian() {
  form.panjang = ''
  form.lebar = ''
  form.tinggi = ''
  form.bukaan = ''
  form.ukuranKey = '40x40'
  form.ukuranP = ''
  form.ukuranL = ''
  form.isiDus = ''
  form.lapis = '2'
  form.daya = '10'
  form.plafon = false
  form.bataKey = 'merah'
  form.cadangan = ''
  hasil.value = null
}

function setMode(key) {
  if (modeKey.value === key) return // klik tombol yang sama jangan mengosongkan isian
  modeKey.value = key
  resetIsian()
}

function modeBtnClass(key) {
  return modeKey.value === key
    ? 'btn btn-accent flex-fill active'
    : 'btn btn-soft-secondary flex-fill'
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-cubes"></i> Rumah &amp; Usaha
        </div>
        <h1 class="h2 hero-title">Kalkulator Bahan Bangunan</h1>
        <p class="text-muted mb-0">
          Perkirakan kebutuhan keramik, cat, dan bata dari ukuran ruangan atau dinding.
        </p>
      </div>

      <div class="row justify-content-center">
        <div class="col-12 col-xl-11">
          <div class="row g-4 align-items-start">
            <!-- Kolom kiri: form -->
            <div class="col-lg-7">
              <div class="tool-box">
                <form @submit.prevent="hitung">
                  <div class="mb-3">
                    <label class="form-label">Jenis Bahan</label>
                    <div class="d-flex gap-2" role="group" aria-label="Pilih jenis bahan">
                        <button
                        v-for="m in modes"
                        :key="m.key"
                        type="button"
                        :class="modeBtnClass(m.key)"
                        :aria-pressed="modeKey === m.key"
                        @click="setMode(m.key)"
                        >
                        <i :class="[m.icon, 'me-1']"></i> {{ m.label }}
                        </button>
                    </div>
                </div>

                  <div class="row g-3 mb-4">
                    <div class="col-6 col-md-4">
                      <label for="panjang" class="form-label">
                        {{ modeKey === 'bata' ? 'Panjang dinding (m)' : 'Panjang ruangan (m)' }}
                      </label>
                      <input
                        id="panjang"
                        v-model="form.panjang"
                        type="number"
                        step="any"
                        min="0"
                        class="form-control"
                        name="panjang"
                        placeholder="Contoh: 4"
                      />
                    </div>

                    <div v-if="modeKey !== 'bata'" class="col-6 col-md-4">
                      <label for="lebar" class="form-label">Lebar ruangan (m)</label>
                      <input
                        id="lebar"
                        v-model="form.lebar"
                        type="number"
                        step="any"
                        min="0"
                        class="form-control"
                        name="lebar"
                        placeholder="Contoh: 3"
                      />
                    </div>

                    <div v-if="modeKey !== 'keramik'" class="col-6 col-md-4">
                      <label for="tinggi" class="form-label">Tinggi dinding (m)</label>
                      <input
                        id="tinggi"
                        v-model="form.tinggi"
                        type="number"
                        step="any"
                        min="0"
                        class="form-control"
                        name="tinggi"
                        placeholder="Contoh: 3"
                      />
                    </div>

                    <div v-if="modeKey !== 'keramik'" class="col-6 col-md-4">
                      <label for="bukaan" class="form-label">Pintu &amp; jendela (m²)</label>
                      <input
                        id="bukaan"
                        v-model="form.bukaan"
                        type="number"
                        step="any"
                        min="0"
                        class="form-control"
                        name="bukaan"
                        placeholder="Opsional"
                      />
                    </div>

                    <!-- Keramik -->
                    <template v-if="modeKey === 'keramik'">
                      <div class="col-6 col-md-4">
                        <label for="ukuran" class="form-label">Ukuran keramik (cm)</label>
                        <select
                          id="ukuran"
                          v-model="form.ukuranKey"
                          class="form-select"
                          name="ukuran"
                        >
                          <option v-for="u in ukuranKeramik" :key="u.key" :value="u.key">
                            {{ u.p }} × {{ u.l }}
                          </option>
                          <option value="custom">Ukuran lain...</option>
                        </select>
                      </div>

                      <template v-if="form.ukuranKey === 'custom'">
                        <div class="col-6 col-md-4">
                          <label for="ukuranP" class="form-label">Panjang (cm)</label>
                          <input
                            id="ukuranP"
                            v-model="form.ukuranP"
                            type="number"
                            step="any"
                            min="0"
                            class="form-control"
                            name="ukuranP"
                          />
                        </div>
                        <div class="col-6 col-md-4">
                          <label for="ukuranL" class="form-label">Lebar (cm)</label>
                          <input
                            id="ukuranL"
                            v-model="form.ukuranL"
                            type="number"
                            step="any"
                            min="0"
                            class="form-control"
                            name="ukuranL"
                          />
                        </div>
                      </template>

                      <div class="col-6 col-md-4">
                        <label for="isiDus" class="form-label">Isi per dus (opsional)</label>
                        <input
                          id="isiDus"
                          v-model="form.isiDus"
                          type="number"
                          step="1"
                          min="1"
                          class="form-control"
                          name="isiDus"
                          placeholder="Lihat kemasan"
                        />
                      </div>
                    </template>

                    <!-- Cat -->
                    <template v-if="modeKey === 'cat'">
                      <div class="col-6 col-md-4">
                        <label for="lapis" class="form-label">Jumlah lapis</label>
                        <input
                          id="lapis"
                          v-model="form.lapis"
                          type="number"
                          step="1"
                          min="1"
                          class="form-control"
                          name="lapis"
                        />
                      </div>
                      <div class="col-6 col-md-4">
                        <label for="daya" class="form-label">Daya sebar (m²/liter)</label>
                        <input
                          id="daya"
                          v-model="form.daya"
                          type="number"
                          step="any"
                          min="0"
                          class="form-control"
                          name="daya"
                        />
                      </div>
                      <div class="col-12 col-md-4 d-flex align-items-end">
                        <div class="form-check mb-2">
                          <input
                            id="plafon"
                            v-model="form.plafon"
                            type="checkbox"
                            class="form-check-input"
                            name="plafon"
                          />
                          <label for="plafon" class="form-check-label">Sekalian cat plafon</label>
                        </div>
                      </div>
                    </template>

                    <!-- Bata -->
                    <div v-if="modeKey === 'bata'" class="col-12 col-md-8">
                      <label for="bata" class="form-label">Jenis bata</label>
                      <select id="bata" v-model="form.bataKey" class="form-select" name="bata">
                        <option v-for="b in jenisBata" :key="b.key" :value="b.key">
                          {{ b.label }}
                        </option>
                      </select>
                    </div>

                    <div class="col-6 col-md-4">
                      <label for="cadangan" class="form-label">Cadangan (%)</label>
                      <input
                        id="cadangan"
                        v-model="form.cadangan"
                        type="number"
                        step="any"
                        min="0"
                        class="form-control"
                        name="cadangan"
                        :placeholder="`Bawaan ${modeAktif.cadanganBawaan}`"
                      />
                    </div>
                  </div>

                  <div class="d-flex gap-2 mb-3">
                    <button type="submit" class="btn btn-accent flex-fill">
                      <i class="fas fa-check me-1"></i> Hitung Kebutuhan
                    </button>
                    <button
                      type="button"
                      class="btn btn-soft-secondary flex-fill"
                      @click="resetIsian"
                    >
                      <i class="fas fa-rotate-left me-1"></i> Reset
                    </button>
                  </div>

                  <div class="form-text">
                    Hasil berupa perkiraan untuk membantu anggaran. Kebutuhan sebenarnya
                    bergantung pada bentuk ruangan, merek, dan cara pemasangan, jadi konfirmasi
                    ke toko bangunan atau tukang sebelum membeli.
                  </div>
                </form>
              </div>
            </div>

            <!-- Kolom kanan: hasil -->
            <div class="col-lg-5">
              <div class="tool-box sticky-lg-top" style="top: 1rem;">
                <template v-if="hasil">
                  <div class="small text-muted mb-2">{{ hasil.judul }}</div>

                  <div class="row row-cols-1 row-cols-sm-2 g-2 mb-3">
                    <div v-for="r in ringkasan" :key="r.label" class="col">
                      <div class="border rounded p-3 text-center h-100">
                        <div class="small text-muted mb-1">{{ r.label }}</div>
                        <div class="h4 fw-bold mb-0">{{ r.value }}</div>
                      </div>
                    </div>
                  </div>

                  <dl class="row g-1 mb-3">
                    <template v-for="r in rincian" :key="r.label">
                      <dt class="col-6 fw-normal text-muted">{{ r.label }}</dt>
                      <dd class="col-6 text-end mb-0">{{ r.value }}</dd>
                    </template>
                  </dl>

                  <div class="form-text">{{ hasil.catatan }}</div>
                </template>

                <div v-else class="text-center text-muted py-5">
                  <i class="fas fa-cubes fa-2x mb-3"></i>
                  <p class="mb-0">Hasil perhitungan akan muncul di sini.</p>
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