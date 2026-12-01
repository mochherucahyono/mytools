<script setup>
import { ref, reactive } from 'vue'
import { useAlert } from '../composables/useAlert'

const { showAlert } = useAlert()

const form = reactive({
  nama: '',
  email: '',
  pesan: ''
})

const showSuccessMessage = ref(false)
let successTimer = null

const contactItems = [
  {
    icon: 'fas fa-map-marker-alt',
    text: 'Bendiljati Kulon, Sumbergempol, Tulungagung, Jawa Timur'
  },
  {
    icon: 'fas fa-phone',
    text: '+62 812-3456-7890'
  },
  {
    icon: 'fas fa-envelope',
    text: 'mytools@gmail.com'
  }
]

function submitContactForm() {
  const nama = form.nama.trim()
  const email = form.email.trim()
  const pesan = form.pesan.trim()

  if (!nama || !email || !pesan) {
    showAlert(
      'Form Belum Lengkap',
      'Mohon lengkapi nama, email, dan pesan sebelum mengirim.',
      'warning'
    )
    return
  }

  form.nama = ''
  form.email = ''
  form.pesan = ''

  showSuccessMessage.value = true
  if (successTimer) clearTimeout(successTimer)
  successTimer = setTimeout(() => {
    showSuccessMessage.value = false
  }, 4000)
}
</script>

<template>
  <div class="d-flex flex-column flex-grow-1">
    <!-- Header -->
    <header class="hero-section text-center pb-4">
      <div class="container">
        <div class="badge-pill-soft">
          <i class="fas fa-envelope"></i> Hubungi Kami
        </div>
        <h1 class="display-5 hero-title">Kontak Kami</h1>
        <p class="hero-subtitle">
          Punya pertanyaan, saran fitur, atau menemukan kendala saat menggunakan alat? Silakan kirim pesan melalui formulir di bawah ini.
        </p>
      </div>
    </header>

    <!-- Kontak Section -->
    <section id="contact" class="py-4 mb-5 flex-grow-1">
      <div class="container">
        <div class="row justify-content-center g-4">
          <div class="col-lg-6">
            <div class="content-card p-4 p-md-5">
              <form @submit.prevent="submitContactForm">
                <div class="mb-3">
                  <label for="nama" class="form-label">Nama</label>
                  <input
                    id="nama"
                    v-model="form.nama"
                    type="text"
                    class="form-control"
                    placeholder="Nama Anda"
                    required
                  />
                </div>
                <div class="mb-3">
                  <label for="email" class="form-label">Email</label>
                  <input
                    id="email"
                    v-model="form.email"
                    type="email"
                    class="form-control"
                    placeholder="email@contoh.com"
                    required
                  />
                </div>
                <div class="mb-4">
                  <label for="pesan" class="form-label">Pesan</label>
                  <textarea
                    id="pesan"
                    v-model="form.pesan"
                    class="form-control"
                    rows="4"
                    placeholder="Tulis pesan Anda di sini..."
                    required
                  ></textarea>
                </div>
                <div
                  v-if="showSuccessMessage"
                  class="alert alert-success rounded-3"
                  role="alert"
                >
                  <i class="fas fa-check-circle me-1"></i> Pesan Anda telah terkirim!
                </div>
                <button type="submit" class="btn btn-modern">
                  <i class="fas fa-paper-plane"></i> Kirim Pesan
                </button>
              </form>
            </div>
          </div>

          <div class="col-lg-4">
            <div class="contact-info-box h-100 d-flex flex-column justify-content-center gap-3">
              <h2 class="h6 fw-bold mb-1">Informasi Kontak</h2>
              <div
                v-for="info in contactItems"
                :key="info.text"
                class="contact-info-item"
              >
                <i :class="info.icon"></i>
                <span>{{ info.text }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>