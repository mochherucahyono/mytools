<script setup>
import { ref } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const angka1 = ref('')
const angka2 = ref('')
const hasil = ref('')

const operators = [
  { symbol: '+', label: '+', tooltip: 'Tambah' },
  { symbol: '-', label: '−', tooltip: 'Kurang' },
  { symbol: '*', label: '×', tooltip: 'Kali' },
  { symbol: '/', label: '÷', tooltip: 'Bagi' }
]

function hitung(operator) {
  const n1 = parseFloat(angka1.value)
  const n2 = parseFloat(angka2.value)

  if (Number.isNaN(n1) || Number.isNaN(n2)) {
    hasil.value = ''
    showAlert(
      'Data Belum Lengkap',
      'Pastikan Angka Pertama dan Angka Kedua sudah diisi dengan angka yang valid.',
      'warning'
    )
    return
  }

  let computedValue
  switch (operator) {
    case '+':
      computedValue = n1 + n2
      break
    case '-':
      computedValue = n1 - n2
      break
    case '*':
      computedValue = n1 * n2
      break
    case '/':
      if (n2 === 0) {
        hasil.value = ''
        showAlert(
          'Operasi Tidak Diizinkan',
          'Pembagian dengan nol (0) tidak diperbolehkan. Silakan ubah Angka Kedua.',
          'danger'
        )
        return
      }
      computedValue = n1 / n2
      break
    default:
      showAlert('Operator Tidak Dikenali', 'Pilih operasi matematika yang tersedia.', 'danger')
      return
  }

  hasil.value = Number.isInteger(computedValue)
    ? String(computedValue)
    : String(Number(computedValue.toFixed(6)))
}

function resetCalcForm() {
  angka1.value = ''
  angka2.value = ''
  hasil.value = ''
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-calculator"></i> Alat Hitung
        </div>
        <h1 class="h2 hero-title">Kalkulator Matematika</h1>
        <p class="text-muted mb-0">Masukkan dua angka lalu pilih operasi aritmetika.</p>
      </div>

      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-5">
          <div class="tool-box">
            <form @submit.prevent>
              <div class="mb-3">
                <label for="angka1" class="form-label">Angka Pertama</label>
                <input
                  id="angka1"
                  v-model="angka1"
                  type="number"
                  class="form-control"
                  name="angka1"
                  placeholder="0"
                  required
                />
              </div>

              <div class="mb-4">
                <label for="angka2" class="form-label">Angka Kedua</label>
                <input
                  id="angka2"
                  v-model="angka2"
                  type="number"
                  class="form-control"
                  name="angka2"
                  placeholder="0"
                  required
                />
              </div>

              <div class="row row-cols-4 g-2 mb-4">
                <div v-for="op in operators" :key="op.symbol" class="col">
                  <button
                    type="button"
                    class="btn btn-op w-100"
                    :data-tooltip="op.tooltip"
                    @click="hitung(op.symbol)"
                  >
                    {{ op.label }}
                  </button>
                </div>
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
              </div>

              <div class="d-grid">
                <button
                  type="button"
                  class="btn btn-soft-secondary"
                  @click="resetCalcForm"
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