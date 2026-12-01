<script setup>
import { ref, computed, watch } from 'vue'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const UNIT_DATA = {
  length: {
    label: 'Panjang',
    units: {
      mm: { name: 'Milimeter (mm)', toBase: 0.001 },
      cm: { name: 'Sentimeter (cm)', toBase: 0.01 },
      m: { name: 'Meter (m)', toBase: 1 },
      km: { name: 'Kilometer (km)', toBase: 1000 },
      in: { name: 'Inci (in)', toBase: 0.0254 },
      ft: { name: 'Kaki (ft)', toBase: 0.3048 }
    },
    defaultFrom: 'cm',
    defaultTo: 'm'
  },
  weight: {
    label: 'Berat',
    units: {
      mg: { name: 'Miligram (mg)', toBase: 0.000001 },
      g: { name: 'Gram (g)', toBase: 0.001 },
      kg: { name: 'Kilogram (kg)', toBase: 1 },
      ons: { name: 'Ons (100 g)', toBase: 0.1 },
      lb: { name: 'Pound (lb)', toBase: 0.45359237 }
    },
    defaultFrom: 'kg',
    defaultTo: 'g'
  },
  temperature: {
    label: 'Suhu',
    units: {
      c: { name: 'Celsius (°C)' },
      f: { name: 'Fahrenheit (°F)' },
      k: { name: 'Kelvin (K)' }
    },
    defaultFrom: 'c',
    defaultTo: 'f'
  }
}

const categoryOptions = [
  { value: 'length', label: 'Panjang (mm, cm, m, km, inch, ft)' },
  { value: 'weight', label: 'Berat (mg, g, kg, ons, lb)' },
  { value: 'temperature', label: 'Suhu (°C, °F, K)' }
]

const category = ref('length')
const unitValue = ref('')
const fromUnit = ref(UNIT_DATA.length.defaultFrom)
const toUnit = ref(UNIT_DATA.length.defaultTo)
const resultText = ref('-')

const availableUnits = computed(() => {
  const cat = UNIT_DATA[category.value] || UNIT_DATA.length
  return Object.entries(cat.units).map(([key, info]) => ({
    key,
    name: info.name
  }))
})

watch(category, (newCategory) => {
  const cat = UNIT_DATA[newCategory] || UNIT_DATA.length
  fromUnit.value = cat.defaultFrom
  toUnit.value = cat.defaultTo
  resultText.value = '-'
})

function formatNumber(num) {
  if (!Number.isFinite(num)) return '-'
  const rounded = Number(num.toPrecision(8))
  return rounded.toLocaleString('id-ID', {
    maximumFractionDigits: 6
  })
}

function convertTemperature(value, from, to) {
  if (from === to) return value

  let celsius
  if (from === 'c') {
    celsius = value
  } else if (from === 'f') {
    celsius = (value - 32) * (5 / 9)
  } else if (from === 'k') {
    celsius = value - 273.15
  }

  if (to === 'c') return celsius
  if (to === 'f') return celsius * (9 / 5) + 32
  if (to === 'k') return celsius + 273.15
  return Number.NaN
}

