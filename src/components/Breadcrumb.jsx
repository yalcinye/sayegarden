import { Link } from 'react-router-dom'

const SITE = 'https://www.sayeplant.com'

// Sayfa yolu (Ana sayfa / Bitkiler / Deve Tabanı). Google'a da aynı yol bildirilir; telefonda dokunma alanı geniştir.
// links: [[ad, adres], ...] ana sayfadan sonraki basamaklar; current: bulunulan sayfa.
export default function Breadcrumb({ links, current }) {
  const steps = [['Ana sayfa', '/'], ...links]
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [...steps, [current]].map(([name, to], i) => ({ '@type': 'ListItem', position: i + 1, name, ...(to && { item: SITE + to }) })),
  }
  return (
    <nav aria-label="Sayfa yolu" className="-my-2.5 font-ui text-[13px] text-ink/65">
      <ol className="flex flex-wrap items-center">
        {steps.map(([name, to]) => (
          <li key={to} className="flex items-center"><Link to={to} className="inline-block py-2.5 hover:text-clay">{name}</Link><span className="px-1.5 text-ink/35" aria-hidden="true">/</span></li>
        ))}
        <li aria-current="page" className="py-2.5 text-ink/80">{current}</li>
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </nav>
  )
}
