import { Link } from 'react-router-dom'
import { KITCHEN, kitchenSizes } from '../data/kitchen.js'
import { SALES_OPEN } from '../data/products.js'
import { priceText } from './Soon.jsx'
import { CareLine } from './ProductCard.jsx'
import { Sun, Drop } from './Icons.jsx'
import KitchenArt, { KitchenPlace } from './KitchenArt.jsx'

// Bitki listesindeki Mutfak Bahçesi kartı (ProductCard ile aynı düzen).
export default function KitchenCard() {
  const min = Math.min(...kitchenSizes.map((s) => s.price)), same = kitchenSizes.every((s) => s.price === min)
  return (
    <article className="group relative flex flex-col">
      <Link to={KITCHEN.to} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-sand">
        <span className="absolute inset-0 transition-transform duration-1000 ease-out group-hover:scale-[1.04]">
          <KitchenPlace place="mutfak" className="absolute inset-0 h-full w-full" />
          <KitchenArt plants={['biberiye', 'kekik', 'lavanta']} className="absolute inset-x-0 bottom-[4%] h-[84%] w-full" />
        </span>
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-cream/95 px-3 py-1 font-ui text-[11px] font-medium tracking-wide text-ink shadow-sm">Yeni</span>
      </Link>
      <h3 className="mt-3 text-xl leading-tight sm:text-2xl"><Link to={KITCHEN.to} className="hover:text-moss-light">{KITCHEN.name}</Link></h3>
      <CareLine items={[[Sun, 'Bol güneş'], [Drop, 'Kendini sular']]} />
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
        <p className={`font-ui font-semibold ${SALES_OPEN ? 'text-[15px] text-ink' : 'text-[13px] text-brass-dark'}`}>{priceText(min)}{SALES_OPEN && !same && <span className="font-normal text-ink/60">’den başlar</span>}</p>
        <p className="font-ui text-xs text-ink/60">2, 3 ya da 4 saksı</p>
        <p className="w-full font-ui text-xs text-ink/60">Her saksının bitkisini siz seçin</p>
      </div>
      <Link to={KITCHEN.to} className="mt-3 inline-flex items-center justify-center rounded-full bg-moss px-3 py-2.5 font-ui text-xs font-medium text-cream transition-colors hover:bg-moss-dark sm:text-[13px]">Setinizi kurun</Link>
    </article>
  )
}
