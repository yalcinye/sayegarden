import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import Logo from './Logo.jsx'
import { Bag, Menu, Close, Search, PawMark, Instagram } from './Icons.jsx'
import { useCart, FREE_SHIPPING, tl } from '../cart.jsx'
import { useFavs } from '../favorites.jsx'
import { Heart } from './FavButton.jsx'
import { INSTAGRAM, instagramUrl } from '../lib/instagram.js'
import { ext } from '../lib/whatsapp.js'
import { SALES_OPEN } from '../data/products.js'

const links = [
  { to: '/bitkiler', label: 'Tüm Bitkiler' },
  { to: '/bitki-bulucu', label: 'Bitki Bulucu' },
  { to: '/mutfak-bahcesi', label: 'Mutfak Bahçesi' },
  { to: '/sans-bambusu', label: 'Şans Bambusu' },
  { to: '/setler', label: 'Hazır Setler' },
  { to: '/bitkiler?kategori=kolay', label: 'Bakımı Kolay' },
  { to: '/bitkiler?kategori=az-isik', label: 'Az Işığa Uygun' },
  { to: '/bitkiler?kategori=evcil-dostu', label: 'Evcil Hayvan Dostu', paw: true },
  { to: '/bitkiler?boyut=Büyük', label: 'Büyük Bitkiler' },
  { to: '/bitkiler?kategori=hediye', label: 'Hediyelik' },
  { to: '/hediye-sihirbazi', label: 'Hediye Sihirbazı' },
  { to: '/hediye-karti', label: 'Hediye Kartı' },
  { to: '/toprak-ve-bakim', label: 'Toprak ve Bakım' },
  { to: '/saksi-degisimi', label: 'Saksı Değişimi' },
  { to: '/bitkilerim', label: 'Bitkilerim' },
  { to: '/bakim', label: 'Bakım Kütüphanesi' },
  { to: '/bitki-doktoru', label: 'Bitki Doktoru' },
  { to: '/blog', label: 'Blog' },
  { to: '/hakkimizda', label: 'Hakkımızda' },
  { to: '/sss', label: 'Sıkça Sorulanlar' },
  { to: '/favoriler', label: 'Favorilerim' },
]

const messages = [SALES_OPEN ? `${tl(FREE_SHIPPING)} üzeri ücretsiz kargo` : 'Çok yakında satıştayız, şimdiden gezin', 'Bursa’ya aynı gün teslimat', '30 gün sağlıklı bitki garantisi', 'Kendi kendini sulayan saksı', 'Ücretsiz kişisel hediye notu', 'Odanızda 3B görün']

// Üstteki kategori şeridi (bilgisayarda ortada, telefonda yana kayar)
const cats = [
  { to: '/bitkiler', label: 'Tüm Bitkiler' },
  { to: '/bitki-bulucu', label: 'Bitki Bulucu', star: true },
  { to: '/mutfak-bahcesi', label: 'Mutfak Bahçesi' },
  { to: '/bitkiler?boyut=Büyük', label: 'Büyük Bitkiler' },
  { to: '/bitkiler?kategori=kolay', label: 'Bakımı Kolay' },
  { to: '/bitkiler?kategori=az-isik', label: 'Az Işık' },
  { to: '/sans-bambusu', label: 'Şans Bambusu' },
  { to: '/setler', label: 'Setler' },
  { to: '/bitkiler?kategori=evcil-dostu', label: 'Evcil Dostu', paw: true },
  { to: '/bitkiler?kategori=hediye', label: 'Hediyelik' },
  { to: '/toprak-ve-bakim', label: 'Toprak ve Bakım' },
  { to: '/saksi-degisimi', label: 'Saksı Değişimi' },
  { to: '/bakim', label: 'Bakım Rehberi' },
  { to: '/bitki-doktoru', label: 'Bitki Doktoru' },
  { to: '/blog', label: 'Blog' },
]

