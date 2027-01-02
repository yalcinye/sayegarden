import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import BambooArt from '../components/BambooArt.jsx'
import RoomView, { Viewer3D, preload3d, VASE, BAMBOO_SHOWN } from '../components/RoomView.jsx'
import MoodToggle, { EveningWall } from '../components/Mood.jsx'
import BuyBar from '../components/BuyBar.jsx'
import OrderJourney from '../components/OrderJourney.jsx'
import Accordion from '../components/Accordion.jsx'
import QtyPicker from '../components/QtyPicker.jsx'
import { Drop, Leaf, Sun, Thermo, Truck, Shield, Check } from '../components/Icons.jsx'
import { BAMBOO, VASE_PRICE, SET_OFF, isSet, bambooPrice, stalks, stalkOf, bambooPhoto, vaseStones, vaseStone, bambooCare, bambooFaqs, bambooProduct } from '../data/bamboo.js'
import { SAME_DAY_CUTOFF, SALES_OPEN } from '../data/products.js'
import { priceText, NotifyLink } from '../components/Soon.jsx'
import { useCart, tl, FREE_SHIPPING } from '../cart.jsx'
import { wa, ext } from '../lib/whatsapp.js'
import Breadcrumb from '../components/Breadcrumb.jsx'
import useTitle, { useDescription } from '../lib/useTitle.js'

const ICONS = { drop: Drop, leaf: Leaf, sun: Sun, thermo: Thermo }
const PAD3D = { top: 52, bottom: 64, wide: 18 }

