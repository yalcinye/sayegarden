import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import KitchenSet from '../components/KitchenSet.jsx'
import KitchenPhoto from '../components/KitchenPhoto.jsx'
import KitchenLight from '../components/KitchenLight.jsx'
import BuyBar from '../components/BuyBar.jsx'
import OrderJourney from '../components/OrderJourney.jsx'
import Accordion from '../components/Accordion.jsx'
import QtyPicker from '../components/QtyPicker.jsx'
import { Drop, Sun, Truck, Shield, Check, Leaf } from '../components/Icons.jsx'
import { KITCHEN, kitchenSizes, kitchenPlants, kitchenPlant, kitchenPrice, kitchenMixes, kitchenFaqs, fillSet, plantList, waterOf, samplePhoto, kitchenIdeas } from '../data/kitchen.js'
import { SAME_DAY_CUTOFF, SALES_OPEN } from '../data/products.js'
import { priceText, NotifyLink } from '../components/Soon.jsx'
import { useCart, tl, FREE_SHIPPING } from '../cart.jsx'
import { wa, ext } from '../lib/whatsapp.js'
import useTitle, { useDescription } from '../lib/useTitle.js'

// Adresten gelen seçim: ?bitki=biberiye,kekik,biber (2–4 bitki)
const fromUrl = () => {
  const ids = (new URLSearchParams(window.location.search).get('bitki') || '').split(',').filter(kitchenPlant)
  return ids.length >= 2 && ids.length <= 4 ? ids : ['yesil-feslegen', 'biber', 'nane']
}

