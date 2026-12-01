<script setup>
import { ref, reactive } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const form = reactive({
  originalPrice: '',
  discountPercent: '',
  extraDiscountPercent: '',
  taxPercent: ''
})

const result = ref(null)

function formatCurrency(value) {
  const hasDecimal = Math.abs(value % 1) > 0.0001
  return (
    'Rp' +
    Number(value).toLocaleString('id-ID', {
      minimumFractionDigits: hasDecimal ? 2 : 0,
      maximumFractionDigits: 2
    })
  )
}

function parseOptionalPercent(val) {
  const raw = String(val ?? '').trim()
  if (!raw) return 0
  return parseFloat(raw)
}

function calculateDiscount() {
  const price = parseFloat(form.originalPrice)
  const disc1 = parseFloat(form.discountPercent)
  const disc2 = parseOptionalPercent(form.extraDiscountPercent)
  const tax = parseOptionalPercent(form.taxPercent)

  if (Number.isNaN(price) || price <= 0) {
    showAlert(
      'Harga Tidak Valid',
      'Masukkan harga awal yang valid dan lebih besar dari nol.',
      'warning'
    )
    return
  }

  if (Number.isNaN(disc1) || disc1 < 0 || disc1 > 100) {
    showAlert(
      'Diskon Utama Tidak Valid',
      'Masukkan persentase diskon utama antara 0% sampai 100%.',
      'warning'
    )
    return
  }

  if (Number.isNaN(disc2) || disc2 < 0 || disc2 > 100) {
    showAlert(
      'Diskon Tambahan Tidak Valid',
      'Masukkan persentase diskon tambahan antara 0% sampai 100%.',
      'warning'
    )
    return
  }

  if (Number.isNaN(tax) || tax < 0 || tax > 100) {
    showAlert(
      'Pajak Tidak Valid',
      'Masukkan persentase pajak antara 0% sampai 100%.',
      'warning'
    )
    return
  }

  const afterFirstDiscount = price * (1 - disc1 / 100)
  const afterSecondDiscount = afterFirstDiscount * (1 - disc2 / 100)
  const totalSaved = price - afterSecondDiscount
  const taxAmount = afterSecondDiscount * (tax / 100)
  const finalPrice = afterSecondDiscount + taxAmount

  result.value = {
    finalPrice: formatCurrency(finalPrice),
    totalSaved: formatCurrency(totalSaved),
    hasTax: tax > 0,
    taxAmount: formatCurrency(taxAmount)
  }
}

function resetDiscountForm() {
  form.originalPrice = ''
  form.discountPercent = ''
  form.extraDiscountPercent = ''
  form.taxPercent = ''
  result.value = null
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-percent"></i> Hitung Harian
        </div>
        <h1 class="h2 hero-title">Kalkulator Diskon</h1>
        <p class="text-muted mb-0">
          Hitung harga akhir, potongan hemat, diskon berlapis, dan pajak secara cepat.
        </p>
      </div>

      <div class="row justify-content-center">
        <div class="col-md-8 col-lg-6">
          <div class="tool-box">
            <form @submit.prevent="calculateDiscount">
              <div class="mb-3">
                <label for="originalPrice" class="form-label">Harga Awal</label>
                <input
                  id="originalPrice"
                  v-model="form.originalPrice"
                  type="number"
                  class="form-control"
                  min="0"
                  step="any"
                  placeholder="Contoh: 150000"
                  required
                />
              </div>

              <div class="row g-3 mb-3">
                <div class="col-sm-6">
                  <label for="discountPercent" class="form-label">Diskon Utama (%)</label>
                  <input
                    id="discountPercent"
                    v-model="form.discountPercent"
                    type="number"
                    class="form-control"
                    min="0"
                    max="100"
                    step="any"
                    placeholder="Contoh: 25"
                    required
                  />
                </div>
                <div class="col-sm-6">
                  <label for="extraDiscountPercent" class="form-label">
                    Diskon Tambahan (%) <span class="text-muted fw-normal">(Opsional)</span>
                  </label>
                  <input
                    id="extraDiscountPercent"
                    v-model="form.extraDiscountPercent"
                    type="number"
                    class="form-control"
                    min="0"
                    max="100"
                    step="any"
                    placeholder="0"
                  />
                </div>
              </div>

              <div class="mb-4">
                <label for="taxPercent" class="form-label">
                  Pajak / PPN (%) <span class="text-muted fw-normal">(Opsional)</span>
                </label>
                <input
                  id="taxPercent"
                  v-model="form.taxPercent"
                  type="number"
                  class="form-control"
                  min="0"
                  max="100"
                  step="any"
                  placeholder="0"
                />
              </div>

              <div class="d-flex gap-2 mb-4">
                <button type="submit" class="btn btn-accent flex-grow-1">
                  <i class="fas fa-calculator me-1"></i> Hitung Diskon
                </button>
                <button
                  type="button"
                  class="btn btn-soft-secondary"
                  @click="resetDiscountForm"
                >
                  <i class="fas fa-rotate-left"></i> Reset
                </button>
              </div>

              <!-- Panel Hasil -->
              <div v-if="result" class="result-panel">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="small text-muted">Harga Akhir</span>
                  <span class="h5 fw-bold mb-0" style="color: var(--accent-hover);">
                    {{ result.finalPrice }}
                  </span>
                </div>
                <hr class="my-2" style="border-color: var(--border-color);" />
                <div class="d-flex justify-content-between align-items-center small mb-1">
                  <span class="text-muted">Total Hemat</span>
                  <span class="fw-semibold text-dark">{{ result.totalSaved }}</span>
                </div>
                <div
                  v-if="result.hasTax"
                  class="d-flex justify-content-between align-items-center small"
                >
                  <span class="text-muted">Nilai Pajak</span>
                  <span class="fw-semibold text-dark">{{ result.taxAmount }}</span>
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