export default function LuckyBamboo() {
  useTitle(BAMBOO.name)
  useDescription('Suda yaşayan 80–100 cm şans bambusu. Dal adedini anlamına göre seçin: 2 aşk, 3 mutluluk, 7 sağlık, 8 bolluk.')
  const { addBamboo } = useCart()
  const buy = useRef(null)
  const top = useRef(null)
  const [q] = useState(() => new URLSearchParams(window.location.search))
  const [n, setN] = useState(() => stalkOf(q.get('adet'))?.n ?? 3)
  const [stone, setStone] = useState(() => vaseStone(q.get('tas'))?.id ?? '')
  const [vase, setVase] = useState(() => q.get('vazo') === '1')
  // Vazo ve taş isteğe bağlıdır, önceden seçili gelmez. Seçime dokunulana kadar görselde örnek olarak durur.
  const [chosen, setChosen] = useState(() => q.has('vazo') || q.has('tas'))
  const [qty, setQty] = useState(1)
  const [dims, setDims] = useState(false)
  // Canlı 3B ve "Odanızda görün"; QR kodu seçimi taşır: ?oda=1&adet=..&vazo=1&tas=..
  // Galeri fotoğrafla açılır; dal adedi, vazo ya da taş seçilince 3B görünüme geçer.
  const [photo, setPhoto] = useState(() => !['adet', 'vazo', 'tas'].some((k) => q.has(k)))
  const [live3d, setLive3d] = useState(true) // 3B açılamazsa çizim görünür
  const [room, setRoom] = useState(() => q.get('oda') === '1')
  const [view, setView] = useState('front')
  const [evening, setEvening] = useState(false)
  const p = bambooProduct(n)
  const cfg = useMemo(() => (chosen ? { pot: '', stand: vase ? VASE : '', stone } : BAMBOO_SHOWN), [chosen, vase, stone])
  useEffect(() => preload3d(p, cfg), []) // eslint-disable-line react-hooks/exhaustive-deps
  const s = stalkOf(n)
  const st = vaseStone(stone), shown = vaseStone(cfg.stone)
  const price = bambooPrice(n, vase, stone), set = isSet(vase, stone)
  const setPrice = bambooPrice(n, true, stone || 'beyaz')
  const pick = (v, t) => { setVase(v); setStone(t); setChosen(true); setPhoto(false) }
  const count = (v) => { setN(v); setPhoto(false) }
  const add = () => addBamboo(n, vase, stone, qty)
  // Bakım rehberinden gelenler doğrudan bakım bölümüne iner.
  useEffect(() => {
    if (window.location.hash !== '#bakim') return
    const t = setTimeout(() => document.getElementById('bakim')?.scrollIntoView(), 80)
    return () => clearTimeout(t)
  }, [])
  const choose = (v) => { count(v); top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const box = (on) => `rounded-md border transition-colors ${on ? 'border-moss bg-mint/50 ring-1 ring-moss' : 'border-ink/15 hover:border-moss/50'}`

  return (
    <>
      {room && <RoomView product={p} stand={vase ? VASE : ''} stone={stone} sample={!chosen} evening={evening} setEvening={setEvening} onStalks={count} onChange={(c) => pick(c.stand === VASE, c.stone)} onClose={() => setRoom(false)} />}
      <BuyBar target={buy} name={`${BAMBOO.name}, ${n} dal`} what={`${BAMBOO.name} (${n} dal)`} price={price * qty} onAdd={add} />
      <section ref={top} className="container-x scroll-mt-40 py-8 lg:py-10">
        <Breadcrumb links={[['Bitkiler', '/bitkiler']]} current={BAMBOO.name} />
        <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-16">
          <div className="md:sticky md:top-44 md:self-start">
            <div className="relative isolate aspect-[4/5] w-full overflow-hidden rounded-lg bg-[radial-gradient(ellipse_at_50%_38%,#FDFBF6_0%,#F1EBDF_55%,#E3DACB_100%)] md:aspect-auto md:h-[clamp(400px,calc(100svh-13.5rem),46rem)]">
              {photo && <img src={bambooPhoto(1000)} alt="Cam vazoda şans bambusu" className="absolute inset-0 h-full w-full object-cover" />}
              {live3d && !photo && <>
                <EveningWall on={evening} />
                {!room && <Viewer3D id="saye-3d-inline" product={p} cfg={cfg} view={view} setView={setView} dims={dims} tour={false} evening={evening} pad={PAD3D} onStatus={(x) => x === 'error' && setLive3d(false)} />}
              </>}
              {!photo && <span key={`no${n}`} className="absolute right-5 top-14 -z-10 animate-[pagein_0.6s_ease] select-none font-serif text-[7.5rem] leading-none text-moss/[0.07] sm:text-[11rem]" aria-hidden="true">{n}</span>}
              {!live3d && !photo && <>
              <div key={n} className="h-full w-full animate-[pagein_0.5s_ease] px-2 pb-3 pt-4">
                <BambooArt n={n} vase={Boolean(cfg.stand)} stone={shown?.hex || ''} live dims={dims} className="h-full w-full" title={`${n} dal şans bambusu`} />
              </div></>}
              {!photo && <button onClick={() => { setDims(!dims); setView('front') }} aria-pressed={dims} className={`absolute right-3 top-3 rounded-full px-3.5 py-1.5 font-ui text-xs font-medium shadow-sm transition-colors ${dims ? 'bg-moss text-cream' : 'bg-white/85 text-moss hover:bg-white'}`}>Ölçüler</button>}
              {live3d && !photo ? <MoodToggle evening={evening} setEvening={setEvening} className="absolute left-3 top-3" /> : <p className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1.5 font-ui text-xs font-medium text-moss shadow-sm"><Drop width={14} height={14} /> Suda yaşar</p>}
              <button onClick={() => setRoom(true)} className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-cream/95 px-4 py-2.5 font-ui text-sm font-medium text-moss shadow-lg shadow-black/15 backdrop-blur transition hover:bg-white">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2l8 4.5v9L12 20l-8-4.5v-9zM12 11l8-4.5M12 11v9M12 11L4 6.5" /></svg>
                Odanızda görün <span className="rounded-full bg-moss px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-cream">3B</span>
              </button>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-3" role="group" aria-label="Görünüm">
              {[[true, 'Fotoğraf'], [false, '3B görünüm']].map(([v, t]) => (
                <button key={t} onClick={() => { setPhoto(v); setView('front') }} aria-label={t} aria-pressed={photo === v} className={`relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-md bg-[radial-gradient(ellipse_at_50%_40%,#FDFBF6,#E9E1D3)] font-ui text-moss ring-2 ring-offset-2 ring-offset-cream transition ${photo === v ? 'ring-moss' : 'ring-transparent hover:ring-moss/30'}`}>
                  {v ? <img src={bambooPhoto(200, 200)} alt="" className="h-full w-full object-cover" /> : <><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2l8 4.5v9L12 20l-8-4.5v-9zM12 11l8-4.5M12 11v9M12 11L4 6.5" /></svg><span className="mt-1 text-[11px] font-semibold tracking-wide">3B</span></>}
                </button>
              ))}
            </div>
            {!chosen && <p className="mt-3 font-ui text-sm text-ink/75">Görseldeki cam vazo ve taş örnektir, ikisi de isteğe bağlıdır.</p>}
            <p className="mt-3 font-ui text-xs text-ink/55">{photo ? 'Fotoğrafta üç dal görünüyor; seçtiğiniz dal adedini 3B görünümde görebilirsiniz. ' : live3d ? 'Çevirmek için sürükleyin. ' : ''}Görsel temsilîdir. Canlı bitki olduğu için her dal biraz farklıdır.</p>
          </div>

          <div>
            <h1 className="h-display text-5xl sm:text-6xl">{BAMBOO.name}</h1>
            <p className="mt-2 font-serif text-xl italic text-ink/65">{BAMBOO.latin}</p>
            <p className={`mt-5 text-2xl ${SALES_OPEN ? '' : 'font-serif text-brass-dark'}`}>{priceText(price)}</p>
            <p className="mt-4 font-ui leading-relaxed text-ink/75">Toprağı yok, saksısı yok. Yalnızca suyla yaşayan zarif dallar. Kaç dal seçtiğinize göre taşıdığı dilek de değişir.</p>

            <div className="mt-8">
              <p className="font-ui text-sm font-medium">Dal adedi: <span className="font-normal text-ink/60">{n} dal, {s.word.toLocaleLowerCase('tr-TR')}</span></p>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3" role="group" aria-label="Dal adedi">
                {stalks.map((x) => (
                  <button key={x.n} onClick={() => count(x.n)} aria-pressed={n === x.n} className={`px-1 pb-2.5 pt-2 text-center ${box(n === x.n)}`}>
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

            <button onClick={() => (set ? pick(false, '') : pick(true, stone || 'beyaz'))} aria-pressed={set} className={`mt-8 flex w-full items-center gap-4 rounded-2xl border p-4 text-left font-ui transition-colors ${set ? 'border-moss bg-mint/50 ring-1 ring-moss' : 'border-brass/60 bg-sand/60 hover:border-moss'}`}>
              <span className="flex h-24 w-[4.5rem] shrink-0 items-end justify-center overflow-hidden rounded-xl bg-cream"><BambooArt n={n} stone={(st ?? vaseStones[0]).hex} className="h-24 w-auto" /></span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1"><span className="font-serif text-2xl leading-tight">Hazır set</span>{SALES_OPEN && <span className="rounded-full bg-moss px-2.5 py-0.5 text-[11px] font-medium text-cream">{tl(SET_OFF)} indirim</span>}</span>
                <span className="mt-1 block text-sm leading-snug text-ink/70">{n} dal, cam vazo ve {(st ?? vaseStones[0]).name.toLocaleLowerCase('tr-TR')} birlikte</span>
                {SALES_OPEN && <span className="mt-1.5 block text-sm"><b className="font-semibold">{tl(setPrice)}</b> <span className="text-ink/60">· ayrı ayrı {tl(setPrice + SET_OFF)}</span></span>}
              </span>
              <span aria-hidden="true" className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border ${set ? 'border-moss bg-moss text-cream' : 'border-ink/25'}`}>{set && <Check width={16} height={16} />}</span>
            </button>

            <div className="mt-8">
              <p className="font-ui text-sm font-medium">Cam vazo <span className="font-normal text-ink/60">(isteğe bağlı): {vase ? 'Vazolu' : 'Vazosuz'}</span></p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3" role="group" aria-label="Cam vazo">
                {[[false, 'Vazosuz', 'Kendi vazonuz için'], [true, 'Cam vazo', SALES_OPEN ? `+${tl(VASE_PRICE)}` : 'Silindir, şeffaf']].map(([v, t, note]) => (
                  <button key={t} onClick={() => pick(v, stone)} aria-pressed={vase === v} className={`flex items-center gap-3 p-3 text-left font-ui text-sm ${box(vase === v)}`}>
                    <span className="flex h-16 w-12 shrink-0 items-end justify-center overflow-hidden rounded-lg bg-sand"><BambooArt n={3} vase={v} stone="" className="h-16 w-auto" /></span>
                    <span><span className="block font-medium">{t}</span><span className="block text-xs text-ink/60">{note}</span></span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <p className="font-ui text-sm font-medium">Taş <span className="font-normal text-ink/60">(isteğe bağlı): {st?.name ?? 'Taşsız'}</span></p>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3" role="group" aria-label="Taş">
                {[{ id: '', name: 'Taşsız', note: 'Sade' }, ...vaseStones].map((x) => (
                  <button key={x.id} onClick={() => pick(vase, x.id)} aria-pressed={stone === x.id} className={`p-3 text-center font-ui text-sm ${box(stone === x.id)}`}>
                    <span className={`mx-auto block h-9 w-9 rounded-full border ${x.id ? 'border-ink/10 shadow-inner' : 'border-dashed border-ink/30'}`} style={{ background: x.hex }} />
                    <span className="mt-2 block font-medium leading-tight">{x.name}</span><span className="mt-0.5 block text-xs text-ink/60">{x.price && SALES_OPEN ? `+${tl(x.price)}` : x.note}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 rounded-lg bg-sand p-5 font-ui text-sm">
              <p className="font-medium">Size gelecekler</p>
              <ul className="mt-3 space-y-2 text-ink/75">
                {[`${n} dal şans bambusu, ${BAMBOO.height}`, vase && 'Silindir cam vazo', st && `${st.name}, dalları dik tutacak kadar`, 'Bakım kartı'].filter(Boolean).map((t) => <li key={t} className="flex gap-2.5"><Check width={17} height={17} className="mt-0.5 shrink-0 text-moss" />{t}</li>)}
              </ul>
            </div>

            <div ref={buy} className="mt-8 flex gap-3">
              {!SALES_OPEN ? <NotifyLink what={`${BAMBOO.name} (${n} dal)`} className="btn-primary flex-1" /> : <><QtyPicker value={qty} onChange={(v) => setQty(Math.max(1, v))} />
              <button className="btn-primary flex-1" onClick={add}>Sepete ekle · {tl(price * qty)}</button></>}
            </div>
            <ul className="mt-6 space-y-2 font-ui text-sm text-ink/70">
              {SALES_OPEN && <li className="flex items-center gap-2"><Truck width={18} height={18} /> {tl(FREE_SHIPPING)} üzeri ücretsiz kargo</li>}
              <li className="flex items-start gap-2"><Truck width={18} height={18} className="mt-0.5 shrink-0" /><span>Bursa içi aynı gün teslimat <span className="text-ink/60">(hafta içi {SAME_DAY_CUTOFF}’e kadar)</span></span></li>
              <li className="flex items-start gap-2"><Shield width={18} height={18} className="mt-0.5 shrink-0" /><span>30 gün sağlıklı bitki garantisi <span className="text-ink/60">(ilk 48 saatte fotoğrafla)</span></span></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-moss py-16 text-cream lg:py-24">
        <div className="container-x">
          <h2 className="h-display text-4xl sm:text-6xl">Kaç dal, ne anlatır?</h2>
          <p className="mt-4 max-w-xl font-ui leading-relaxed text-cream/80">Şans bambusunda dal sayısı bir dilek taşır. Kime, ne dilemek istediğinizi düşünün; sayıya dokununca dallarınız hazır olsun.</p>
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

      <section id="bakim" className="container-x scroll-mt-40 pb-8 pt-16 lg:pb-10 lg:pt-24">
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
      </section>

      <OrderJourney bamboo={{ n, vase, stone: st?.hex }} />

      <section className="container-x py-16 lg:py-24">
        <div className="grid gap-10 md:grid-cols-[1fr_1.6fr]">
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
