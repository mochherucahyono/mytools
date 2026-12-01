import { reactive } from 'vue'

const alertState = reactive({
    show: false,
    title: 'Perhatian',
    message: '',
    type: 'warning' // 'warning' | 'danger' | 'success'
})

export function useAlert() {
    function showAlert(title, message, type = 'warning') {
        alertState.title = title
        alertState.message = message
        alertState.type = type
        alertState.show = true
    }

    function closeAlert() {
        alertState.show = false
    }

    return {
        alertState,
        showAlert,
        closeAlert
    }
}