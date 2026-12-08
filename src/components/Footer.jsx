import { Link, useLocation } from 'react-router-dom'
import Logo from './Logo.jsx'

const cols = [
  { t: 'Alışveriş', l: [['Tüm bitkiler', '/bitkiler'], ['Bakımı kolay', '/bitkiler?kategori=kolay'], ['Büyük bitkiler', '/bitkiler?kategori=buyuk'], ['Hediyelik', '/bitkiler?kategori=hediye']] },
  { t: 'Destek', l: [['Sıkça sorulanlar', '/sss'], ['Kargo & iade', '/sss'], ['Bitki garantisi', '/sss'], ['Sepetim', '/sepet']] },
  { t: 'Saye Plant', l: [['Hakkımızda', '/'], ['Bakım rehberi', '/sss'], ['Kurumsal siparişler', '/']] },
]

export default function Footer() {
  const home = useLocation().pathname === '/'
  return (
    <footer className={`border-t border-ink/10 bg-sand ${home ? 'pb-20 md:pb-0' : ''}`}>
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs font-ui text-sm text-ink/65">Kendi kendini sulayan saksılarda, kapınıza kadar gelen sağlıklı iç mekân bitkileri.</p>
        </div>
        {cols.map((c) => (
          <div key={c.t}>
            <h3 className="text-lg">{c.t}</h3>
            <ul className="mt-3 space-y-2 font-ui text-sm text-ink/70">
              {c.l.map(([label, to]) => (<li key={label}><Link to={to} className="hover:text-moss">{label}</Link></li>))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-x flex flex-col justify-between gap-2 border-t border-ink/10 py-5 font-ui text-xs text-ink/55 sm:flex-row">
        <span>Gizlilik Politikası · Çerez Politikası · Kullanım Koşulları</span>
        <span>© {new Date().getFullYear()} Saye Plant · Demo proje</span>
      </div>
    </footer>
  )
}
