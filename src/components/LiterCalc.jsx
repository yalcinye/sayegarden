import { useEffect, useId, useState } from 'react'
import AccessoryArt from './AccessoryArt.jsx'
import { Check } from './Icons.jsx'
import { accessories, accessoryOption } from '../data/accessories.js'
import { litersFor, packsFor, LIMITS } from '../lib/liters.js'
import { useCart, tl } from '../cart.jsx'

const SOIL = 'saye-plant-ozel-topragi'
const tops = accessories.filter((a) => a.group === 'tas')
const num = (v) => v.toLocaleString('tr-TR', { maximumFractionDigits: 1 })
const inside = (v, [min, max]) => v >= min && v <= max

const Label = ({ children }) => <p className="font-ui text-sm font-medium text-ink/70">{children}</p>

function Stepper({ label, value, onChange, min = 0 }) {
  const btn = 'grid h-11 w-11 place-items-center rounded-full text-xl transition-colors hover:bg-mint disabled:opacity-30 disabled:hover:bg-transparent'
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/80 py-1.5 pl-4 pr-1.5 ring-1 ring-ink/10">
      <span className="font-ui text-[15px] font-medium">{label}</span>
      <div className="flex items-center">
        <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`${label} azalt`} className={btn}>−</button>
        <span className="w-7 text-center font-ui font-medium tabular-nums" aria-live="polite">{value}</span>
        <button type="button" onClick={() => onChange(value + 1)} disabled={value >= 10} aria-label={`${label} artır`} className={btn}>+</button>
      </div>
    </div>
  )
}

function Size({ label, value, onChange, limits }) {
  const id = useId()
  return (
    <div className="rounded-2xl bg-white/80 px-4 py-2 ring-1 ring-ink/10 focus-within:ring-moss">
      <label htmlFor={id} className="block font-ui text-xs text-ink/65">{label}</label>
      <span className="flex items-baseline gap-1 font-ui">
        <input id={id} inputMode="numeric" maxLength={2} value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))} aria-invalid={!inside(Number(value), limits)} className="w-full min-w-0 bg-transparent text-lg font-medium outline-none" />
        <span className="text-sm text-ink/60">cm</span>
      </span>
    </div>
  )
}

