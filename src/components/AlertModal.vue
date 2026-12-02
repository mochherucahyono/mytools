<script setup>
import { computed, watch, onBeforeUnmount } from 'vue'
import { useAlert } from '../composables/useAlert'

const { alertState, closeAlert } = useAlert()

let scrollPosition = 0
let previousBodyStyles = null

function lockBackgroundScroll() {
  const body = document.body
  scrollPosition = window.scrollY

  previousBodyStyles = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
    overflow: body.style.overflow
  }

  Object.assign(body.style, {
    position: 'fixed',
    top: `-${scrollPosition}px`,
    left: '0',
    right: '0',
    width: '100%',
    overflow: 'hidden'
  })
}

function unlockBackgroundScroll() {
  if (!previousBodyStyles) return

  Object.assign(document.body.style, previousBodyStyles)
  previousBodyStyles = null
  window.scrollTo(0, scrollPosition)
}

watch(
  () => alertState.show,
  (isOpen) => {
    if (isOpen) {
      lockBackgroundScroll()
    } else {
      unlockBackgroundScroll()
    }
  },
  { immediate: true }
)

onBeforeUnmount(unlockBackgroundScroll)

const iconConfig = computed(() => {
  if (alertState.type === 'danger') {
    return {
      badgeClass: 'modal-icon-danger',
      iconClass: 'fas fa-circle-xmark'
    }
  }
  if (alertState.type === 'success') {
    return {
      badgeClass: 'modal-icon-success',
      iconClass: 'fas fa-circle-check'
    }
  }
  return {
    badgeClass: 'modal-icon-warning',
    iconClass: 'fas fa-triangle-exclamation'
  }
})
</script>

<template>
  <Teleport to="body">
    <div v-if="alertState.show" class="modal-backdrop fade show"></div>
    <div
      v-if="alertState.show"
      class="modal fade show d-block mytools-modal"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      @click.self="closeAlert"
    >
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content">
          <div class="modal-header">
            <div class="d-flex align-items-center gap-2">
              <span class="modal-icon-badge" :class="iconConfig.badgeClass">
                <i :class="iconConfig.iconClass"></i>
              </span>
              <h5 class="modal-title fs-6 fw-bold mb-0">{{ alertState.title }}</h5>
            </div>
            <button
              type="button"
              class="btn-close shadow-none"
              aria-label="Tutup"
              @click="closeAlert"
            ></button>
          </div>
          <div class="modal-body">
            {{ alertState.message }}
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-modern w-100 justify-content-center"
              @click="closeAlert"
            >
              Mengerti
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>