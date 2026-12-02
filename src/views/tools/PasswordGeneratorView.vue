<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const CHAR_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?'
}

const characterOptions = [
  { key: 'uppercase', label: 'Huruf Besar (A-Z)' },
  { key: 'lowercase', label: 'Huruf Kecil (a-z)' },
  { key: 'numbers', label: 'Angka (0-9)' },
  { key: 'symbols', label: 'Simbol (!@#$%*)' }
]

const options = reactive({
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true
})

const passwordOutput = ref('Klik Generate')
const poolCount = ref(4)

function getRandomInt(max) {
  if (max <= 0) return 0
  if (window.crypto && window.crypto.getRandomValues) {
    const array = new Uint32Array(1)
    const maxUint = 0xffffffff
    const limit = maxUint - (maxUint % max)
    let randomValue
    do {
      window.crypto.getRandomValues(array)
      randomValue = array[0]
    } while (randomValue >= limit)
    return randomValue % max
  }
  return Math.floor(Math.random() * max)
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function getSelectedPools() {
  const pools = []
  if (options.uppercase) pools.push(CHAR_SETS.uppercase)
  if (options.lowercase) pools.push(CHAR_SETS.lowercase)
  if (options.numbers) pools.push(CHAR_SETS.numbers)
  if (options.symbols) pools.push(CHAR_SETS.symbols)
  return pools
}

const strength = computed(() => {
  const pwd = passwordOutput.value
  if (!pwd || pwd === '-' || pwd === 'Klik Generate') {
    return {
      label: '-',
      width: '0%',
      color: 'transparent',
      textColor: '#64748b'
    }
  }

  let score = 0
  if (pwd.length >= 8) score += 1
  if (pwd.length >= 12) score += 1
  if (pwd.length >= 16) score += 1
  score += Math.max(0, poolCount.value - 1)

  if (score <= 2) {
    return {
      label: 'Lemah',
      width: '30%',
      color: '#dc2626',
      textColor: '#dc2626'
    }
  }
  if (score <= 4) {
    return {
      label: 'Sedang',
      width: '65%',
      color: '#d97706',
      textColor: '#d97706'
    }
  }
  return {
    label: 'Kuat',
    width: '100%',
    color: 'var(--accent-color, #10b981)',
    textColor: 'var(--accent-color, #10b981)'
  }
})

function generatePassword(showWarningIfEmpty = true) {
  const length = parseInt(options.length, 10) || 16
  const pools = getSelectedPools()
  poolCount.value = pools.length

  if (pools.length === 0) {
    if (showWarningIfEmpty) {
      showAlert(
        'Opsi Belum Dipilih',
        'Pilih minimal satu jenis karakter (huruf besar, huruf kecil, angka, atau simbol).',
        'warning'
      )
    }
    passwordOutput.value = '-'
    return
  }

  const chars = []

  // Pastikan setiap jenis karakter yang dicentang muncul minimal 1 kali
  pools.forEach((pool) => {
    chars.push(pool[getRandomInt(pool.length)])
  })

  const combinedPool = pools.join('')
  while (chars.length < length) {
    chars.push(combinedPool[getRandomInt(combinedPool.length)])
  }

  passwordOutput.value = shuffleArray(chars).join('')
}

async function copyGeneratedPassword() {
  const text = passwordOutput.value?.trim() || ''

  if (!text || text === '-' || text === 'Klik Generate') {
    showAlert(
      'Belum Ada Password',
      'Generate kata sandi terlebih dahulu sebelum menyalin.',
      'warning'
    )
    return
  }

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text)
    } else {
      const tempInput = document.createElement('textarea')
      tempInput.value = text
      document.body.appendChild(tempInput)
      tempInput.select()
      document.execCommand('copy')
      document.body.removeChild(tempInput)
    }

    showAlert(
      'Berhasil Disalin',
      'Kata sandi telah disalin ke clipboard.',
      'success'
    )
  } catch {
    showAlert(
      'Gagal Menyalin',
      'Tidak dapat menyalin kata sandi secara otomatis. Silakan salin manual.',
      'danger'
    )
  }
}

function resetPasswordOptions() {
  options.length = 16
  options.uppercase = true
  options.lowercase = true
  options.numbers = true
  options.symbols = true
  generatePassword(false)
}

onMounted(() => {
  generatePassword(false)
})
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-shield-halved"></i> Keamanan &amp; Produktivitas
        </div>
        <h1 class="h2 hero-title">Password Generator</h1>
        <p class="text-muted mb-0">
          Buat kata sandi acak yang kuat langsung di peramban tanpa dikirim ke server.
        </p>
      </div>

      <div class="row justify-content-center">
        <div class="col-md-8 col-lg-6">
          <div class="tool-box">
            <!-- Hasil Password -->
            <div class="mb-3">
              <label class="form-label">Kata Sandi Hasil</label>
              <div class="password-output-box">
                <span class="password-display">{{ passwordOutput }}</span>
                <button
                  type="button"
                  class="btn btn-soft-secondary py-2 px-3 flex-shrink-0"
                  data-tooltip="Salin kata sandi"
                  @click="copyGeneratedPassword"
                >
                  <i class="far fa-copy"></i>
                </button>
              </div>
            </div>

            <!-- Indikator Kekuatan -->
            <div class="mb-4">
              <div class="d-flex justify-content-between align-items-center small mb-1">
                <span class="text-muted">Kekuatan Kata Sandi</span>
                <span class="fw-semibold" :style="{ color: strength.textColor }">
                  {{ strength.label }}
                </span>
              </div>
              <div class="strength-meter">
                <div
                  class="strength-meter-fill"
                  :style="{ width: strength.width, backgroundColor: strength.color }"
                ></div>
              </div>
            </div>

            <!-- Panjang Karakter -->
            <div class="mb-4">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <label for="passwordLength" class="form-label mb-0">Panjang Karakter</label>
                <span class="badge bg-light text-dark border px-2 py-1 fw-bold">
                  {{ options.length }}
                </span>
              </div>
              <input
                id="passwordLength"
                v-model.number="options.length"
                type="range"
                class="form-range"
                min="6"
                max="32"
                @input="generatePassword(false)"
              />
              <div class="d-flex justify-content-between small text-muted">
                <span>6</span>
                <span>16</span>
                <span>32</span>
              </div>
            </div>

            <!-- Opsi Karakter -->
            <div class="mb-4">
              <span class="form-label d-block mb-2">Kombinasi Karakter</span>
              <div class="row g-2">
                <div
                  v-for="item in characterOptions"
                  :key="item.key"
                  class="col-sm-6"
                >
                  <label
                    class="option-tile d-flex align-items-center gap-2 mb-0 cursor-pointer"
                    :for="`include-${item.key}`"
                  >
                    <input
                      :id="`include-${item.key}`"
                      v-model="options[item.key]"
                      class="form-check-input mt-0"
                      type="checkbox"
                      @change="generatePassword(false)"
                    />
                    <span class="small fw-medium">{{ item.label }}</span>
                  </label>
                </div>
              </div>
            </div>

            <!-- Tombol Aksi -->
            <div class="d-flex gap-2">
              <button
                type="button"
                class="btn btn-accent flex-grow-1"
                @click="generatePassword(true)"
              >
                <i class="fas fa-arrows-rotate me-1"></i> Generate Password
              </button>
              <button
                type="button"
                class="btn btn-soft-secondary"
                @click="resetPasswordOptions"
              >
                <i class="fas fa-rotate-left"></i> Reset
              </button>
            </div>
          </div>
        </div>
      </div>
    <ToolRecommendations />
    </div>
  </main>
</template>