// Bilgisayardaki arama kutusu: yazdıkça sonuçlar /bitkiler sayfasında açılır, imleç kutuda kalır.
function HeaderSearch() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const input = useRef(null)
  const params = new URLSearchParams(pathname === '/bitkiler' ? search : '')
  const query = params.get('ara') || ''
  const [text, setText] = useState(query)
  // Adres başka yerden değişirse (süzgeç, geri tuşu) kutu ona uyar; yazarken dokunmaz.
  useEffect(() => { if (document.activeElement !== input.current) setText(query) }, [query, pathname])
  const go = (value) => {
    // Yeni arama bütün bitkilerde yapılır; süren aramada seçilen süzgeçler korunur.
    const next = params.has('ara') ? params : new URLSearchParams()
    next.set('ara', value)
    navigate(`/bitkiler?${next}`, { replace: params.has('ara') })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); go(text) }} className="hidden lg:block">
      <label className="flex w-56 cursor-text items-center gap-2 rounded-full border border-ink/15 bg-white/70 px-4 py-2.5 font-ui text-sm text-ink/50 transition focus-within:border-moss focus-within:bg-white hover:border-ink/40">
        <Search width={17} height={17} strokeWidth={1.6} className="shrink-0" />
        <input ref={input} type="search" value={text} onChange={(e) => { setText(e.target.value); go(e.target.value) }} placeholder="Bitki ara…" aria-label="Bitki ara" autoComplete="off" spellCheck={false} className="w-full min-w-0 bg-transparent text-ink placeholder:text-ink/50 focus:outline-none" />
      </label>
    </form>
  )
}

