import { Link } from 'react-router-dom'
import { useCart, tl } from '../cart.jsx'
import { potColors } from '../data/products.js'

export default function ProductCard({ product }) {
  const { add } = useCart()
  const tag = product.badge || (product.categories.includes('evcil-dostu') ? 'Evcil dostu' : product.categories.includes('az-isik') ? 'Az ışık' : '')
  const to = `/bitkiler/${product.slug}`
  return (
    <article className="group">
      <div className="relative overflow-hidden rounded-lg bg-sand">
        <Link to={to} tabIndex={-1} aria-hidden="true"><img src={product.image} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]" /></Link>
        {tag && <span className="pointer-events-none absolute left-3 top-3 rounded bg-cream/95 px-2.5 py-1 font-ui text-[11px] tracking-wide text-ink">{tag}</span>}
        {/* Yalnızca fareli cihazlarda: dokunmatik ekranda görünmeden basılabiliyordu. */}
        <button
          onClick={() => add(product.id, potColors[0].id)}
          aria-label={`${product.name} sepete ekle`}
          className="absolute inset-x-3 bottom-3 hidden translate-y-2 rounded bg-cream/95 py-3 font-ui text-sm font-medium text-ink opacity-0 transition-all duration-300 hover:bg-moss hover:text-cream focus:translate-y-0 focus:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:hover)]:block"
        >
          Sepete ekle
        </button>
      </div>
      <h3 className="mt-4 text-xl leading-tight sm:text-2xl"><Link to={to} className="hover:text-moss-light">{product.name}</Link></h3>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
        <p className="font-ui text-sm text-ink/75">{tl(product.price)}</p>
        <div className="flex gap-1" role="img" aria-label={`${potColors.length} saksı rengi`}>
          {potColors.map((c) => <span key={c.id} className="h-3 w-3 rounded-full border border-ink/15" style={{ background: c.hex }} />)}
        </div>
      </div>
    </article>
  )
}
