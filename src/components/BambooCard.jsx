import { Link } from 'react-router-dom'
import BambooArt from './BambooArt.jsx'
import { BAMBOO, stalks, vaseStones } from '../data/bamboo.js'
import { tl } from '../cart.jsx'

// Bitki listesindeki Şans Bambusu kartı (ProductCard ile aynı düzen).
export default function BambooCard() {
  const min = Math.min(...stalks.map((s) => s.price)), same = stalks.every((s) => s.price === min)
  return (
    <article className="group relative flex flex-col">
      <Link to={BAMBOO.to} tabIndex={-1} aria-hidden="true" className="relative block overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_50%_38%,#FDFBF6_0%,#F1EBDF_55%,#E3DACB_100%)]">
        <BambooArt n={5} stone={vaseStones[0].hex} className="aspect-[4/5] w-full p-2 transition-transform duration-1000 ease-out group-hover:scale-[1.04]" />
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-cream/95 px-3 py-1 font-ui text-[11px] font-medium tracking-wide text-ink shadow-sm">Suda yaşar</span>
      </Link>
      <h3 className="mt-3 text-xl leading-tight sm:text-2xl"><Link to={BAMBOO.to} className="hover:text-moss-light">{BAMBOO.name}</Link></h3>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
        <p className="font-ui text-[15px] font-semibold text-ink">{tl(min)}{!same && <span className="font-normal text-ink/60">’den başlar</span>}</p>
        <p className="font-ui text-xs text-ink/60">{BAMBOO.height}</p>
        <p className="w-full font-ui text-xs text-ink/60">Cam vazo ve taş isteğe bağlı</p>
      </div>
      <Link to={BAMBOO.to} className="mt-3 inline-flex items-center justify-center rounded-full bg-moss px-3 py-2.5 font-ui text-xs font-medium text-cream transition-colors hover:bg-moss-dark sm:text-[13px]">Dal adedini seçin</Link>
    </article>
  )
}
