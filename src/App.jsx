import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect } from 'react'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import { AccessoryPopup } from './components/AccessoryUpsell.jsx'
import WhatsAppButton from './components/WhatsAppButton.jsx'
import CookieBar from './components/CookieBar.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import { SALES_OPEN } from './data/products.js'
import useCanonical from './lib/useCanonical.js'

// Sayfalar ihtiyaç olunca indirilir: ilk açılış daha hızlı. Ürün ve bitkiler sayfası boşta önceden yüklenir.
const pageShop = () => import('./pages/Shop.jsx')
const pageProduct = () => import('./pages/ProductDetail.jsx')
const Shop = lazy(pageShop)
const ProductDetail = lazy(pageProduct)
const Cart = lazy(() => import('./pages/Cart.jsx'))
const GiftCard = lazy(() => import('./pages/GiftCard.jsx'))
const CareLibrary = lazy(() => import('./pages/CareLibrary.jsx'))
const CareGuide = lazy(() => import('./pages/CareGuide.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Faq = lazy(() => import('./pages/Faq.jsx'))
const Repot = lazy(() => import('./pages/Repot.jsx'))
const Blog = lazy(() => import('./pages/Blog.jsx'))
const BlogPost = lazy(() => import('./pages/BlogPost.jsx'))
const PlantFinder = lazy(() => import('./pages/PlantFinder.jsx'))
const PlantDoctor = lazy(() => import('./pages/PlantDoctor.jsx'))
const MyPlants = lazy(() => import('./pages/MyPlants.jsx'))
const FirstDay = lazy(() => import('./pages/FirstDay.jsx'))
const Sets = lazy(() => import('./pages/Sets.jsx'))
const GiftWizard = lazy(() => import('./pages/GiftWizard.jsx'))
const Accessories = lazy(() => import('./pages/Accessories.jsx'))
const LuckyBamboo = lazy(() => import('./pages/LuckyBamboo.jsx'))
const KitchenGarden = lazy(() => import('./pages/KitchenGarden.jsx'))
const Favorites = lazy(() => import('./pages/Favorites.jsx'))
const prefetch = () => { pageShop(); pageProduct() }
if (typeof window !== 'undefined') (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(prefetch)

const PageLoading = () => (
  <div className="grid min-h-[60vh] place-items-center" aria-busy="true">
    <span className="h-8 w-8 animate-spin rounded-full border-2 border-moss/20 border-t-moss" />
  </div>
)

// Admin paneli ayrı bir paket olarak yüklenir; ziyaretçiler bu kodu indirmez.
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'))

function ScrollToTop() {
  const { pathname } = useLocation()
  // Süslü parantez şart: yeni tarayıcılarda scrollTo bir Promise döndürür ve React
  // onu temizlik fonksiyonu sanıp çağırınca sayfa geçişlerinde uygulama çöker.
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  const { pathname } = useLocation()
  useCanonical(pathname)
  if (pathname.startsWith('/admin')) {
    return (
      <Suspense fallback={<p className="p-10 text-center text-ink/50">Yükleniyor…</p>}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </Suspense>
    )
  }
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Header />
      <main key={pathname} className="flex-1 animate-[pagein_0.45s_ease] motion-reduce:animate-none">
        <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ilk-gun" element={<FirstDay />} />
          <Route path="/bitkiler" element={<Shop />} />
          <Route path="/bitkiler/:slug" element={<ProductDetail />} />
          <Route path="/sepet" element={SALES_OPEN ? <Cart /> : <Navigate to="/bitkiler" replace />} />
          <Route path="/hediye-karti" element={<GiftCard />} />
          <Route path="/bakim" element={<CareLibrary />} />
          <Route path="/bakim/:slug" element={<CareGuide />} />
          <Route path="/hakkimizda" element={<About />} />
          <Route path="/sss" element={<Faq />} />
          <Route path="/saksi-degisimi" element={<Repot />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/bitki-bulucu" element={<PlantFinder />} />
          <Route path="/bitki-doktoru" element={<PlantDoctor />} />
          <Route path="/bitkilerim" element={<MyPlants />} />
          <Route path="/setler" element={<Sets />} />
          <Route path="/hediye-sihirbazi" element={<GiftWizard />} />
          <Route path="/toprak-ve-bakim" element={<Accessories />} />
          <Route path="/aksesuarlar" element={<Navigate to="/toprak-ve-bakim" replace />} />
          <Route path="/sans-bambusu" element={<LuckyBamboo />} />
          <Route path="/mutfak-bahcesi" element={<KitchenGarden />} />
          <Route path="/favoriler" element={<Favorites />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </main>
      <Footer />
      <WhatsAppButton />
      <CookieBar />
      {SALES_OPEN && <CartDrawer />}
      {SALES_OPEN && <AccessoryPopup />}
    </div>
  )
}
