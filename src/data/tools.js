export const toolCategories = [{
        id: 'finance',
        title: 'Keuangan',
        icon: 'fas fa-wallet',
        items: [{
                title: 'Kalkulator diskon',
                description: 'Hitung harga setelah diskon, besar potongan, dan total hemat.',
                icon: 'fas fa-tags',
                to: '/tools/discount-calculator'
            },
            {
                title: 'Kalkulator PPN',
                description: 'Tambah atau pecah Pajak Pertambahan Nilai (PPN) dari harga dengan cepat.',
                icon: 'fas fa-receipt',
                to: '/tools/vat-calculator'
            },
            {
                title: 'Kalkulator pinjaman',
                description: 'Hitung cicilan pinjaman, bunga, dan total pembayaran dengan mudah.',
                icon: 'fas fa-hand-holding-dollar',
                to: '/tools/loan-calculator'
            }
        ]
    },
    {
        id: 'math-time',
        title: 'Matematika & Waktu',
        icon: 'fas fa-square-root-variable',
        items: [{
                title: 'Kalkulator matematika',
                description: 'Hitung operasi matematika dasar dengan cepat dan mudah.',
                icon: 'fas fa-calculator',
                to: '/tools/calculator'
            },
            {
                title: 'Kalkulator persen',
                description: 'Hitung persen dari angka, kenaikan atau penurunan persen, dan tambah kurang persen.',
                icon: 'fas fa-percent',
                to: '/tools/percentage-calculator'
            },
            {
                title: 'Kalkulator tanggal & usia',
                description: 'Hitung selisih hari antar tanggal maupun usia detail.',
                icon: 'fas fa-calendar-days',
                to: '/tools/date-calculator'
            }
        ]
    },
    {
        id: 'health',
        title: 'Kesehatan',
        icon: 'fas fa-heart-pulse',
        items: [{
                title: 'Kalkulator BMI',
                description: 'Hitung indeks massa tubuh untuk memantau berat badan ideal.',
                icon: 'fas fa-weight-scale',
                to: '/tools/bmi-calculator'
            },
            {
                title: 'Kalkulator kalori harian',
                description: 'Hitung BMR, TDEE, dan kebutuhan kalori harian sesuai tingkat aktivitas.',
                icon: 'fas fa-fire-flame-curved',
                to: '/tools/calorie-calculator'
            },
            {
                title: 'Kalkulator kebutuhan air',
                description: 'Hitung target minum harian dalam liter, gelas, atau botol.',
                icon: 'fas fa-droplet',
                to: '/tools/water-intake-calculator'
            }
        ]
    },
    {
        id: 'conversion',
        title: 'Konversi',
        icon: 'fas fa-arrow-right-arrow-left',
        items: [{
                title: 'Konversi mata uang',
                description: 'Konversi nilai tukar Rupiah ke berbagai mata uang asing.',
                icon: 'fas fa-coins',
                to: '/tools/currency-converter'
            },
            {
                title: 'Konverter satuan',
                description: 'Konversi satuan panjang, berat, dan suhu secara praktis.',
                icon: 'fas fa-ruler-combined',
                to: '/tools/unit-converter'
            },
            {
                title: 'Konverter zona waktu',
                description: 'Konversi tanggal dan jam antar WIB, WITA, WIT, serta zona waktu dunia secara praktis.',
                icon: 'fas fa-clock',
                to: '/tools/timezone-converter'
            },
            {
                title: 'Angka ke terbilang',
                description: 'Ubah angka menjadi tulisan terbilang bahasa Indonesia, cocok untuk kuitansi.',
                icon: 'fas fa-spell-check',
                to: '/tools/number-to-words-converter'
            }
        ]
    },
    {
        id: 'text-security',
        title: 'Teks & Keamanan',
        icon: 'fas fa-lock',
        items: [{
                title: 'Penghitung kata',
                description: 'Hitung jumlah kata, karakter, kalimat, dan waktu baca.',
                icon: 'fas fa-file-lines',
                to: '/tools/word-counter'
            },
            {
                title: 'Password generator',
                description: 'Buat kata sandi acak yang kuat sesuai kebutuhan Anda.',
                icon: 'fas fa-key',
                to: '/tools/password-generator'
            }
        ]
    },
    {
        id: 'code-media',
        title: 'Kode & Media',
        icon: 'fas fa-photo-film',
        items: [{
                title: 'QR code generator',
                description: 'Buat QR code untuk teks, URL, vCard, WiFi, email, SMS, dan WA.',
                icon: 'fas fa-qrcode',
                to: '/tools/qr-generator'
            },
            {
                title: 'Scanner QR code',
                description: 'Pindai dan baca kode QR dari gambar atau kamera.',
                icon: 'fas fa-camera',
                to: '/tools/qr-scanner'
            },
            {
                title: 'Generator tautan WhatsApp',
                description: 'Buat link chat WhatsApp instan dengan pesan otomatis.',
                icon: 'fab fa-whatsapp',
                to: '/tools/whatsapp-link-generator'
            },
            {
                title: 'Kompres gambar',
                description: 'Kompres ukuran file gambar tanpa mengurangi kualitas visual.',
                icon: 'fas fa-compress',
                to: '/tools/image-compressor'
            }
        ]
    },
    {
        id: 'home-business',
        title: 'Rumah & Usaha',
        icon: 'fas fa-house',
        items: [{
            title: 'Kalkulator bahan bangunan',
            description: 'Perkirakan kebutuhan keramik, cat, dan bata dari ukuran ruangan atau dinding.',
            icon: 'fas fa-cubes',
            to: '/tools/building-material-calculator'
        }]
    },
    {
        id: 'faith-culture',
        title: 'Islami & Budaya',
        icon: 'fas fa-mosque',
        items: [{
            title: 'Arah kiblat',
            description: 'Cari arah kiblat dari lokasi Anda, lengkap dengan kompas dan jarak ke Ka\'bah.',
            icon: 'fas fa-compass',
            to: '/tools/qibla-finder'
        }]
    },
]