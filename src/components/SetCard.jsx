import { useState } from 'react'
import { Link } from 'react-router-dom'
import PlantScene from './PlantScene.jsx'
import { potColors, SALES_OPEN } from '../data/products.js'
import { SOON, NotifyLink } from './Soon.jsx'
import { useCart, tl } from '../cart.jsx'
import { Sun, Drop, Check } from './Icons.jsx'

// Hazır set: bitkiler tek tek seçilir (başta biri seçili). Seçilmeyenler sahnede soluk durur, sepete yalnız seçilenler eklenir.
export default function SetCard({ set, wide = false, pot: start = potColors[0].id, first }) {
  const { add } = useCart()
  const [pot, setPot] = useState(start)
  const [picked, setPicked] = useState(null) // null: müşteri henüz dokunmadı
  const ids = picked ?? [first ?? set.items[0].p.id]
  const chosen = set.items.filter((i) => ids.includes(i.p.id))
  const all = chosen.length === set.items.length
  const weeks = Math.min(...(chosen.length ? chosen : set.items).map((i) => i.weeks))
  const total = chosen.reduce((t, i) => t + i.p.price, 0)
  const toggle = (id) => setPicked(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])
  const color = potColors.find((c) => c.id === pot)
  return (
    <article id={set.id} className={`scroll-mt-48 overflow-hidden rounded-3xl bg-white/75 ring-1 ring-ink/10 ${wide ? 'grid md:grid-cols-[1.25fr_1fr]' : 'flex flex-col'}`}>
      <PlantScene items={set.items} active={ids} onPick={toggle} potColor={color.hex} scene={set.scene} bg={set.bg} label={`${set.title} seti: ${set.items.map((i) => i.p.name).join(', ')}`} className={`block w-full ${wide ? 'aspect-[36/29] h-full' : 'aspect-[36/29]'}`} />
      <div className={`flex flex-1 flex-col p-5 sm:p-7 ${wide ? 'lg:p-10' : ''}`}>
        <h2 className={`font-serif leading-tight ${wide ? 'text-4xl lg:text-5xl' : 'text-3xl sm:text-4xl'}`}>{set.title}</h2>
        <p className="mt-2 font-ui text-[15px] leading-relaxed text-ink/75">{set.text}</p>
        <div className="mt-4 space-y-1.5 font-ui text-sm text-ink/75">
          <p className="flex items-center gap-2"><Sun width={17} height={17} className="text-brass-dark" /> {set.light}</p>
          <p className="flex items-center gap-2"><Drop width={17} height={17} className="text-brass-dark" /> {chosen.length > 1 ? 'Haznelere' : 'Hazneye'} {weeks >= 4 ? 'ayda' : `${weeks} haftada`} bir bakın</p>
        </div>
        <div className="mt-5 flex items-center justify-between gap-3 font-ui text-sm">
          <span className="font-medium">Bitkinizi seçin</span>
          <button type="button" onClick={() => setPicked(all ? [] : set.items.map((i) => i.p.id))} className="-my-2 py-2 text-moss underline decoration-moss/30 underline-offset-4 hover:decoration-moss">{all ? 'Seçimi kaldır' : 'Hepsini seç'}</button>
        </div>
        <ul className="mt-2.5 space-y-2 font-ui text-sm">
          {set.items.map(({ p }) => {
            const on = ids.includes(p.id)
            return (
              <li key={p.id} className={`flex items-center rounded-2xl ring-1 transition-colors ${on ? 'bg-mint/60 ring-moss' : 'bg-white/60 ring-ink/10 hover:ring-moss/40'}`}>
                <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(p.id)} className="flex min-h-[52px] min-w-0 flex-1 items-center gap-3 py-2 pl-3.5 text-left">
                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ring-1 transition-colors ${on ? 'bg-moss text-cream ring-moss' : 'bg-white ring-ink/25'}`} aria-hidden="true">{on && <Check width={14} height={14} strokeWidth={2.4} />}</span>
                  <span className="min-w-0 flex-1 font-medium leading-snug">{p.name}</span>
                  {SALES_OPEN && <span className="shrink-0 text-ink/70">{tl(p.price)}</span>}
                </button>
                <Link to={`/bitkiler/${p.slug}`} aria-label={`${p.name} sayfasını aç`} className="shrink-0 self-stretch px-3.5 text-ink/65 underline decoration-ink/25 underline-offset-4 hover:text-moss flex items-center">İncele</Link>
              </li>
            )
          })}
        </ul>
        <div className="mb-6 mt-5 flex flex-wrap items-center gap-3">
          <span className="font-ui text-sm">{chosen.length > 1 ? 'Saksılar' : 'Saksı'}: <span className="text-ink/60">{color.name}</span></span>
          <span className="flex gap-2.5">{potColors.map((c) => <button key={c.id} onClick={() => setPot(c.id)} aria-label={c.name} aria-pressed={pot === c.id} className={`h-8 w-8 rounded-full border border-ink/10 ring-2 ring-offset-2 ring-offset-cream transition ${pot === c.id ? 'ring-moss' : 'ring-transparent hover:ring-moss/30'}`} style={{ background: c.hex }} />)}</span>
        </div>
        {!SALES_OPEN && <p className="mb-3 mt-auto text-center font-ui text-sm font-semibold text-brass-dark">{SOON}</p>}
        {!SALES_OPEN && chosen.length > 0 ? <NotifyLink what={chosen.map(({ p }) => p.name).join(' ve ')} className="btn-primary w-full" /> : <button onClick={() => chosen.forEach(({ p }) => add(p.id, pot))} disabled={!chosen.length} className="btn-primary mt-auto w-full disabled:cursor-not-allowed disabled:opacity-50">{chosen.length ? `${chosen.length > 1 ? `${chosen.length} bitkiyi sepete` : 'Sepete'} ekle · ${tl(total)}` : 'Bir bitki seçin'}</button>}
      </div>
    </article>
  )
}
