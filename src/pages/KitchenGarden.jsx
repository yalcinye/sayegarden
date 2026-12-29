import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import KitchenArt, { KitchenPlace, KitchenPlantArt } from '../components/KitchenArt.jsx'
import KitchenPhoto from '../components/KitchenPhoto.jsx'
import BuyBar from '../components/BuyBar.jsx'
import OrderJourney from '../components/OrderJourney.jsx'
import Accordion from '../components/Accordion.jsx'
import QtyPicker from '../components/QtyPicker.jsx'
import { Drop, Sun, Truck, Shield, Check, Leaf } from '../components/Icons.jsx'
import { KITCHEN, kitchenSizes, kitchenPlants, kitchenPlant, kitchenPrice, kitchenMixes, kitchenPlaces, kitchenFaqs, fillSet, plantList, waterOf, waterText } from '../data/kitchen.js'
import { SAME_DAY_CUTOFF, SALES_OPEN } from '../data/products.js'
import { priceText, NotifyLink } from '../components/Soon.jsx'
import { useCart, tl, FREE_SHIPPING } from '../cart.jsx'
import { wa, ext } from '../lib/whatsapp.js'
import useTitle, { useDescription } from '../lib/useTitle.js'

// Adresten gelen seçim: ?bitki=biberiye,kekik,biber (2–4 bitki)
const fromUrl = () => {
  const ids = (new URLSearchParams(window.location.search).get('bitki') || '').split(',').filter(kitchenPlant)
  return ids.length >= 2 && ids.length <= 4 ? ids : ['biberiye', 'kekik', 'lavanta']
}

