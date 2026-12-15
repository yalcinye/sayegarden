import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { potColors, stands, standPrice, stones, stonePrice, extras, extrasPrice, categories, sizes, SAME_DAY_CUTOFF } from '../data/products.js'
import RoomView, { Viewer3D, preload3d } from '../components/RoomView.jsx'
import MoodToggle, { EveningWall } from '../components/Mood.jsx'
import ShareLook from '../components/ShareLook.jsx'
import FullView, { MiniPreview } from '../components/FullView.jsx'
import FavButton from '../components/FavButton.jsx'
import CalendarButton from '../components/CalendarButton.jsx'
import { useProducts } from '../products.jsx'
import { useCart, tl, FREE_SHIPPING, SHIPPING_FEE } from '../cart.jsx'
import QtyPicker from '../components/QtyPicker.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { Leaf, Sun, Drop, Ruler, Truck, Shield, Box, Check, ChevronDown } from '../components/Icons.jsx'
import StandArt from '../components/StandArt.jsx'
import StoneArt from '../components/StoneArt.jsx'
import { LightRoom, WaterSteps, spotsFor } from '../components/CareArt.jsx'
import PhotoCredit from '../components/PhotoCredit.jsx'
import { family, plantName, careUrl, lightText, guideFor } from '../lib/plants.js'
import useTitle, { useDescription } from '../lib/useTitle.js'
import SizeCompare from '../components/SizeCompare.jsx'
import SetCard from '../components/SetCard.jsx'
import { buildSets } from '../data/sets.js'
import { rememberView, recentIds } from '../lib/recent.js'
import { Collapse } from '../components/Accordion.jsx'
import NotFound from './NotFound.jsx'

const lines = (v) => (v || '').split('\n').map((x) => x.trim()).filter(Boolean)

const Bullet = ({ icon: I, children }) => (
  <li className="flex items-start gap-3"><I width={18} height={18} className="mt-0.5 shrink-0 text-moss" /><span>{children}</span></li>
)

function buildSections(p) {
  const g = guideFor(p)
  const about = [
    // Kendi kendini sulayan saksıda asıl iş hazneyi kontrol etmek: aralık bakım rehberinden gelir.
    g?.weeks ? [Drop, <><b className="font-medium text-ink">Su haznesi:</b> {g.weeks >= 4 ? 'ayda bir' : `${g.weeks} haftada bir`} kontrol etmeniz yeterli{g.dry ? '; toprağının kurumasını sever' : ''}</>]
      : p.water && [Drop, <><b className="font-medium text-ink">Sulama:</b> {p.water}</>],
    p.light && [Sun, <><b className="font-medium text-ink">Işık:</b> {p.light}</>],
    sizes.includes(p.size) && [Ruler, <><b className="font-medium text-ink">Boyut:</b> {p.size}</>],
    // Hayvan dostu olmayan bitkilerde hayvanlarla ilgili satırlar gösterilmez.
    ...lines(p.about).filter((l) => p.categories.includes('evcil-dostu') || !/kedi|köpek|evcil|hayvan|zehir/i.test(l)).map((l) => [Check, l]),
  ].filter(Boolean)
  const guide = guideFor(p)
  const light = guide?.light || lightText(p)

  return [
    about.length > 0 && {
      id: 'hakkinda', title: `${p.name} Hakkında`,
      body: <ul className="space-y-3">{about.map(([I, v], i) => <Bullet key={i} icon={I}>{v}</Bullet>)}</ul>,
    },
    {
      id: 'teslimat', title: 'Teslimat Seçenekleri',
      body: (
        <>
          <div className="flex items-start justify-between gap-4">
            <div><p className="font-medium text-ink">Standart teslimat</p><p className="text-ink/60">1–3 iş günü</p></div>
            <p className="text-right"><span className="font-medium text-ink">{tl(SHIPPING_FEE)}</span><br /><span className="text-ink/60">{tl(FREE_SHIPPING)} üzeri ücretsiz</span></p>
          </div>
          <p className="mt-3 text-ink/60">Hafta içi {SAME_DAY_CUTOFF}’e kadar verilen siparişler aynı gün kargoya çıkar. Bitkiniz darbeye dayanıklı özel kutusunda gönderilir.</p>
        </>
      ),
    },
    (g?.bio || p.bio) && { id: 'biyografi', title: `${p.name} Biyografisi`, body: <p className="whitespace-pre-line">{g?.bio || p.bio}</p> },
    light && {
      id: 'isik', title: 'Işık Talimatları',
      body: (
        <>
          <p className="whitespace-pre-line">{light}</p>
          <div className="mt-5"><LightRoom spots={spotsFor(p, guide)} name={p.name} /></div>
        </>
      ),
    },
    {
      id: 'sulama', title: 'Otomatik sulama sistemi nasıl çalışır?',
      body: (
        <>
          <p className="mb-6">Hazneyi doldurursunuz, bitki suyunu ihtiyacı kadar kendisi çeker.</p>
          <WaterSteps weeks={guide?.weeks ?? 4} dry={guide?.dry} />
          <CalendarButton className="mt-6" name={p.name} weeks={guide?.weeks ?? 4} slug={p.slug} />
        </>
      ),
    },
    {
      id: 'kutu', title: 'Kutuda ne var?',
      body: (
        <ul className="space-y-3">
          <Bullet icon={Box}>{p.name} (dikilmiş, sulanmış)</Bullet>
          <Bullet icon={Box}>Su hazneli, kendi kendini sulayan saksı (seçtiğiniz renkte)</Bullet>
          <Bullet icon={Box}>Bitkiye özel bakım kartı</Bullet>
        </ul>
      ),
    },
  ].filter(Boolean)
}

