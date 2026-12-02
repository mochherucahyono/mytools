<script setup>
import { ref, reactive } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const form = reactive({
  principal: '',
  annualRate: '',
  tenor: '',
  tenorUnit: 'months' // 'months' | 'years'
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

function calculateLoan() {
  const principal = parseFloat(form.principal)
  const annualRate = parseFloat(form.annualRate)
  const rawTenor = parseFloat(form.tenor)

  if (Number.isNaN(principal) || principal <= 0) {
    showAlert(
      'Pokok Pinjaman Tidak Valid',
      'Masukkan jumlah pokok pinjaman yang valid dan lebih besar dari nol.',
      'warning'
    )
    return
  }

  if (Number.isNaN(annualRate) || annualRate < 0 || annualRate > 100) {
    showAlert(
      'Bunga Tahunan Tidak Valid',
      'Masukkan persentase bunga tahunan antara 0% sampai 100%.',
      'warning'
    )
    return
  }

  if (Number.isNaN(rawTenor) || rawTenor <= 0) {
    showAlert(
      'Tenor Tidak Valid',
      'Masukkan jangka waktu (tenor) pinjaman yang lebih besar dari nol.',
      'warning'
    )
    return
  }

  const totalMonths =
    form.tenorUnit === 'years' ? Math.round(rawTenor * 12) : Math.round(rawTenor)

  if (totalMonths < 1 || totalMonths > 600) {
    showAlert(
      'Tenor Di Luar Rentang',
      'Tenor pinjaman harus setara antara 1 hingga 600 bulan.',
      'warning'
    )
    return
  }

  const monthlyRate = annualRate / 12 / 100
  let monthlyInstallment

  if (monthlyRate === 0) {
    monthlyInstallment = principal / totalMonths
  } else {
    const factor = Math.pow(1 + monthlyRate, totalMonths)
    monthlyInstallment = (principal * (monthlyRate * factor)) / (factor - 1)
  }

  const totalPayment = monthlyInstallment * totalMonths
  const totalInterest = totalPayment - principal

  result.value = {
    monthlyText: formatCurrency(monthlyInstallment),
    principalText: formatCurrency(principal),
    interestText: formatCurrency(totalInterest),
    totalPaymentText: formatCurrency(totalPayment),
    tenorLabel: `${totalMonths.toLocaleString('id-ID')} bulan`
  }
}

function resetLoanForm() {
  form.principal = ''
  form.annualRate = ''
  form.tenor = ''
  form.tenorUnit = 'months'
  result.value = null
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-hand-holding-dollar"></i> Keuangan &amp; Cicilan
        </div>
        <h1 class="h2 hero-title">Kalkulator Cicilan Pinjaman</h1>
        <p class="text-muted mb-0">
          Hitung estimasi cicilan per bulan, total bunga, dan total pembayaran pinjaman secara cepat.
        </p>
      </div>

      <div class="row justify-content-center">
        <div class="col-12 col-xl-10">
          <div class="tool-box">
            <div class="row g-4 align-items-stretch">
              <!-- KOLOM KIRI: Form Input -->
              <div class="col-lg-6">
                <form novalidate @submit.prevent="calculateLoan">
                  <div class="mb-3">
                    <label for="loanPrincipal" class="form-label">Jumlah Pinjaman (Rp)</label>
                    <input
                      id="loanPrincipal"
                      v-model="form.principal"
                      type="number"
                      class="form-control"
                      min="1"
                      step="any"
                      placeholder="Contoh: 25000000"
                      required
                    />
                  </div>

                  <div class="mb-3">
                    <label for="annualRate" class="form-label">Suku Bunga Tahunan (% / tahun)</label>
                    <input
                      id="annualRate"
                      v-model="form.annualRate"
                      type="number"
                      class="form-control"
                      min="0"
                      max="100"
                      step="any"
                      placeholder="Contoh: 12 (isi 0 jika tanpa bunga)"
                      required
                    />
                  </div>

                  <div class="mb-4">
                    <label for="loanTenor" class="form-label">Jangka Waktu (Tenor)</label>
                    <div class="input-group">
                      <input
                        id="loanTenor"
                        v-model="form.tenor"
                        type="number"
                        class="form-control"
                        min="1"
                        step="any"
                        placeholder="Contoh: 12"
                        required
                      />
                      <select
                        v-model="form.tenorUnit"
                        class="form-select"
                        style="max-width: 135px;"
                        aria-label="Satuan tenor"
                      >
                        <option value="months">Bulan</option>
                        <option value="years">Tahun</option>
                      </select>
                    </div>
                  </div>

                  <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-accent flex-grow-1">
                      <i class="fas fa-calculator me-1"></i> Hitung Cicilan
                    </button>
                    <button
                      type="button"
                      class="btn btn-soft-secondary"
                      @click="resetLoanForm"
                    >
                      <i class="fas fa-rotate-left"></i> Reset
                    </button>
                  </div>
                </form>
              </div>

              <!-- KOLOM KANAN: Panel Hasil -->
              <div class="col-lg-6 result-column-divider d-flex flex-column justify-content-center">
                <div v-if="!result" class="text-center text-muted py-4">
                  <i class="fas fa-money-check-dollar fa-2x mb-2 opacity-50"></i>
                  <p class="small mb-0">
                    Masukkan jumlah pinjaman, bunga tahunan, dan tenor di samping lalu klik <strong>Hitung Cicilan</strong>.
                  </p>
                </div>

                <div v-else class="result-panel w-100">
                  <div class="text-center pb-3 mb-3 border-bottom">
                    <div class="small text-muted mb-1">Estimasi Cicilan Bulanan</div>
                    <div class="h3 fw-bold mb-1" style="color: var(--accent-hover);">
                      {{ result.monthlyText }}
                    </div>
                    <div class="small text-muted">
                      Selama <strong>{{ result.tenorLabel }}</strong>
                    </div>
                  </div>

                  <div class="p-3 rounded-3 bg-white border">
                    <div class="d-flex justify-content-between small text-muted mb-2">
                      <span>Pokok Pinjaman</span>
                      <strong class="text-dark">{{ result.principalText }}</strong>
                    </div>
                    <div class="d-flex justify-content-between small text-muted mb-2">
                      <span>Total Bunga</span>
                      <strong class="text-dark">{{ result.interestText }}</strong>
                    </div>
                    <hr class="my-2" style="border-color: var(--border-color);" />
                    <div class="d-flex justify-content-between small">
                      <span class="fw-semibold text-dark">Total Pembayaran</span>
                      <strong class="text-dark">{{ result.totalPaymentText }}</strong>
                    </div>
                  </div>

                  <p class="text-muted mt-3 mb-0" style="font-size: 0.78rem;">
                    *Simulasi menggunakan skema anuitas tetap bulanan dan belum termasuk biaya admin, provisi, atau asuransi jika ada.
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

<style scoped>
@media (min-width: 992px) {
  .result-column-divider {
    border-left: 1px solid rgba(0, 0, 0, 0.08);
    padding-left: 1.75rem;
  }
}
</style>