<script setup>
import { ref, reactive } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const rates = {
  IDR: { IDR: 1, USD: 0.000064, EUR: 0.000059, KRW: 0.084, JPY: 0.01 },
  USD: { IDR: 15600, USD: 1, EUR: 0.92, KRW: 1310, JPY: 156 },
  EUR: { IDR: 17000, USD: 1.09, EUR: 1, KRW: 1420, JPY: 170 },
  KRW: { IDR: 12, USD: 0.00076, EUR: 0.0007, KRW: 1, JPY: 0.12 },
  JPY: { IDR: 140, USD: 0.0064, EUR: 0.0059, KRW: 8.4, JPY: 1 }
}

const currencies = [
  { code: 'IDR', label: 'IDR (Rupiah)' },
  { code: 'USD', label: 'USD (Dollar)' },
  { code: 'EUR', label: 'EUR (Euro)' },
  { code: 'KRW', label: 'KRW (Won Korea)' },
  { code: 'JPY', label: 'JPY (Yen Jepang)' }
]

const form = reactive({
  amount: '',
  from: '',
  to: ''
})

const resultText = ref('-')

function convert() {
  const amount = parseFloat(form.amount)

  if (Number.isNaN(amount) || amount <= 0) {
    showAlert(
      'Nominal Tidak Valid',
      'Masukkan jumlah uang yang valid dan lebih besar dari nol.',
      'warning'
    )
    return
  }

  if (!form.from || !form.to || !rates[form.from] || !rates[form.from][form.to]) {
    showAlert(
      'Mata Uang Belum Dipilih',
      "Silakan pilih mata uang asal ('Dari') dan mata uang tujuan ('Ke') terlebih dahulu.",
      'warning'
    )
    return
  }

  const converted = amount * rates[form.from][form.to]
  const formatted = converted.toLocaleString('id-ID', {
    minimumFractionDigits: form.to === 'IDR' || form.to === 'KRW' ? 0 : 2,
    maximumFractionDigits: 2
  })

  resultText.value = `${formatted} ${form.to}`
}

function resetForm() {
  form.amount = ''
  form.from = ''
  form.to = ''
  resultText.value = '-'
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-coins"></i> Nilai Tukar
        </div>
        <h1 class="h2 hero-title">Konversi Mata Uang</h1>
        <p class="text-muted mb-0">Konversi nominal antar mata uang secara cepat dan praktis.</p>
      </div>

      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-5">
          <div class="tool-box">
            <form @submit.prevent="convert">
              <div class="mb-3">
                <label for="amount" class="form-label">Jumlah Uang</label>
                <input
                  id="amount"
                  v-model="form.amount"
                  type="number"
                  step="any"
                  class="form-control"
                  placeholder="Masukkan jumlah uang"
                />
              </div>

              <div class="mb-3">
                <label for="from" class="form-label">Dari</label>
                <select id="from" v-model="form.from" class="form-select">
                  <option value="" disabled>Pilih mata uang</option>
                  <option
                    v-for="curr in currencies"
                    :key="curr.code"
                    :value="curr.code"
                  >
                    {{ curr.label }}
                  </option>
                </select>
              </div>

              <div class="mb-4">
                <label for="to" class="form-label">Ke</label>
                <select id="to" v-model="form.to" class="form-select">
                  <option value="" disabled>Pilih mata uang</option>
                  <option
                    v-for="curr in currencies"
                    :key="curr.code"
                    :value="curr.code"
                  >
                    {{ curr.label }}
                  </option>
                </select>
              </div>

              <div class="d-flex gap-2 mb-4">
                <button type="submit" class="btn btn-accent flex-grow-1">
                  <i class="fas fa-right-left me-1"></i> Konversi
                </button>
                <button
                  type="button"
                  class="btn btn-soft-secondary"
                  @click="resetForm"
                >
                  <i class="fas fa-rotate-left"></i> Reset
                </button>
              </div>

              <div class="result-panel">
                <div class="small text-muted mb-1">Hasil Konversi</div>
                <div class="h5 fw-bold mb-0">{{ resultText }}</div>
              </div>
            </form>
          </div>
        </div>
      </div>
      <ToolRecommendations />
    </div>
  </main>
</template>