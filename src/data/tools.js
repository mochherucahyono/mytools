export const toolCategories = [{
        id: 'math-finance',
        title: 'Perhitungan',
        icon: 'fas fa-calculator',
        items: [{
                title: 'Kalkulator matematika',
                description: 'Hitung operasi matematika dasar dengan cepat dan mudah.',
                icon: 'fas fa-calculator',
                to: '/tools/calculator'
            },
            {
                title: 'Kalkulator diskon',
                description: 'Hitung harga akhir, potongan hemat, dan pajak dengan cepat.',
                icon: 'fas fa-percent',
                to: '/tools/discount-calculator'
            },
            {
                title: 'Kalkulator pinjaman',
                description: 'Hitung cicilan pinjaman, bunga, dan total pembayaran dengan mudah.',
                icon: 'fas fa-hand-holding-dollar',
                to: '/tools/loan-calculator'
            },
            {
                title: 'Kalkulator persen',
                description: 'Hitung persentase dari suatu nilai dengan cepat dan mudah.',
                icon: 'fas fa-percent',
                to: '/tools/percentage-calculator'
            },
            {
                title: 'Kalkulator PPN',
                description: 'Hitung pajak penjualan (PPN) dengan cepat dan mudah.',
                icon: 'fas fa-percentage',
                to: '/tools/ppn'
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
                to: '/tools/weight'
            },
            {
                title: 'Kalkulator kalori harian',
                description: 'Hitung kebutuhan kalori harian (BMR & TDEE) serta makronutrien.',
                icon: 'fas fa-fire-flame-curved',
                to: '/tools/calorie-calculator'
            },
            {
                title: 'Kalkulator kebutuhan air',
                description: 'Hitung target minum harian dalam liter, gelas, atau botol.',
                icon: 'fas fa-droplet',
                to: '/tools/water-intake'
            },
            {
                title: 'Kalkulator BMR & TDEE',
                description: 'Hitung kebutuhan kalori harian (BMR & TDEE) serta makronutrien.',
                icon: 'fas fa-fire',
                to: '/tools/bmr-tdee'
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
                to: '/tools/money-conversion'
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
            }
        ]
    },
    {
        id: 'productivity',
        title: 'Produktivitas',
        icon: 'fas fa-bolt',
        items: [{
                title: 'Penghitung kata',
                description: 'Hitung jumlah kata, karakter, kalimat, dan waktu baca.',
                icon: 'fas fa-file-lines',
                to: '/tools/word-counter'
            },
            {
                title: 'Password generator',
                description: 'Buat kata sandi acak yang kuat sesuai kebutuhan Anda.',
                icon: 'fas fa-shield-halved',
                to: '/tools/password-generator'
            },
            {
                title: 'Kalkulator tanggal & usia',
                description: 'Hitung selisih hari antar tanggal maupun usia detail.',
                icon: 'fas fa-calendar-days',
                to: '/tools/date-calculator'
            },
            {
                title: 'QR code generator',
                description: 'Buat QR code untuk teks, URL, vCard, WiFi, email, SMS, dan WA.',
                icon: 'fas fa-qrcode',
                to: '/tools/qr-generator'
            },
            {
                title: 'Scanner QR code',
                description: 'Pindai dan baca kode QR dari gambar atau kamera.',
                icon: 'fas fa-qrcode',
                to: '/tools/qr-scanner'
            },
            {
                title: 'Generator tautan WhatsApp',
                description: 'Buat link chat WhatsApp instan dengan pesan otomatis.',
                icon: 'fab fa-whatsapp',
                to: '/tools/whatsapp-link'
            },
            {
                title: 'Kompres gambar',
                description: 'Kompres ukuran file gambar tanpa mengurangi kualitas visual.',
                icon: 'fas fa-image',
                to: '/tools/image-compressor'
            }
        ]
    }
]