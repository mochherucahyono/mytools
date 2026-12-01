<script setup>
const paragraphs = [
  {
    strongPrefix: 'MyTools',
    rest: ' adalah platform berbasis web yang menyediakan berbagai alat digital praktis untuk membantu menyelesaikan pekerjaan dan kebutuhan perhitungan sehari-hari. MyTools hadir sebagai alternatif yang sederhana, cepat, dan mudah diakses langsung melalui peramban tanpa perlu mengunduh atau memasang aplikasi tambahan.'
  },
  {
    strongPrefix: '',
    rest: 'Berbagai alat di MyTools dirancang untuk dapat digunakan oleh pelajar, mahasiswa, guru, pekerja kantor, maupun masyarakat umum. Mulai dari kalkulator matematika, penghitung BMI, konversi mata uang, konversi satuan, pengaturan diskon, penghitung tanggal, hingga alat bantu produktivitas lainnya dapat diakses dalam satu platform yang terintegrasi.'
  },
  {
    strongPrefix: '',
    rest: 'Kami berkomitmen menghadirkan tampilan yang bersih, ringan, dan mudah dipahami agar setiap pengguna dapat menemukan serta menggunakan alat yang dibutuhkan tanpa mengalami kesulitan. Dengan desain yang responsif, MyTools dapat digunakan dengan nyaman pada perangkat komputer, tablet, maupun ponsel.'
  },
  {
    strongPrefix: '',
    rest: 'MyTools juga dikembangkan secara berkelanjutan untuk memperluas pilihan alat, menyempurnakan performa, serta memastikan setiap hasil perhitungan mudah dipahami dan bermanfaat bagi aktivitas harian. Masukan pengguna menjadi bagian penting dalam proses pengembangan agar platform ini dapat terus berkembang sesuai kebutuhan.'
  },
  {
    strongPrefix: '',
    rest: 'Dengan prinsip praktis, gratis, dan dapat diakses kapan saja, MyTools bertujuan menjadi solusi digital sederhana yang membantu pengguna menyelesaikan berbagai kebutuhan dengan lebih efisien.'
  }
]
</script>

<template>
  <div class="d-flex flex-column flex-grow-1">
    <!-- Header -->
    <header class="hero-section text-center pb-4">
      <div class="container">
        <div class="badge-pill-soft">
          <i class="fas fa-info-circle"></i> Mengenal Lebih Dekat
        </div>
        <h1 class="display-5 hero-title">Tentang MyTools</h1>
        <p class="hero-subtitle">
          Kumpulan alat digital sederhana yang siap membantu aktivitas harian Anda secara gratis, cepat, dan tanpa perlu instalasi.
        </p>
      </div>
    </header>

    <!-- Content -->
    <section id="about" class="py-4 mb-5 flex-grow-1">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-lg-8">
            <div class="content-card">
              <p
                v-for="(item, index) in paragraphs"
                :key="index"
                :class="index === paragraphs.length - 1 ? 'mb-4' : 'mb-3'"
              >
                <strong v-if="item.strongPrefix">{{ item.strongPrefix }}</strong>{{ item.rest }}
              </p>

              <router-link to="/#tools" class="d-block text-decoration-none text-reset">
                <div
                  class="p-3 rounded-3 text-center"
                  style="background-color: #f8fafc; border: 1px solid #e2e8f0;"
                >
                  <p class="mb-0 fw-semibold">
                    Mulai gunakan <span style="color: var(--accent-hover);">MyTools</span> dan sederhanakan aktivitas harian Anda!
                  </p>
                </div>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>