import { Link } from 'react-router-dom'
import { useCart, tl } from '../cart.jsx'
import { potColors } from '../data/products.js'

export default function ProductCard({ product }) {
  const { add } = useCart()
  const tag = product.categories.includes('evcil-dostu') ? 'Evcil Dostu' : product.categories.includes('az-isik') ? 'Az Işık' : ''
  return (
    <article className="group">
      <Link to={`/bitkiler/${product.slug}`} className="relative block overflow-hidden rounded-lg bg-sand">
        <img src={product.image} alt={product.name} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        {product.badge && (
          <span className="absolute left-3 top-3 rounded bg-white px-2.5 py-1 font-ui text-xs text-ink shadow-sm">{product.badge}</span>
        )}
        {tag && <span className="absolute right-3 top-3 hidden rounded bg-white px-2.5 py-1 font-ui text-xs text-ink shadow-sm sm:block">{tag}</span>}
        <button
          onClick={(e) => { e.preventDefault(); add(product.id, potColors[0].id) }}
          className="absolute inset-x-3 bottom-3 translate-y-2 rounded-md bg-white/95 py-2.5 font-ui text-sm font-medium text-ink opacity-0 shadow-sm transition-all hover:bg-white group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100"
        >
          Sepete ekle
        </button>
      </Link>
      <div className="mt-3 flex gap-1.5" aria-label="Saksı renkleri">
        {potColors.map((c) => <span key={c.id} title={c.name} className="h-4 w-4 rounded-full border border-ink/15" style={{ background: c.hex }} />)}
      </div>
      <Link to={`/bitkiler/${product.slug}`} className="mt-2 block text-lg leading-tight hover:text-moss">{product.name}</Link>
      <p className="mt-0.5 font-ui text-sm text-ink/70">{tl(product.price)}</p>
    </article>
  )
}
