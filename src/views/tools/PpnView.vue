<script setup>
import { ref, computed } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

// Tarif yang bisa dipilih. Nilai tarif ada di satu tempat agar mudah diubah
// jika aturan pemerintah berubah.
const tarifOptions = [
  { key: '11', label: '11%', catatan: 'Barang/jasa umum (tarif efektif)', value: 11 },
  { key: '12', label: '12%', catatan: 'Barang mewah', value: 12 },
  { key: 'custom', label: 'Lainnya', catatan: 'Masukkan tarif sendiri', value: null }
]

const modes = [
  { key: 'tambah', label: 'Tambah PPN', icon: 'fas fa-plus', field: 'Harga sebelum PPN (Rp)' },
  { key: 'pecah', label: 'Pecah PPN', icon: 'fas fa-scissors', field: 'Harga termasuk PPN (Rp)' }
]

const modeKey = ref('tambah')
const tarifKey = ref('11')
const tarifCustom = ref('')
const harga = ref('')

const hasil = ref(null) // { dpp, ppn, total, tarif }

const modeAktif = computed(() => modes.find((m) => m.key === modeKey.value))
const tarifAktif = computed(() => tarifOptions.find((t) => t.key === tarifKey.value))
const pakaiCustom = computed(() => tarifKey.value === 'custom')

function formatRupiah(value) {
  return value.toLocaleString('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  })
}

function btnClass(aktif) {
  return aktif ? 'btn btn-accent flex-fill active' : 'btn btn-soft-secondary flex-fill'
}

function ambilTarif() {
  if (pakaiCustom.value) {
    const t = parseFloat(tarifCustom.value)
    return Number.isNaN(t) ? null : t
  }
  return tarifAktif.value.value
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

  hasil.value = { dpp, ppn, total, tarif }
}

function setMode(key) {
  if (modeKey.value === key) return
  modeKey.value = key
  hasil.value = null
}

function setTarif(key) {
  tarifKey.value = key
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
        <div class="col-12 col-xl-10">
          <div class="tool-box">
            <div class="row g-4 align-items-stretch">
              <!-- KOLOM KIRI: Form -->
              <div class="col-lg-6">
                <form novalidate @submit.prevent="hitung">
                  <div class="mb-3">
                    <label class="form-label">Jenis Perhitungan</label>
                    <div class="d-flex gap-2" role="group" aria-label="Pilih jenis perhitungan">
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
                    <label class="form-label">Tarif PPN</label>
                    <div class="d-flex gap-2" role="group" aria-label="Pilih tarif PPN">
                      <button
                        v-for="t in tarifOptions"
                        :key="t.key"
                        type="button"
                        :class="btnClass(tarifKey === t.key)"
                        :aria-pressed="tarifKey === t.key"
                        @click="setTarif(t.key)"
                      >
                        {{ t.label }}
                      </button>
                    </div>
                    <div class="form-text">{{ tarifAktif.catatan }}</div>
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

                  <div class="d-flex gap-2 mt-4">
                    <button type="submit" class="btn btn-accent flex-fill">
                      <i class="fas fa-check me-1"></i> Hitung
                    </button>
                    <button
                      type="button"
                      class="btn btn-soft-secondary flex-fill"
                      @click="resetForm"
                    >
                      <i class="fas fa-rotate-left me-1"></i> Reset
                    </button>
                  </div>
                </form>
              </div>

              <!-- KOLOM KANAN: Hasil -->
              <div class="col-lg-6">
                <div v-if="hasil" class="h-100">
                  <div class="border rounded p-3 text-center mb-3">
                    <div class="small text-muted mb-1">Total</div>
                    <div class="h3 fw-bold mb-0" style="overflow-wrap: anywhere;">
                      {{ formatRupiah(hasil.total) }}
                    </div>
                  </div>

                  <div class="row row-cols-2 g-2 mb-3">
                    <div class="col">
                      <div class="border rounded p-3 text-center h-100">
                        <div class="small text-muted mb-1">Harga sebelum PPN</div>
                        <div class="h6 fw-bold mb-0" style="overflow-wrap: anywhere;">
                          {{ formatRupiah(hasil.dpp) }}
                        </div>
                      </div>
                    </div>
                    <div class="col">
                      <div class="border rounded p-3 text-center h-100">
                        <div class="small text-muted mb-1">PPN ({{ hasil.tarif }}%)</div>
                        <div class="h6 fw-bold mb-0" style="overflow-wrap: anywhere;">
                          {{ formatRupiah(hasil.ppn) }}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="form-text mb-3">
                    Nilai dibulatkan ke rupiah terdekat. Untuk faktur pajak resmi, tetap ikuti
                    perhitungan dari sistem pajak Anda.
                  </div>

                  <div class="d-grid">
                    <button type="button" class="btn btn-soft-secondary" @click="salinTotal">
                      <i class="fas fa-copy me-1"></i> Salin total
                    </button>
                  </div>
                </div>

                <div v-else class="text-center text-muted py-5 h-100 d-flex flex-column justify-content-center">
                  <i class="fas fa-receipt fa-2x mb-3 mx-auto"></i>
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