import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import Logo from './Logo.jsx'
import { Bag, Menu, Close } from './Icons.jsx'
import { useCart, FREE_SHIPPING, tl } from '../cart.jsx'

const links = [
  { to: '/bitkiler', label: 'Tüm Bitkiler' },
  { to: '/bitkiler?kategori=kolay', label: 'Bakımı Kolay' },
  { to: '/bitkiler?kategori=az-isik', label: 'Az Işık Sever' },
  { to: '/bitkiler?kategori=evcil-dostu', label: 'Evcil Hayvan Dostu' },
  { to: '/bitkiler?kategori=buyuk', label: 'Büyük Bitkiler' },
  { to: '/bitkiler?kategori=hediye', label: 'Hediyelik' },
  { to: '/sss', label: 'Sıkça Sorulanlar' },
]

const messages = [`${tl(FREE_SHIPPING)} üzeri ücretsiz kargo`, '30 gün sağlıklı bitki garantisi', 'Ücretsiz kişisel hediye notu']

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
    const onKey = (e) => e.key === 'Escape' && setMenu(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menu])

  return (
    <>
      <div className="bg-moss py-2 text-center font-ui text-xs leading-5 text-white sm:text-[13px]">
        <p>Yeni bir şey büyütün</p>
        <span key={msg} className="inline-block font-semibold animate-[fade_0.6s_ease]">{messages[msg]}</span>
      </div>
    <header className="sticky top-0 z-30">
      <div className="border-b border-ink/10 bg-cream/95 backdrop-blur">
        <div className="container-x grid h-16 grid-cols-[1fr_auto_1fr] items-center">
          <div className="flex items-center gap-6">
            <button onClick={() => setMenu(true)} className="-ml-1 p-1 text-ink" aria-label="Menüyü aç" aria-expanded={menu}><Menu width={22} height={22} /></button>
            <nav className="hidden items-center gap-6 font-ui text-sm text-ink/80 lg:flex">
              <NavLink to="/bitkiler" className="hover:text-moss">Bitkiler</NavLink>
              <NavLink to="/bitkiler?kategori=hediye" className="hover:text-moss">Hediye</NavLink>
            </nav>
          </div>
          <Logo />
          <div className="flex justify-end">
            <button onClick={() => setOpen(true)} className="relative p-1 text-ink hover:text-moss" aria-label={`Sepet, ${count} ürün`}>
              <Bag width={22} height={22} />
              {count > 0 && <span className="absolute -right-1.5 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-moss px-1 font-ui text-[10px] font-semibold text-white">{count}</span>}
            </button>
          </div>
        </div>
      </div>

      <div className={`fixed inset-0 z-40 transition-[visibility] duration-300 ${menu ? 'visible' : 'invisible'}`} aria-hidden={!menu}>
        <div onClick={() => setMenu(false)} className={`absolute inset-0 bg-ink/30 transition-opacity ${menu ? 'opacity-100' : 'opacity-0'}`} />
        <aside className={`absolute left-0 top-0 flex h-full w-full max-w-sm flex-col bg-cream transition-transform duration-300 ${menu ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`} role="dialog" aria-label="Menü">
          <div className="flex h-16 items-center justify-between border-b border-ink/10 px-6">
            <Logo />
            <button onClick={() => setMenu(false)} aria-label="Menüyü kapat"><Close width={22} height={22} /></button>
          </div>
          <nav className="flex flex-col px-6 py-4">
            {links.map((l) => (
              <NavLink key={l.label} to={l.to} className="border-b border-ink/5 py-4 text-xl text-ink hover:text-moss">{l.label}</NavLink>
            ))}
          </nav>
          <p className="mt-auto px-6 pb-8 font-ui text-sm text-ink/60">Sorunuz mu var? Sağ alttaki WhatsApp butonundan bize yazın.</p>
        </aside>
      </div>
    </header>
    </>
  )
}
