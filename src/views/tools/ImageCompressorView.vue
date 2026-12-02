<script setup>
import { ref, reactive, computed, onUnmounted } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const fileInputRef = ref(null)
const isDragging = ref(false)
const isProcessing = ref(false)

const originalFile = ref(null)
const originalPreviewUrl = ref('')
const originalDimensions = reactive({ width: 0, height: 0 })

const compressedBlob = ref(null)
const compressedPreviewUrl = ref('')
const outputDimensions = reactive({ width: 0, height: 0 })

const settings = reactive({
  width: '',
  height: '',
  lockAspectRatio: true,
  quality: 80,
  format: 'image/webp'
})

const formatOptions = [
  { value: 'image/webp', label: 'WebP (Ukuran paling kecil & modern)', ext: 'webp' },
  { value: 'image/jpeg', label: 'JPEG (Cocok untuk foto)', ext: 'jpg' },
  { value: 'image/png', label: 'PNG (Tanpa kompresi lossy / transparan)', ext: 'png' }
]

const isLosslessPng = computed(() => settings.format === 'image/png')

const compressionSummary = computed(() => {
  if (!originalFile.value || !compressedBlob.value) return null

  const origSize = originalFile.value.size
  const newSize = compressedBlob.value.size
  const diffBytes = origSize - newSize
  const percent = origSize > 0 ? ((diffBytes / origSize) * 100).toFixed(1) : 0

  return {
    originalSizeText: formatBytes(origSize),
    compressedSizeText: formatBytes(newSize),
    isSmaller: diffBytes > 0,
    percentText: `${Math.abs(Number(percent))}%`
  }
})

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / Math.pow(1024, i)
  return `${value.toFixed(i === 0 ? 0 : 2).replace('.', ',')} ${units[i]}`
}

function revokeUrls() {
  if (originalPreviewUrl.value) {
    URL.revokeObjectURL(originalPreviewUrl.value)
    originalPreviewUrl.value = ''
  }
  if (compressedPreviewUrl.value) {
    URL.revokeObjectURL(compressedPreviewUrl.value)
    compressedPreviewUrl.value = ''
  }
}

function loadImageFile(file) {
  if (!file) return

  if (!file.type.startsWith('image/')) {
    showAlert(
      'Format File Tidak Didukung',
      'Silakan pilih file gambar yang valid (JPG, PNG, WebP, atau GIF).',
      'warning'
    )
    return
  }

  if (file.size > 25 * 1024 * 1024) {
    showAlert(
      'Ukuran File Terlalu Besar',
      'Pilih gambar dengan ukuran maksimal 25 MB agar pemrosesan browser tetap ringan.',
      'warning'
    )
    return
  }

  revokeUrls()
  compressedBlob.value = null

  const objectUrl = URL.createObjectURL(file)
  const img = new Image()

  img.onload = () => {
    originalFile.value = file
    originalPreviewUrl.value = objectUrl
    originalDimensions.width = img.naturalWidth
    originalDimensions.height = img.naturalHeight

    settings.width = img.naturalWidth
    settings.height = img.naturalHeight
    outputDimensions.width = img.naturalWidth
    outputDimensions.height = img.naturalHeight

    // Otomatis sesuaikan format default berdasarkan tipe file asal
    if (file.type === 'image/png') {
      settings.format = 'image/webp'
    } else if (file.type === 'image/jpeg') {
      settings.format = 'image/jpeg'
    } else {
      settings.format = 'image/webp'
    }

    processImage()
  }

  img.onerror = () => {
    URL.revokeObjectURL(objectUrl)
    showAlert(
      'Gagal Memuat Gambar',
      'File gambar tidak dapat dibaca atau rusak.',
      'danger'
    )
  }

  img.src = objectUrl
}

function handleFileChange(event) {
  const file = event.target.files?.[0]
  if (file) loadImageFile(file)
}

function handleDrop(event) {
  isDragging.value = false
  const file = event.dataTransfer?.files?.[0]
  if (file) loadImageFile(file)
}

function onWidthInput() {
  if (!settings.lockAspectRatio || !originalDimensions.width || !originalDimensions.height) return
  const w = parseInt(settings.width, 10)
  if (!Number.isNaN(w) && w > 0) {
    settings.height = Math.max(1, Math.round((w * originalDimensions.height) / originalDimensions.width))
  }
}

