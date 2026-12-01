<script setup>
import { reactive } from 'vue'
import { useAlert } from '../composables/useAlert'

const { showAlert } = useAlert()

// Nomor WhatsApp tujuan: format internasional tanpa tanda + atau spasi
const WHATSAPP_NUMBER = '6283833537310'
const WHATSAPP_DISPLAY = '+62 838-3353-7310'
const whatsappLink = `https://wa.me/${WHATSAPP_NUMBER}`

const form = reactive({
  nama: '',
  pesan: ''
})

const contactItems = [
  {
    icon: 'fas fa-map-marker-alt',
    text: 'Bendiljati Kulon, Sumbergempol, Tulungagung, Jawa Timur'
  },
  {
    icon: 'fab fa-whatsapp',
    text: WHATSAPP_DISPLAY,
    href: whatsappLink
  }
]

function sendViaWhatsApp() {
  const nama = form.nama.trim()
  const pesan = form.pesan.trim()

  if (!nama || !pesan) {
    showAlert(
      'Form Belum Lengkap',
      'Mohon lengkapi nama dan pesan sebelum mengirim.',
      'warning'
    )
    return
  }

  const text = `Halo MyTools, saya ${nama}.\n\n${pesan}`
  const url = `${whatsappLink}?text=${encodeURIComponent(text)}`

  window.open(url, '_blank', 'noopener,noreferrer')

  form.nama = ''
  form.pesan = ''
}
</script>

<template>
  <div class="d-flex flex-column flex-grow-1">
    <!-- Header -->
    <header class="hero-section text-center pb-4">
      <div class="container">
        <div class="badge-pill-soft">
          <i class="fab fa-whatsapp"></i> Via WhatsApp
        </div>
        <h1 class="display-5 hero-title">Kontak Kami</h1>
        <p class="hero-subtitle">
          Punya pertanyaan, saran fitur, atau menemukan kendala saat menggunakan alat?
          Tulis pesan di bawah ini dan kirim langsung melalui WhatsApp.
        </p>
      </div>
    </header>

    <!-- Kontak Section -->
    <section id="contact" class="py-4 mb-5 flex-grow-1">
      <div class="container">
        <div class="row justify-content-center g-4">
          <div class="col-lg-6">
            <div class="content-card p-4 p-md-5">
              <form @submit.prevent="sendViaWhatsApp">
                <div class="mb-3">
                  <label for="nama" class="form-label">Nama</label>
                  <input
                    id="nama"
                    v-model="form.nama"
                    type="text"
                    class="form-control"
                    placeholder="Nama Anda"
                    autocomplete="name"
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
                <button type="submit" class="btn btn-modern">
                  <i class="fab fa-whatsapp"></i> Kirim via WhatsApp
                </button>
                <p class="small text-muted mt-3 mb-0">
                  Anda akan diarahkan ke WhatsApp dengan pesan yang sudah terisi.
                </p>
              </form>
            </div>
          </div>

          <div class="col-lg-4">
            <div class="contact-info-box h-100 d-flex flex-column gap-3">
              <h2 class="h6 fw-bold mb-1">Informasi Kontak</h2>
              <div
                v-for="info in contactItems"
                :key="info.text"
                class="contact-info-item"
              >
                <i :class="info.icon"></i>
                <a
                  v-if="info.href"
                  :href="info.href"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="link-accent"
                >
                  {{ info.text }}
                </a>
                <span v-else>{{ info.text }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>