export default function KitchenGarden() {
  useTitle(KITCHEN.name)
  useDescription('Kendi kendini sulayan 2’li, 3’lü ve 4’lü saksı seti. Fesleğen, nane, biberiye, kekik, lavanta, biber, çeri domates ve çilek arasından siz seçin.')
  const { addKitchen } = useCart()
  const buy = useRef(null), top = useRef(null), sun = useRef(null)
  const [plants, setPlants] = useState(fromUrl)
  const [slot, setSlot] = useState(0)
  const [last, setLast] = useState(plants[0]) // sloganı görünen bitki: son dokunulan
  const [qty, setQty] = useState(1)
  const n = plants.length, price = kitchenPrice(plants), water = waterOf(plants)
  const size = kitchenSizes.find((s) => s.n === n)
  const resize = (to) => { setPlants(to < n ? plants.slice(0, to) : [...plants, ...Array(to - n).fill(plants[n - 1])]); setSlot(to > n ? n : 0) }
  const pick = (i) => { setSlot(i); setLast(plants[i]) }
  const put = (id) => { setLast(id); setPlants(plants.map((p, i) => (i === slot ? id : p))); setSlot((slot + 1) % n) }
  const mix = (m) => { setPlants(fillSet(m.plants, n)); setSlot(0); setLast(m.plants[0]) }
  const go = (ref) => ref.current.scrollIntoView({ behavior: 'smooth' })
  const takeSet = (set) => { setPlants(set); setSlot(0); setLast(set[0]); go(top) }
  const add = () => addKitchen(plants, qty)
  const said = kitchenPlant(last), unique = [...new Set(plants)].map(kitchenPlant), cook = kitchenIdeas(plants)
  const what = `${KITCHEN.name} ${size.name} set`
  const box = (on) => `rounded-md border transition-colors ${on ? 'border-moss bg-mint/50 ring-1 ring-moss' : 'border-ink/15 hover:border-moss/50'}`

  return (
    <>
      <BuyBar target={buy} name={what} what={`${what} (${plantList(plants)})`} price={price * qty} onAdd={add} />
      <section ref={top} className="container-x scroll-mt-40 py-8 lg:py-10">
        <nav className="font-ui text-xs text-ink/55"><Link to="/" className="hover:text-clay">Ana sayfa</Link> / <Link to="/bitkiler" className="hover:text-clay">Bitkiler</Link> / <span>{KITCHEN.name}</span></nav>
        <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-16">
          <div className="md:sticky md:top-44 md:self-start">
            <div className="relative isolate aspect-[1/1] w-full overflow-hidden rounded-2xl bg-[#E5DCCE] md:aspect-auto md:h-[clamp(420px,calc(100svh-17rem),42rem)]">
              <KitchenSet plants={plants} active={slot} onPick={pick} names title={what} className="absolute inset-0 h-full w-full" />
              <p className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 font-ui text-xs font-medium text-moss shadow-sm"><Drop width={14} height={14} /> Kendi kendini sular</p>
            </div>
            <p className="mt-2 font-ui text-xs text-ink/55">Bitki fotoğrafları gerçektir, yalnızca reyhanınki temsilîdir; saksı seti tasarım görselidir, son hâli biraz farklı olabilir. Fide mevsimine göre çiçeksiz ya da meyvesiz gelebilir.</p>
          </div>

          <div>
            <h1 className="h-display text-5xl sm:text-6xl">{KITCHEN.name}</h1>
            <p className={`mt-4 text-2xl ${SALES_OPEN ? '' : 'font-serif text-brass-dark'}`}>{priceText(price)}</p>
            <p className="mt-4 max-w-lg font-ui text-[17px] leading-relaxed text-ink/80">Fesleğen, nane, biber, çilek… Sevdiğiniz bitkileri seçin, saksılarına dikip gönderelim. Suyunu kendi haznesinden içer, siz tadını çıkarırsınız.</p>

            <div className="mt-8">
              <h2 className="text-2xl">Setinizi seçin</h2>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3" role="group" aria-label="Kaç saksı">
                {kitchenSizes.map((s) => (
                  <button key={s.n} onClick={() => resize(s.n)} aria-pressed={n === s.n} className={`flex items-center justify-center gap-2.5 px-2 py-3.5 ${box(n === s.n)}`}>
                    <svg viewBox="-13 -13 26 26" className="h-7 w-7 shrink-0" aria-hidden="true">{Array.from({ length: s.n }, (_, i) => { const a = ((360 / s.n) * i - (s.n === 2 ? 0 : s.n === 3 ? 90 : 45)) * Math.PI / 180, r = [0, 0, 5.6, 6.4, 7.6][s.n]; return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r="4.7" className={n === s.n ? 'fill-moss' : 'fill-ink/25'} /> })}</svg>
                    <span className="font-serif text-3xl leading-none">{s.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-2xl">Bitkilerinizi seçin</h2>
              <div className="mt-3 flex gap-2 sm:gap-3" role="group" aria-label="Saksılar">
                {plants.map((p, i) => (
                  <button key={i} onClick={() => pick(i)} aria-pressed={slot === i} aria-label={`${i + 1}. saksı: ${kitchenPlant(p).name}`} className={`flex min-w-0 flex-1 flex-col items-center gap-1.5 px-1 py-2.5 text-center font-ui sm:flex-row sm:gap-2.5 sm:px-2.5 sm:text-left ${box(slot === i)}`}>
                    <KitchenPhoto key={p} id={p} close className="h-11 w-11 shrink-0 animate-[pagein_0.45s_ease] rounded-full" />
                    <span className="min-w-0"><span className="block text-[11px] text-ink/60">{i + 1}. saksı</span><span className="block text-xs font-medium leading-tight sm:text-[13px]">{kitchenPlant(p).name}</span></span>
                  </button>
                ))}
              </div>
              <div className="mt-5 grid grid-cols-5 items-start gap-x-2 gap-y-4 sm:gap-x-4" role="group" aria-label={`${slot + 1}. saksının bitkisi`}>
                {kitchenPlants.map((p) => (
                  <button key={p.id} onClick={() => put(p.id)} aria-pressed={plants[slot] === p.id} className="group text-center">
                    <KitchenPhoto id={p.id} close className={`aspect-square w-full rounded-full ring-2 ring-offset-2 ring-offset-cream transition ${plants[slot] === p.id ? 'ring-moss' : 'ring-transparent group-hover:ring-moss/40'}`} />
                    <span className="mt-2 block font-ui text-[11px] font-medium leading-tight sm:text-[13px]">{p.name}</span>
                  </button>
                ))}
              </div>
              <div key={last} className="mt-6 flex animate-[fade_0.5s_ease] items-center gap-4 rounded-2xl bg-mint/60 p-4" aria-live="polite">
                <KitchenPhoto id={last} close className="h-14 w-14 shrink-0 rounded-full" />
                <div className="min-w-0"><p className="font-serif text-2xl leading-tight">{said.slogan}</p><p className="mt-1 font-ui text-sm leading-relaxed text-ink/75">{said.say}</p></div>
              </div>
              {water === 'karma' && <p className="mt-5 flex gap-2.5 font-ui text-sm leading-relaxed text-ink/75" aria-live="polite"><Drop width={18} height={18} className="mt-0.5 shrink-0 text-brass-dark" />Biberiye, kekik ve lavanta daha az su ister. Onları kendi aralarında seçerseniz bakımı daha kolay olur.</p>}

              <button type="button" onClick={() => go(sun)} className="mt-5 flex min-h-[44px] items-center gap-2.5 font-ui text-sm font-medium text-moss"><Sun width={19} height={19} className="shrink-0" /><span className="border-b border-current pb-0.5">Mutfağım uygun mu?</span></button>

              <p className="mt-5 font-ui text-sm font-medium">Kararsız mısınız? Hazır seçin</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {kitchenMixes.map((m) => { const set = fillSet(m.plants, n), on = plants.join() === set.join(); return (
                  <button key={m.id} onClick={() => mix(m)} aria-pressed={on} className={`flex items-center gap-3 px-3 py-2.5 text-left sm:flex-col sm:items-start sm:gap-2 ${box(on)}`}>
                    <span className="flex -space-x-2.5">{m.plants.slice(0, 3).map((p) => <KitchenPhoto key={p} id={p} close className="h-9 w-9 rounded-full ring-2 ring-cream" />)}</span>
                    <span className="font-ui text-sm font-medium">{m.name}</span>
                  </button>
                ) })}
              </div>
            </div>

            <div className="mt-7 rounded-lg bg-sand p-5 font-ui text-sm">
              <p className="font-medium">Size gelecekler</p>
              <ul className="mt-3 space-y-2 text-ink/75">
                {[`${n} saksılı, su hazneli set`, `Dikili bitkileriniz: ${plantList(plants)}`, 'Bakım kartı'].map((t) => <li key={t} className="flex gap-2.5"><Check width={17} height={17} className="mt-0.5 shrink-0 text-moss" />{t}</li>)}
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

      <section className="container-x pb-14 pt-4 lg:pb-20">
        <div className="rounded-3xl bg-sand p-6 sm:p-10 lg:p-14">
          <h2 className="section-title">Bu setle neler yaparsınız?</h2>
          <p className="mt-3 max-w-xl font-ui leading-relaxed text-ink/75">{cook.length > 0 ? 'Yemek ocaktayken uzanın, taze taze kesin. Seçtiğiniz bitkilere göre birkaç fikir:' : 'Seçtiğiniz bitkiler tezgâhınıza renk ve koku katar.'}</p>
          {cook.length > 0 ? (
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {cook.map((d) => (
                <li key={d.name} className="flex animate-[fade_0.5s_ease] items-start gap-4 rounded-2xl bg-cream p-5 sm:flex-col">
                  <span className="flex shrink-0 -space-x-3">{d.uses.map((id) => <KitchenPhoto key={id} id={id} close className="h-12 w-12 rounded-full ring-2 ring-cream sm:h-14 sm:w-14" />)}</span>
                  <div className="min-w-0"><h3 className="text-2xl leading-tight">{d.name}</h3><p className="mt-1.5 font-ui text-sm leading-relaxed text-ink/75">{d.how}</p></div>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-4">
              {unique.map((p) => <li key={p.id} className="flex items-center gap-4 rounded-2xl bg-cream p-5"><KitchenPhoto id={p.id} close className="h-14 w-14 shrink-0 rounded-full" /><div><h3 className="text-2xl leading-tight">{p.slogan}</h3><p className="mt-1.5 font-ui text-sm text-ink/75">{p.say}</p></div></li>)}
            </ul>
          )}
          {cook.length > 0 && <p className="mt-6 font-ui text-xs text-ink/60">Yemeden önce yıkayın. Fideler yeni yerine alışıp büyüsün, ilk hasadı birkaç hafta sonra yapın.</p>}
        </div>
      </section>

      <section className="container-x pb-16 pt-6 lg:pb-24">
        <div className="relative isolate overflow-hidden rounded-3xl bg-moss text-cream">
          <img src="/static/mutfak/dortlu.webp" alt="Güneşli mutfak tezgâhında domates, top fesleğen, biberiye ve lavanta dikili dörtlü set" loading="lazy" width="2000" height="940" className="aspect-[5/4] w-full object-cover object-[80%_50%] md:aspect-[2/1] md:object-right" />
          <div className="p-7 sm:p-10 md:absolute md:inset-0 md:flex md:flex-col md:justify-center md:bg-gradient-to-r md:from-black/80 md:via-black/50 md:via-30% md:to-transparent md:to-55% lg:p-14">
            <h2 className="h-display text-4xl sm:text-5xl lg:text-6xl">Dalından<br />tabağınıza</h2>
            <p className="mt-4 max-w-sm font-ui leading-relaxed text-cream/90">Makarnaya fesleğen, çaya nane, salataya domates. İhtiyacınız kadar koparın, gerisi büyümeye devam etsin.</p>
          </div>
        </div>
        <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-8 lg:gap-12">
          {[['/static/mutfak/detay-su.webp', 'Saksıların arasından görünen su haznesi', 'Ortak hazne, tek dolum', 'Saksıların hepsi aynı hazneden içer. Suyu ortadaki boşluktan görür, azaldıkça eklersiniz; her saksıyı ayrı ayrı sulamazsınız.'],
            ['/static/mutfak/elde.webp', 'Elde tutulan yeşil fesleğen', 'Güneşi gören her yer bahçeniz', 'Mutfakta, masada ya da balkonda; bol güneş alan bir yer yeter. Ocağın sıcağından uzak tutun, don beklenen gecelerde içeri alın.']].map(([src, alt, h, t]) => (
            <div key={src}>
              <img src={src} alt={alt} loading="lazy" width="1200" height="960" className="aspect-[5/4] w-full rounded-3xl object-cover" />
              <h3 className="mt-6 text-3xl sm:text-4xl">{h}</h3>
              <p className="mt-3 max-w-lg font-ui leading-relaxed text-ink/75">{t}</p>
            </div>
          ))}
        </div>
        <button onClick={() => top.current.scrollIntoView({ behavior: 'smooth' })} className="btn-primary mt-10">Setinizi kurun</button>
      </section>

      <section ref={sun} className="container-x scroll-mt-36 md:scroll-mt-44 pb-16 lg:pb-24">
        <KitchenLight plants={plants} onUse={takeSet} onBack={() => go(top)} />
      </section>

      <section className="bg-moss py-16 text-cream lg:py-24">
        <div className="container-x">
          <h2 className="h-display text-4xl sm:text-6xl">Bitkilerle tanışın</h2>
          <p className="mt-4 max-w-xl font-ui leading-relaxed text-cream/80">Her birinin tadı, kokusu ve huyu ayrı. Sevdiğinizi bulun, setinize ekleyin.</p>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-5 lg:gap-x-6">
            {kitchenPlants.map((p) => (
              <li key={p.id}>
                <div className="relative">
                  <KitchenPhoto id={p.id} alt={p.name} className="aspect-square w-full rounded-2xl" />
                  {samplePhoto.includes(p.id) && <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 font-ui text-[11px] text-moss">Temsilî görsel</span>}
                </div>
                <h3 className="mt-4 text-2xl leading-tight">{p.name}</h3>
                <p className="mt-1 font-ui text-sm text-brass-light">{p.slogan}</p>
                <ul className="mt-3 space-y-1.5 font-ui text-sm text-cream/85">
                  <li className="flex gap-2"><Sun width={17} height={17} className="mt-0.5 shrink-0" />{p.sun}</li>
                  <li className="flex gap-2"><Drop width={17} height={17} className="mt-0.5 shrink-0" />{p.water === 'az' ? 'Toprak kuruyunca su' : 'Düzenli su, susuz bırakmayın'}</li>
                  <li className="flex gap-2"><Leaf width={17} height={17} className="mt-0.5 shrink-0" />{p.tip}</li>
                </ul>
                <button onClick={() => { put(p.id); top.current.scrollIntoView({ behavior: 'smooth' }) }} className="mt-4 rounded-full px-4 py-2 font-ui text-sm font-medium text-cream ring-1 ring-cream/40 transition-colors hover:bg-cream hover:text-moss">Setime ekle</button>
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