export default function Header() {
  const { count, setOpen } = useCart()
  const { ids: favs } = useFavs()
  const [menu, setMenu] = useState(false)
  const { pathname, search } = useLocation()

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
    <header className="sticky top-0 z-30">
      <div className="overflow-hidden bg-moss py-2.5 font-ui text-xs leading-5 tracking-wide text-cream sm:text-[13px]" aria-label="Duyurular">
        <div className="marquee flex w-max">
          {[0, 1].map((k) => (
            <ul key={k} className="flex shrink-0" aria-hidden={k === 1}>
              {[...messages, ...messages].map((m, i) => (
                <li key={i} className="flex items-center whitespace-nowrap px-6">
                  <span className="mr-6 text-brass-light" aria-hidden="true">✦</span>{m}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <div className="border-b border-ink/10 bg-cream/95 backdrop-blur">
        <div className="container-x grid h-[72px] grid-cols-[1fr_auto_1fr] items-center">
          <div className="flex items-center gap-3 lg:gap-6">
            <button onClick={() => setMenu(true)} className="-ml-1 p-1 text-ink" aria-label="Menüyü aç" aria-expanded={menu}><Menu width={22} height={22} strokeWidth={1.5} /></button>
            {/* Telefonda menünün yanında, bilgisayarda sağda (aşağıda) */}
            <a href={instagramUrl} {...ext} aria-label={`Instagram’da @${INSTAGRAM}`} className="grid h-9 w-9 place-items-center rounded-full bg-moss text-cream transition-colors hover:bg-moss-light lg:hidden"><Instagram width={20} height={20} /></a>
            <HeaderSearch />
          </div>
          <Logo />
          <div className="flex items-center justify-end gap-3 sm:gap-5">
            <a href={instagramUrl} {...ext} aria-label={`Instagram’da @${INSTAGRAM}`} className="hidden items-center gap-2 rounded-full bg-moss py-2 pl-3 pr-4 font-ui text-sm font-medium text-cream transition-colors hover:bg-moss-light lg:flex"><Instagram width={20} height={20} />@{INSTAGRAM}</a>
            <Link to="/bitkiler?ara=" className="p-1 text-ink hover:text-moss lg:hidden" aria-label="Bitki ara"><Search width={21} height={21} strokeWidth={1.5} /></Link>
            <Link to="/favoriler" className="relative p-1 text-ink hover:text-moss" aria-label={`Favorilerim, ${favs.length} bitki`}>
              <Heart on={false} width={22} height={22} strokeWidth={1.5} />
              {favs.length > 0 && <span className="absolute -right-1.5 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#B5533C] px-1 font-ui text-[10px] font-semibold text-white">{favs.length}</span>}
            </Link>
            {SALES_OPEN && <button onClick={() => setOpen(true)} className="relative p-1 text-ink hover:text-moss" aria-label={`Sepet, ${count} ürün`}>
              <Bag width={22} height={22} strokeWidth={1.5} />
              {count > 0 && <span className="absolute -right-1.5 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-moss px-1 font-ui text-[10px] font-semibold text-white">{count}</span>}
            </button>}
          </div>
        </div>
        <nav aria-label="Kategoriler" className="border-t border-ink/5">
          <ul className="no-scrollbar mx-auto flex max-w-[1600px] gap-1.5 overflow-x-auto px-5 py-2 lg:px-4 [&>li:first-child]:ml-auto [&>li:last-child]:mr-auto lg:gap-0 2xl:gap-1">
            {cats.map((c) => {
              const on = (['/bitki-doktoru', '/bitki-bulucu', '/mutfak-bahcesi'].includes(c.to) && pathname === c.to) || pathname + search === encodeURI(c.to) || pathname + decodeURIComponent(search) === c.to || (['/bakim', '/blog'].includes(c.to) && pathname.startsWith(`${c.to}/`))
              return (
                <li key={c.to} className="shrink-0">
                  <Link to={c.to} className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 font-ui text-[15px] font-medium transition-colors lg:px-1.5 lg:text-[13px] min-[1440px]:text-sm 2xl:px-2 2xl:text-[15px] ${on ? 'bg-moss text-cream' : c.star ? 'bg-mint text-moss hover:bg-moss hover:text-cream' : 'text-ink/85 hover:bg-sand hover:text-moss'}`}>{c.star && <span aria-hidden="true" className="text-brass">✦</span>}{c.paw && <PawMark className={`h-[15px] w-[15px] shrink-0 ${on ? 'text-brass-light' : 'text-[#B5533C]'}`} />}{c.label}</Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>

      <div className={`fixed inset-0 z-40 transition-[visibility] duration-300 ${menu ? 'visible' : 'invisible'}`} aria-hidden={!menu}>
        <div onClick={() => setMenu(false)} className={`absolute inset-0 bg-ink/30 transition-opacity ${menu ? 'opacity-100' : 'opacity-0'}`} />
        <aside className={`absolute left-0 top-0 flex h-full w-full max-w-sm flex-col bg-cream transition-transform duration-300 ${menu ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`} role="dialog" aria-label="Menü">
          <div className="flex h-[72px] items-center justify-between border-b border-ink/10 px-6">
            <Logo />
            <button onClick={() => setMenu(false)} aria-label="Menüyü kapat" className="-mr-3 grid h-11 w-11 place-items-center"><Close width={22} height={22} /></button>
          </div>
          <nav className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-6 py-3">
            {links.map((l) => (
              <NavLink key={l.label} to={l.to} className="border-b border-ink/5 py-2 font-serif text-2xl text-ink hover:text-moss">{l.label}{l.paw && <PawMark className="ml-2.5 inline-block h-5 w-5 align-[-2px] text-[#B5533C]" />}</NavLink>
            ))}
          </nav>
          <div className="shrink-0 border-t border-ink/10 px-6 py-4 pr-24 font-ui text-sm text-ink/60">
            <a href={instagramUrl} {...ext} aria-label={`Instagram’da @${INSTAGRAM}`} className="flex w-fit items-center gap-2.5 py-1.5 font-medium text-moss hover:text-moss-light"><Instagram />@{INSTAGRAM}</a>
            <p className="mt-1.5">Sorunuz mu var? Sağ alttaki WhatsApp butonundan bize yazın.</p>
          </div>
        </aside>
      </div>
    </header>
    </>
  )
}
