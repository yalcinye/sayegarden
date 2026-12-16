import { useCart, tl } from '../cart.jsx'
import { potColors, stands, standPrice, stones, stonePrice, extras } from '../data/products.js'
import StandArt from './StandArt.jsx'
import StoneArt from './StoneArt.jsx'

// Sepete bitki eklenince çekmecenin üstünde: "Bitkinizi tamamlayın".
// Besin, bakım seti, dekoratif taş ve stand tek dokunuşla aynı bitkiye eklenir.
const Check = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
)

export default function CartUpsell() {
  const { items, last, setLast, update } = useCart()
  const line = items.find((i) => i.key === last && i.product)
  if (!line) return null
  const p = line.product
  const pot = potColors.find((c) => c.id === line.potColor)?.hex
  const has = (id) => (line.extras || []).includes(id)
  const toggleExtra = (id) => update(line.key, { extras: has(id) ? line.extras.filter((e) => e !== id) : [...(line.extras || []), id] })
  const chip = (on) => `inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${on ? 'bg-moss text-cream' : 'border border-ink/20 text-ink hover:border-moss'}`
  const per = line.qty > 1 ? ' / adet' : ''

  return (
    <section aria-label="Bitkinizi tamamlayın" className="mx-6 mt-4 rounded-2xl bg-[#E7ECE3] p-4">
      <div className="flex items-start gap-3">
        <img src={p.image} alt="" className="h-14 w-12 shrink-0 rounded-lg object-cover" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-xs font-medium text-moss"><span className="grid h-4 w-4 place-items-center rounded-full bg-moss text-cream"><Check /></span> Sepete eklendi</p>
          <p className="truncate font-serif text-lg leading-tight">{p.name}</p>
        </div>
        <button onClick={() => setLast(null)} className="shrink-0 text-xs text-ink/55 underline-offset-2 hover:underline">Gizle</button>
      </div>

      <p className="mt-4 font-serif text-xl leading-tight">Bitkinizi tamamlayın</p>
      <p className="text-xs text-ink/60">Bitkiniz için önerdiklerimiz; tek dokunuşla ekleyin, çıkarmak da bir dokunuş.</p>

      <ul className="mt-3 divide-y divide-moss/10 rounded-xl bg-cream">
        {extras.map((e) => (
          <li key={e.id} className="flex items-center gap-3 px-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{e.name} <span className="font-normal text-ink/55">+{tl(e.price)}{per}</span></p>
              <p className="text-xs leading-snug text-ink/55">{e.id === 'besin' ? 'Yapraklar daha canlı, büyüme daha hızlı. İlk 3 aydan sonra, mart–eylül arası iki ayda bir.' : e.note}</p>
            </div>
            <button onClick={() => toggleExtra(e.id)} aria-pressed={has(e.id)} className={chip(has(e.id))}>{has(e.id) ? <><Check /> Eklendi</> : '+ Ekle'}</button>
          </li>
        ))}

        <li className="px-3 py-3">
          <p className="text-sm font-medium">Dekoratif taş <span className="font-normal text-ink/55">+{tl(stonePrice(stones[0].id))}{per}</span></p>
          <p className="text-xs text-ink/55">Toprağın üstünü örter, nemi korur, saksıyı tamamlar.</p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            <button onClick={() => update(line.key, { stone: '' })} aria-pressed={!line.stone} className={`rounded-lg px-1 pb-1.5 pt-1 text-[11px] leading-tight ring-1 transition ${!line.stone ? 'bg-sand ring-moss' : 'ring-ink/10 hover:ring-ink/30'}`}>
              <StoneArt pot={pot} className="mx-auto h-10 w-auto" />Yok
            </button>
            {stones.map((s) => (
              <button key={s.id} onClick={() => update(line.key, { stone: s.id })} aria-pressed={line.stone === s.id} className={`rounded-lg px-1 pb-1.5 pt-1 text-[11px] leading-tight ring-1 transition ${line.stone === s.id ? 'bg-sand ring-moss' : 'ring-ink/10 hover:ring-ink/30'}`}>
                <StoneArt stone={s.hex} pot={pot} className="mx-auto h-10 w-auto" />{s.name.replace(' taşı', '')}
              </button>
            ))}
          </div>
        </li>

        <li className="px-3 py-3">
          <p className="text-sm font-medium">Ahşap stand <span className="font-normal text-ink/55">+{tl(standPrice(stands[0].id, p.size))}{per}</span></p>
          <p className="text-xs text-ink/55">Bitkinizi yerden yükseltir, köşeye mobilya gibi oturur.</p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            <button onClick={() => update(line.key, { stand: '' })} aria-pressed={!line.stand} className={`rounded-lg px-1 pb-1.5 pt-1 text-[11px] leading-tight ring-1 transition ${!line.stand ? 'bg-sand ring-moss' : 'ring-ink/10 hover:ring-ink/30'}`}>
              <StandArt pot={pot} className="mx-auto h-10 w-auto" />Yok
            </button>
            {stands.map((s) => (
              <button key={s.id} onClick={() => update(line.key, { stand: s.id })} aria-pressed={line.stand === s.id} className={`rounded-lg px-1 pb-1.5 pt-1 text-[11px] leading-tight ring-1 transition ${line.stand === s.id ? 'bg-sand ring-moss' : 'ring-ink/10 hover:ring-ink/30'}`}>
                <StandArt stand={s.hex} pot={pot} className="mx-auto h-10 w-auto" />{s.name}
              </button>
            ))}
          </div>
        </li>
      </ul>
    </section>
  )
}
