import { ref, computed } from 'vue'

const STORAGE_KEY = 'mytools-theme'
const VALID_PREFERENCES = ['light', 'dark', 'system']

const preference = ref('system')
const systemTheme = ref('light')

let initialized = false
let mediaQuery = null
let mediaListenerAttached = false

function safeGetStorage(key) {
    try {
        return window.localStorage.getItem(key)
    } catch {
        return null
    }
}

function safeSetStorage(key, value) {
    try {
        window.localStorage.setItem(key, value)
    } catch {
        // Abaikan jika penyimpanan diblokir (mis. mode privat atau kuota penuh)
    }
}

function safeRemoveStorage(key) {
    try {
        window.localStorage.removeItem(key)
    } catch {
        // Abaikan jika penyimpanan diblokir
    }
}

function normalizePreference(value) {
    return VALID_PREFERENCES.includes(value) ? value : 'system'
}

function getSystemTheme() {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return 'light'
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const theme = computed(() =>
    preference.value === 'system' ? systemTheme.value : preference.value
)

const isDark = computed(() => theme.value === 'dark')

export function applyTheme(resolvedTheme = theme.value) {
    if (typeof document === 'undefined') return
    const target = resolvedTheme === 'dark' ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', target)
    document.documentElement.setAttribute('data-bs-theme', target)
}

function syncAndApply() {
    systemTheme.value = getSystemTheme()
    applyTheme(theme.value)
}

function handleSystemChange(event) {
    systemTheme.value = event.matches ? 'dark' : 'light'
    if (preference.value === 'system') {
        applyTheme(systemTheme.value)
    }
}

function attachSystemListener() {
    if (mediaListenerAttached || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return
    }
    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', handleSystemChange)
        mediaListenerAttached = true
    }
}

function initTheme() {
    if (initialized) {
        syncAndApply()
        return
    }
    initialized = true
    systemTheme.value = getSystemTheme()
    const raw = safeGetStorage(STORAGE_KEY)
    preference.value = normalizePreference(raw)
    applyTheme(theme.value)
    attachSystemListener()
}

export function setPreference(value) {
    initTheme()
    const nextPref = normalizePreference(value)
    preference.value = nextPref
    safeSetStorage(STORAGE_KEY, nextPref)
    applyTheme(theme.value)
}

export function toggleTheme() {
    initTheme()
    const nextTheme = isDark.value ? 'light' : 'dark'
    setPreference(nextTheme)
}

export function resetTheme() {
    initTheme()
    safeRemoveStorage(STORAGE_KEY)
    systemTheme.value = getSystemTheme()
    preference.value = 'system'
    applyTheme(theme.value)
}

export function useTheme() {
    initTheme()
    return {
        theme,
        isDark,
        preference,
        setPreference,
        toggleTheme,
        resetTheme
    }
}