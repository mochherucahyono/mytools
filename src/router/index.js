import { createRouter, createWebHashHistory } from 'vue-router'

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
    { path: '/', name: 'home', component: HomeView },
    { path: '/tools', name: 'tools', component: ToolsView },

    // Keuangan
    { path: '/tools/discount-calculator', name: 'discount-calculator', component: DiscountCalculatorView },
    { path: '/tools/vat-calculator', name: 'vat-calculator', component: PpnView },
    { path: '/tools/loan-calculator', name: 'loan-calculator', component: LoanCalculatorView },

    // Matematika & Waktu
    { path: '/tools/calculator', name: 'calculator', component: CalculatorView },
    { path: '/tools/percentage-calculator', name: 'percentage-calculator', component: PercentageView },
    { path: '/tools/date-calculator', name: 'date-calculator', component: DateCalculatorView },

    // Kesehatan
    { path: '/tools/bmi-calculator', name: 'bmi-calculator', component: WeightView },
    { path: '/tools/calorie-calculator', name: 'calorie-calculator', component: CalorieCalculatorView },
    { path: '/tools/water-intake-calculator', name: 'water-intake-calculator', component: WaterIntakeView },

    // Konversi
    { path: '/tools/currency-converter', name: 'currency-converter', component: MoneyConversionView },
    { path: '/tools/unit-converter', name: 'unit-converter', component: UnitConverterView },
    { path: '/tools/timezone-converter', name: 'timezone-converter', component: TimezoneConverterView },
    { path: '/tools/number-to-words-converter', name: 'number-to-words-converter', component: NumberToWordsView },

    // Teks & Keamanan
    { path: '/tools/word-counter', name: 'word-counter', component: WordCounterView },
    { path: '/tools/password-generator', name: 'password-generator', component: PasswordGeneratorView },

    // Kode & Media
    { path: '/tools/qr-generator', name: 'qr-generator', component: QrGeneratorView },
    { path: '/tools/qr-scanner', name: 'qr-scanner', component: QrScannerView },
    { path: '/tools/whatsapp-link-generator', name: 'whatsapp-link-generator', component: WhatsAppLinkView },
    { path: '/tools/image-compressor', name: 'image-compressor', component: ImageCompressorView },
    // Rumah dan Usaha
    {
        path: '/tools/building-material-calculator',
        name: 'building-material-calculator',
        component: BuildingMaterialView
    },

    // Islam dan Budaya
    { path: '/tools/qibla-finder', name: 'qibla-finder', component: QiblaFinderView },
    // Rute kategori dinamis dan halaman informasi
    {
        path: '/tools/category/:categoryId',
        name: 'tool-category',
        component: ToolCategoryView
    },
    // Halaman umum lainnya
    { path: '/about', name: 'about', component: AboutView },
    { path: '/service', name: 'service', component: ServiceView },
    { path: '/contact', name: 'contact', component: ContactView },

    // Pengaturan dan preferensi pengguna
    { path: '/settings', name: 'settings', component: SettingsView },
]

const router = createRouter({
    history: createWebHashHistory(
        import.meta.env.BASE_URL),
    routes,
    scrollBehavior() {
        return { top: 0 }
    }
})

export default router