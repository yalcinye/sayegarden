import { Link, useLocation } from 'react-router-dom'
import Logo from './Logo.jsx'
import { wa, ext } from '../lib/whatsapp.js'
import { Instagram } from './Icons.jsx'
import { INSTAGRAM, instagramUrl } from '../lib/instagram.js'
import { openCookies } from '../lib/cookies.js'
import { SALES_OPEN } from '../data/products.js'

const cols = [
  { t: 'Koleksiyon', l: [['Tüm bitkiler', '/bitkiler'], ['Bitki Bulucu', '/bitki-bulucu'], ['Hazır setler', '/setler'], ['Mutfak bahçesi', '/mutfak-bahcesi'], ['Şans bambusu', '/sans-bambusu'], ['Büyük bitkiler', '/bitkiler?boyut=Büyük'], ['Bakımı kolay', '/bitkiler?kategori=kolay'], ['Toprak ve bakım', '/toprak-ve-bakim'], ['Hediyelik', '/bitkiler?kategori=hediye'], ['Hediye sihirbazı', '/hediye-sihirbazi'], ['Hediye kartı', '/hediye-karti']] },
  { t: 'Saye Plant', l: [['Hakkımızda', '/hakkimizda'], ['Bakım kütüphanesi', '/bakim'], ['Bitki Doktoru', '/bitki-doktoru'], ['Bitkilerim', '/bitkilerim'], ['Blog', '/blog'], ['Saksı değişimi', '/saksi-degisimi'], ['Sıkça sorulanlar', '/sss'], ...(SALES_OPEN ? [['Sepetim', '/sepet']] : [])] },
]

export default function Footer() {
  // Ürün sayfasında telefonda alttaki satın alma çubuğu için boşluk.
  const product = /^\/(bitkiler\/|sans-bambusu|mutfak-bahcesi)/.test(useLocation().pathname)
  return (
    <footer className={`bg-moss text-cream ${product ? 'pb-20 md:pb-0' : ''}`}>
      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr] lg:py-20">
        <div>
          <Logo light large />
          <p className="mt-5 font-serif text-2xl italic text-brass-light">Doğanın Gölgesinde</p>
        </div>
        {cols.map((c) => (
          <div key={c.t}>
            <h2 className="text-xl text-brass-light">{c.t}</h2>
            <ul className="mt-2.5 font-ui text-sm text-cream/80">
              {c.l.map(([label, to]) => (<li key={label}><Link to={to} className="inline-block py-1.5 hover:text-white">{label}</Link></li>))}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="text-xl text-brass-light">Bize ulaşın</h2>
          <p className="mt-4 font-ui text-sm leading-relaxed text-cream/80">Bitki seçimi ya da bakımıyla ilgili her sorunuzda yanınızdayız.</p>
          <a href={wa()} {...ext} className="link-line mt-4 inline-block">WhatsApp’tan yazın</a>
          <a href={instagramUrl} {...ext} aria-label={`Instagram’da @${INSTAGRAM}`} className="group mt-6 flex w-fit items-center gap-3 font-ui text-sm text-cream/80 hover:text-white">
            <span className="grid h-11 w-11 place-items-center rounded-full border border-cream/25 text-brass-light transition-colors group-hover:border-brass-light group-hover:bg-brass-light group-hover:text-moss"><Instagram /></span>
            @{INSTAGRAM}
          </a>
        </div>
      </div>
      <p className="container-x flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-cream/15 py-6 font-ui text-xs text-cream/60">© {new Date().getFullYear()} Saye Plant <button type="button" onClick={openCookies} className="py-1 underline underline-offset-4 hover:text-white">Çerez tercihleri</button></p>
    </footer>
  )
}
