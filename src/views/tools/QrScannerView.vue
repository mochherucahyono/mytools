<script setup>
import { ref, onUnmounted } from 'vue'
import jsQR from 'jsqr'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const activeMode = ref('image') // 'image' | 'camera'
const isDragging = ref(false)
const isCameraRunning = ref(false)
const fileInputRef = ref(null)
const videoRef = ref(null)
const canvasRef = ref(null)

const scanResult = ref('')
const copied = ref(false)

let animationFrameId = null
let mediaStream = null

function isHttpUrl(text) {
  return /^https?:\/\/[^\s]+$/i.test(String(text || '').trim())
}

function stopCamera() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop())
    mediaStream = null
  }
  if (videoRef.value) {
    videoRef.value.srcObject = null
  }
  isCameraRunning.value = false
}

function handleDecodedText(rawText) {
  const cleaned = String(rawText || '').trim()
  if (!cleaned) return
  scanResult.value = cleaned
  copied.value = false
}

function scanImageFile(file) {
  if (!file) return

  if (!file.type.startsWith('image/')) {
    showAlert(
      'Format File Tidak Didukung',
      'Pilih file gambar yang valid (PNG, JPG, atau WebP) berisi QR Code.',
      'warning'
    )
    return
  }

  scanResult.value = ''
  copied.value = false

  const reader = new FileReader()
  reader.onload = (event) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight

      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) {
        showAlert('Gagal Memindai', 'Browser tidak mendukung kanvas 2D.', 'danger')
        return
      }

      ctx.drawImage(img, 0, 0)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth'
      })

      if (code && code.data) {
        handleDecodedText(code.data)
      } else {
        showAlert(
          'QR Code Tidak Terdeteksi',
          'Tidak ditemukan QR Code yang jelas pada gambar tersebut. Coba gambar dengan kontras lebih baik.',
          'warning'
        )
      }
    }
    img.onerror = () => {
      showAlert('Gagal Memuat Gambar', 'File gambar tidak dapat dibaca.', 'danger')
    }
    img.src = event.target?.result
  }
  reader.readAsDataURL(file)
}

function handleFileChange(event) {
  const file = event.target.files?.[0]
  if (file) scanImageFile(file)
}

function handleDrop(event) {
  isDragging.value = false
  const file = event.dataTransfer?.files?.[0]
  if (file) scanImageFile(file)
}

function scanCameraFrame() {
  if (!isCameraRunning.value || !videoRef.value || !canvasRef.value) return

  const video = videoRef.value
  const canvas = canvasRef.value

  if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0 && video.videoHeight > 0) {
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth'
      })

      if (code && code.data) {
        handleDecodedText(code.data)
        stopCamera()
        return
      }
    }
  }

  animationFrameId = requestAnimationFrame(scanCameraFrame)
}

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showAlert(
      'Kamera Tidak Didukung',
      'Browser atau perangkat ini tidak mendukung akses kamera langsung.',
      'warning'
    )
    return
  }

  scanResult.value = ''
  copied.value = false
  stopCamera()

  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false
    })

    if (!videoRef.value) return
    videoRef.value.srcObject = mediaStream
    await videoRef.value.play()
    isCameraRunning.value = true
    animationFrameId = requestAnimationFrame(scanCameraFrame)
  } catch (err) {
    stopCamera()
    showAlert(
      'Akses Kamera Gagal',
      'Izinkan akses kamera pada browser atau pastikan situs diakses lewat HTTPS / localhost.',
      'danger'
    )
  }
}

function switchMode(mode) {
  if (mode === activeMode.value) return
  stopCamera()
  activeMode.value = mode
  scanResult.value = ''
  copied.value = false
}

