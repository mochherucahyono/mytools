<script setup>
import { ref, computed } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

// Mode perhitungan. Menambah mode baru cukup menambah satu objek di sini
// dan satu case di fungsi hitung().
const modes = [
  {
    key: 'persenDari',
    label: 'Persen dari angka',
    contoh: 'Berapa 15% dari 200?',
    field1: 'Persentase (%)',
    field2: 'Angka'
  },
  {
    key: 'berapaPersen',
    label: 'Berapa persen',
    contoh: '30 adalah berapa persen dari 120?',
    field1: 'Angka',
    field2: 'Dari total'
  },
  {
    key: 'perubahan',
    label: 'Kenaikan / penurunan',
    contoh: 'Dari 80 menjadi 100, berubah berapa persen?',
    field1: 'Nilai awal',
    field2: 'Nilai akhir'
  },
  {
    key: 'tambahKurang',
    label: 'Tambah / kurang persen',
    contoh: '500 ditambah atau dikurangi 10%',
    field1: 'Angka awal',
    field2: 'Persentase (%)'
  }
]

const modeKey = ref('persenDari')
const angka1 = ref('')
const angka2 = ref('')
const hasil = ref('')
const keterangan = ref('')

const modeAktif = computed(() => modes.find((m) => m.key === modeKey.value))

function formatAngka(value) {
  // Hindari error floating point (0.1 + 0.2) dan tampilkan format Indonesia
  const dibulatkan = Number(value.toFixed(6))
  return dibulatkan.toLocaleString('id-ID', { maximumFractionDigits: 6 })
}

function bacaInput() {
  const n1 = parseFloat(angka1.value)
  const n2 = parseFloat(angka2.value)

  if (Number.isNaN(n1) || Number.isNaN(n2)) {
    hasil.value = ''
    keterangan.value = ''
    showAlert(
      'Data Belum Lengkap',
      `Pastikan ${modeAktif.value.field1} dan ${modeAktif.value.field2} sudah diisi dengan angka yang valid.`,
      'warning'
    )
    return null
  }
  return { n1, n2 }
}

function tampilkan(teksHasil, teksKeterangan = '') {
  hasil.value = teksHasil
  keterangan.value = teksKeterangan
}

function hitung(varian) {
  const input = bacaInput()
  if (!input) return
  const { n1, n2 } = input

  switch (modeKey.value) {
    case 'persenDari': {
      // n1 = persen, n2 = angka
      const nilai = (n1 / 100) * n2
      tampilkan(formatAngka(nilai), `${formatAngka(n1)}% dari ${formatAngka(n2)}`)
      break
    }

    case 'berapaPersen': {
      // n1 = angka, n2 = total
      if (n2 === 0) {
        tampilkan('')
        showAlert(
          'Operasi Tidak Diizinkan',
          'Total tidak boleh 0 karena persentase tidak bisa dihitung.',
          'danger'
        )
        return
      }
      const persen = (n1 / n2) * 100
      tampilkan(`${formatAngka(persen)}%`, `${formatAngka(n1)} dari ${formatAngka(n2)}`)
      break
    }

    case 'perubahan': {
      // n1 = awal, n2 = akhir
      if (n1 === 0) {
        tampilkan('')
        showAlert(
          'Operasi Tidak Diizinkan',
          'Nilai awal tidak boleh 0 karena perubahan persen tidak bisa dihitung.',
          'danger'
        )
        return
      }
      const persen = ((n2 - n1) / Math.abs(n1)) * 100
      const arah = persen > 0 ? 'Naik' : persen < 0 ? 'Turun' : 'Tidak berubah'
      tampilkan(
        `${formatAngka(Math.abs(persen))}%`,
        `${arah} dari ${formatAngka(n1)} menjadi ${formatAngka(n2)}`
      )
      break
    }

    case 'tambahKurang': {
      // n1 = angka awal, n2 = persen
      const selisih = (n2 / 100) * n1
      const nilai = varian === 'kurang' ? n1 - selisih : n1 + selisih
      const tanda = varian === 'kurang' ? 'dikurangi' : 'ditambah'
      tampilkan(
        formatAngka(nilai),
        `${formatAngka(n1)} ${tanda} ${formatAngka(n2)}% (selisih ${formatAngka(selisih)})`
      )
      break
    }

    default:
      showAlert('Mode Tidak Dikenali', 'Pilih jenis perhitungan yang tersedia.', 'danger')
  }
}

function gantiMode() {
  // Pindah mode: kosongkan isian agar tidak salah paham antar rumus
  resetForm()
}

function resetForm() {
  angka1.value = ''
  angka2.value = ''
  hasil.value = ''
  keterangan.value = ''
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-percent"></i> Alat Hitung
        </div>
        <h1 class="h2 hero-title">Kalkulator Persentase</h1>
        <p class="text-muted mb-0">Hitung persen dari angka, kenaikan, penurunan, dan lainnya.</p>
      </div>

      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-5">
          <div class="tool-box">
            <form @submit.prevent="hitung('tambah')">
              <div class="mb-3">
                <label for="mode" class="form-label">Jenis Perhitungan</label>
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
                <div class="form-text">{{ modeAktif.contoh }}</div>
              </div>

              <div class="mb-3">
                <label for="angka1" class="form-label">{{ modeAktif.field1 }}</label>
                <input
                  id="angka1"
                  v-model="angka1"
                  type="number"
                  step="any"
                  class="form-control"
                  name="angka1"
                  placeholder="0"
                />
              </div>

              <div class="mb-4">
                <label for="angka2" class="form-label">{{ modeAktif.field2 }}</label>
                <input
                  id="angka2"
                  v-model="angka2"
                  type="number"
                  step="any"
                  class="form-control"
                  name="angka2"
                  placeholder="0"
                />
              </div>

              <div v-if="modeKey === 'tambahKurang'" class="row row-cols-2 g-2 mb-4">
                <div class="col">
                  <button
                    type="button"
                    class="btn btn-op w-100"
                    data-tooltip="Tambah persen"
                    @click="hitung('tambah')"
                  >
                    + Tambah
                  </button>
                </div>
                <div class="col">
                  <button
                    type="button"
                    class="btn btn-op w-100"
                    data-tooltip="Kurang persen"
                    @click="hitung('kurang')"
                  >
                    − Kurang
                  </button>
                </div>
              </div>

              <div v-else class="d-grid mb-4">
                <button type="button" class="btn btn btn-accent" @click="hitung()">
                  Hitung
                </button>
              </div>

              <div class="mb-4">
                <label for="hasil" class="form-label">Hasil</label>
                <input
                  id="hasil"
                  :value="hasil"
                  type="text"
                  class="form-control fw-bold"
                  placeholder="-"
                  readonly
                  style="background-color: var(--bg-surface);"
                />
                <div v-if="keterangan" class="form-text">{{ keterangan }}</div>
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