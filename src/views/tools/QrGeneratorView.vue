<script setup>
import { ref, reactive, watch } from 'vue'
import QRCode from 'qrcode'
import { useAlert } from '../../composables/useAlert'
import ToolRecommendations from '../../components/ToolRecommendations.vue'

const { showAlert } = useAlert()

const qrType = ref('text')
const qrSize = ref(240)
const qrColor = ref('#0f172a')
const qrDataUrl = ref('')
const errorMessage = ref('')

const form = reactive({
  text: '',
  url: '',
  vcardName: '',
  vcardPhone: '',
  vcardEmail: '',
  vcardOrg: '',
  wifiSsid: '',
  wifiPass: '',
  wifiAuth: 'WPA',
  wifiHidden: false,
  emailTo: '',
  emailSubject: '',
  emailBody: '',
  smsPhone: '',
  smsMessage: '',
  waPhone: '',
  waMessage: ''
})

watch(qrType, () => {
  qrDataUrl.value = ''
  errorMessage.value = ''
})

function escapeWifiValue(str) {
  return str.replace(/([\\;,:"])/g, '\\$1')
}

function normalizePhoneID(raw) {
  let digits = raw.replace(/[^\d+]/g, '')
  if (digits.startsWith('+')) digits = digits.slice(1)
  if (digits.startsWith('0')) digits = '62' + digits.slice(1)
  return digits
}

function buildQrPayload() {
  switch (qrType.value) {
    case 'text': {
      const text = form.text.trim()
      if (!text) return { error: 'Masukkan teks atau catatan terlebih dahulu.' }
      return { payload: text }
    }

    case 'url': {
      let url = form.url.trim()
      if (!url) return { error: 'Masukkan alamat URL terlebih dahulu.' }
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url
      return { payload: url }
    }

    case 'vcard': {
      const name = form.vcardName.trim()
      const phone = form.vcardPhone.trim()
      const email = form.vcardEmail.trim()
      const org = form.vcardOrg.trim()

      if (!name || !phone) {
        return { error: 'Nama lengkap dan nomor telepon wajib diisi untuk vCard.' }
      }

      const parts = name.split(/\s+/)
      const firstName = parts[0] || ''
      const lastName = parts.slice(1).join(' ')

      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${lastName};${firstName};;;`,
        `FN:${name}`,
        `TEL;TYPE=CELL:${phone}`
      ]
      if (email) lines.push(`EMAIL:${email}`)
      if (org) lines.push(`ORG:${org}`)
      lines.push('END:VCARD')

      return { payload: lines.join('\n') }
    }

    case 'wifi': {
      const ssid = form.wifiSsid.trim()
      const pass = form.wifiPass
      const auth = form.wifiAuth
      const hidden = form.wifiHidden ? 'true' : 'false'

      if (!ssid) return { error: 'Nama jaringan WiFi (SSID) wajib diisi.' }
      if (auth !== 'nopass' && !pass) {
        return { error: 'Masukkan kata sandi WiFi atau pilih keamanan "Tanpa Sandi".' }
      }

      const safeSsid = escapeWifiValue(ssid)
      const safePass = auth === 'nopass' ? '' : escapeWifiValue(pass)
      return { payload: `WIFI:T:${auth};S:${safeSsid};P:${safePass};H:${hidden};;` }
    }

    case 'email': {
      const to = form.emailTo.trim()
      const subject = form.emailSubject.trim()
      const body = form.emailBody.trim()

      if (!to) return { error: 'Alamat email tujuan wajib diisi.' }

      const params = []
      if (subject) params.push(`subject=${encodeURIComponent(subject)}`)
      if (body) params.push(`body=${encodeURIComponent(body)}`)
      const query = params.length ? `?${params.join('&')}` : ''

      return { payload: `mailto:${to}${query}` }
    }

    case 'sms': {
      const phone = form.smsPhone.trim()
      const msg = form.smsMessage.trim()

      if (!phone) return { error: 'Nomor tujuan SMS wajib diisi.' }
      return { payload: `SMSTO:${phone}:${msg}` }
    }

    case 'whatsapp': {
      const phone = normalizePhoneID(form.waPhone.trim())
      const msg = form.waMessage.trim()

      if (!phone || phone.length < 9) {
        return { error: 'Masukkan nomor WhatsApp yang valid.' }
      }

      const query = msg ? `?text=${encodeURIComponent(msg)}` : ''
      return { payload: `https://wa.me/${phone}${query}` }
    }

    default:
      return { error: 'Jenis QR Code tidak dikenali.' }
  }
}

async function generateQRCode() {
  errorMessage.value = ''
  const result = buildQrPayload()

  if (result.error) {
    errorMessage.value = result.error
    qrDataUrl.value = ''
    return
  }

  try {
    qrDataUrl.value = await QRCode.toDataURL(result.payload, {
      width: Number(qrSize.value) || 240,
      margin: 2,
      color: {
        dark: qrColor.value || '#0f172a',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'M'
    })
  } catch (err) {
    errorMessage.value = 'Gagal membuat QR Code. Coba kurangi panjang teks atau periksa input.'
  }
}

function downloadQRCode() {
  if (!qrDataUrl.value) return
  const link = document.createElement('a')
  link.href = qrDataUrl.value
  link.download = `mytools-qr-${qrType.value}.png`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function resetQRForm() {
  qrType.value = 'text'
  qrSize.value = 240
  qrColor.value = '#0f172a'
  qrDataUrl.value = ''
  errorMessage.value = ''

  form.text = ''
  form.url = ''
  form.vcardName = ''
  form.vcardPhone = ''
  form.vcardEmail = ''
  form.vcardOrg = ''
  form.wifiSsid = ''
  form.wifiPass = ''
  form.wifiAuth = 'WPA'
  form.wifiHidden = false
  form.emailTo = ''
  form.emailSubject = ''
  form.emailBody = ''
  form.smsPhone = ''
  form.smsMessage = ''
  form.waPhone = ''
  form.waMessage = ''
}
</script>

<template>
  <main class="tool-workspace flex-grow-1">
    <div class="container">
      <div class="text-center mb-4">
        <div class="badge-pill-soft">
          <i class="fas fa-qrcode"></i> Utilitas Digital
        </div>
        <h1 class="h2 hero-title">QR Code Generator</h1>
        <p class="text-muted mb-0">Ubah tautan, teks, atau informasi singkat menjadi QR Code siap unduh.</p>
      </div>

      <div class="row justify-content-center">
        <div class="col-12 col-xl-10">
          <div class="tool-box">
            <div class="row g-4 align-items-stretch">
              <div class="col-lg-6">
                <div class="mb-3">
                  <label for="qrTypeSelect" class="form-label">Jenis QR Code</label>
                  <select id="qrTypeSelect" v-model="qrType" class="form-select">
                    <option value="text">Teks Biasa</option>
                    <option value="url">URL / Link</option>
                    <option value="vcard">vCard (Kontak)</option>
                    <option value="wifi">WiFi</option>
                    <option value="email">Email</option>
                    <option value="sms">SMS</option>
                    <option value="whatsapp">WhatsApp</option>
                  </select>
                </div>

                <div v-if="qrType === 'text'" class="mb-3">
                  <label for="qrTextInput" class="form-label">Teks / Catatan</label>
                  <textarea
                    id="qrTextInput"
                    v-model="form.text"
                    class="form-control"
                    rows="3"
                    placeholder="Tulis teks atau catatan di sini..."
                  ></textarea>
                </div>

                <div v-if="qrType === 'url'" class="mb-3">
                  <label for="qrUrlInput" class="form-label">Alamat Website (URL)</label>
                  <input
                    type="url"
                    id="qrUrlInput"
                    v-model="form.url"
                    class="form-control"
                    placeholder="https://contoh.com"
                  />
                </div>

                <div v-if="qrType === 'vcard'" class="mb-3">
                  <div class="mb-2">
                    <label for="vcardName" class="form-label">Nama Lengkap *</label>
                    <input
                      type="text"
                      id="vcardName"
                      v-model="form.vcardName"
                      class="form-control"
                      placeholder="Moch Heru Cahyono"
                    />
                  </div>
                  <div class="row g-2 mb-2">
                    <div class="col-sm-6">
                      <label for="vcardPhone" class="form-label">Nomor Telepon *</label>
                      <input
                        type="tel"
                        id="vcardPhone"
                        v-model="form.vcardPhone"
                        class="form-control"
                        placeholder="081234567890"
                      />
                    </div>
                    <div class="col-sm-6">
                      <label for="vcardEmail" class="form-label">Email</label>
                      <input
                        type="email"
                        id="vcardEmail"
                        v-model="form.vcardEmail"
                        class="form-control"
                        placeholder="nama@email.com"
                      />
                    </div>
                  </div>
                  <div>
                    <label for="vcardOrg" class="form-label">Instansi / Perusahaan</label>
                    <input
                      type="text"
                      id="vcardOrg"
                      v-model="form.vcardOrg"
                      class="form-control"
                      placeholder="Opsional"
                    />
                  </div>
                </div>

                <div v-if="qrType === 'wifi'" class="mb-3">
                  <div class="mb-2">
                    <label for="wifiSsid" class="form-label">Nama WiFi (SSID) *</label>
                    <input
                      type="text"
                      id="wifiSsid"
                      v-model="form.wifiSsid"
                      class="form-control"
                      placeholder="Nama jaringan WiFi"
                    />
                  </div>
                  <div class="row g-2 align-items-end">
                    <div class="col-sm-7">
                      <label for="wifiPass" class="form-label">Kata Sandi</label>
                      <input
                        type="text"
                        id="wifiPass"
                        v-model="form.wifiPass"
                        class="form-control"
                        placeholder="Kosongkan jika tanpa sandi"
                      />
                    </div>
                    <div class="col-sm-5">
                      <label for="wifiAuth" class="form-label">Keamanan</label>
                      <select id="wifiAuth" v-model="form.wifiAuth" class="form-select">
                        <option value="WPA">WPA / WPA2</option>
                        <option value="WEP">WEP</option>
                        <option value="nopass">Tanpa Sandi</option>
                      </select>
                    </div>
                  </div>
                  <div class="form-check mt-2">
                    <input
                      class="form-check-input"
                      type="checkbox"
                      id="wifiHidden"
                      v-model="form.wifiHidden"
                    />
                    <label class="form-check-label small" for="wifiHidden">
                      Jaringan tersembunyi (Hidden SSID)
                    </label>
                  </div>
                </div>

                <div v-if="qrType === 'email'" class="mb-3">
                  <div class="mb-2">
                    <label for="emailTo" class="form-label">Email Tujuan *</label>
                    <input
                      type="email"
                      id="emailTo"
                      v-model="form.emailTo"
                      class="form-control"
                      placeholder="tujuan@email.com"
                    />
                  </div>
                  <div class="mb-2">
                    <label for="emailSubject" class="form-label">Subjek</label>
                    <input
                      type="text"
                      id="emailSubject"
                      v-model="form.emailSubject"
                      class="form-control"
                      placeholder="Judul pesan (opsional)"
                    />
                  </div>
                  <div>
                    <label for="emailBody" class="form-label">Isi Pesan</label>
                    <textarea
                      id="emailBody"
                      v-model="form.emailBody"
                      class="form-control"
                      rows="2"
                      placeholder="Tulis pesan email..."
                    ></textarea>
                  </div>
                </div>

                <div v-if="qrType === 'sms'" class="mb-3">
                  <div class="mb-2">
                    <label for="smsPhone" class="form-label">Nomor Tujuan *</label>
                    <input
                      type="tel"
                      id="smsPhone"
                      v-model="form.smsPhone"
                      class="form-control"
                      placeholder="081234567890"
                    />
                  </div>
                  <div>
                    <label for="smsMessage" class="form-label">Pesan SMS</label>
                    <textarea
                      id="smsMessage"
                      v-model="form.smsMessage"
                      class="form-control"
                      rows="2"
                      placeholder="Isi pesan singkat..."
                    ></textarea>
                  </div>
                </div>

                <div v-if="qrType === 'whatsapp'" class="mb-3">
                  <div class="mb-2">
                    <label for="waPhone" class="form-label">Nomor WhatsApp *</label>
                    <input
                      type="tel"
                      id="waPhone"
                      v-model="form.waPhone"
                      class="form-control"
                      placeholder="081234567890 atau 6281234567890"
                    />
                  </div>
                  <div>
                    <label for="waMessage" class="form-label">Pesan Otomatis</label>
                    <textarea
                      id="waMessage"
                      v-model="form.waMessage"
                      class="form-control"
                      rows="2"
                      placeholder="Halo, saya ingin bertanya..."
                    ></textarea>
                  </div>
                </div>

                <div v-if="errorMessage" class="alert alert-warning py-2 small mb-3" role="alert">
                  {{ errorMessage }}
                </div>

                <div class="row g-3 mb-4">
                  <div class="col-sm-6">
                    <label for="qrSizeSelect" class="form-label">Ukuran Gambar</label>
                    <select id="qrSizeSelect" v-model="qrSize" class="form-select">
                      <option :value="180">Kecil (180 × 180 px)</option>
                      <option :value="240">Sedang (240 × 240 px)</option>
                      <option :value="320">Besar (320 × 320 px)</option>
                    </select>
                  </div>
                  <div class="col-sm-6">
                    <label for="qrColorInput" class="form-label">Warna QR</label>
                    <input
                      type="color"
                      id="qrColorInput"
                      v-model="qrColor"
                      class="form-control form-control-color w-100"
                      title="Pilih warna QR Code"
                    />
                  </div>
                </div>

                <div class="d-flex gap-2">
                  <button type="button" @click="generateQRCode" class="btn btn-accent flex-grow-1">
                    <i class="fas fa-qrcode me-1"></i> Buat QR Code
                  </button>
                  <button type="button" @click="resetQRForm" class="btn btn-soft-secondary">
                    <i class="fas fa-rotate-left"></i> Reset
                  </button>
                </div>
              </div>

              <div class="col-lg-6 result-column-divider d-flex flex-column justify-content-center align-items-center">
                <div v-if="!qrDataUrl" class="text-center text-muted py-4">
                  <i class="fas fa-qrcode fa-2x mb-2 opacity-50"></i>
                  <p class="small mb-0">
                    Lengkapi data di samping dan klik <strong>Buat QR Code</strong> untuk menampilkan pratinjau di sini.
                  </p>
                </div>

                <div v-else class="result-panel text-center w-100">
                  <div class="small text-muted mb-3">Pratinjau QR Code</div>
                  <div class="d-inline-flex align-items-center justify-content-center bg-white p-3 rounded-3 border mb-3">
                    <img :src="qrDataUrl" alt="Pratinjau QR Code" class="img-fluid" />
                  </div>
                  <div>
                    <button type="button" @click="downloadQRCode" class="btn btn-modern">
                      <i class="fas fa-download me-1"></i> Unduh PNG
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    <ToolRecommendations />
    </div>
  </main>
</template>

<style scoped>
@media (min-width: 992px) {
  .result-column-divider {
    border-left: 1px solid rgba(0, 0, 0, 0.08);
    padding-left: 1.75rem;
  }
}
</style>