async function copyResult() {
  if (!scanResult.value) return
  try {
    await navigator.clipboard.writeText(scanResult.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    showAlert('Gagal Menyalin', 'Tidak dapat menyalin teks ke clipboard.', 'warning')
  }
}

function resetScanner() {
  stopCamera()
  scanResult.value = ''
  copied.value = false
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

onUnmounted(() => {
  stopCamera()
})
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-camera"></i> Utilitas Digital
        </div>
        <h1 class="h2 hero-title">Pemindai QR</h1>
        <p class="text-muted mb-0">
          Baca isi QR Code langsung dari kamera atau unggah gambar secara instan di browser.
        </p>
      </div>

      <div class="row justify-content-center">
        <div class="col-12 col-xl-10">
          <div class="tool-box">
            <div class="row g-4 align-items-stretch">
              <!-- KOLOM KIRI: Mode & Sumber Input -->
              <div class="col-lg-6">
                <div class="btn-group w-100 mb-4" role="group" aria-label="Mode pemindai QR">
                  <button
                    type="button"
                    :class="activeMode === 'image' ? 'btn btn-accent active' : 'btn btn-soft-secondary'"
                    @click="switchMode('image')"
                  >
                    <i class="fas fa-image me-1"></i> Dari Gambar
                  </button>
                  <button
                    type="button"
                    :class="activeMode === 'camera' ? 'btn btn-accent active' : 'btn btn-soft-secondary'"
                    @click="switchMode('camera')"
                  >
                    <i class="fas fa-video me-1"></i> Kamera Langsung
                  </button>
                </div>

                <!-- Mode 1: Dari Gambar -->
                <div v-if="activeMode === 'image'" class="mb-4">
                  <label class="form-label">Unggah Gambar QR Code</label>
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
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      class="d-none"
                      @change="handleFileChange"
                    />
                    <i class="fas fa-qrcode fa-2x mb-2 opacity-75" style="color: var(--accent-color)"></i>
                    <div class="fw-semibold small mb-1">
                      Klik untuk pilih gambar atau seret ke sini
                    </div>
                    <div class="text-muted" style="font-size: 0.78rem;">
                      Mendukung PNG, JPG, dan WebP — diproses lokal di browser
                    </div>
                  </div>
                </div>

                <!-- Mode 2: Kamera Langsung -->
                <div v-else class="mb-4">
                  <div class="camera-box rounded-3 border bg-dark overflow-hidden mb-3 position-relative">
                    <video
                      ref="videoRef"
                      playsinline
                      muted
                      class="w-100 d-block"
                      style="max-height: 260px; object-fit: cover;"
                    ></video>
                    <canvas ref="canvasRef" class="d-none"></canvas>

                    <div
                      v-if="!isCameraRunning"
                      class="p-5 text-center text-white-50"
                    >
                      <i class="fas fa-video-slash fa-2x mb-2"></i>
                      <p class="small mb-0">
                        Kamera belum aktif. Klik <strong>Mulai Kamera</strong> lalu arahkan ke QR Code.
                      </p>
                    </div>
                  </div>

                  <div class="d-flex gap-2">
                    <button
                      v-if="!isCameraRunning"
                      type="button"
                      class="btn btn-accent flex-grow-1"
                      @click="startCamera"
                    >
                      <i class="fas fa-play me-1"></i> Mulai Kamera
                    </button>
                    <button
                      v-else
                      type="button"
                      class="btn btn-soft-secondary flex-grow-1"
                      @click="stopCamera"
                    >
                      <i class="fas fa-stop me-1"></i> Hentikan Kamera
                    </button>
                  </div>
                </div>

                <div class="d-grid">
                  <button
                    type="button"
                    class="btn btn-soft-secondary"
                    @click="resetScanner"
                  >
                    <i class="fas fa-rotate-left me-1"></i> Reset
                  </button>
                </div>
              </div>

              <!-- KOLOM KANAN: Hasil Pemindaian -->
              <div class="col-lg-6 result-column-divider d-flex flex-column justify-content-center">
                <div v-if="!scanResult" class="text-center text-muted py-4">
                  <i class="fas fa-magnifying-glass fa-2x mb-2 opacity-50"></i>
                  <p class="small mb-0">
                    Hasil pembacaan QR Code akan muncul di sini setelah gambar dipindai atau kamera mendeteksi kode.
                  </p>
                </div>

                <div v-else class="result-panel w-100">
                  <div class="small text-muted mb-2">Hasil Terbaca</div>
                  <div class="p-3 rounded-3 border mb-3 text-break" style="white-space: pre-wrap;">
                    {{ scanResult }}
                  </div>

                  <div class="d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      class="btn btn-modern flex-grow-1 justify-content-center"
                      @click="copyResult"
                    >
                      <i :class="copied ? 'fas fa-check me-1' : 'fas fa-copy me-1'"></i>
                      {{ copied ? 'Tersalin' : 'Salin Teks' }}
                    </button>
                    <a
                      v-if="isHttpUrl(scanResult)"
                      :href="scanResult"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn btn-accent"
                    >
                      <i class="fas fa-arrow-up-right-from-square me-1"></i> Buka Tautan
                    </a>
                  </div>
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

@media (min-width: 992px) {
  .result-column-divider {
    border-left: 1px solid rgba(0, 0, 0, 0.08);
    padding-left: 1.75rem;
  }
}
</style>