export default function KitchenGarden() {
  useTitle(KITCHEN.name)
  useDescription('Mutfak tezgâhı ve balkon için kendi kendini sulayan 2’li, 3’lü ve 4’lü saksı seti. Fesleğen, nane, biberiye, kekik, lavanta, biber, çeri domates ve çilek arasından siz seçin.')
  const { addKitchen } = useCart()
  const buy = useRef(null), top = useRef(null)
  const [plants, setPlants] = useState(fromUrl)
  const [slot, setSlot] = useState(0)
  const [place, setPlace] = useState('mutfak')
  const [qty, setQty] = useState(1)
  const n = plants.length, price = kitchenPrice(plants), water = waterOf(plants), at = kitchenPlaces.find((p) => p.id === place)
  const size = kitchenSizes.find((s) => s.n === n)
  const resize = (to) => { setPlants(to < n ? plants.slice(0, to) : [...plants, ...Array(to - n).fill(plants[n - 1])]); setSlot(to > n ? n : 0) }
  const put = (id) => { setPlants(plants.map((p, i) => (i === slot ? id : p))); setSlot((slot + 1) % n) }
  const mix = (m) => { setPlants(fillSet(m.plants, n)); setSlot(0) }
  const add = () => addKitchen(plants, qty)
  const what = `${KITCHEN.name} ${size.name} set`
  const box = (on) => `rounded-md border transition-colors ${on ? 'border-moss bg-mint/50 ring-1 ring-moss' : 'border-ink/15 hover:border-moss/50'}`
  const pill = (on) => `rounded-full px-4 py-2 font-ui text-sm font-medium transition-colors ${on ? 'bg-moss text-cream' : 'bg-sand text-ink/80 hover:bg-mint'}`

  return (
    <>
      <BuyBar target={buy} name={what} what={`${what} (${plantList(plants)})`} price={price * qty} onAdd={add} />
      <section ref={top} className="container-x scroll-mt-40 py-8 lg:py-10">
        <nav className="font-ui text-xs text-ink/55"><Link to="/" className="hover:text-clay">Ana sayfa</Link> / <Link to="/bitkiler" className="hover:text-clay">Bitkiler</Link> / <span>{KITCHEN.name}</span></nav>
        <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-16">
          <div className="md:sticky md:top-44 md:self-start">
            <div className="relative isolate aspect-[1/1] w-full overflow-hidden rounded-lg bg-sand md:aspect-auto md:h-[clamp(360px,calc(100svh-17rem),42rem)]">
              <KitchenPlace key={place} place={place} className="absolute inset-0 h-full w-full animate-[pagein_0.5s_ease]" />
              <KitchenArt plants={plants} active={slot} onPick={setSlot} title={what} className="absolute inset-x-0 bottom-[2%] h-[95%] w-full" />
              <p className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 font-ui text-xs font-medium text-moss shadow-sm"><Drop width={14} height={14} /> Kendi kendini sular</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Nerede duracak?">
              {kitchenPlaces.map((p) => <button key={p.id} onClick={() => setPlace(p.id)} aria-pressed={place === p.id} className={pill(place === p.id)}>{p.name}</button>)}
            </div>
            <p key={place} className="mt-3 min-h-[3.75rem] animate-[fade_0.35s_ease] font-ui text-sm leading-relaxed text-ink/75" aria-live="polite">{at.text}</p>
            <p className="mt-2 font-ui text-xs text-ink/55">Set çizimdir, son hâli biraz farklı olabilir. Fide mevsimine göre çiçeksiz ya da meyvesiz gelebilir.</p>
          </div>

          <div>
            <h1 className="h-display text-5xl sm:text-6xl">{KITCHEN.name}</h1>
            <p className={`mt-4 text-2xl ${SALES_OPEN ? '' : 'font-serif text-brass-dark'}`}>{priceText(price)}</p>
            <p className="mt-4 font-ui leading-relaxed text-ink/75">Yonca biçimli tek hazne, içinde çizgi desenli saksılar. Mutfak tezgâhında, masada ya da balkonda durur. İçine ne dikileceğini siz seçersiniz.</p>

            <div className="mt-7">
              <p className="font-ui text-sm font-medium">Kaç saksı? <span className="font-normal text-ink/60">{size.name} set</span></p>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3" role="group" aria-label="Kaç saksı">
                {kitchenSizes.map((s) => (
                  <button key={s.n} onClick={() => resize(s.n)} aria-pressed={n === s.n} className={`px-2 pb-3 pt-2.5 text-center ${box(n === s.n)}`}>
                    <span className="block font-serif text-3xl leading-none">{s.name}</span>
                    <span className="mt-1.5 block font-ui text-xs leading-tight text-ink/70">{s.note}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <p className="font-ui text-sm font-medium">Bitkilerinizi seçin <span className="font-normal text-ink/60">Önce saksıya, sonra bitkiye dokunun</span></p>
              <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} role="group" aria-label="Saksılar">
                {plants.map((p, i) => (
                  <button key={i} onClick={() => setSlot(i)} aria-pressed={slot === i} className={`flex min-w-0 flex-col items-center px-1 py-2.5 text-center font-ui ${box(slot === i)}`}>
                    <span className="text-[11px] text-ink/60">{i + 1}. saksı</span>
                    <KitchenPlantArt id={p} className="h-16 w-auto max-w-full" />
                    <span className="mt-0.5 text-[13px] font-medium leading-tight sm:text-sm">{kitchenPlant(p).name}</span>
                  </button>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2.5" role="group" aria-label={`${slot + 1}. saksının bitkisi`}>
                {kitchenPlants.map((p) => (
                  <button key={p.id} onClick={() => put(p.id)} aria-pressed={plants[slot] === p.id} className={`flex flex-col overflow-hidden text-left ${box(plants[slot] === p.id)}`}>
                    <KitchenPhoto id={p.id} className="aspect-square w-full" />
                    <span className="block px-1 pb-2 pt-1.5 min-[360px]:px-1.5 sm:px-2">
                      <span className="block font-ui text-[10px] font-medium leading-tight min-[360px]:text-[11px] sm:text-[13px]">{p.name}</span>
                      <span className="mt-1 flex items-center gap-0.5 whitespace-nowrap font-ui text-[10px] text-ink/65 sm:text-xs"><Drop width={12} height={12} className="shrink-0" />{p.water === 'az' ? 'Az su' : 'Bol su'}</span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 font-ui text-sm">
                <span className="text-ink/60">Hazır karışım:</span>
                {kitchenMixes.map((m) => { const on = plants.join() === fillSet(m.plants, n).join(); return <button key={m.id} onClick={() => mix(m)} aria-pressed={on} className={pill(on)}>{m.name}</button> })}
              </div>
              <div className={`mt-4 flex gap-3 rounded-lg p-4 font-ui text-sm ${water === 'karma' ? 'border border-brass/50 bg-sand' : 'bg-mint/60'}`} aria-live="polite">
                <Drop width={20} height={20} className={`mt-0.5 shrink-0 ${water === 'karma' ? 'text-brass-dark' : 'text-moss'}`} />
                <p><b className="font-semibold">{waterText[water][0]}</b><span className="mt-1 block leading-relaxed text-ink/75">{waterText[water][1]}</span></p>
              </div>
            </div>

            <div className="mt-7 rounded-lg bg-sand p-5 font-ui text-sm">
              <p className="font-medium">Size gelecekler</p>
              <ul className="mt-3 space-y-2 text-ink/75">
                {[`${n} saksılı, su hazneli set`, `Dikilmiş bitkiler: ${plantList(plants)}`, 'Bakım kartı'].map((t) => <li key={t} className="flex gap-2.5"><Check width={17} height={17} className="mt-0.5 shrink-0 text-moss" />{t}</li>)}
              </ul>
            </div>

            <div ref={buy} className="mt-7 flex gap-3">
              {!SALES_OPEN ? <NotifyLink what={what} note={`Bitkilerim: ${plantList(plants)}`} className="btn-primary flex-1" /> : <><QtyPicker value={qty} onChange={(v) => setQty(Math.max(1, v))} />
              <button className="btn-primary flex-1" onClick={add}>Sepete ekle · {tl(price * qty)}</button></>}
            </div>
            <ul className="mt-6 space-y-2 font-ui text-sm text-ink/70">
              {SALES_OPEN && <li className="flex items-center gap-2"><Truck width={18} height={18} /> {tl(FREE_SHIPPING)} üzeri ücretsiz kargo</li>}
              <li className="flex items-center gap-2"><Truck width={18} height={18} className="shrink-0" /> Bursa içi aynı gün teslimat (hafta içi {SAME_DAY_CUTOFF}’e kadar)</li>
              <li className="flex items-center gap-2"><Shield width={18} height={18} className="shrink-0" /> 30 gün sağlıklı bitki garantisi (ilk 48 saatte fotoğrafla)</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-moss py-16 text-cream lg:py-24">
        <div className="container-x">
          <h2 className="h-display text-4xl sm:text-6xl">On bitki, on ayrı huy</h2>
          <p className="mt-4 max-w-xl font-ui leading-relaxed text-cream/80">Hepsi güneşi sever, asıl fark suda. Biberiye, kekik ve lavanta kuru toprak ister; ötekiler susuz kalmaya gelmez.</p>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-5 lg:gap-x-6">
            {kitchenPlants.map((p) => (
              <li key={p.id}>
                <KitchenPhoto id={p.id} alt={p.name} className="aspect-square w-full rounded-2xl" />
                <h3 className="mt-4 text-2xl leading-tight">{p.name}</h3>
                <p className="mt-1 font-ui text-sm text-brass-light">{p.use}</p>
                <ul className="mt-3 space-y-1.5 font-ui text-sm text-cream/85">
                  <li className="flex gap-2"><Sun width={17} height={17} className="mt-0.5 shrink-0" />{p.sun}</li>
                  <li className="flex gap-2"><Drop width={17} height={17} className="mt-0.5 shrink-0" />{p.water === 'az' ? 'Toprak kuruyunca su' : 'Düzenli su, susuz bırakmayın'}</li>
                  <li className="flex gap-2"><Leaf width={17} height={17} className="mt-0.5 shrink-0" />{p.tip}</li>
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <OrderJourney pot="#E4DCCB" kitchen={n} />

      <section className="container-x py-16 lg:py-24">
        <div className="grid gap-10 md:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="section-title">Merak edilenler</h2>
            <a href={wa('Merhaba, Mutfak Bahçesi seti hakkında bir sorum var.')} {...ext} className="link-line mt-6 inline-block">WhatsApp’tan sorun</a>
          </div>
          <Accordion items={kitchenFaqs} />
        </div>
      </section>
    </>
  )
}
