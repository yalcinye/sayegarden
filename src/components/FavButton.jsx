import { useState } from 'react'
import { useFavs } from '../favorites.jsx'

// Kalp düğmesi: dokununca dolar, küçük bir sıçrama yapar.
export const Heart = ({ on, ...p }) => (
  <svg viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.3a4.3 4.3 0 017.5 2.5C19.5 15.4 12 20 12 20z" />
  </svg>
)

export default function FavButton({ product, className = '', size = 'sm' }) {
  const { has, toggle } = useFavs()
  const on = has(product.id)
  const [pop, setPop] = useState(0)
  const big = size === 'lg'
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(product.id); if (!on) setPop((n) => n + 1) }}
      aria-pressed={on}
      aria-label={on ? `${product.name} favorilerden çıkar` : `${product.name} favorilere ekle`}
      title={on ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      className={`grid place-items-center rounded-full transition-colors ${big ? 'h-12 w-12 border border-ink/15 bg-white/70 hover:border-moss' : 'h-9 w-9 bg-cream/95 shadow-sm backdrop-blur hover:bg-white'} ${on ? 'text-[#B5533C]' : 'text-ink/70 hover:text-[#B5533C]'} ${className}`}
    >
      <Heart key={pop} on={on} className={`${big ? 'h-6 w-6' : 'h-[18px] w-[18px]'} ${pop ? 'fav-pop' : ''}`} />
    </button>
  )
}
