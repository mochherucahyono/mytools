import { createRouter, createWebHashHistory } from 'vue-router'
import { toolCategories } from '../data/tools.js';

// Halaman umum
import HomeView from '../views/HomeView.vue'
import ToolsView from '../views/ToolsView.vue'
import AboutView from '../views/AboutView.vue'
import ServiceView from '../views/ServiceView.vue'
import ContactView from '../views/ContactView.vue'

// Rute kategori dinamis
import ToolCategoryView from '../views/ToolCategoryView.vue'

// Keuangan
import DiscountCalculatorView from '../views/tools/DiscountCalculatorView.vue'
import PpnView from '../views/tools/PpnView.vue'
import LoanCalculatorView from '../views/tools/LoanCalculatorView.vue'

// Matematika & Waktu
import CalculatorView from '../views/tools/CalculatorView.vue'
import PercentageView from '../views/tools/PercentageView.vue'
import DateCalculatorView from '../views/tools/DateCalculatorView.vue'

// Kesehatan
import WeightView from '../views/tools/WeightView.vue'
import CalorieCalculatorView from '../views/tools/CalorieCalculatorView.vue'
import WaterIntakeView from '../views/tools/WaterIntakeView.vue'

// Konversi
import MoneyConversionView from '../views/tools/MoneyConversionView.vue'
import UnitConverterView from '../views/tools/UnitConverterView.vue'
import TimezoneConverterView from '../views/tools/TimezoneConverterView.vue'
import NumberToWordsView from '../views/tools/NumberToWordsView.vue'

// Teks & Keamanan
import WordCounterView from '../views/tools/WordCounterView.vue'
import PasswordGeneratorView from '../views/tools/PasswordGeneratorView.vue'

// Kode & Media
import QrGeneratorView from '../views/tools/QrGeneratorView.vue'
import QrScannerView from '../views/tools/QrScannerView.vue'
import WhatsAppLinkView from '../views/tools/WhatsAppLinkView.vue'
import ImageCompressorView from '../views/tools/ImageCompressorView.vue'

// Rumah dan Usaha
import BuildingMaterialView from '../views/tools/BuildingMaterialView.vue'

// Islam dan Budaya
import QiblaFinderView from '../views/tools/QiblaFinderView.vue'

// Pengaturan dan preferensi pengguna
import SettingsView from '../views/SettingsView.vue'

const routes = [
    // Halaman utama dan umum
    { path: '/', name: 'home', component: HomeView, meta: { title: 'Beranda' } },
    { path: '/tools', name: 'tools', component: ToolsView, meta: { title: 'Semua Alat' } },

    // Keuangan
    { path: '/tools/discount-calculator', name: 'discount-calculator', component: DiscountCalculatorView, meta: { title: 'Kalkulator Diskon' } },
    { path: '/tools/vat-calculator', name: 'vat-calculator', component: PpnView, meta: { title: 'Kalkulator PPN' } },
    { path: '/tools/loan-calculator', name: 'loan-calculator', component: LoanCalculatorView, meta: { title: 'Kalkulator Pinjaman' } },

    // Matematika & Waktu
    { path: '/tools/calculator', name: 'calculator', component: CalculatorView, meta: { title: 'Kalkulator' } },
    { path: '/tools/percentage-calculator', name: 'percentage-calculator', component: PercentageView, meta: { title: 'Kalkulator Persentase' } },
    { path: '/tools/date-calculator', name: 'date-calculator', component: DateCalculatorView, meta: { title: 'Kalkulator Tanggal' } },

    // Kesehatan
    { path: '/tools/bmi-calculator', name: 'bmi-calculator', component: WeightView, meta: { title: 'Kalkulator BMI' } },
    { path: '/tools/calorie-calculator', name: 'calorie-calculator', component: CalorieCalculatorView, meta: { title: 'Kalkulator Kalori' } },
    { path: '/tools/water-intake-calculator', name: 'water-intake-calculator', component: WaterIntakeView, meta: { title: 'Kalkulator Asupan Air' } },

    // Konversi
    { path: '/tools/currency-converter', name: 'currency-converter', component: MoneyConversionView, meta: { title: 'Konverter Mata Uang' } },
    { path: '/tools/unit-converter', name: 'unit-converter', component: UnitConverterView, meta: { title: 'Konverter Satuan' } },
    { path: '/tools/timezone-converter', name: 'timezone-converter', component: TimezoneConverterView, meta: { title: 'Konverter Zona Waktu' } },
    { path: '/tools/number-to-words-converter', name: 'number-to-words-converter', component: NumberToWordsView, meta: { title: 'Konverter Angka ke Kata' } },

    // Teks & Keamanan
    { path: '/tools/word-counter', name: 'word-counter', component: WordCounterView, meta: { title: 'Penghitung Kata' } },
    { path: '/tools/password-generator', name: 'password-generator', component: PasswordGeneratorView, meta: { title: 'Generator Kata Sandi' } },

    // Kode & Media
    { path: '/tools/qr-generator', name: 'qr-generator', component: QrGeneratorView, meta: { title: 'Generator QR Code' } },
    { path: '/tools/qr-scanner', name: 'qr-scanner', component: QrScannerView, meta: { title: 'Pemindai QR Code' } },
    { path: '/tools/whatsapp-link-generator', name: 'whatsapp-link-generator', component: WhatsAppLinkView, meta: { title: 'Generator Tautan WhatsApp' } },
    { path: '/tools/image-compressor', name: 'image-compressor', component: ImageCompressorView, meta: { title: 'Kompresor Gambar' } },
    // Rumah dan Usaha
    {
        path: '/tools/building-material-calculator',
        name: 'building-material-calculator',
        component: BuildingMaterialView,
        meta: { title: 'Kalkulator Material Bangunan' }
    },

    // Islam dan Budaya
    { path: '/tools/qibla-finder', name: 'qibla-finder', component: QiblaFinderView, meta: { title: 'Pencari Qibla' } },
    // Rute kategori dinamis dan halaman informasi
    {
        path: '/tools/category/:categoryId',
        name: 'tool-category',
        component: ToolCategoryView,
        meta: { title: 'Kategori Alat' }
    },
    // Halaman umum lainnya
    { path: '/about', name: 'about', component: AboutView, meta: { title: 'Tentang Kami' } },
    { path: '/service', name: 'service', component: ServiceView, meta: { title: 'Layanan' } },
    { path: '/contact', name: 'contact', component: ContactView, meta: { title: 'Hubungi Kami' } },

    // Pengaturan dan preferensi pengguna
    { path: '/settings', name: 'settings', component: SettingsView, meta: { title: 'Pengaturan' } },
]

const router = createRouter({
    history: createWebHashHistory(
        import.meta.env.BASE_URL),
    routes,
    scrollBehavior() {
        return { top: 0 }
    }
})

router.afterEach((to) => {
    const category = to.name === 'tool-category' ?
        toolCategories.find((item) => item.id === to.params.categoryId) :
        undefined

    const title = category?.title ?? to.meta.title
    document.title = title ? `${title} - MyTools` : 'MyTools'
})

export default router