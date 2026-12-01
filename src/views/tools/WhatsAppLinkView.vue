<script setup>
import { ref, reactive, computed } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const form = reactive({
  number: '',
  message: ''
})

const result = ref(null)
const copied = ref(false)

const charCountText = computed(() => `${form.message.length} karakter`)

function normalizeWhatsAppNumber(rawInput) {
  let cleaned = (rawInput || '').replace(/[^\d+]/g, '')
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.slice(1)
  }
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1)
  }
  return cleaned
}

function generateWhatsAppLink() {
  const rawNumber = form.number.trim()
  const message = form.message.trim()
  const normalizedNumber = normalizeWhatsAppNumber(rawNumber)

  if (!normalizedNumber || normalizedNumber.length < 9 || normalizedNumber.length > 15) {
    showAlert(
      'Nomor Tidak Valid',
      'Masukkan nomor WhatsApp yang valid (minimal 9 digit, contoh: 081234567890 atau 6281234567890).',
      'warning'
    )
    return
  }

  const encodedMessage = message ? `?text=${encodeURIComponent(message)}` : ''
  const finalUrl = `https://wa.me/${normalizedNumber}${encodedMessage}`

  result.value = {
    url: finalUrl,
    formattedNumber: `+${normalizedNumber}`,
    messagePreview: message || '(Tanpa pesan pembuka)'
  }
  copied.value = false
}

async function copyWhatsAppLink() {
  const value = result.value?.url || ''

  if (!value) {
    showAlert(
      'Belum Ada Tautan',
      'Buat tautan WhatsApp terlebih dahulu sebelum menyalin.',
      'warning'
    )
    return
  }

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(value)
    } else {
      const tempInput = document.createElement('input')
      tempInput.value = value
      document.body.appendChild(tempInput)
      tempInput.select()
      document.execCommand('copy')
      document.body.removeChild(tempInput)
    }

    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    showAlert(
      'Gagal Menyalin',
      'Tidak dapat menyalin tautan secara otomatis. Silakan salin manual.',
      'danger'
    )
  }
}

function resetWhatsAppForm() {
  form.number = ''
  form.message = ''
  result.value = null
  copied.value = false
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fab fa-whatsapp"></i> Produktivitas &amp; Komunikasi
        </div>
        <h1 class="h2 hero-title">Generator Tautan WhatsApp</h1>
        <p class="text-muted mb-0">
          Buat tautan chat WhatsApp instan lengkap dengan pesan pembuka tanpa perlu menyimpan nomor kontak.
        </p>
      </div>

      <div class="row g-4 justify-content-center align-items-stretch">
        <!-- Kolom Kiri: Form Input -->
        <div class="col-lg-6">
          <div class="tool-box h-100 d-flex flex-column justify-content-between">
            <form novalidate @submit.prevent="generateWhatsAppLink">
              <div class="mb-3">
                <label for="waNumberInput" class="form-label">Nomor WhatsApp Tujuan</label>
                <input
                  id="waNumberInput"
                  v-model="form.number"
                  type="tel"
                  class="form-control"
                  placeholder="Contoh: 081234567890 atau 6281234567890"
                  required
                />
                <div class="form-text">
                  Awali dengan 08, 628, atau +62. Format otomatis disesuaikan ke standar internasional.
                </div>
              </div>

              <div class="mb-4">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <label for="waMessageInput" class="form-label mb-0">Pesan Pembuka (Opsional)</label>
                  <span class="small text-muted">{{ charCountText }}</span>
                </div>
                <textarea
                  id="waMessageInput"
                  v-model="form.message"
                  class="form-control"
                  rows="4"
                  placeholder="Halo kak, saya ingin menanyakan informasi produk/layanan..."
                ></textarea>
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-accent flex-grow-1">
                  <i class="fas fa-link me-1"></i> Buat Tautan
                </button>
                <button
                  type="button"
                  class="btn btn-soft-secondary"
                  @click="resetWhatsAppForm"
                >
                  <i class="fas fa-rotate-left"></i> Reset
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- Kolom Kanan: Panel Hasil -->
        <div class="col-lg-6">
          <div class="tool-box h-100 d-flex flex-column justify-content-center">
            <!-- Placeholder Sebelum Dibuat -->
            <div v-if="!result" class="text-center py-4 text-muted">
              <div class="mb-2" style="color: var(--accent-color, #10b981);">
                <i class="fab fa-whatsapp fa-2x"></i>
              </div>
              <div class="fw-semibold text-dark mb-1">Tautan Belum Dibuat</div>
              <p class="small mb-0">
                Masukkan nomor WhatsApp di samping lalu klik <strong>Buat Tautan</strong> untuk menghasilkan link <code>wa.me</code> yang siap dibagikan.
              </p>
            </div>

            <!-- Hasil Setelah Dibuat -->
            <div v-else class="result-panel w-100">
              <div class="mb-3">
                <label for="waGeneratedUrl" class="form-label">Tautan WhatsApp Siap Pakai</label>
                <div class="input-group">
                  <input
                    id="waGeneratedUrl"
                    :value="result.url"
                    type="text"
                    class="form-control bg-white"
                    readonly
                  />
                  <button
                    type="button"
                    class="btn btn-accent"
                    data-tooltip="Salin Tautan"
                    @click="copyWhatsAppLink"
                  >
                    <template v-if="copied">
                      <i class="fas fa-check me-1"></i> Tersalin
                    </template>
                    <template v-else>
                      <i class="fas fa-copy me-1"></i> Salin
                    </template>
                  </button>
                </div>
              </div>

              <div class="p-3 rounded-3 bg-white border mb-3">
                <div class="small fw-semibold mb-2">Ringkasan Tautan</div>
                <div class="d-flex justify-content-between small text-muted mb-1">
                  <span>Nomor Terformat</span>
                  <strong class="text-dark">{{ result.formattedNumber }}</strong>
                </div>
                <div class="small text-muted mb-1">Isi Pesan:</div>
                <div class="small text-dark p-2 rounded bg-light">{{ result.messagePreview }}</div>
              </div>

              <div class="d-grid">
                <a
                  :href="result.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-modern"
                >
                  <i class="fab fa-whatsapp me-1"></i> Buka Chat di WhatsApp
                  <i class="fas fa-arrow-up-right-from-square fa-xs ms-1"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    <ToolRecommendations />
    </div>
  </main>
</template>