function onHeightInput() {
  if (!settings.lockAspectRatio || !originalDimensions.width || !originalDimensions.height) return
  const h = parseInt(settings.height, 10)
  if (!Number.isNaN(h) && h > 0) {
    settings.width = Math.max(1, Math.round((h * originalDimensions.width) / originalDimensions.height))
  }
}

function applyScalePreset(scale) {
  if (!originalDimensions.width || !originalDimensions.height) return
  settings.width = Math.max(1, Math.round(originalDimensions.width * scale))
  settings.height = Math.max(1, Math.round(originalDimensions.height * scale))
  processImage()
}

function processImage() {
  if (!originalPreviewUrl.value) {
    showAlert(
      'Belum Ada Gambar',
      'Pilih atau seret file gambar terlebih dahulu.',
      'warning'
    )
    return
  }

  const targetWidth = parseInt(settings.width, 10)
  const targetHeight = parseInt(settings.height, 10)

  if (
    Number.isNaN(targetWidth) ||
    Number.isNaN(targetHeight) ||
    targetWidth < 1 ||
    targetHeight < 1 ||
    targetWidth > 10000 ||
    targetHeight > 10000
  ) {
    showAlert(
      'Dimensi Tidak Valid',
      'Masukkan lebar dan tinggi gambar antara 1 hingga 10.000 piksel.',
      'warning'
    )
    return
  }

  isProcessing.value = true
  const img = new Image()

  img.onload = () => {
    const canvas = document.createElement('canvas')
    canvas.width = targetWidth
    canvas.height = targetHeight

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      isProcessing.value = false
      showAlert('Gagal Memproses', 'Browser tidak mendukung kanvas 2D.', 'danger')
      return
    }

    // Beri latar putih jika konversi ke JPEG agar area transparan tidak menjadi hitam
    if (settings.format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, targetWidth, targetHeight)
    }

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight)

    const qualityRatio = Math.min(1, Math.max(0.05, Number(settings.quality) / 100))

    canvas.toBlob(
      (blob) => {
        isProcessing.value = false
        if (!blob) {
          showAlert('Gagal Mengompres', 'Terjadi kendala saat membuat file hasil.', 'danger')
          return
        }

        if (compressedPreviewUrl.value) {
          URL.revokeObjectURL(compressedPreviewUrl.value)
        }

        compressedBlob.value = blob
        compressedPreviewUrl.value = URL.createObjectURL(blob)
        outputDimensions.width = targetWidth
        outputDimensions.height = targetHeight
      },
      settings.format,
      qualityRatio
    )
  }

  img.onerror = () => {
    isProcessing.value = false
    showAlert('Gagal Memproses', 'Tidak dapat merender ulang gambar.', 'danger')
  }

  img.src = originalPreviewUrl.value
}

