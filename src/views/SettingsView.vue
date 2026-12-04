<script setup>
import { ref } from 'vue'
import { useTheme } from '../composables/useTheme'
import { useSettings } from '../composables/useSettings'
import { useAlert } from '../composables/useAlert'

const APP_VERSION = '1.0.0'

const { preference, setPreference } = useTheme()
const {
  fontSize,
  reduceMotion,
  reduceMotionAktif,
  setFontSize,
  setReduceMotion,
  clearAllLocalData
} = useSettings()
const { showAlert } = useAlert()

const confirmDeleteStep = ref(false)

const themeOptions = [
  { key: 'light', label: 'Terang', icon: 'fas fa-sun' },
  { key: 'dark', label: 'Gelap', icon: 'fas fa-moon' },
  { key: 'system', label: 'Ikuti sistem', icon: 'fas fa-circle-half-stroke' }
]

const fontSizeOptions = [
  { key: 'small', label: 'Kecil', icon: 'fas fa-font' },
  { key: 'normal', label: 'Normal', icon: 'fas fa-font' },
  { key: 'large', label: 'Besar', icon: 'fas fa-font' }
]

function btnClass(aktif) {
  return aktif ? 'btn btn-accent flex-fill active' : 'btn btn-soft-secondary flex-fill'
}

function handleReduceMotionToggle(event) {
  setReduceMotion(Boolean(event.target.checked))
}

function handleResetMotionToSystem() {
  setReduceMotion(null)
}

function requestDeleteData() {
  confirmDeleteStep.value = true
}

function cancelDeleteData() {
  confirmDeleteStep.value = false
}

function executeDeleteData() {
  clearAllLocalData()
  confirmDeleteStep.value = false
  showAlert(
    'Data Dihapus',
    'Semua pengaturan lokal MyTools di perangkat ini telah dihapus dan dikembalikan ke nilai bawaan.',
    'success'
  )
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <!-- Header -->
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-gear"></i> Pengaturan
        </div>
        <h1 class="h2 hero-title">Pengaturan</h1>
        <p class="text-muted mb-0">
          Sesuaikan tampilan, kenyamanan membaca, dan kelola data lokal di browser Anda.
        </p>
      </div>

      <!-- Workspace 2 Kolom -->
      <div class="row justify-content-center">
        <div class="col-12 col-xl-10">
          <div class="tool-box">
            <div class="row g-4 align-items-stretch">
              <!-- KOLOM KIRI: Tampilan -->
              <div class="col-lg-6">
                <section aria-labelledby="headingTampilan">
                  <h2 id="headingTampilan" class="h5 fw-bold mb-3">Tampilan</h2>

                  <!-- Tema -->
                  <div class="mb-4">
                    <span id="labelTema" class="form-label d-block">Tema</span>
                    <div class="d-flex gap-2" role="group" aria-labelledby="labelTema">
                      <button
                        v-for="o in themeOptions"
                        :key="o.key"
                        type="button"
                        :class="btnClass(preference === o.key)"
                        :aria-pressed="preference === o.key"
                        @click="setPreference(o.key)"
                      >
                        <i :class="[o.icon, 'me-1']"></i> {{ o.label }}
                      </button>
                    </div>
                  </div>

                  <!-- Ukuran Teks -->
                  <div class="mb-4">
                    <span id="labelUkuranTeks" class="form-label d-block">Ukuran teks</span>
                    <div class="d-flex gap-2" role="group" aria-labelledby="labelUkuranTeks">
                      <button
                        v-for="o in fontSizeOptions"
                        :key="o.key"
                        type="button"
                        :class="btnClass(fontSize === o.key)"
                        :aria-pressed="fontSize === o.key"
                        @click="setFontSize(o.key)"
                      >
                        <i :class="[o.icon, 'me-1']"></i> {{ o.label }}
                      </button>
                    </div>
                    <p class="form-text mt-2 mb-0">
                      Contoh teks: Hitung cepat dan praktis langsung di browser Anda.
                    </p>
                  </div>

                  <!-- Kurangi Animasi -->
                  <div>
                    <div class="form-check form-switch">
                      <input
                        id="switchReduceMotion"
                        class="form-check-input"
                        type="checkbox"
                        role="switch"
                        :checked="reduceMotionAktif"
                        @change="handleReduceMotionToggle"
                      />
                      <label class="form-check-label" for="switchReduceMotion">
                        Kurangi animasi
                      </label>
                    </div>
                    <p class="form-text mt-1 mb-0">
                      <template v-if="reduceMotion === null">
                        Mengikuti pengaturan sistem.
                      </template>
                      <template v-else>
                        Mengurangi transisi dan animasi antarmuka sesuai pilihan Anda.
                      </template>
                    </p>
                    <div v-if="reduceMotion !== null" class="mt-2">
                      <button
                        type="button"
                        class="btn btn-soft-secondary btn-sm"
                        @click="handleResetMotionToSystem"
                      >
                        <i class="fas fa-rotate-left me-1"></i> Kembalikan ke pengaturan sistem
                      </button>
                    </div>
                  </div>
                </section>
              </div>

              <!-- KOLOM KANAN: Data Lokal & Privasi + Tentang Aplikasi -->
              <div class="col-lg-6">
                <section class="mb-4 pb-3 border-bottom" aria-labelledby="headingPrivasi">
                  <h2 id="headingPrivasi" class="h5 fw-bold mb-2">Data lokal &amp; privasi</h2>
                  <p class="text-muted small mb-2">
                    Seluruh perhitungan dan pemrosesan alat berjalan langsung di browser Anda. MyTools tidak memiliki akun pengguna dan tidak mengirimkan data ke server.
                  </p>
                  <p class="text-muted small mb-3">
                    Data yang disimpan di perangkat ini: pilihan tema, ukuran teks, dan pengaturan animasi.
                  </p>

                  <div v-if="!confirmDeleteStep">
                    <button
                      type="button"
                      class="btn btn-soft-secondary"
                      aria-label="Hapus data lokal"
                      @click="requestDeleteData"
                    >
                      <i class="fas fa-trash-can me-1"></i> Hapus data lokal
                    </button>
                  </div>

                  <div v-else class="p-3 rounded-3 border bg-body-tertiary">
                    <p class="small fw-semibold mb-2">
                      Yakin hapus semua pengaturan?
                    </p>
                    <div class="d-flex gap-2">
                      <button
                        type="button"
                        class="btn btn-accent btn-sm"
                        @click="executeDeleteData"
                      >
                        Ya, hapus
                      </button>
                      <button
                        type="button"
                        class="btn btn-soft-secondary btn-sm"
                        @click="cancelDeleteData"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                </section>

                <section aria-labelledby="headingTentang">
                  <h2 id="headingTentang" class="h5 fw-bold mb-2">Tentang aplikasi</h2>
                  <div class="small text-muted mb-3">
                    <div><strong class="text-body">MyTools</strong></div>
                    <div>Versi {{ APP_VERSION }}</div>
                  </div>
                  <div class="d-flex flex-wrap gap-2">
                    <RouterLink to="/about" class="btn btn-soft-secondary btn-sm">
                      Tentang
                    </RouterLink>
                    <RouterLink to="/contact" class="btn btn-soft-secondary btn-sm">
                      Kontak
                    </RouterLink>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>