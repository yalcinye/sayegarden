import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { potColors, stands, standPrice, extras, extrasPrice, categories, sizes } from '../data/products.js'
import { useProducts } from '../products.jsx'
import { useCart, tl, FREE_SHIPPING, SHIPPING_FEE } from '../cart.jsx'
import Stars from '../components/Stars.jsx'
import QtyPicker from '../components/QtyPicker.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { Sun, Drop, Ruler, Truck, Shield, Box, Check, ChevronDown } from '../components/Icons.jsx'
import StandArt from '../components/StandArt.jsx'
import useTitle from '../lib/useTitle.js'
import { Collapse } from '../components/Accordion.jsx'
import NotFound from './NotFound.jsx'

const lower = (v) => (v || '').toLocaleLowerCase('tr-TR')
const lines = (v) => (v || '').split('\n').map((x) => x.trim()).filter(Boolean)

// "Işık ihtiyacı" alanından (ör. "Az ışık – parlak") uygun ışık seviyelerini çıkarır.
function lightLevels(light) {
  const t = lower(light)
  const found = [/(^|[^a-zçğıöşü])az([^a-zçğıöşü]|$)|loş|gölge/.test(t), /orta/.test(t), /parlak|direkt|güneş|aydınlık/.test(t)]
  if (found[0] && found[2]) found[1] = true
  return found
}

function lightText(p) {
  if (p.lightInfo) return p.lightInfo
  if (!p.light) return ''
  const t = lower(p.light)
  const [low, , bright] = lightLevels(p.light)
  const tips = []
  if (low) tips.push('Loş köşelerde ve kuzey cepheli odalarda da sağlıklı kalır.')
  if (bright) tips.push(/direkt/.test(t) ? 'Pencere önünü sever; günde birkaç saat doğrudan güneş almasında sakınca yoktur.' : 'Aydınlık, pencereye yakın bir noktada en iyi hâline ulaşır; öğle güneşinin yapraklara doğrudan vurmasından kaçının.')
  if (!low && !bright) tips.push('Pencereden bir iki metre uzakta, aydınlık bir odada mutlu olur.')
  return `${p.name} için ideal ışık: ${t}. ${tips.join(' ')}`
}

const Bullet = ({ icon: I, children }) => (
  <li className="flex items-start gap-3"><I width={18} height={18} className="mt-0.5 shrink-0 text-moss" /><span>{children}</span></li>
)

function buildSections(p) {
  const about = [
    p.water && [Drop, <><b className="font-medium text-ink">Sulama:</b> {p.water}</>],
    p.light && [Sun, <><b className="font-medium text-ink">Işık:</b> {p.light}</>],
    sizes.includes(p.size) && [Ruler, <><b className="font-medium text-ink">Boyut:</b> {p.size}</>],
    ...lines(p.about).map((l) => [Check, l]),
  ].filter(Boolean)
  const levels = lightLevels(p.light)
  const light = lightText(p)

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
          <p className="mt-3 text-ink/60">Hafta içi 14:00’e kadar verilen siparişler aynı gün kargoya çıkar. Bitkiniz darbeye dayanıklı özel kutusunda gönderilir.</p>
        </>
      ),
    },
    p.bio && { id: 'biyografi', title: `${p.name} Biyografisi`, body: <p className="whitespace-pre-line">{p.bio}</p> },
    light && {
      id: 'isik', title: 'Işık Talimatları',
      body: (
        <>
          <p className="whitespace-pre-line">{light}</p>
          {levels.some(Boolean) && (
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs" aria-label="Uygun ışık seviyeleri">
              {['Az ışık', 'Orta ışık', 'Parlak ışık'].map((t, i) => (
                <div key={t} className={`rounded-md border px-2 py-3 ${levels[i] ? 'border-moss bg-mint text-moss-dark' : 'border-ink/10 text-ink/40'}`}>
                  <Sun width={14 + i * 4} height={14 + i * 4} className="mx-auto mb-1.5" />{t}{levels[i] && <span className="sr-only"> (uygun)</span>}
                </div>
              ))}
            </div>
          )}
        </>
      ),
    },
    {
      id: 'sulama', title: 'Otomatik sulama sistemi nasıl çalışır?',
      body: (
        <>
          <ol className="space-y-3">
            {['Saksının kapağını açın ve su haznesini doldurun.', 'Bitkiniz ihtiyaç duydukça hazneden kendi suyunu çeker.', 'Sonuç: ayda bir doldurmayla sağlıklı, uzun ömürlü bir bitki.'].map((t, i) => (
              <li key={t} className="flex items-start gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint text-xs font-medium text-moss-dark">{i + 1}</span><span>{t}</span></li>
            ))}
          </ol>
        </>
      ),
    },
    {
      id: 'kutu', title: 'Kutuda ne var?',
      body: (
        <ul className="space-y-3">
          <Bullet icon={Box}>{p.name} (dikilmiş, sulanmış)</Bullet>
          <Bullet icon={Box}>Su seviyesi göstergeli, kendi kendini sulayan saksı</Bullet>
          <Bullet icon={Box}>Bitkiye özel bakım kartı</Bullet>
        </ul>
      ),
    },
  ].filter(Boolean)
}

