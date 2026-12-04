import { ref, computed } from 'vue'
import { resetTheme } from './useTheme'

const SETTINGS_KEY = 'mytools-settings'
const THEME_KEY = 'mytools-theme'

const VALID_FONT_SIZES = ['small', 'normal', 'large']
const FONT_SIZE_SCALE = {
    small: '87.5%',
    normal: '100%',
    large: '112.5%'
}

const DEFAULTS = {
    version: 1,
    fontSize: 'normal',
    reduceMotion: null
}

const extraFields = ref({})
const fontSize = ref(DEFAULTS.fontSize)
const reduceMotion = ref(DEFAULTS.reduceMotion)
const systemPrefersReducedMotion = ref(false)

let initialized = false
let motionMediaQuery = null
let motionListenerAttached = false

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
        // Abaikan jika penyimpanan diblokir
    }
}

function safeRemoveStorage(key) {
    try {
        window.localStorage.removeItem(key)
    } catch {
        // Abaikan jika penyimpanan diblokir
    }
}

function getSystemReducedMotion() {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return false
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function normalizeFontSize(value) {
    return VALID_FONT_SIZES.includes(value) ? value : DEFAULTS.fontSize
}

function normalizeReduceMotion(value) {
    if (value === true || value === false || value === null) {
        return value
    }
    return DEFAULTS.reduceMotion
}

const reduceMotionAktif = computed(() =>
    reduceMotion.value === null ? systemPrefersReducedMotion.value : reduceMotion.value
)

function applyFontSize(sizeValue) {
    if (typeof document === 'undefined') return
    const validSize = normalizeFontSize(sizeValue)
    document.documentElement.style.fontSize = FONT_SIZE_SCALE[validSize]
}

function applyReduceMotionClass(isActive) {
    if (typeof document === 'undefined') return
    document.documentElement.classList.toggle('reduce-motion', Boolean(isActive))
}

function applyAllSettings() {
    applyFontSize(fontSize.value)
    applyReduceMotionClass(reduceMotionAktif.value)
}

function persistSettings() {
    const payload = {
        ...extraFields.value,
        version: DEFAULTS.version,
        fontSize: normalizeFontSize(fontSize.value),
        reduceMotion: normalizeReduceMotion(reduceMotion.value)
    }
    safeSetStorage(SETTINGS_KEY, JSON.stringify(payload))
}

function loadSettingsFromStorage() {
    const raw = safeGetStorage(SETTINGS_KEY)
    if (!raw) {
        extraFields.value = {}
        fontSize.value = DEFAULTS.fontSize
        reduceMotion.value = DEFAULTS.reduceMotion
        return
    }

    try {
        const parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            extraFields.value = {}
            fontSize.value = DEFAULTS.fontSize
            reduceMotion.value = DEFAULTS.reduceMotion
            return
        }

        const { version, fontSize: rawFontSize, reduceMotion: rawReduceMotion, ...rest } = parsed
        extraFields.value = rest
        fontSize.value = normalizeFontSize(rawFontSize)
        reduceMotion.value = normalizeReduceMotion(rawReduceMotion)
    } catch {
        extraFields.value = {}
        fontSize.value = DEFAULTS.fontSize
        reduceMotion.value = DEFAULTS.reduceMotion
    }
}

function handleMotionSystemChange(event) {
    systemPrefersReducedMotion.value = Boolean(event.matches)
    if (reduceMotion.value === null) {
        applyReduceMotionClass(systemPrefersReducedMotion.value)
    }
}

function attachMotionListener() {
    if (
        motionListenerAttached ||
        typeof window === 'undefined' ||
        typeof window.matchMedia !== 'function'
    ) {
        return
    }
    motionMediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (typeof motionMediaQuery.addEventListener === 'function') {
        motionMediaQuery.addEventListener('change', handleMotionSystemChange)
        motionListenerAttached = true
    }
}

export function initSettings() {
    systemPrefersReducedMotion.value = getSystemReducedMotion()
    if (!initialized) {
        initialized = true
        loadSettingsFromStorage()
        attachMotionListener()
    }
    applyAllSettings()
}

export function setFontSize(value) {
    initSettings()
    fontSize.value = normalizeFontSize(value)
    applyFontSize(fontSize.value)
    persistSettings()
}

export function setReduceMotion(value) {
    initSettings()
    reduceMotion.value = normalizeReduceMotion(value)
    applyReduceMotionClass(reduceMotionAktif.value)
    persistSettings()
}

export function clearAllLocalData() {
    safeRemoveStorage(SETTINGS_KEY)
    safeRemoveStorage(THEME_KEY)
    extraFields.value = {}
    fontSize.value = DEFAULTS.fontSize
    reduceMotion.value = DEFAULTS.reduceMotion
    systemPrefersReducedMotion.value = getSystemReducedMotion()
    resetTheme()
    applyAllSettings()
}

export function useSettings() {
    initSettings()
    return {
        fontSize,
        reduceMotion,
        reduceMotionAktif,
        setFontSize,
        setReduceMotion,
        clearAllLocalData
    }
}