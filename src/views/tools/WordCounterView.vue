<script setup>
import { ref, computed } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const textInput = ref('')

const stats = computed(() => {
  const text = textInput.value
  const trimmed = text.trim()

  const words = trimmed ? trimmed.split(/\s+/).length : 0
  const charWithSpace = text.length
  const charNoSpace = text.replace(/\s/g, '').length
  const sentences = trimmed
    ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
    : 0

  const totalSeconds = Math.ceil((words / 200) * 60)
  let readingTime = '0 detik'
  if (words > 0) {
    if (totalSeconds < 60) {
      readingTime = `${totalSeconds} detik`
    } else {
      const menit = Math.floor(totalSeconds / 60)
      const sisaDetik = totalSeconds % 60
      readingTime = sisaDetik > 0 ? `${menit} menit ${sisaDetik} detik` : `${menit} menit`
    }
  }

  return {
    wordCount: words.toLocaleString('id-ID'),
    charWithSpace: charWithSpace.toLocaleString('id-ID'),
    charNoSpace: charNoSpace.toLocaleString('id-ID'),
    sentenceCount: sentences.toLocaleString('id-ID'),
    readingTime
  }
})

async function copyText() {
  if (!textInput.value.trim()) {
    showAlert(
      'Teks Kosong',
      'Tidak ada teks yang dapat disalin. Silakan ketik atau tempel teks terlebih dahulu.',
      'warning'
    )
    return
  }

  try {
    await navigator.clipboard.writeText(textInput.value)
    showAlert(
      'Berhasil Disalin',
      'Teks telah disalin ke clipboard.',
      'success'
    )
  } catch {
    const textareaEl = document.getElementById('textInput')
    if (textareaEl) {
      textareaEl.select()
      document.execCommand('copy')
    }
    showAlert(
      'Berhasil Disalin',
      'Teks telah disalin ke clipboard.',
      'success'
    )
  }
}

function clearTextCounter() {
  if (!textInput.value) {
    showAlert(
      'Sudah Kosong',
      'Area teks sudah kosong.',
      'warning'
    )
    return
  }

  textInput.value = ''
  document.getElementById('textInput')?.focus()
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-file-lines"></i> Produktivitas &amp; Teks
        </div>
        <h1 class="h2 hero-title">Penghitung Kata &amp; Karakter</h1>
        <p class="text-muted mb-0">
          Hitung jumlah kata, karakter, kalimat, dan perkiraan waktu baca secara langsung.
        </p>
      </div>

      <div class="row justify-content-center">
        <div class="col-lg-8">
          <div class="tool-box">
            <!-- Statistik Ringkas -->
            <div class="row row-cols-2 row-cols-md-4 g-3 mb-4">
              <div class="col">
                <div class="stat-card">
                  <div class="stat-value">{{ stats.wordCount }}</div>
                  <div class="stat-label">Kata</div>
                </div>
              </div>
              <div class="col">
                <div class="stat-card">
                  <div class="stat-value">{{ stats.charWithSpace }}</div>
                  <div class="stat-label">Karakter (Spasi)</div>
                </div>
              </div>
              <div class="col">
                <div class="stat-card">
                  <div class="stat-value">{{ stats.charNoSpace }}</div>
                  <div class="stat-label">Tanpa Spasi</div>
                </div>
              </div>
              <div class="col">
                <div class="stat-card">
                  <div class="stat-value">{{ stats.sentenceCount }}</div>
                  <div class="stat-label">Kalimat</div>
                </div>
              </div>
            </div>

            <!-- Area Input Teks -->
            <div class="mb-3">
              <label for="textInput" class="form-label">Teks Anda</label>
              <textarea
                id="textInput"
                v-model="textInput"
                class="word-textarea w-100"
                rows="8"
                placeholder="Ketik atau tempel (paste) teks di sini..."
              ></textarea>
            </div>

            <!-- Info Tambahan & Tombol Aksi -->
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
              <div class="small text-muted">
                <i class="far fa-clock me-1"></i> Perkiraan waktu baca:
                <strong>{{ stats.readingTime }}</strong>
              </div>
              <div class="d-flex gap-2">
                <button
                  type="button"
                  class="btn btn-accent"
                  @click="copyText"
                >
                  <i class="far fa-copy me-1"></i> Salin Teks
                </button>
                <button
                  type="button"
                  class="btn btn-soft-secondary"
                  @click="clearTextCounter"
                >
                  <i class="fas fa-trash-can me-1"></i> Bersihkan
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    <ToolRecommendations />
    </div>
  </main>
</template>