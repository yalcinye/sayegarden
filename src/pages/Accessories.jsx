import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AccessoryArt from '../components/AccessoryArt.jsx'
import LiterCalc from '../components/LiterCalc.jsx'
import { Check, Chat } from '../components/Icons.jsx'
import { accessories, groups } from '../data/accessories.js'
import { useCart, tl } from '../cart.jsx'
import { SALES_OPEN } from '../data/products.js'
import { SOON, NotifyLink } from '../components/Soon.jsx'
import { wa, ext } from '../lib/whatsapp.js'
import useTitle, { useDescription } from '../lib/useTitle.js'

// Aksesuarlar: toprak, taş ve bakım ürünleri. Ürünler data/accessories.js içinden gelir.
function Item({ item, wide = false }) {
  const { addAccessory } = useCart()
  const [pick, setPick] = useState(item.options[0].id)
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(false), 1600)
    return () => clearTimeout(t)
  }, [done])
  const o = item.options.find((x) => x.id === pick)
  return (
    <article className={`flex flex-col overflow-hidden rounded-3xl bg-white/70 ring-1 ring-ink/10 ${wide ? 'md:flex-row' : ''}`}>
      <div className={`grid place-items-center bg-gradient-to-b from-sand to-[#E6DECF] px-6 pt-6 ${wide ? 'md:w-[44%] md:shrink-0 md:py-8' : ''}`}>
        <AccessoryArt item={item} option={o} className={`w-auto ${wide ? 'h-64 sm:h-80' : 'h-56 sm:h-60'}`} />
      </div>
      <div className={`flex flex-1 flex-col p-5 sm:p-6 ${wide ? 'md:justify-center md:p-10' : ''}`}>
        <div className="flex items-start justify-between gap-4">
          <h3 className={`font-serif leading-tight ${wide ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-3xl'}`}>{item.name}</h3>
          {item.options.length === 1 && o.liters && <span className="mt-1 shrink-0 rounded-full bg-mint px-3 py-1 font-ui text-xs font-medium text-moss">{o.label}</span>}
        </div>
        <p className={`mt-2 font-ui leading-relaxed text-ink/75 ${wide ? '' : 'text-sm'}`}>{item.text}</p>
        {item.options.length > 1 && (
          <div className="mt-5 grid grid-cols-3 gap-2" role="group" aria-label="Paket boyu">
            {item.options.map((x) => (
              <button key={x.id} onClick={() => setPick(x.id)} aria-pressed={pick === x.id} className={`rounded-2xl px-2 py-3 font-ui text-sm font-medium ring-1 transition-colors ${pick === x.id ? 'bg-moss text-cream ring-moss' : 'bg-white/70 ring-ink/15 hover:ring-moss/50'}`}>{x.label}</button>
            ))}
          </div>
        )}
        {o.fits && <p className="mt-3 font-ui text-sm text-moss" aria-live="polite">{o.fits}</p>}
        <details className="group mt-4 border-t border-ink/10 pt-3 font-ui text-sm [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between py-1 font-medium">Nasıl kullanılır?<span className="text-xl leading-none text-moss transition-transform group-open:rotate-45" aria-hidden="true">+</span></summary>
          <ul className="mt-2 space-y-2 text-ink/75">{item.tips.map((t) => <li key={t} className="flex gap-2.5"><Check width={16} height={16} className="mt-0.5 shrink-0 text-moss" />{t}</li>)}</ul>
        </details>
        <div className={`flex items-center justify-between gap-4 pt-5 ${wide ? '' : 'mt-auto'}`}>
          <span className={SALES_OPEN ? 'font-serif text-3xl' : 'font-ui text-sm font-semibold leading-snug text-brass-dark'}>{SALES_OPEN ? tl(o.price) : SOON}</span>
          {!SALES_OPEN ? <NotifyLink what={`${item.name}${o.liters ? ` (${o.label})` : ''}`} className="btn-primary shrink-0 !px-5" /> : <button onClick={() => { addAccessory(o.id); setDone(true) }} aria-label={`${item.name}${o.liters ? ` ${o.label}` : ''} sepete ekle`} className="btn-primary !px-6">{done ? <><Check width={16} height={16} /> Eklendi</> : 'Sepete ekle'}</button>}
        </div>
      </div>
    </article>
  )
}

export default function Accessories() {
  useTitle('Toprak ve Bakım')
  useDescription('Saye Plant özel toprağı, pomza ve dolomit taşları, bitki besini ve yaprak bakım seti. Bitkinizin ihtiyacı olan her şey bir arada.')
  return (
    <section className="container-x py-10 lg:py-16">
      <div className="max-w-2xl">
        <p className="eyebrow">Toprak ve Bakım</p>
        <h1 className="h-display mt-2 text-5xl sm:text-6xl">Bitkinizin ihtiyacı olan her şey</h1>
        <p className="mt-4 font-ui leading-relaxed text-ink/75">Toprağı, taşı, besini ve bakımı bir arada. {SALES_OPEN ? 'Yeni bir bitki almadan da sepetinize ekleyebilirsiniz.' : 'Çok yakında, bitki almadan da sipariş verebileceksiniz.'}</p>
      </div>
      {groups.map((g) => {
        const list = accessories.filter((a) => a.group === g.id)
        if (!list.length) return null
        return (
          <section key={g.id} className="mt-12 lg:mt-16" aria-labelledby={`aks-${g.id}`}>
            <h2 id={`aks-${g.id}`} className="section-title">{g.title}</h2>
            <p className="mt-2 font-ui text-ink/65">{g.text}</p>
            <div className={`mt-6 grid gap-5 lg:gap-6 ${list.length === 1 ? '' : list.length === 2 ? 'md:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
              {list.map((a) => <Item key={a.slug} item={a} wide={list.length === 1} />)}
            </div>
            {g.id === 'toprak' && <LiterCalc className="mt-6" />}
          </section>
        )
      })}
      <p className="mt-6 font-ui text-xs text-ink/55">Görseller temsilîdir. Kaç saksıya yettiği yaklaşıktır; kök topunun büyüklüğüne göre değişir.</p>
      <div className="mt-12 grid gap-4 md:grid-cols-2">
        <Link to="/saksi-degisimi" className="rounded-3xl bg-sand p-7 transition-colors hover:bg-mint">
          <span className="block font-serif text-3xl leading-tight">Saksısı da küçük geldiyse</span>
          <span className="mt-2 block font-ui text-sm text-ink/75">Saksı Değişim Paketi’nde bir boy büyük saksı, toprak, pomza ve besin birlikte gelir.</span>
        </Link>
        <a href={wa('Merhaba, bitkim için hangi toprağı ve taşı almam gerektiğini sormak istiyorum.')} {...ext} className="rounded-3xl bg-moss p-7 text-cream transition-colors hover:bg-moss-dark">
          <span className="flex items-center gap-3 font-serif text-3xl leading-tight"><Chat width={24} height={24} /> Emin değil misiniz?</span>
          <span className="mt-2 block font-ui text-sm text-cream/80">Saksınızın fotoğrafını gönderin, ne kadar gerektiğini birlikte bulalım.</span>
        </a>
      </div>
    </section>
  )
}