// Telefonda, asıl "Sepete ekle" düğmesi ekranda değilken altta duran satın alma çubuğu.
function BuyBar({ target, name, price, onAdd }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting))
    io.observe(target.current)
    return () => io.disconnect()
  }, [target])
  return (
    <div className={`fixed inset-x-0 bottom-0 z-20 flex items-center gap-4 border-t border-ink/10 bg-cream px-5 py-3 transition duration-300 md:hidden ${show ? 'visible' : 'invisible translate-y-full'}`}>
      <p className="min-w-0 flex-1"><span className="block truncate font-serif text-lg leading-tight">{name}</span><span className="font-ui text-sm text-ink/70">{tl(price)}</span></p>
      <button className="btn-primary shrink-0 !px-5" onClick={onAdd}>Sepete ekle</button>
    </div>
  )
}

const noop = () => {}
// Geçici fotoğrafın kırpılmamış aslı (admin panelinden yüklenenler zaten olduğu gibi gelir)
const wholePhoto = (url) => url.replace('?w=800&h=1000&fit=crop', '?w=1200')
const PAD3D = { top: 52, bottom: 68, wide: 14 }

export default function ProductDetail() {
  const { slug } = useParams()
  const { products, fresh, failed, reload } = useProducts()
  const p = products.find((x) => x.slug === slug)
  const { add } = useCart()
  const buy = useRef(null)
  const gallery = useRef(null)
  const [full, setFull] = useState(false)
  const closeFull = useCallback(() => setFull(false), [])
  useTitle(p?.name)
  useDescription(p && `${p.name}: ${p.blurb || ''} Kendi kendini sulayan saksısında, toprağı ve bakım kartıyla hazır gelir.`.replace(/\s+/g, ' '))
  // Son bakılanlar: ilk açılışta önceki listeyi al, sonra bu bitkiyi ekle
  const [recent] = useState(recentIds)
  useEffect(() => { if (p) rememberView(p.id) }, [p?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => (p ? preload3d(p) : undefined), [p?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  // Google için ürün bilgisi (schema.org Product)
  useEffect(() => {
    if (!p) return
    const el = document.createElement('script')
    el.type = 'application/ld+json'
    el.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Product',
      name: p.name, description: p.blurb || undefined, sku: p.slug,
      image: (p.gallery || [p.image]).filter((x) => /^https?:/.test(x)),
      brand: { '@type': 'Brand', name: 'Saye Plant' },
      offers: { '@type': 'Offer', priceCurrency: 'TRY', price: p.price, availability: 'https://schema.org/InStock', url: `https://sayegarden.vercel.app/bitkiler/${p.slug}` },
    })
    document.head.appendChild(el)
    return () => el.remove()
  }, [p])
  // "Odanızda görün" QR kodu seçimi taşır: ?oda=1&saksi=..&stand=..&tas=..
  const [q] = useState(() => new URLSearchParams(window.location.search))
  const [pot, setPot] = useState(() => (potColors.some((c) => c.id === q.get('saksi')) ? q.get('saksi') : potColors[0].id))
  const [stand, setStand] = useState(() => (stands.some((s) => s.id === q.get('stand')) ? q.get('stand') : ''))
  const [stone, setStone] = useState(() => (stones.some((s) => s.id === q.get('tas')) ? q.get('tas') : ''))
  const [picked, setPicked] = useState([])
  const [qty, setQty] = useState(1)
  const [active, setActive] = useState(() => (q.get('gor') === '3b' ? '3d' : 0))
  const [closed, setClosed] = useState([])
  const [room, setRoom] = useState(() => new URLSearchParams(window.location.search).get('oda') === '1')
  // Galerideki canlı 3B: seçilen saksı rengi, stand ve taş anında modelde görünür.
  const cfg3d = useMemo(() => ({ pot, stand, stone }), [pot, stand, stone])
  const [view3d, setView3d] = useState('front')
  const [dims3d, setDims3d] = useState(false)
  const [evening, setEvening] = useState(() => q.get('isik') === 'aksam')
  const lastCfg = useRef(cfg3d)
  useEffect(() => {
    if (lastCfg.current === cfg3d) return
    lastCfg.current = cfg3d
    setActive('3d')
  }, [cfg3d])
  if (!p && !fresh) return <section className="container-x py-24 text-center text-ink/50">Yükleniyor…</section>
  if (!p && failed) return <section className="container-x py-24 text-center"><p className="font-serif text-2xl">Bu sayfayı şu an yükleyemedik.</p><button onClick={reload} className="btn-primary mt-6">Tekrar dene</button></section>
  if (!p) return <NotFound />
  const sections = buildSections(p)
  sections.splice(sections[0] ? 1 : 0, 0, { id: 'boy', title: 'Boyu ne kadar?', body: <SizeCompare product={p} pot={pot} stone={stone} potColor={potColors.find((c) => c.id === pot).hex} stand={stand} standHex={stands.find((s) => s.id === stand)?.hex} /> })
  const seen = recent.filter((id) => id !== p.id).map((id) => products.find((x) => x.id === id)).filter(Boolean).slice(0, 4)
  const potHex = potColors.find((c) => c.id === pot).hex
  const unitPrice = p.price + standPrice(stand, p.size) + stonePrice(stone) + extrasPrice(picked)
  const siblings = sizes.map((s) => products.find((x) => x.size === s && family(x) === family(p))).filter(Boolean)
  const addToCart = () => add(p.id, pot, qty, stand, picked, stone)
  const common = (x) => x.categories.filter((c) => p.categories.includes(c)).length
  const inSet = buildSets(products).find((s) => s.items.some((i) => i.p.id === p.id))
  const related = products.filter((x) => family(x) !== family(p)).sort((a, b) => common(b) - common(a)).slice(0, 4)

  return (
    <>
      {room && <RoomView evening={evening} setEvening={setEvening} product={p} pot={pot} stand={stand} stone={stone} onChange={(c) => { setPot(c.pot); setStand(c.stand); setStone(c.stone) }} onClose={() => setRoom(false)} />}
      {full && <FullView evening={evening} setEvening={setEvening} product={p} cfg={cfg3d} setPot={setPot} setStand={setStand} onClose={closeFull} />}
      <MiniPreview key={p.id} product={p} cfg={cfg3d} gallery={gallery} onOpen={() => setFull(true)} />
      <BuyBar target={buy} name={p.name} price={unitPrice * qty} onAdd={addToCart} />
      <section className="container-x py-8 lg:py-10">
        <nav className="font-ui text-xs text-ink/55"><Link to="/" className="hover:text-clay">Ana sayfa</Link> / <Link to="/bitkiler" className="hover:text-clay">Bitkiler</Link> / <span>{p.name}</span></nav>
        <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-16">
          <div className="md:sticky md:top-44 md:self-start">
            <div ref={gallery} className="relative">
              {active === '3d' ? (
                <div className="relative isolate aspect-[4/5] w-full overflow-hidden rounded-lg md:aspect-auto md:h-[clamp(340px,calc(100svh-18.5rem),46rem)] bg-[radial-gradient(ellipse_at_50%_38%,#FDFBF6_0%,#F1EBDF_55%,#E3DACB_100%)]">
                  <EveningWall on={evening} />
                  {!room && !full && <Viewer3D id="saye-3d-inline" product={p} cfg={cfg3d} view={view3d} setView={setView3d} dims={dims3d} tour={false} evening={evening} pad={PAD3D} onStatus={noop} />}
                  <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                    <MoodToggle evening={evening} setEvening={setEvening} />
                    <button onClick={() => { setDims3d(!dims3d); setView3d('front') }} aria-pressed={dims3d} className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-ui text-xs font-medium shadow-sm backdrop-blur transition-colors ${dims3d ? 'bg-moss text-cream' : 'bg-white/85 text-moss hover:bg-white'}`}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2" /></svg> Ölçüler
                    </button>
                  </div>
                </div>
              ) : (
                // Bilgisayarda fotoğraf ekran yüksekliğine sığar, bitki hiç kesilmez; yanlarını fotoğrafın kendi tonları doldurur.
                <div key={active} className="relative aspect-[4/5] w-full animate-[pagein_0.4s_ease] overflow-hidden rounded-lg bg-sand md:aspect-auto md:h-[clamp(340px,calc(100svh-18.5rem),46rem)]">
                  <img src={p.gallery[active] || p.gallery[0]} alt="" aria-hidden="true" className="absolute inset-0 hidden h-full w-full scale-125 object-cover blur-2xl md:block" />
                  <img src={wholePhoto(p.gallery[active] || p.gallery[0])} alt={p.name} className="photo-whole relative h-full w-full object-cover md:mx-auto md:w-auto md:max-w-full md:object-contain" />
                </div>
              )}
              <button onClick={() => setRoom(true)} className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-cream/95 px-4 py-2.5 font-ui text-sm font-medium text-moss shadow-lg shadow-black/15 backdrop-blur transition hover:bg-white">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2l8 4.5v9L12 20l-8-4.5v-9zM12 11l8-4.5M12 11v9M12 11L4 6.5" /></svg>
                Odanızda görün <span className="rounded-full bg-moss px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-cream">3B</span>
              </button>
              {active === '3d' && <ShareLook product={p} cfg={cfg3d} evening={evening} className="absolute bottom-[4.25rem] right-4" />}
              <button onClick={() => setFull(true)} aria-label="Tam ekran" title="Tam ekran" className="absolute bottom-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-cream/95 text-moss shadow-lg shadow-black/15 backdrop-blur transition hover:bg-white">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" /></svg>
              </button>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-3 md:grid-cols-6">
              {p.gallery.map((g, i) => (
                <button key={g} onClick={() => setActive(i)} className={`overflow-hidden rounded-md ring-2 ring-offset-2 ring-offset-cream ${i === active ? 'ring-moss' : 'ring-transparent'}`} aria-label={`Görsel ${i + 1}`}>
                  <img src={g} alt="" className="aspect-square w-full object-cover" />
                </button>
              ))}
              <button onClick={() => setActive('3d')} aria-label="3B görünüm" className={`relative flex aspect-square flex-col items-center justify-center gap-1 overflow-hidden rounded-md bg-[radial-gradient(ellipse_at_50%_40%,#FDFBF6,#E9E1D3)] font-ui text-moss ring-2 ring-offset-2 ring-offset-cream transition ${active === '3d' ? 'ring-moss' : 'ring-transparent hover:ring-moss/30'}`}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="spin-slow"><path d="M12 2l8 4.5v9L12 20l-8-4.5v-9zM12 11l8-4.5M12 11v9M12 11L4 6.5" /></svg>
                <span className="text-[11px] font-semibold tracking-wide">3B</span>
              </button>
            </div>
            <PhotoCredit credit={p.photoCredit} />
          </div>

          <div>
            {p.badge && <span className="rounded bg-mint px-2.5 py-1 font-ui text-xs text-moss-dark">{p.badge}</span>}
            <div className="mt-3 flex items-start justify-between gap-4">
              <h1 className="h-display text-5xl sm:text-6xl">{p.name}</h1>
              <FavButton product={p} size="lg" className="mt-1 shrink-0" />
            </div>
            <p className="mt-2 font-serif text-xl italic text-ink/65">{p.latin}</p>
            <div className="mt-3 flex items-center gap-4"><span className="text-xs text-ink/50">{p.categories.map((c) => categories.find((x) => x.id === c)?.name).join(' · ')}</span></div>
            <p className="mt-5 text-2xl">{tl(p.price)}</p>
            <p className="mt-4 font-ui leading-relaxed text-ink/75">{p.blurb} Kendi kendini sulayan saksısında, toprağı ve bakım kartıyla hazır gelir.</p>

            {siblings.length > 1 && (
              <div className="mt-8">
                <p className="font-ui text-sm font-medium">Boy</p>
                <div className="mt-3 grid grid-cols-2 gap-3 font-ui text-sm">
                  {siblings.map((s) => (
                    <Link key={s.id} to={`/bitkiler/${s.slug}`} aria-current={s.id === p.id ? 'page' : undefined} className={`flex justify-between rounded-md border px-4 py-3 transition-colors ${s.id === p.id ? 'border-moss bg-mint/50 ring-1 ring-moss' : 'border-ink/15 hover:border-moss/50'}`}><span>{s.size}</span><span className="text-ink/60">{tl(s.price)}</span></Link>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8">
              <p className="font-ui text-sm font-medium">Saksı rengi: <span className="font-normal text-ink/60">{potColors.find((c) => c.id === pot).name}</span></p>
              <div className="mt-3 flex gap-3">
                {potColors.map((c) => (
                  <button key={c.id} onClick={() => setPot(c.id)} aria-label={c.name} aria-pressed={pot === c.id} className={`h-10 w-10 rounded-full border border-ink/10 ring-2 ring-offset-2 ring-offset-cream transition ${pot === c.id ? 'ring-moss' : 'ring-transparent hover:ring-moss/30'}`} style={{ background: c.hex }} />
                ))}
              </div>
            </div>

            <div className="mt-8">
              <p className="font-ui text-sm font-medium">Stand: <span className="font-normal text-ink/60">{stands.find((s) => s.id === stand)?.name ?? 'Standsız'}</span></p>
              <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
                {[{ id: '', name: 'Standsız' }, ...stands].map((s) => (
                  <button key={s.id} onClick={() => setStand(s.id)} aria-pressed={stand === s.id} className={`rounded-md border px-1 pb-2 pt-3 text-center font-ui text-xs transition-colors sm:text-sm ${stand === s.id ? 'border-moss bg-mint/50 ring-1 ring-moss' : 'border-ink/15 hover:border-moss/50'}`}>
                    <StandArt stand={s.hex} pot={potHex} />
                    <span className="mt-2 block">{s.name}</span>
                    <span className="block text-xs text-ink/60">{s.id ? `+${tl(standPrice(s.id, p.size))}` : 'Yalnız saksı'}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <p className="font-ui text-sm font-medium">Saksı üstü taş: <span className="font-normal text-ink/60">{stones.find((s) => s.id === stone)?.name ?? 'Taşsız'}</span></p>
              <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
                {[{ id: '', name: 'Taşsız' }, ...stones].map((s) => (
                  <button key={s.id} onClick={() => setStone(s.id)} aria-pressed={stone === s.id} title={s.note} className={`rounded-md border px-1 pb-2 pt-3 text-center font-ui text-xs transition-colors sm:text-sm ${stone === s.id ? 'border-moss bg-mint/50 ring-1 ring-moss' : 'border-ink/15 hover:border-moss/50'}`}>
                    <StoneArt stone={s.hex} pot={potHex} />
                    <span className="mt-2 block leading-tight">{s.name}</span>
                    <span className="block text-xs text-ink/60">{s.id ? `+${tl(stonePrice(s.id))}` : 'Yalnız toprak'}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <p className="font-ui text-sm font-medium">Yanına ekle</p>
              <div className="mt-3 space-y-2">
                {extras.map((e) => {
                  const on = picked.includes(e.id)
                  return (
                    <label key={e.id} className={`flex cursor-pointer items-center gap-3 rounded-md border p-4 font-ui text-sm transition-colors ${on ? 'border-moss bg-mint/50 ring-1 ring-moss' : 'border-ink/15 hover:border-moss/50'}`}>
                      <input type="checkbox" checked={on} onChange={() => setPicked(extras.map((x) => x.id).filter((id) => (id === e.id ? !on : picked.includes(id))))} className="h-5 w-5 shrink-0 accent-moss" />
                      <span className="flex-1">{e.name}<span className="block text-xs text-ink/60">{e.note}</span></span>
                      <span>+{tl(e.price)}</span>
                    </label>
                  )
                })}
              </div>
            </div>

            <div ref={buy} className="mt-8 flex gap-3">
              <QtyPicker value={qty} onChange={(q) => setQty(Math.max(1, q))} />
              <button className="btn-primary flex-1" onClick={addToCart}>Sepete ekle · {tl(unitPrice * qty)}</button>
            </div>
            <ul className="mt-6 space-y-2 font-ui text-sm text-ink/70">
              <li className="flex items-center gap-2"><Truck width={18} height={18} /> {tl(FREE_SHIPPING)} üzeri ücretsiz kargo</li>
              <li className="flex items-center gap-2"><Truck width={18} height={18} /> Bursa içi aynı gün teslimat <span className="text-ink/50">(hafta içi {SAME_DAY_CUTOFF}’e kadar)</span></li>
              <li className="flex items-center gap-2"><Shield width={18} height={18} /> 30 gün sağlıklı bitki garantisi</li>
            </ul>

            <div className="mt-10 border-t border-moss/10">
              {sections.map((sec) => {
                const isOpen = !closed.includes(sec.id)
                return (
                  <section key={sec.id} className="border-b border-moss/10">
                    <h2>
                      <button onClick={() => setClosed((c) => (isOpen ? [...c, sec.id] : c.filter((x) => x !== sec.id)))} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 py-4 text-left text-2xl">
                        <span>{sec.title}</span>
                        <ChevronDown width={18} height={18} className={`shrink-0 text-ink/60 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                    </h2>
                    <Collapse open={isOpen}><div className="pb-6 font-ui text-sm leading-relaxed text-ink/75">{sec.body}</div></Collapse>
                  </section>
                )
              })}
            </div>
            <Link to={careUrl(p)} className="mt-8 flex items-center gap-4 rounded-lg bg-sand p-5 transition-colors hover:bg-mint">
              <Leaf className="shrink-0 text-brass-dark" strokeWidth={1.4} />
              <span><span className="block font-serif text-2xl leading-tight">{plantName(p)} bakım rehberi</span><span className="mt-1 block font-ui text-sm text-ink/75">Sulama, ışık, sık görülen sorunlar ve çözümleri</span></span>
            </Link>
          </div>
        </div>
      </section>

      {inSet && (
        <section className="container-x pt-16">
          <h2 className="h-display mb-8 text-3xl text-moss">Bu bitkiyle yakışanlar</h2>
          <SetCard set={inSet} wide />
        </section>
      )}
      {related.length > 0 && (
        <section className="container-x py-16">
          <h2 className="h-display text-3xl text-moss">Bunları da sevebilirsiniz</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} product={r} />)}
          </div>
        </section>
      )}
      {seen.length > 0 && (
        <section className="container-x pb-16">
          <h2 className="h-display text-3xl text-moss">Son baktıklarınız</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {seen.map((r) => <ProductCard key={r.id} product={r} />)}
          </div>
        </section>
      )}
    </>
  )
}
