import { computed, ref } from 'vue'

const STORAGE_KEY = 'mytools-theme'

const theme = ref('light')
let initialized = false

function applyTheme(value) {
    const root = document.documentElement
    root.setAttribute('data-theme', value)
    root.setAttribute('data-bs-theme', value) // untuk komponen Bootstrap 5.3+
}

function readSavedTheme() {
    try {
        return localStorage.getItem(STORAGE_KEY)
    } catch {
        return null
    }
}

function init() {
    if (initialized) return
    initialized = true

    const saved = readSavedTheme()
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

    theme.value = saved === 'dark' || saved === 'light' ? saved : prefersDark ? 'dark' : 'light'
    applyTheme(theme.value)
}

export function useTheme() {
    init()

    const isDark = computed(() => theme.value === 'dark')

    function toggleTheme() {
        theme.value = isDark.value ? 'light' : 'dark'
        applyTheme(theme.value)

        try {
            localStorage.setItem(STORAGE_KEY, theme.value)
        } catch {
            // penyimpanan diblokir: tema tetap berlaku untuk sesi ini
        }
    }

    return { theme, isDark, toggleTheme }
}