function downloadImage() {
  if (!compressedBlob.value || !compressedPreviewUrl.value || !originalFile.value) return

  const selectedFmt = formatOptions.find((f) => f.value === settings.format)
  const ext = selectedFmt ? selectedFmt.ext : 'webp'
  const baseName = originalFile.value.name.replace(/\.[^/.]+$/, '') || 'gambar'

  const link = document.createElement('a')
  link.href = compressedPreviewUrl.value
  link.download = `${baseName}-mytools.${ext}`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function resetTool() {
  revokeUrls()
  originalFile.value = null
  compressedBlob.value = null
  originalDimensions.width = 0
  originalDimensions.height = 0
  outputDimensions.width = 0
  outputDimensions.height = 0

  settings.width = ''
  settings.height = ''
  settings.lockAspectRatio = true
  settings.quality = 80
  settings.format = 'image/webp'

  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

onUnmounted(() => {
  revokeUrls()
})
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-compress"></i> Utilitas Gambar
        </div>
        <h1 class="h2 hero-title">Kompres &amp; Ubah Ukuran Gambar</h1>
        <p class="text-muted mb-0">
          Kecilkan ukuran file dan ubah dimensi foto langsung di browser tanpa unggah ke server.
        </p>
      </div>

      <div class="row justify-content-center">
        <div class="col-12 col-xl-10">
          <div class="tool-box">
            <div class="row g-4 align-items-stretch">
              <!-- KOLOM KIRI: Unggah & Pengaturan -->
              <div class="col-lg-6">
                <!-- Dropzone Pilih File -->
                <div class="mb-3">
                  <label class="form-label">Pilih Gambar</label>
                  <div
                    class="upload-dropzone text-center p-4 rounded-3"
                    :class="{ 'is-dragging': isDragging }"
                    role="button"
                    tabindex="0"
                    @click="fileInputRef?.click()"
                    @keydown.enter.prevent="fileInputRef?.click()"
                    @dragover.prevent="isDragging = true"
                    @dragleave.prevent="isDragging = false"
                    @drop.prevent="handleDrop"
                  >
                    <input
                      ref="fileInputRef"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      class="d-none"
                      @change="handleFileChange"
                    />
                    <i class="fas fa-cloud-arrow-up fa-2x mb-2 opacity-75" style="color: var(--accent-color)"></i>
                    <div class="fw-semibold small mb-1">
                      {{ originalFile ? originalFile.name : 'Klik untuk memilih atau seret gambar ke sini' }}
                    </div>
                    <div class="text-muted" style="font-size: 0.78rem;">
                      <template v-if="originalFile">
                        Asli: {{ originalDimensions.width }} × {{ originalDimensions.height }} px
                        ({{ formatBytes(originalFile.size) }})
                      </template>
                      <template v-else>
                        Mendukung JPG, PNG, WebP (Maks. 25 MB) — 100% diproses lokal
                      </template>
                    </div>
                  </div>
                </div>

                <!-- Preset Skala Cepat -->
                <div v-if="originalFile" class="mb-3">
                  <label class="form-label d-block">Skala Cepat</label>
                  <div class="btn-group btn-group-sm w-100" role="group" aria-label="Preset skala dimensi">
                    <button type="button" class="btn btn-soft-secondary" @click="applyScalePreset(0.25)">25%</button>
                    <button type="button" class="btn btn-soft-secondary" @click="applyScalePreset(0.5)">50%</button>
                    <button type="button" class="btn btn-soft-secondary" @click="applyScalePreset(0.75)">75%</button>
                    <button type="button" class="btn btn-soft-secondary" @click="applyScalePreset(1)">100% (Asli)</button>
                  </div>
                </div>

                <!-- Dimensi Lebar & Tinggi -->
                <div class="row g-2 mb-2">
                  <div class="col-6">
                    <label for="imgWidth" class="form-label">Lebar (px)</label>
                    <input
                      id="imgWidth"
                      v-model="settings.width"
                      type="number"
                      min="1"
                      max="10000"
                      class="form-control"
                      placeholder="Lebar"
                      :disabled="!originalFile"
                      @input="onWidthInput"
                    />
                  </div>
                  <div class="col-6">
                    <label for="imgHeight" class="form-label">Tinggi (px)</label>
                    <input
                      id="imgHeight"
                      v-model="settings.height"
                      type="number"
                      min="1"
                      max="10000"
                      class="form-control"
                      placeholder="Tinggi"
                      :disabled="!originalFile"
                      @input="onHeightInput"
                    />
                  </div>
                </div>

                <div class="form-check mb-3">
                  <input
                    id="lockAspectRatio"
                    v-model="settings.lockAspectRatio"
                    class="form-check-input"
                    type="checkbox"
                    :disabled="!originalFile"
                  />
                  <label class="form-check-label small" for="lockAspectRatio">
                    Kunci rasio aspek (proporsional)
                  </label>
                </div>

                <!-- Format Output -->
                <div class="mb-3">
                  <label for="outputFormat" class="form-label">Format Hasil</label>
                  <select
                    id="outputFormat"
                    v-model="settings.format"
                    class="form-select"
                    :disabled="!originalFile"
                  >
                    <option
                      v-for="fmt in formatOptions"
                      :key="fmt.value"
                      :value="fmt.value"
                    >
                      {{ fmt.label }}
                    </option>
                  </select>
                </div>

                <!-- Kualitas Kompresi -->
                <div class="mb-4">
                  <div class="d-flex justify-content-between align-items-center mb-1">
                    <label for="qualityRange" class="form-label mb-0">Kualitas Kompresi</label>
                    <span class="badge bg-light text-dark border">
                      {{ isLosslessPng ? 'Lossless (PNG)' : `${settings.quality}%` }}
                    </span>
                  </div>
                  <input
                    id="qualityRange"
                    v-model.number="settings.quality"
                    type="range"
                    class="form-range"
                    min="10"
                    max="100"
                    step="5"
                    :disabled="!originalFile || isLosslessPng"
                  />
                  <div class="d-flex justify-content-between text-muted" style="font-size: 0.74rem;">
                    <span>File lebih kecil</span>
                    <span>Kualitas lebih tajam</span>
                  </div>
                </div>

                <!-- Tombol Aksi -->
                <div class="d-flex gap-2">
                  <button
                    type="button"
                    class="btn btn-accent flex-grow-1"
                    :disabled="!originalFile || isProcessing"
                    @click="processImage"
                  >
                    <i class="fas fa-wand-magic-sparkles me-1"></i>
                    {{ isProcessing ? 'Memproses...' : 'Terapkan & Kompres' }}
                  </button>
                  <button
                    type="button"
                    class="btn btn-soft-secondary"
                    :disabled="!originalFile"
                    @click="resetTool"
                  >
                    <i class="fas fa-rotate-left"></i> Reset
                  </button>
                </div>
              </div>

              <!-- KOLOM KANAN: Pratinjau & Perbandingan Ukuran -->
              <div class="col-lg-6 result-column-divider d-flex flex-column justify-content-center">
                <div v-if="!compressedPreviewUrl" class="text-center text-muted py-4">
                  <i class="fas fa-image fa-2x mb-2 opacity-50"></i>
                  <p class="small mb-0">
                    Pilih gambar di samping untuk melihat pratinjau hasil kompresi dan perbandingan ukurannya di sini.
                  </p>
                </div>

                <div v-else class="result-panel text-center w-100">
                  <div class="small text-muted mb-2">Pratinjau Hasil</div>

                  <div class="preview-image-box bg-white p-2 rounded-3 border mb-3 d-flex align-items-center justify-content-center">
                    <img
                      :src="compressedPreviewUrl"
                      alt="Pratinjau gambar terkompresi"
                      class="img-fluid rounded-2"
                      style="max-height: 230px; object-fit: contain;"
                    />
                  </div>

                  <!-- Ringkasan Ukuran -->
                  <div v-if="compressionSummary" class="row g-2 text-center mb-3">
                    <div class="col-6">
                      <div class="p-2 rounded-3 border h-100">
                        <div class="text-muted" style="font-size: 0.74rem;">Ukuran Awal</div>
                        <div class="fw-bold small">{{ compressionSummary.originalSizeText }}</div>
                        <div class="text-muted" style="font-size: 0.72rem;">
                          {{ originalDimensions.width }} × {{ originalDimensions.height }} px
                        </div>
                      </div>
                    </div>
                    <div class="col-6">
                      <div class="p-2 rounded-3 border border-primary h-100"">
                        <div class="fw-semibold" style="font-size: 0.74rem; color: var(--accent-color)">Ukuran Hasil</div>
                        <div class="fw-bold small" style="color: var(--accent-color)">{{ compressionSummary.compressedSizeText }}</div>
                        <div class="text-muted" style="font-size: 0.72rem;">
                          {{ outputDimensions.width }} × {{ outputDimensions.height }} px
                        </div>
                      </div>
                    </div>
                  </div>

                  <div v-if="compressionSummary" class="small mb-3">
                    <span
                      v-if="compressionSummary.isSmaller"
                      class="badge bg-success-subtle text-success border border-success-subtle px-3 py-2"
                    >
                      <i class="fas fa-arrow-down me-1"></i>
                      Lebih hemat {{ compressionSummary.percentText }} dari ukuran awal
                    </span>
                    <span
                      v-else
                      class="badge d-inline-block w-100 text-wrap lh-sm bg-warning-subtle text-warning border border-warning-subtle px-3 py-2"
                    >
                      Ukuran bertambah {{ compressionSummary.percentText }} — coba turunkan kualitas atau pilih WebP
                    </span>
                  </div>

                  <button type="button" class="btn btn-modern w-100 justify-content-center" @click="downloadImage">
                    <i class="fas fa-download me-1"></i> Unduh Gambar Hasil
                  </button>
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
.upload-dropzone {
  border: 1.5px dashed rgba(15, 23, 42, 0.22);
  background-color: var(--bg-surface, #f8fafc);
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.upload-dropzone:hover,
.upload-dropzone.is-dragging {
  border-color: var(--accent-color, #10b981);
  background-color: rgba(16, 185, 129, 0.06);
}

.preview-image-box {
  min-height: 170px;
}

@media (min-width: 992px) {
  .result-column-divider {
    border-left: 1px solid rgba(0, 0, 0, 0.08);
    padding-left: 1.75rem;
  }
}
</style>