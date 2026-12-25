import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart, tl } from '../cart.jsx'
import { potColors } from '../data/products.js'
import FavButton from './FavButton.jsx'
import { PawMark } from './Icons.jsx'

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
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
        <p className="font-ui text-[15px] font-semibold text-ink">{tl(product.price)}</p>
        <div className="flex gap-1" role="img" aria-label={`${potColors.length} saksı rengi`}>
          {potColors.map((c) => <span key={c.id} className="h-3 w-3 rounded-full border border-ink/15" style={{ background: c.hex }} />)}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-1.5 sm:gap-2">
        <Link to={to} className="inline-flex items-center justify-center rounded-full border border-ink/20 px-3 py-2.5 font-ui text-xs font-medium text-ink transition-colors hover:border-moss hover:text-moss sm:px-4 sm:text-[13px]">İncele</Link>
        <button
          onClick={() => { add(product.id, potColors[0].id); setDone(true) }}
          aria-label={`${product.name} sepete ekle`}
          className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 py-2.5 font-ui text-xs font-medium transition-colors sm:text-[13px] ${done ? 'bg-moss-light text-cream' : 'bg-moss text-cream hover:bg-moss-dark'}`}
        >
          {done ? (
            <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg> Eklendi</>
          ) : (
            <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="hidden min-[380px]:block"><path d="M6 8h12l-1 12H7zM9 8a3 3 0 016 0" /></svg> Sepete ekle</>
          )}
        </button>
      </div>
    </article>
  )
}
