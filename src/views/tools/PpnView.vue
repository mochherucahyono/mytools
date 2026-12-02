<script setup>
import { ref, computed } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

// Tarif yang bisa dipilih. Nilai tarif ada di satu tempat agar mudah diubah
// jika aturan pemerintah berubah.
const tarifOptions = [
  { key: '11', label: '11% (barang/jasa umum, tarif efektif)', value: 11 },
  { key: '12', label: '12% (barang mewah)', value: 12 },
  { key: 'custom', label: 'Tarif lain...', value: null }
]

const modes = [
  { key: 'tambah', label: 'Tambah PPN', field: 'Harga sebelum PPN (Rp)' },
  { key: 'pecah', label: 'Pecah PPN', field: 'Harga termasuk PPN (Rp)' }
]

const modeKey = ref('tambah')
const tarifKey = ref('11')
const tarifCustom = ref('')
const harga = ref('')

const hasil = ref(null) // { dpp, ppn, total }

const modeAktif = computed(() => modes.find((m) => m.key === modeKey.value))
const pakaiCustom = computed(() => tarifKey.value === 'custom')

function formatRupiah(value) {
  return value.toLocaleString('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  })
}

function ambilTarif() {
  if (pakaiCustom.value) {
    const t = parseFloat(tarifCustom.value)
    return Number.isNaN(t) ? null : t
  }
  return tarifOptions.find((t) => t.key === tarifKey.value).value
}

function hitung() {
  const nilai = parseFloat(harga.value)
  const tarif = ambilTarif()

  if (Number.isNaN(nilai) || tarif === null) {
    hasil.value = null
    showAlert(
      'Data Belum Lengkap',
      'Pastikan harga dan tarif PPN sudah diisi dengan angka yang valid.',
      'warning'
    )
    return
  }

  if (nilai < 0 || tarif < 0) {
    hasil.value = null
    showAlert(
      'Nilai Tidak Valid',
      'Harga dan tarif PPN tidak boleh bernilai negatif.',
      'danger'
    )
    return
  }

  let dpp
  let ppn
  let total

  if (modeKey.value === 'tambah') {
    dpp = nilai
    ppn = Math.round(dpp * (tarif / 100))
    total = dpp + ppn
  } else {
    total = nilai
    dpp = Math.round(total / (1 + tarif / 100))
    ppn = total - dpp
  }

  hasil.value = { dpp, ppn, total }
}

function gantiMode() {
  hasil.value = null
}

function resetForm() {
  harga.value = ''
  tarifCustom.value = ''
  tarifKey.value = '11'
  hasil.value = null
}

async function salinTotal() {
  if (!hasil.value) return
  try {
    await navigator.clipboard.writeText(String(hasil.value.total))
    showAlert('Berhasil Disalin', 'Total sudah disalin ke clipboard.', 'success')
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
          <i class="fas fa-receipt"></i> Alat Hitung
        </div>
        <h1 class="h2 hero-title">Kalkulator PPN</h1>
        <p class="text-muted mb-0">Tambahkan PPN ke harga, atau pisahkan PPN dari harga yang sudah termasuk pajak.</p>
      </div>

      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-5">
          <div class="tool-box">
            <form @submit.prevent="hitung">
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
              </div>

              <div class="mb-3">
                <label for="harga" class="form-label">{{ modeAktif.field }}</label>
                <input
                  id="harga"
                  v-model="harga"
                  type="number"
                  step="any"
                  min="0"
                  class="form-control"
                  name="harga"
                  placeholder="0"
                />
              </div>

              <div class="mb-3">
                <label for="tarif" class="form-label">Tarif PPN</label>
                <select id="tarif" v-model="tarifKey" class="form-select" name="tarif">
                  <option v-for="t in tarifOptions" :key="t.key" :value="t.key">
                    {{ t.label }}
                  </option>
                </select>
              </div>

              <div v-if="pakaiCustom" class="mb-3">
                <label for="tarifCustom" class="form-label">Tarif (%)</label>
                <input
                  id="tarifCustom"
                  v-model="tarifCustom"
                  type="number"
                  step="any"
                  min="0"
                  class="form-control"
                  name="tarifCustom"
                  placeholder="0"
                />
              </div>

              <div class="d-grid mb-4">
                <button type="submit" class="btn btn btn-accent">Hitung</button>
              </div>

              <div class="mb-4">
                <label class="form-label">Rincian</label>
                <ul class="list-group">
                  <li class="list-group-item d-flex justify-content-between">
                    <span>Harga sebelum PPN</span>
                    <span>{{ hasil ? formatRupiah(hasil.dpp) : '-' }}</span>
                  </li>
                  <li class="list-group-item d-flex justify-content-between">
                    <span>PPN</span>
                    <span>{{ hasil ? formatRupiah(hasil.ppn) : '-' }}</span>
                  </li>
                  <li
                    class="list-group-item d-flex justify-content-between fw-bold"
                    style="background-color: var(--bg-surface);"
                  >
                    <span>Total</span>
                    <span>{{ hasil ? formatRupiah(hasil.total) : '-' }}</span>
                  </li>
                </ul>
                <div class="form-text">
                  Nilai dibulatkan ke rupiah terdekat. Untuk faktur pajak resmi, tetap ikuti
                  perhitungan dari sistem pajak Anda.
                </div>
              </div>

              <div class="row row-cols-2 g-2">
                <div class="col">
                  <button
                    type="button"
                    class="btn btn-soft-secondary w-100"
                    :disabled="!hasil"
                    @click="salinTotal"
                  >
                    <i class="fas fa-copy me-1"></i> Salin total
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