// "Kaç litre lazım?": saksı boyu ve adedinden gereken toprağı ve taşı bulur, paketleri tek dokunuşla sepete ekler.
export default function LiterCalc({ className = '' }) {
  const { addAccessory } = useCart()
  const [kind, setKind] = useState('saye')
  const [orta, setOrta] = useState(1)
  const [buyuk, setBuyuk] = useState(0)
  const [d, setD] = useState('24')
  const [h, setH] = useState('22')
  const [count, setCount] = useState(1)
  const [top, setTop] = useState('')
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(false), 1600)
    return () => clearTimeout(t)
  }, [done])

  const ok = kind === 'saye' ? orta + buyuk > 0 : inside(Number(d), LIMITS.d) && inside(Number(h), LIMITS.h)
  const need = ok ? litersFor({ kind, orta, buyuk, d: Number(d), h: Number(h), count }) : { soil: 0, stone: 0 }
  const packs = ok ? [...packsFor(SOIL, need.soil), ...(top ? packsFor(top, need.stone) : [])] : []
  const total = packs.reduce((s, p) => s + p.qty * p.option.price, 0)
  const pill = (on) => `rounded-full px-4 py-2.5 font-ui text-sm font-medium ring-1 transition-colors ${on ? 'bg-moss text-cream ring-moss' : 'bg-white/70 ring-ink/15 hover:ring-moss/50'}`

  return (
    <div className={`grid overflow-hidden rounded-3xl bg-[#E7ECE3] lg:grid-cols-[1.1fr_1fr] ${className}`}>
      <div className="min-w-0 p-6 sm:p-10">
        <h2 className="section-title">Kaç litre lazım?</h2>
        <p className="mt-2 font-ui text-ink/75">Saksınızı seçin, gereken toprağı ve paketi hesaplayalım.</p>

        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Saksı türü">
          <button type="button" onClick={() => setKind('saye')} aria-pressed={kind === 'saye'} className={pill(kind === 'saye')}>Saye saksısı</button>
          <button type="button" onClick={() => setKind('diger')} aria-pressed={kind === 'diger'} className={pill(kind === 'diger')}>Başka saksı</button>
        </div>

        <div className="mt-4">
          {kind === 'saye' ? (
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Stepper label="Orta" value={orta} onChange={setOrta} />
              <Stepper label="Büyük" value={buyuk} onChange={setBuyuk} />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <Size label="Ağız genişliği" value={d} onChange={setD} limits={LIMITS.d} />
                <Size label="Yükseklik" value={h} onChange={setH} limits={LIMITS.h} />
              </div>
              <div className="mt-2.5"><Stepper label="Saksı adedi" value={count} onChange={setCount} min={1} /></div>
            </>
          )}
        </div>

        <div className="mt-6">
          <Label>Toprağın üstüne taş ister misiniz?</Label>
          <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Üst taşı">
            <button type="button" onClick={() => setTop('')} aria-pressed={!top} className={pill(!top)}>İstemem</button>
            {tops.map((t) => (
              <button key={t.slug} type="button" onClick={() => setTop(t.slug)} aria-pressed={top === t.slug} className={`inline-flex items-center gap-2 ${pill(top === t.slug)}`}>
                <span className="h-3.5 w-3.5 rounded-full ring-1 ring-black/15" style={{ background: t.hex }} aria-hidden="true" />{t.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-col bg-moss p-6 text-cream sm:p-10">
        {ok ? (
          <>
            <div className="flex gap-10" aria-live="polite">
              <p className="font-ui text-sm text-cream/75">Toprak<span className="mt-1 block font-serif text-5xl leading-none text-cream">{num(need.soil)} <small className="text-2xl">litre</small></span></p>
              {top && <p className="font-ui text-sm text-cream/75">Taş<span className="mt-1 block font-serif text-5xl leading-none text-cream">{num(need.stone)} <small className="text-2xl">litre</small></span></p>}
            </div>
            <ul className="mt-6 space-y-2.5">
              {packs.map(({ option, qty }) => {
                const { item } = accessoryOption(option.id)
                return (
                  <li key={option.id} className="flex items-center gap-4 rounded-2xl bg-cream/10 p-2.5 pr-4">
                    <span className="flex h-16 w-14 shrink-0 items-end justify-center rounded-xl bg-sand pb-1"><AccessoryArt item={item} option={option} className="h-14 w-auto" /></span>
                    <span className="min-w-0 flex-1 font-ui"><span className="block text-[15px] font-medium leading-snug">{item.name}</span><span className="block text-sm text-cream/75">{qty} paket × {option.label}</span></span>
                    <span className="font-ui text-[15px]">{tl(qty * option.price)}</span>
                  </li>
                )
              })}
            </ul>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-7">
              <span className="font-serif text-4xl">{tl(total)}</span>
              <button type="button" onClick={() => { packs.forEach((p) => addAccessory(p.option.id, p.qty)); setDone(true) }} className="btn-light">{done ? <><Check width={16} height={16} /> Eklendi</> : 'Hepsini sepete ekle'}</button>
            </div>
            <p className="mt-4 font-ui text-xs leading-relaxed text-cream/70">Boş saksıyı doldurmak için yaklaşık miktardır. Bitkinizin kendi toprağı duruyorsa daha azı yeter.</p>
          </>
        ) : (
          <p className="my-auto py-8 font-serif text-3xl leading-tight" aria-live="polite">{kind === 'saye' ? 'En az bir saksı seçin.' : `Ölçüleri ${LIMITS.d[0]} ile ${LIMITS.d[1]} cm arasında yazın.`}</p>
        )}
      </div>
    </div>
  )
}
