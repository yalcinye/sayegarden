import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Logo from './Logo.jsx'
import { Bag, Menu, Close, Search } from './Icons.jsx'
import { useCart, FREE_SHIPPING, tl } from '../cart.jsx'

const links = [
  { to: '/bitkiler', label: 'Tüm Bitkiler' },
  { to: '/bitkiler?kategori=kolay', label: 'Bakımı Kolay' },
  { to: '/bitkiler?kategori=az-isik', label: 'Az Işık Sever' },
  { to: '/bitkiler?kategori=evcil-dostu', label: 'Evcil Hayvan Dostu' },
  { to: '/bitkiler?boyut=Büyük', label: 'Büyük Bitkiler' },
  { to: '/bitkiler?kategori=hediye', label: 'Hediyelik' },
  { to: '/hediye-karti', label: 'Hediye Kartı' },
  { to: '/saksi-degisimi', label: 'Saksı Değişimi' },
  { to: '/bakim', label: 'Bakım Kütüphanesi' },
  { to: '/hakkimizda', label: 'Hakkımızda' },
  { to: '/sss', label: 'Sıkça Sorulanlar' },
]

const messages = [`${tl(FREE_SHIPPING)} üzeri ücretsiz kargo`, 'Bursa’ya aynı gün teslimat', '30 gün sağlıklı bitki garantisi', 'Ücretsiz kişisel hediye notu']

export default function Header() {
  const { count, setOpen } = useCart()
  const [menu, setMenu] = useState(false)
  const [msg, setMsg] = useState(0)
  const { pathname, search } = useLocation()

  useEffect(() => {
    const t = setInterval(() => setMsg((m) => (m + 1) % messages.length), 4000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => { setMenu(false) }, [pathname, search])
  useEffect(() => {
    if (!menu) return
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && setMenu(false)
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) }
  }, [menu])

  return (
    <>
      <div className="bg-moss py-2.5 text-center font-ui text-xs leading-5 tracking-wide text-cream">
        <span key={msg} className="inline-block animate-[fade_0.6s_ease]">{messages[msg]}</span>
      </div>
    <header className="sticky top-0 z-30">
      <div className="border-b border-ink/10 bg-cream/95 backdrop-blur">
        <div className="container-x grid h-[72px] grid-cols-[1fr_auto_1fr] items-center">
          <div className="flex items-center gap-6">
            <button onClick={() => setMenu(true)} className="-ml-1 p-1 text-ink" aria-label="Menüyü aç" aria-expanded={menu}><Menu width={22} height={22} strokeWidth={1.5} /></button>
            <nav className="hidden items-center gap-6 font-ui text-sm text-ink/80 lg:flex">
              <NavLink to="/bitkiler" className="hover:text-moss">Bitkiler</NavLink>
              <NavLink to="/bitkiler?kategori=hediye" className="hover:text-moss">Hediye</NavLink>
              <NavLink to="/saksi-degisimi" className="hover:text-moss">Saksı Değişimi</NavLink>
              <NavLink to="/bakim" className="hover:text-moss">Bakım</NavLink>
              <NavLink to="/hakkimizda" className="hover:text-moss">Hakkımızda</NavLink>
            </nav>
          </div>
          <Logo />
          <div className="flex items-center justify-end gap-3 sm:gap-5">
            <Link to="/bitkiler?ara=" className="p-1 text-ink hover:text-moss" aria-label="Bitki ara"><Search width={21} height={21} strokeWidth={1.5} /></Link>
            <button onClick={() => setOpen(true)} className="relative p-1 text-ink hover:text-moss" aria-label={`Sepet, ${count} ürün`}>
              <Bag width={22} height={22} strokeWidth={1.5} />
              {count > 0 && <span className="absolute -right-1.5 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-moss px-1 font-ui text-[10px] font-semibold text-white">{count}</span>}
            </button>
          </div>
        </div>
      </div>

      <div className={`fixed inset-0 z-40 transition-[visibility] duration-300 ${menu ? 'visible' : 'invisible'}`} aria-hidden={!menu}>
        <div onClick={() => setMenu(false)} className={`absolute inset-0 bg-ink/30 transition-opacity ${menu ? 'opacity-100' : 'opacity-0'}`} />
        <aside className={`absolute left-0 top-0 flex h-full w-full max-w-sm flex-col bg-cream transition-transform duration-300 ${menu ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`} role="dialog" aria-label="Menü">
          <div className="flex h-[72px] items-center justify-between border-b border-ink/10 px-6">
            <Logo />
            <button onClick={() => setMenu(false)} aria-label="Menüyü kapat"><Close width={22} height={22} /></button>
          </div>
          <nav className="flex flex-col px-6 py-4">
            {links.map((l) => (
              <NavLink key={l.label} to={l.to} className="border-b border-ink/5 py-3 font-serif text-2xl text-ink hover:text-moss">{l.label}</NavLink>
            ))}
          </nav>
          <p className="mt-auto px-6 pb-8 font-ui text-sm text-ink/60">Sorunuz mu var? Sağ alttaki WhatsApp butonundan bize yazın.</p>
        </aside>
      </div>
    </header>
    </>
  )
}