function convertUnit() {
  const rawVal = String(unitValue.value ?? '').trim()

  if (!rawVal || Number.isNaN(Number(rawVal))) {
    showAlert(
      'Nilai Tidak Valid',
      'Masukkan angka yang valid untuk mengonversi satuan.',
      'warning'
    )
    return
  }

  const value = parseFloat(rawVal)
  const cat = UNIT_DATA[category.value] || UNIT_DATA.length

  if ((category.value === 'length' || category.value === 'weight') && value < 0) {
    showAlert(
      'Nilai Tidak Boleh Negatif',
      `Nilai ${cat.label.toLowerCase()} tidak boleh kurang dari nol.`,
      'warning'
    )
    return
  }

  if (category.value === 'temperature' && fromUnit.value === 'k' && value < 0) {
    showAlert(
      'Suhu Kelvin Tidak Valid',
      'Suhu dalam Kelvin tidak boleh kurang dari 0 K (nol mutlak).',
      'danger'
    )
    return
  }

  let converted
  if (category.value === 'temperature') {
    converted = convertTemperature(value, fromUnit.value, toUnit.value)
  } else {
    const fromFactor = cat.units[fromUnit.value]?.toBase
    const toFactor = cat.units[toUnit.value]?.toBase
    if (!fromFactor || !toFactor) return
    const baseValue = value * fromFactor
    converted = baseValue / toFactor
  }

  if (category.value === 'temperature' && toUnit.value === 'k' && converted < 0) {
    showAlert(
      'Di Bawah Nol Mutlak',
      'Hasil konversi suhu berada di bawah 0 K.',
      'warning'
    )
    return
  }

  resultText.value = `${formatNumber(converted)} (${toUnit.value.toUpperCase()})`
}

function swapUnits() {
  const temp = fromUnit.value
  fromUnit.value = toUnit.value
  toUnit.value = temp

  const valStr = String(unitValue.value ?? '').trim()
  if (valStr && !Number.isNaN(Number(valStr))) {
    convertUnit()
  }
}

function resetUnitForm() {
  category.value = 'length'
  unitValue.value = ''
  fromUnit.value = UNIT_DATA.length.defaultFrom
  toUnit.value = UNIT_DATA.length.defaultTo
  resultText.value = '-'
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-ruler-combined"></i> Hitung Harian
        </div>
        <h1 class="h2 hero-title">Konverter Satuan</h1>
        <p class="text-muted mb-0">Konversi satuan panjang, berat, dan suhu secara cepat dan akurat.</p>
      </div>

      <div class="row justify-content-center">
        <div class="col-md-8 col-lg-6">
          <div class="tool-box">
            <form @submit.prevent="convertUnit">
              <div class="mb-3">
                <label for="unitCategory" class="form-label">Kategori Satuan</label>
                <select id="unitCategory" v-model="category" class="form-select">
                  <option
                    v-for="opt in categoryOptions"
                    :key="opt.value"
                    :value="opt.value"
                  >
                    {{ opt.label }}
                  </option>
                </select>
              </div>

              <div class="mb-3">
                <label for="unitValue" class="form-label">Nilai</label>
                <input
                  id="unitValue"
                  v-model="unitValue"
                  type="number"
                  step="any"
                  class="form-control"
                  placeholder="Masukkan nilai satuan"
                  required
                />
              </div>

              <div class="row g-2 align-items-end mb-4">
                <div class="col">
                  <label for="fromUnit" class="form-label">Dari</label>
                  <select id="fromUnit" v-model="fromUnit" class="form-select">
                    <option
                      v-for="unit in availableUnits"
                      :key="unit.key"
                      :value="unit.key"
                    >
                      {{ unit.name }}
                    </option>
                  </select>
                </div>
                <div class="col-auto">
                  <button
                    type="button"
                    class="btn btn-soft-secondary"
                    data-tooltip="Tukar satuan"
                    @click="swapUnits"
                  >
                    <i class="fas fa-right-left"></i>
                  </button>
                </div>
                <div class="col">
                  <label for="toUnit" class="form-label">Ke</label>
                  <select id="toUnit" v-model="toUnit" class="form-select">
                    <option
                      v-for="unit in availableUnits"
                      :key="unit.key"
                      :value="unit.key"
                    >
                      {{ unit.name }}
                    </option>
                  </select>
                </div>
              </div>

              <div class="d-flex gap-2 mb-4">
                <button type="submit" class="btn btn-accent flex-grow-1">
                  <i class="fas fa-arrows-rotate me-1"></i> Konversi Satuan
                </button>
                <button
                  type="button"
                  class="btn btn-soft-secondary"
                  @click="resetUnitForm"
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