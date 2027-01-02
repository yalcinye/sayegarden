import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../cart.jsx'
import { priceText, NotifyLink } from './Soon.jsx'
import { potColors, SALES_OPEN } from '../data/products.js'
import FavButton from './FavButton.jsx'
import { PawMark, Sun, Drop } from './Icons.jsx'
import { spotsFor, bestSpots } from './CareArt.jsx'
import { guideFor } from '../lib/plants.js'

// Karttaki kısa bakım bilgisi: ışık ve su. Bakım rehberinden gelir; rehberi olmayan bitkide su yazılmaz.
function careLine(p) {
  const g = guideFor(p), best = bestSpots(p, g)
  const light = spotsFor(p, g).includes('c') ? 'Loş köşeye uygun' : best.includes('a') ? 'Güneşli pencere' : best.includes('b') ? 'Aydınlık oda' : ''
  const water = g?.weeks ? `${g.weeks >= 4 ? 'Ayda' : `${g.weeks} haftada`} bir kontrol` : ''
  return [[Sun, light], [Drop, water]].filter(([, t]) => t)
}

export function CareLine({ items }) {
  if (!items.length) return null
  return (
    <ul className="mb-0.5 mt-1.5 flex flex-col gap-x-3 gap-y-0.5 font-ui text-xs text-ink/70 sm:flex-row sm:flex-wrap">
      {items.map(([Icon, t]) => <li key={t} className="flex items-center gap-1 whitespace-nowrap"><Icon width={14} height={14} className="shrink-0 text-moss" aria-hidden="true" />{t}</li>)}
    </ul>
  )
}

export default function ProductCard({ product, className = '' }) {
  const { add } = useCart()
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(false), 1600)
    return () => clearTimeout(t)
  }, [done])
  const tag = product.badge || (product.categories.includes('evcil-dostu') ? 'Evcil dostu' : product.categories.includes('az-isik') ? 'Az ışığa uygun' : '')
  const to = `/bitkiler/${product.slug}`
  return (
    <article className={`group relative flex flex-col ${className}`}>
      <Link to={to} tabIndex={-1} aria-hidden="true" className="relative block overflow-hidden rounded-2xl bg-sand">
        <img src={product.image} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]" />
        {tag && <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-cream/95 px-3 py-1 font-ui text-[11px] font-medium tracking-wide text-ink shadow-sm">{tag === 'Evcil dostu' && <PawMark className="h-3 w-3 text-[#B5533C]" />}{tag}</span>}
        {product.size && <span className="pointer-events-none absolute bottom-3 left-3 hidden rounded-full bg-moss/85 px-2.5 py-1 font-ui text-[11px] text-cream backdrop-blur sm:block">{product.size}</span>}
      </Link>
      <FavButton product={product} className="absolute right-2.5 top-2.5 sm:right-3 sm:top-3" />
      <h3 className="mt-3 text-xl leading-tight sm:text-2xl"><Link to={to} className="hover:text-moss-light">{product.name}</Link></h3>
      <CareLine items={careLine(product)} />
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
        <p className={`font-ui font-semibold ${SALES_OPEN ? 'text-[15px] text-ink' : 'text-[13px] text-brass-dark'}`}>{priceText(product.price)}</p>
        <div className="flex gap-1" role="img" aria-label={`${potColors.length} saksı rengi`}>
          {potColors.map((c) => <span key={c.id} className="h-3 w-3 rounded-full border border-ink/15" style={{ background: c.hex }} />)}
        </div>
      </div>
      <div className={`mt-3 grid gap-1.5 sm:gap-2 ${SALES_OPEN ? 'grid-cols-[auto_minmax(0,1fr)]' : 'sm:grid-cols-[auto_minmax(0,1fr)]'}`}>
        <Link to={to} className={`${SALES_OPEN ? 'inline-flex' : 'hidden sm:inline-flex'} items-center justify-center rounded-full border border-ink/20 px-3 py-2.5 font-ui text-xs font-medium text-ink transition-colors hover:border-moss hover:text-moss sm:px-4 sm:text-[13px]`}>İncele</Link>
        {!SALES_OPEN ? <NotifyLink what={product.name} className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-moss px-2 py-2.5 font-ui text-xs font-medium text-cream transition-colors hover:bg-moss-dark sm:text-[13px]" /> : <button
          onClick={() => { add(product.id, potColors[0].id); setDone(true) }}
          aria-label={`${product.name} sepete ekle`}
          className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 py-2.5 font-ui text-xs font-medium transition-colors sm:text-[13px] ${done ? 'bg-moss-light text-cream' : 'bg-moss text-cream hover:bg-moss-dark'}`}
        >
          {done ? (
            <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg> Eklendi</>
          ) : (
            <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="hidden min-[380px]:block"><path d="M6 8h12l-1 12H7zM9 8a3 3 0 016 0" /></svg> Sepete ekle</>
          )}
        </button>}
      </div>
    </article>
  )
}