// "Yucca 2'li (Orta)" ile "Yucca 2'li (Büyük)" aynı bitkinin iki boyudur.
const family = (p) => p.name.replace(/\s*\((Orta|Büyük)\)$/, '')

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

export default function ProductDetail() {
  const { slug } = useParams()
  const { products, fresh, failed, reload } = useProducts()
  const p = products.find((x) => x.slug === slug)
  const { add } = useCart()
  const buy = useRef(null)
  useTitle(p?.name)
  const [pot, setPot] = useState(potColors[0].id)
  const [stand, setStand] = useState('')
  const [picked, setPicked] = useState([])
  const [qty, setQty] = useState(1)
  const [active, setActive] = useState(0)
  const [closed, setClosed] = useState([])
  if (!p && !fresh) return <section className="container-x py-24 text-center text-ink/50">Yükleniyor…</section>
  if (!p && failed) return <section className="container-x py-24 text-center"><p className="font-serif text-2xl">Bu sayfayı şu an yükleyemedik.</p><button onClick={reload} className="btn-primary mt-6">Tekrar dene</button></section>
  if (!p) return <NotFound />
  const sections = buildSections(p)
  const potHex = potColors.find((c) => c.id === pot).hex
  const unitPrice = p.price + standPrice(stand, p.size) + extrasPrice(picked)
  const siblings = sizes.map((s) => products.find((x) => x.size === s && family(x) === family(p))).filter(Boolean)
  const addToCart = () => add(p.id, pot, qty, stand, picked)
  const common = (x) => x.categories.filter((c) => p.categories.includes(c)).length
  const related = products.filter((x) => family(x) !== family(p)).sort((a, b) => common(b) - common(a)).slice(0, 4)

  return (
    <>
      <BuyBar target={buy} name={p.name} price={unitPrice * qty} onAdd={addToCart} />
      <section className="container-x py-8 lg:py-10">
        <nav className="font-ui text-xs text-ink/55"><Link to="/" className="hover:text-clay">Ana sayfa</Link> / <Link to="/bitkiler" className="hover:text-clay">Bitkiler</Link> / <span>{p.name}</span></nav>
        <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-16">
          <div className="md:sticky md:top-24 md:self-start">
            <img key={active} src={p.gallery[active]} alt={p.name} className="animate-[pagein_0.4s_ease] aspect-[4/5] w-full rounded-lg bg-sand object-cover" />
            <div className={`mt-3 grid grid-cols-3 gap-3 ${p.gallery.length > 1 ? '' : 'hidden'}`}>
              {p.gallery.map((g, i) => (
                <button key={g} onClick={() => setActive(i)} className={`overflow-hidden rounded-md ring-2 ring-offset-2 ring-offset-cream ${i === active ? 'ring-moss' : 'ring-transparent'}`} aria-label={`Görsel ${i + 1}`}>
                  <img src={g} alt="" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
            {p.photoCredit && (
              <p className="mt-3 font-ui text-xs text-ink/50">
                Fotoğraf: <a href={p.photoCredit.source} target="_blank" rel="noreferrer" className="underline">{p.photoCredit.author}</a>, <a href={p.photoCredit.licenseUrl} target="_blank" rel="noreferrer" className="underline">{p.photoCredit.license}</a> (kırpıldı)
              </p>
            )}
          </div>

          <div>
            {p.badge && <span className="rounded bg-mint px-2.5 py-1 font-ui text-xs text-moss-dark">{p.badge}</span>}
            <h1 className="h-display mt-3 text-5xl sm:text-6xl">{p.name}</h1>
            <p className="mt-2 font-serif text-xl italic text-ink/65">{p.latin}</p>
            <div className="mt-3 flex items-center gap-4">{p.reviews > 0 && <Stars rating={p.rating} reviews={p.reviews} />}<span className="text-xs text-ink/50">{p.categories.map((c) => categories.find((x) => x.id === c)?.name).join(' · ')}</span></div>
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
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-x py-16">
          <h2 className="h-display text-3xl text-moss">Bunları da sevebilirsiniz</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} product={r} />)}
          </div>
        </section>
      )}
    </>
  )
}
