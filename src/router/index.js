import { createRouter, createWebHashHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import ToolCategoryView from '../views/ToolCategoryView.vue'
import ToolsView from '../views/ToolsView.vue'
import AboutView from '../views/AboutView.vue'
import ServiceView from '../views/ServiceView.vue'
import ContactView from '../views/ContactView.vue'
import CalculatorView from '../views/tools/CalculatorView.vue'
import PercentageView from '../views/tools/PercentageView.vue'
import PpnView from '../views/tools/PpnView.vue'
import WeightView from '../views/tools/WeightView.vue'
import DateCalculatorView from '../views/tools/DateCalculatorView.vue'
import MoneyConversionView from '../views/tools/MoneyConversionView.vue'
import DiscountCalculatorView from '../views/tools/DiscountCalculatorView.vue'
import CalorieCalculatorView from '../views/tools/CalorieCalculatorView.vue'
import BmrTdeeView from '../views/tools/BmrTdeeView.vue'
import WaterIntakeView from '../views/tools/WaterIntakeView.vue'
import UnitConverterView from '../views/tools/UnitConverterView.vue'
import QrGeneratorView from '../views/tools/QrGeneratorView.vue'
import TimezoneConverterView from '../views/tools/TimezoneConverterView.vue'
import WordCounterView from '../views/tools/WordCounterView.vue'
import PasswordGeneratorView from '../views/tools/PasswordGeneratorView.vue'
import WhatsAppLinkView from '../views/tools/WhatsAppLinkView.vue'
import ImageCompressorView from '../views/tools/ImageCompressorView.vue'
import LoanCalculatorView from '../views/tools/LoanCalculatorView.vue'
import QrScannerView from '../views/tools/QrScannerView.vue'

const routes = [
    { path: '/', name: 'home', component: HomeView },
    { path: '/tools', name: 'tools', component: ToolsView },
    // Route alat spesifik
    { path: '/tools/calculator', name: 'calculator', component: CalculatorView },
    { path: '/tools/percentage-calculator', name: 'percentage-calculator', component: PercentageView },
    { path: '/tools/ppn', name: 'ppn', component: PpnView },
    { path: '/tools/discount-calculator', name: 'discount-calculator', component: DiscountCalculatorView },
    { path: '/tools/weight', name: 'weight', component: WeightView },
    { path: '/tools/calorie-calculator', name: 'calorie-calculator', component: CalorieCalculatorView },
    { path: '/tools/bmr-tdee', name: 'bmr-tdee', component: BmrTdeeView },
    { path: '/tools/water-intake', name: 'water-intake', component: WaterIntakeView },
    { path: '/tools/money-conversion', name: 'money-conversion', component: MoneyConversionView },
    { path: '/tools/unit-converter', name: 'unit-converter', component: UnitConverterView },
    { path: '/tools/timezone-converter', name: 'timezone-converter', component: TimezoneConverterView },
    { path: '/tools/word-counter', name: 'word-counter', component: WordCounterView },
    { path: '/tools/password-generator', name: 'password-generator', component: PasswordGeneratorView },
    { path: '/tools/date-calculator', name: 'date-calculator', component: DateCalculatorView },
    { path: '/tools/qr-generator', name: 'qr-generator', component: QrGeneratorView },
    { path: '/tools/whatsapp-link', name: 'whatsapp-link', component: WhatsAppLinkView },
    { path: '/tools/image-compressor', name: 'image-compressor', component: ImageCompressorView },
    { path: '/tools/loan-calculator', name: 'loan-calculator', component: LoanCalculatorView },
    { path: '/tools/qr-scanner', name: 'qr-scanner', component: QrScannerView },
    // Route kategori dinamis
    {
        path: '/tools/category/:categoryId',
        name: 'tool-category',
        component: ToolCategoryView
    },

    { path: '/about', name: 'about', component: AboutView },
    { path: '/service', name: 'service', component: ServiceView },
    { path: '/contact', name: 'contact', component: ContactView }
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