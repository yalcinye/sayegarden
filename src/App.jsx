import { Routes, Route, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect } from 'react'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import WhatsAppButton from './components/WhatsAppButton.jsx'
import Home from './pages/Home.jsx'
import Shop from './pages/Shop.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Cart from './pages/Cart.jsx'
import GiftCard from './pages/GiftCard.jsx'
import CareLibrary from './pages/CareLibrary.jsx'
import CareGuide from './pages/CareGuide.jsx'
import About from './pages/About.jsx'
import Faq from './pages/Faq.jsx'
import Repot from './pages/Repot.jsx'
import Blog from './pages/Blog.jsx'
import BlogPost from './pages/BlogPost.jsx'
import NotFound from './pages/NotFound.jsx'
import PlantFinder from './pages/PlantFinder.jsx'
import Favorites from './pages/Favorites.jsx'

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
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/bitkiler" element={<Shop />} />
          <Route path="/bitkiler/:slug" element={<ProductDetail />} />
          <Route path="/sepet" element={<Cart />} />
          <Route path="/hediye-karti" element={<GiftCard />} />
          <Route path="/bakim" element={<CareLibrary />} />
          <Route path="/bakim/:slug" element={<CareGuide />} />
          <Route path="/hakkimizda" element={<About />} />
          <Route path="/sss" element={<Faq />} />
          <Route path="/saksi-degisimi" element={<Repot />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/bitki-bulucu" element={<PlantFinder />} />
          <Route path="/favoriler" element={<Favorites />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <WhatsAppButton />
      <CartDrawer />
    </div>
  )
}
