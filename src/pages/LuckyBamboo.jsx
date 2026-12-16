import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import BambooArt from '../components/BambooArt.jsx'
import BuyBar from '../components/BuyBar.jsx'
import Accordion from '../components/Accordion.jsx'
import QtyPicker from '../components/QtyPicker.jsx'
import { Drop, Leaf, Sun, Thermo, Truck, Shield, Check } from '../components/Icons.jsx'
import { BAMBOO, stalks, stalkOf, vaseStones, vaseStone, bambooCare, bambooFaqs } from '../data/bamboo.js'
import { SAME_DAY_CUTOFF } from '../data/products.js'
import { useCart, tl, FREE_SHIPPING } from '../cart.jsx'
import { wa, ext } from '../lib/whatsapp.js'
import useTitle, { useDescription } from '../lib/useTitle.js'

const ICONS = { drop: Drop, leaf: Leaf, sun: Sun, thermo: Thermo }

export default function LuckyBamboo() {
  useTitle(BAMBOO.name)
  useDescription('Cam vazosunda, suda yaşayan 80–100 cm şans bambusu. Dal adedini anlamına göre seçin: 2 aşk, 3 mutluluk, 7 sağlık, 8 bolluk.')
  const { addBamboo } = useCart()
  const buy = useRef(null)
  const top = useRef(null)
  const [q] = useState(() => new URLSearchParams(window.location.search))
  const [n, setN] = useState(() => stalkOf(q.get('adet'))?.n ?? 3)
  const [stone, setStone] = useState(() => vaseStone(q.get('tas'))?.id ?? 'beyaz')
  const [qty, setQty] = useState(1)
  const [dims, setDims] = useState(false)
  const s = stalkOf(n)
  const st = vaseStone(stone)
  const add = () => addBamboo(n, stone, qty)
  // Bakım rehberinden gelenler doğrudan bakım bölümüne iner.
  useEffect(() => {
    if (window.location.hash !== '#bakim') return
    const t = setTimeout(() => document.getElementById('bakim')?.scrollIntoView(), 80)
    return () => clearTimeout(t)
  }, [])
  const choose = (v) => { setN(v); top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const box = (on) => `rounded-md border transition-colors ${on ? 'border-moss bg-mint/50 ring-1 ring-moss' : 'border-ink/15 hover:border-moss/50'}`

  return (
    <>
      <BuyBar target={buy} name={`${BAMBOO.name}, ${n} dal`} price={s.price * qty} onAdd={add} />
      <section ref={top} className="container-x scroll-mt-40 py-8 lg:py-10">
        <nav className="font-ui text-xs text-ink/55"><Link to="/" className="hover:text-clay">Ana sayfa</Link> / <Link to="/bitkiler" className="hover:text-clay">Bitkiler</Link> / <span>{BAMBOO.name}</span></nav>
        <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-16">
          <div className="md:sticky md:top-44 md:self-start">
            <div className="relative isolate aspect-[4/5] w-full overflow-hidden rounded-lg bg-[radial-gradient(ellipse_at_50%_38%,#FDFBF6_0%,#F1EBDF_55%,#E3DACB_100%)] md:aspect-auto md:h-[clamp(400px,calc(100svh-13.5rem),46rem)]">
              <span key={`no${n}`} className="absolute right-5 top-14 -z-10 animate-[pagein_0.6s_ease] select-none font-serif text-[7.5rem] leading-none text-moss/[0.07] sm:text-[11rem]" aria-hidden="true">{n}</span>
              <div key={n} className="h-full w-full animate-[pagein_0.5s_ease] px-2 pb-3 pt-4">
                <BambooArt n={n} stone={st.hex} live dims={dims} className="h-full w-full" title={`Cam vazoda suyun içinde ${n} dal şans bambusu, dibinde ${st.name.toLocaleLowerCase('tr-TR')}`} />
              </div>
              <button onClick={() => setDims(!dims)} aria-pressed={dims} className={`absolute right-3 top-3 rounded-full px-3.5 py-1.5 font-ui text-xs font-medium shadow-sm transition-colors ${dims ? 'bg-moss text-cream' : 'bg-white/85 text-moss hover:bg-white'}`}>Ölçüler</button>
              <p className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1.5 font-ui text-xs font-medium text-moss shadow-sm"><Drop width={14} height={14} /> Suda yaşar</p>
            </div>
            <p className="mt-3 font-ui text-xs text-ink/55">Görsel temsilîdir. Canlı bitki olduğu için her dal biraz farklıdır.</p>
          </div>

          <div>
            <h1 className="h-display text-5xl sm:text-6xl">{BAMBOO.name}</h1>
            <p className="mt-2 font-serif text-xl italic text-ink/65">{BAMBOO.latin}</p>
            <p className="mt-5 text-2xl">{tl(s.price)}</p>
            <p className="mt-4 font-ui leading-relaxed text-ink/75">Toprağı yok, saksısı yok. Cam vazosunda, yalnızca suyla yaşayan zarif dallar. Kaç dal seçtiğinize göre taşıdığı dilek de değişir.</p>

            <div className="mt-8">
              <p className="font-ui text-sm font-medium">Dal adedi: <span className="font-normal text-ink/60">{n} dal, {s.word.toLocaleLowerCase('tr-TR')}</span></p>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3" role="group" aria-label="Dal adedi">
                {stalks.map((x) => (
                  <button key={x.n} onClick={() => setN(x.n)} aria-pressed={n === x.n} className={`px-1 pb-2.5 pt-2 text-center ${box(n === x.n)}`}>
                    <span className="block font-serif text-3xl leading-none">{x.n}</span>
                    <span className="mt-1 block font-ui text-xs leading-tight text-ink/70">{x.word}</span>
                  </button>
                ))}
              </div>
              <div key={n} className="mt-3 animate-[fade_0.35s_ease] rounded-lg bg-moss p-5 text-cream" aria-live="polite">
                <p className="font-serif text-3xl leading-tight"><span className="text-brass-light">{n} dal</span> · {s.word}</p>
                <p className="mt-2 font-ui text-sm leading-relaxed text-cream/85">{s.text}</p>
                <p className="mt-3 border-t border-cream/15 pt-3 font-ui text-sm"><span className="text-brass-light">En çok yakıştığı an:</span> {s.gift}</p>
              </div>
            </div>

            <div className="mt-8">
              <p className="font-ui text-sm font-medium">Vazodaki taş: <span className="font-normal text-ink/60">{st.name}</span></p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3" role="group" aria-label="Vazodaki taş">
                {vaseStones.map((x) => (
                  <button key={x.id} onClick={() => setStone(x.id)} aria-pressed={stone === x.id} className={`flex items-center gap-3 p-3 text-left font-ui text-sm ${box(stone === x.id)}`}>
                    <span className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-sand"><BambooArt n={3} stone={x.hex} className="h-[300px] w-auto max-w-none -translate-x-[58px] -translate-y-[228px]" /></span>
                    <span><span className="block font-medium">{x.name}</span><span className="block text-xs text-ink/60">{x.note}</span></span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 rounded-lg bg-sand p-5 font-ui text-sm">
              <p className="font-medium">Fiyata dahil</p>
              <ul className="mt-3 space-y-2 text-ink/75">
                {[`${n} dal şans bambusu, ${BAMBOO.height}`, 'Silindir cam vazo (tek çeşit)', `${st.name}, dalları dik tutacak kadar`, 'Bakım kartı'].map((t) => <li key={t} className="flex gap-2.5"><Check width={17} height={17} className="mt-0.5 shrink-0 text-moss" />{t}</li>)}
              </ul>
            </div>

            <div ref={buy} className="mt-8 flex gap-3">
              <QtyPicker value={qty} onChange={(v) => setQty(Math.max(1, v))} />
              <button className="btn-primary flex-1" onClick={add}>Sepete ekle · {tl(s.price * qty)}</button>
            </div>
            <ul className="mt-6 space-y-2 font-ui text-sm text-ink/70">
              <li className="flex items-center gap-2"><Truck width={18} height={18} /> {tl(FREE_SHIPPING)} üzeri ücretsiz kargo</li>
              <li className="flex items-center gap-2"><Truck width={18} height={18} /> Bursa içi aynı gün teslimat <span className="text-ink/50">(hafta içi {SAME_DAY_CUTOFF}’e kadar)</span></li>
              <li className="flex items-center gap-2"><Shield width={18} height={18} /> 30 gün sağlıklı bitki garantisi</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-moss py-16 text-cream lg:py-24">
        <div className="container-x">
          <h2 className="h-display text-4xl sm:text-6xl">Kaç dal, ne anlatır?</h2>
          <p className="mt-4 max-w-xl font-ui leading-relaxed text-cream/80">Şans bambusunda dal sayısı bir dilek taşır. Kime, ne dilemek istediğinizi düşünün; sayıya dokununca vazonuz hazır olsun.</p>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl bg-cream/15 sm:grid-cols-2 lg:grid-cols-3">
            {stalks.map((x) => (
              <li key={x.n}>
                <button onClick={() => choose(x.n)} className="flex h-full w-full gap-5 bg-moss p-6 text-left transition-colors hover:bg-moss-dark sm:p-7">
                  <span className="w-14 shrink-0 font-serif text-6xl leading-[0.8] text-brass-light">{x.n}</span>
                  <span><span className="block font-serif text-2xl leading-tight">{x.word}</span><span className="mt-2 block font-ui text-sm leading-relaxed text-cream/75">{x.text}</span><span className="mt-2 block font-ui text-sm text-brass-light">{x.gift}</span></span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-5 font-ui text-xs text-cream/65">Anlamlar feng shui geleneğinden gelir ve kaynaktan kaynağa küçük farklar gösterebilir.</p>
        </div>
      </section>

      <section id="bakim" className="container-x scroll-mt-40 py-16 lg:py-24">
        <h2 className="section-title">Bakımı bu kadar</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {bambooCare.map(({ icon, title, text }) => {
            const I = ICONS[icon]
            return (
              <li key={title} className="rounded-2xl bg-sand p-6">
                <I width={26} height={26} strokeWidth={1.4} className="text-brass-dark" />
                <h3 className="mt-4 text-2xl leading-tight">{title}</h3>
                <p className="mt-2 font-ui text-sm leading-relaxed text-ink/75">{text}</p>
              </li>
            )
          })}
        </ul>
        <div className="mt-16 grid gap-10 md:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="section-title">Merak edilenler</h2>
            <a href={wa('Merhaba, şans bambusu hakkında bir sorum var.')} {...ext} className="link-line mt-6 inline-block">WhatsApp’tan sorun</a>
          </div>
          <Accordion items={bambooFaqs} />
        </div>
      </section>
    </>
  )
}
