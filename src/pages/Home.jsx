import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import Accordion from '../components/Accordion.jsx'
import Reveal from '../components/Reveal.jsx'
import { FillScene, DrinkScene } from '../components/PotStory.jsx'
import { PackScene } from '../components/BoxStory.jsx'
import StandArt from '../components/StandArt.jsx'
import FinderBanner from '../components/FinderBanner.jsx'
import SeasonCard from '../components/SeasonCard.jsx'
import DoctorBanner from '../components/DoctorBanner.jsx'
import MyPlantsStrip from '../components/MyPlantsStrip.jsx'
import SetCard from '../components/SetCard.jsx'
import { buildSets } from '../data/sets.js'
import AccessoryArt from '../components/AccessoryArt.jsx'
import LiterCalc from '../components/LiterCalc.jsx'
import BambooFeature from '../components/BambooFeature.jsx'
import KitchenFeature from '../components/KitchenFeature.jsx'
import KitchenArt from '../components/KitchenArt.jsx'
import { bambooPhoto } from '../data/bamboo.js'
import { accessories } from '../data/accessories.js'
import PlantArt from '../components/PlantArt.jsx'
import { img, stands, potColors, SAME_DAY_CUTOFF, SALES_OPEN } from '../data/products.js'
import { FREE_SHIPPING, tl } from '../cart.jsx'
import { homeFaqs } from '../data/faqs.js'
import { useProducts } from '../products.jsx'
import { wa, ext } from '../lib/whatsapp.js'
import useTitle from '../lib/useTitle.js'
import { Truck, Shield, Drop, Leaf, PawMark } from '../components/Icons.jsx'

// Ana sayfada öne çıkan ürünler. Yayından kalkan olursa yerini sıradaki ürün alır.
const FEATURED = ['deve-tabani-buyuk', 'keman-yaprakli-kaucuk-2-li-buyuk', 'starlice-2-li-buyuk', 'seflera-orta']

const steps = [
  ['Hazneyi doldurun', 'Ayda bir dolum çoğu zaman yeter.', <FillScene />],
  ['Bitkiniz suyunu çeksin', 'Ne fazla ne eksik, ihtiyacı kadar.', <DrinkScene />],
  ['Siz keyfini çıkarın', 'Her gün sulamayı düşünmenize gerek kalmaz.', <img src={img('home-hero', 700, 770)} alt="" loading="lazy" className="h-full w-full object-cover" />],
]

// Kampanya slaytları (ana görsel)
const slides = [
  { photo: 'shade-room', alt: 'Güneşli bir salonda, gölgesi duvara düşen yucca', eyebrow: SALES_OPEN ? 'Kendi kendini sulayan saksılarda' : 'Çok yakında satışta', title: <>Evinize düşen<br />en güzel gölge</>, text: 'Özenle seçilmiş salon bitkileri, kapınıza saksısına dikilmiş ve sulanmış olarak gelir.', cta: [SALES_OPEN ? 'Alışverişe başlayın' : 'Bitkileri keşfedin', '/bitkiler'], more: ['Büyük bitkiler', '/bitkiler?boyut=Büyük'] },
  { photo: 'size-buyuk', alt: 'Salonda büyük bir salon bitkisi', eyebrow: 'Bursa içi', title: <>Bursa’ya<br />aynı gün teslimat</>, text: SALES_OPEN ? `Hafta içi ${SAME_DAY_CUTOFF}’e kadar verdiğiniz siparişi kendi ekibimizle aynı gün kapınıza getiriyoruz.` : `Satışa açıldığımızda, hafta içi ${SAME_DAY_CUTOFF}’e kadar verdiğiniz siparişi kendi ekibimiz aynı gün kapınıza getirecek.`, cta: [SALES_OPEN ? 'Hemen sipariş verin' : 'Bitkilere göz atın', '/bitkiler'] },
  { photo: 'home-hero', alt: 'Odada duran bir bitki', eyebrow: 'Yeni · 3B', title: <>Almadan önce<br />odanızda görün</>, text: 'Her bitkiyi telefon kameranızla, gerçek boyuyla odanıza yerleştirin. Nereye yakışacağını görün, sonra karar verin.', cta: ['Bitkinizi seçin', '/bitkiler'], room: true },
]

// Ana görsel: kendiliğinden ilerleyen slayt (telefonda kaydırarak da geçilir)
function Hero({ roomTo }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const touch = useRef(null)
  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6500)
    return () => clearInterval(t)
  }, [paused, i])
  const go = (d) => setI((n) => (n + d + slides.length) % slides.length)
  return (
    <section
      className="relative h-[64svh] max-h-[640px] min-h-[460px] overflow-hidden bg-moss"
      aria-roledescription="slayt gösterisi"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX }}
      onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - (touch.current ?? 0); if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1) }}
    >
      {slides.map((sl, n) => (
        <div key={n} className={`absolute inset-0 transition-opacity duration-1000 ${n === i ? 'opacity-100' : 'pointer-events-none opacity-0'}`} aria-hidden={n !== i}>
          <img src={img(sl.photo, 2200, 1300)} alt={sl.alt} className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[7000ms] ease-out ${n === i ? 'scale-105' : 'scale-100'}`} loading={n ? 'lazy' : 'eager'} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/5 md:bg-gradient-to-r md:from-black/70 md:via-black/30 md:to-transparent" />
          <div className="container-x relative flex h-full flex-col justify-end pb-16 text-cream md:justify-center md:pb-0">
            <p className="font-ui text-xs font-medium uppercase tracking-[0.2em] text-brass-light">{sl.eyebrow}</p>
            <h2 className="h-display mt-3 max-w-2xl text-[2.75rem] sm:text-6xl lg:text-7xl">{sl.title}</h2>
            <p className="mt-4 max-w-md font-ui leading-relaxed text-cream/90">{sl.text}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to={sl.room ? roomTo : sl.cta[1]} className="btn-light">{sl.room ? 'Odanızda deneyin' : sl.cta[0]}</Link>
              {sl.more && <Link to={sl.more[1]} className="btn border border-cream/50 text-cream hover:bg-cream/10">{sl.more[0]}</Link>}
              {sl.room && <Link to={sl.cta[1]} className="btn border border-cream/50 text-cream hover:bg-cream/10">{sl.cta[0]}</Link>}
            </div>
          </div>
        </div>
      ))}
      <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-2">
        {slides.map((_, n) => (
          <button key={n} onClick={() => setI(n)} aria-label={`${n + 1}. slayt`} aria-current={n === i} className={`h-2 rounded-full transition-all ${n === i ? 'w-7 bg-cream' : 'w-2 bg-cream/50 hover:bg-cream/80'}`} />
        ))}
      </div>
      <button onClick={() => go(-1)} aria-label="Önceki" className="absolute bottom-3 right-[4.25rem] hidden h-10 w-10 place-items-center rounded-full bg-cream/15 text-cream backdrop-blur transition hover:bg-cream/30 md:grid"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 18l-6-6 6-6" /></svg></button>
      <button onClick={() => go(1)} aria-label="Sonraki" className="absolute bottom-3 right-5 hidden h-10 w-10 place-items-center rounded-full bg-cream/15 text-cream backdrop-blur transition hover:bg-cream/30 md:grid"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg></button>
    </section>
  )
}

// Yana kayan ürün rafı
function Shelf({ title, to, list }) {
  const row = useRef(null)
  if (list.length < 2) return null
  const scroll = (d) => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: 'smooth' })
  return (
    <section className="container-x py-12 lg:py-16">
      <div className="flex items-end justify-between gap-4">
        <h2 className="section-title">{title}</h2>
        <div className="flex items-center gap-2">
          <Link to={to} className="link-line mr-2">Tümünü gör</Link>
          <button onClick={() => scroll(-1)} aria-label="Geri kaydır" className="hidden h-10 w-10 place-items-center rounded-full border border-ink/15 transition hover:border-ink sm:grid"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 18l-6-6 6-6" /></svg></button>
          <button onClick={() => scroll(1)} aria-label="İleri kaydır" className="hidden h-10 w-10 place-items-center rounded-full border border-ink/15 transition hover:border-ink sm:grid"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg></button>
        </div>
      </div>
      <div ref={row} className="no-scrollbar -mx-5 mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:gap-6 lg:px-0">
        {list.map((p) => <ProductCard key={p.id} product={p} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[calc(25%-18px)]" />)}
      </div>
    </section>
  )
}

function Split({ photo, alt, title, text, children, reverse = false }) {
  return (
    <Reveal className="grid items-center gap-8 md:grid-cols-2 lg:gap-20">
      <img src={img(photo, 1100, 900)} alt={alt} loading="lazy" className={`aspect-[5/4] w-full rounded-lg object-cover ${reverse ? 'md:order-2' : ''}`} />
      <div className="max-w-md">
        <h2 className="section-title">{title}</h2>
        <p className="mt-4 font-ui leading-relaxed text-ink/75">{text}</p>
        <div className="mt-7">{children}</div>
      </div>
    </Reveal>
  )
}

export default function Home() {
  useTitle()
  const { products } = useProducts()
  const featured = [...FEATURED.map((s) => products.find((p) => p.slug === s)).filter(Boolean), ...products.filter((p) => !FEATURED.includes(p.slug) && p.badge), ...products.filter((p) => !FEATURED.includes(p.slug) && !p.badge)].slice(0, 8)
  const sets = buildSets(products)
  const pic = (fn, key) => products.find(fn)?.image ?? img(key, 300, 300)
  const cats = [
    { label: 'Tüm bitkiler', to: '/bitkiler', image: img('size-hepsi', 300, 300) },
    { label: 'Büyük bitkiler', to: '/bitkiler?boyut=Büyük', image: pic((p) => p.size === 'Büyük', 'size-buyuk') },
    { label: 'Mutfak bahçesi', to: '/mutfak-bahcesi', kitchen: true },
    { label: 'Şans bambusu', to: '/sans-bambusu', bamboo: true },
    { label: 'Toprak ve bakım', to: '/toprak-ve-bakim', art: accessories[0] },
    { label: 'Orta boy', to: '/bitkiler?boyut=Orta', image: pic((p) => p.size === 'Orta', 'size-orta') },
    { label: 'Bakımı kolay', to: '/bitkiler?kategori=kolay', image: pic((p) => p.categories.includes('kolay') && p.size !== 'Büyük', 'care') },
    { label: 'Az ışığa uygun', to: '/bitkiler?kategori=az-isik', image: pic((p) => p.categories.includes('az-isik'), 'shade') },
    { label: 'Evcil dostu', to: '/bitkiler?kategori=evcil-dostu', image: pic((p) => p.categories.includes('evcil-dostu'), 'pet'), paw: true },
    { label: 'Hediyelik', to: '/bitkiler?kategori=hediye', image: pic((p) => p.categories.includes('hediye'), 'gift') },
    { label: 'Saksı değişimi', to: '/saksi-degisimi', image: img('care', 300, 300) },
  ]
  return (
    <>
      <h1 className="sr-only">Saye Plant: kendi kendini sulayan saksılarda salon bitkileri</h1>
      <Hero roomTo={featured[0] ? `/bitkiler/${featured[0].slug}?oda=1` : '/bitkiler'} />

      <section className="border-b border-ink/10 bg-sand/60">
        <div className="no-scrollbar container-x flex gap-3 overflow-x-auto py-4 font-ui text-[13px] sm:text-sm md:grid md:grid-cols-4 md:gap-4">
          {[[Truck, SALES_OPEN ? `${tl(FREE_SHIPPING)} üzeri ücretsiz kargo` : 'Saksısına dikilmiş gelir'], [Drop, 'Kendi kendini sulayan saksı'], [Shield, '30 gün bitki garantisi'], [Leaf, `Bursa’ya aynı gün teslimat`]].map(([I, t]) => (
            <p key={t} className="flex shrink-0 items-center gap-2.5 rounded-full bg-cream px-4 py-2.5 text-ink/85 shadow-sm md:justify-center"><I className="shrink-0 text-brass-dark" strokeWidth={1.5} /> {t}</p>
          ))}
        </div>
      </section>

      <MyPlantsStrip />

      <section className="container-x pt-12 lg:pt-16">
        <h2 className="section-title">Kategorilere göz atın</h2>
        <ul className="no-scrollbar -mx-5 mt-7 flex gap-4 overflow-x-auto px-5 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-11 lg:gap-4 lg:px-0">
          {cats.map((c) => (
            <li key={c.label} className="w-[84px] shrink-0 sm:w-28 lg:w-auto">
              <Link to={c.to} className="group block text-center">
                <span className="relative block">
                <span className="block aspect-square overflow-hidden rounded-full bg-sand ring-1 ring-ink/10 transition group-hover:ring-2 group-hover:ring-moss">
                  {c.kitchen ? <KitchenArt plants={['top-feslegen', 'lavanta', 'biber']} className="mx-auto mt-[4%] h-[90%] w-auto transition-transform duration-700 group-hover:scale-110" /> : c.bamboo ? <img src={bambooPhoto(320, 320)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" /> : c.art
                    ? <AccessoryArt item={c.art} option={c.art.options[2]} className="mx-auto mt-[7%] h-[84%] w-auto transition-transform duration-700 group-hover:scale-110" />
                    : <img src={c.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />}
                </span>
                {c.paw && <span className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-full bg-[#B5533C] text-white ring-2 ring-cream transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110 sm:h-8 sm:w-8"><PawMark className="h-4 w-4 sm:h-[18px] sm:w-[18px]" /></span>}
                </span>
                <span className="mt-2.5 block font-ui text-[13px] font-medium leading-tight text-ink sm:text-sm">{c.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x pt-12 lg:pt-16"><FinderBanner /></section>

      {featured.length > 0 && (
        <section className="container-x py-12 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">En sevilenler</p>
              <h2 className="section-title mt-2">Çok satanlar</h2>
            </div>
            <Link to="/bitkiler" className="link-line">Tüm bitkiler</Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-4 lg:grid-cols-4 lg:gap-x-6">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          <div className="mt-10 text-center"><Link to="/bitkiler" className="btn-primary">Tüm bitkileri görün</Link></div>
        </section>
      )}

      <section className="container-x pt-6 lg:pt-10"><KitchenFeature /></section>

      <section className="container-x pt-6 lg:pt-10"><BambooFeature /></section>

      <section className="container-x pb-14 pt-6 lg:pb-20 lg:pt-10">
        <div className="grid items-end overflow-hidden rounded-3xl bg-gradient-to-br from-sand to-[#E2D8C6] md:grid-cols-[1.1fr_1fr]">
          <div className="min-w-0 p-7 sm:p-10 lg:p-14">
            <p className="eyebrow">Yeni kategori</p>
            <h2 className="h-display mt-2 text-5xl lg:text-6xl">Toprak ve Bakım</h2>
            <p className="mt-4 max-w-md font-ui leading-relaxed text-ink/75">Saye Plant özel toprağı, saksı taşları, bitki besini ve yaprak bakım seti.{SALES_OPEN ? ' Bitki almadan da sipariş verebilirsiniz.' : ' Çok yakında satışta.'}</p>
            <Link to="/toprak-ve-bakim" className="btn-primary mt-7">Kategoriyi gezin</Link>
          </div>
          <Link to="/toprak-ve-bakim" tabIndex={-1} aria-hidden="true" className="flex min-w-0 items-end justify-center px-3 pb-6 sm:pb-8 md:pr-10">
            {[[1, 0, 'w-[25%]'], [0, 2, 'z-10 -mx-[3%] w-[39%]'], [2, 0, 'w-[25%]'], [4, 0, '-ml-[4%] w-[25%]']].map(([n, o, c]) => <AccessoryArt key={n} item={accessories[n]} option={accessories[n].options[o]} className={`relative h-auto shrink-0 ${c}`} />)}
          </Link>
        </div>
        <ul className="no-scrollbar -mx-5 mt-7 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-6 lg:gap-4">
          {accessories.map((a) => (
            <li key={a.slug} className="w-[42%] shrink-0 snap-start sm:w-auto">
              <Link to="/toprak-ve-bakim" className="group block">
                <span className="flex aspect-[4/5] items-end justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-sand to-[#E6DECF] pb-4"><AccessoryArt item={a} option={a.options[0]} className="h-[78%] w-auto transition-transform duration-700 group-hover:-translate-y-1" /></span>
                <span className="mt-3 block font-serif text-xl leading-tight">{a.name}</span>
                <span className="mt-1 block font-ui text-sm text-ink/70">{[a.options[0].liters && `${a.options.map((o) => o.liters).join(', ')} litre`, SALES_OPEN && tl(a.options[0].price)].filter(Boolean).join(' · ')}</span>
              </Link>
            </li>
          ))}
        </ul>
        <LiterCalc className="mt-10" />
      </section>

      <section className="container-x grid gap-4 pb-4 md:grid-cols-3 lg:gap-6">
        <Link to="/bitkiler" className="group relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-2xl bg-moss p-6 text-cream">
          <img src={img('shade', 900, 700)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-1000 group-hover:scale-105" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
          <span className="relative font-ui text-xs font-medium uppercase tracking-[0.18em] text-brass-light">Bursa içi</span>
          <span className="relative mt-1 font-serif text-3xl leading-tight">Aynı gün teslimat</span>
          <span className="relative mt-1 font-ui text-sm text-cream/85">{SALES_OPEN ? `Hafta içi ${SAME_DAY_CUTOFF}’e kadar sipariş verin.` : 'Satışa açıldığımızda, kendi ekibimizle.'}</span>
        </Link>
        <Link to={featured[0] ? `/bitkiler/${featured[0].slug}?oda=1` : '/bitkiler'} className="group relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-2xl bg-[#E7ECE3] p-6">
          {featured[0] && <PlantArt product={featured[0]} potColor={potColors[3].hex} className="absolute -right-6 -top-4 h-[115%] w-auto transition-transform duration-700 group-hover:-translate-y-1" />}
          <span className="relative inline-flex w-max items-center gap-1.5 rounded-full bg-moss px-2.5 py-1 font-ui text-[11px] font-semibold tracking-wide text-cream">3B · AR</span>
          <span className="relative mt-2 max-w-[60%] font-serif text-3xl leading-tight text-ink">Odanızda görün</span>
          <span className="relative mt-1 max-w-[60%] font-ui text-sm text-ink/70">Gerçek boyuyla, telefon kameranızda.</span>
        </Link>
        <Link to="/hediye-karti" className="group relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-2xl bg-sand p-6 text-cream">
          <img src={img('gift', 900, 700)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
          <span className="relative font-ui text-xs font-medium uppercase tracking-[0.18em] text-brass-light">Hediye</span>
          <span className="relative mt-1 font-serif text-3xl leading-tight">Hediye kartı</span>
          <span className="relative mt-1 font-ui text-sm text-cream/85">Bitkisini o seçsin, notunu siz yazın.</span>
        </Link>
      </section>

      <Shelf title="Büyük bitkiler" to="/bitkiler?boyut=Büyük" list={products.filter((p) => p.size === 'Büyük')} />
      {sets[0] && (
        <section className="container-x py-12 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4"><h2 className="section-title">Köşenizi tamamlayın</h2><Link to="/setler" className="link-line">Tüm setler</Link></div>
          <div className="mt-7"><SetCard set={sets[0]} wide /></div>
        </section>
      )}
      <Shelf title="Bakımı kolay olanlar" to="/bitkiler?kategori=kolay" list={products.filter((p) => p.categories.includes('kolay') && p.size !== 'Büyük')} />

      <section className="bg-moss text-cream">
        <div className="grid md:grid-cols-2">
          <img src={img('shade', 1200, 1200)} alt="Duvara gölgesi düşen dracaena yaprakları" loading="lazy" className="h-80 w-full object-cover md:h-[640px]" />
          <Reveal className="flex flex-col justify-center px-5 py-16 sm:px-10 lg:px-20">
            <h2 className="h-display max-w-lg text-4xl sm:text-5xl lg:text-6xl">Saye, eski dilde <em className="text-brass-light">gölge</em> demek.</h2>
            <p className="mt-6 max-w-md font-ui leading-relaxed text-cream/80">Öğleden sonra duvara düşen bir yaprak gölgesi, bir odayı eve dönüştürür. Biz o gölgeyi evinize getiriyoruz.</p>
            <Link to="/hakkimizda" className="link-line mt-8 self-start">Hakkımızda</Link>
          </Reveal>
        </div>
      </section>

      <section id="nasil" className="container-x scroll-mt-44 py-16 lg:py-28">
        <h2 className="section-title max-w-xl">Sulamayı saksıya bırakın</h2>
        <div className="mt-10 grid gap-12 md:grid-cols-3 md:gap-6">
          {steps.map(([title, text, media], n) => (
            <Reveal key={title} delay={n * 120}>
              <div className="aspect-[10/11] overflow-hidden rounded-lg">{media}</div>
              <h3 className="mt-5 text-2xl sm:text-3xl">{n + 1}. {title}</h3>
              <p className="mt-1 font-ui text-[15px] text-ink/75">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="kutu" className="container-x scroll-mt-44 pb-16 lg:pb-28">
        <Reveal className="grid items-center gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            <h2 className="section-title">Kapınıza özenle gelir</h2>
            <p className="mt-4 max-w-sm font-ui leading-relaxed text-ink/75">Her bitki, saksısına yerleştirilmiş olarak kendi kutusunda dik yolculuk eder. Kutu elinize ulaştığında tek yapmanız gereken yeşil şeridi çekmek; gerisini bitkiniz halleder.</p>
          </div>
          <PackScene />
        </Reveal>
      </section>

      <section className="container-x pb-16 lg:pb-28">
        <Reveal className="grid items-center gap-8 overflow-hidden rounded-2xl bg-[#E7ECE3] px-6 pt-10 sm:px-10 md:grid-cols-[1.1fr_1fr] md:gap-12 md:py-0 md:pl-14">
          <div className="min-w-0 md:py-14">
            <p className="font-ui text-xs uppercase tracking-[0.2em] text-moss/70">Saksı Değişim Paketi</p>
            <h2 className="section-title mt-3">Büyüyünce büyütelim</h2>
            <p className="mt-4 max-w-md font-ui leading-relaxed text-ink/75">Bitkiniz saksısına sığmıyorsa bir boy büyük Saye saksısını taze toprağı, pomza taşı ve 12 aylık besiniyle birlikte kapınıza getiriyoruz. Boşalan saksınıza isterseniz yeni bir bitki de gönderiyoruz.</p>
            <Link to="/saksi-degisimi" className="btn-primary mt-7">Paketi inceleyin</Link>
          </div>
          <div className="flex min-w-0 items-end justify-center gap-1 pr-4 sm:gap-6 sm:pr-0" aria-hidden="true">
            <PlantArt product={{ id: 'm', slug: 'devetabani-ev', name: 'Deve Tabanı (Orta)', latin: 'Monstera deliciosa', size: 'Orta' }} potColor={potColors[3].hex} className="-mb-2 h-40 w-auto sm:h-64" />
            <svg viewBox="0 0 40 12" className="mb-16 w-8 shrink-0 text-moss/50 sm:mb-24 sm:w-12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M2 6h34M30 1l6 5-6 5" /></svg>
            <PlantArt product={{ id: 'm', slug: 'devetabani-ev', name: 'Deve Tabanı (Büyük)', latin: 'Monstera deliciosa', size: 'Büyük' }} potColor={potColors[3].hex} className="-mb-2 h-56 w-auto sm:h-96" />
          </div>
        </Reveal>
      </section>

      <section className="bg-sand">
        <Reveal className="container-x grid items-center gap-12 py-16 md:grid-cols-[1fr_1.4fr] lg:gap-20 lg:py-28">
          <div>
            <h2 className="section-title">Bitkinize yakışan bir duruş</h2>
            <p className="mt-4 max-w-sm font-ui leading-relaxed text-ink/75">Her bitkiyi ceviz, meşe ya da siyah ahşap standla tamamlayabilirsiniz. Saksı rengini de siz seçin.</p>
            <Link to="/bitkiler" className="btn-primary mt-7">Bitkinizi seçin</Link>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-6">
            {stands.map((s, n) => (
              <div key={s.id} className="text-center">
                <StandArt stand={s.hex} pot={potColors[[0, 3, 1][n]].hex} className="w-full" />
                <p className="mt-4 font-serif text-2xl">{s.name}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="container-x space-y-6 py-16 lg:py-24"><SeasonCard /><DoctorBanner /></section>

      <section className="container-x space-y-16 pb-16 lg:space-y-28 lg:pb-28">
        <Split photo="care" alt="Sulanan bir şeflera" title="Bitkiniz büyürken yanınızdayız" text="Yaprağı mı sarardı, yerini mi sevmedi? Her bitkinin bakım rehberi ve Bitki Doktoru elinizin altında. Takılırsanız fotoğrafını gönderin, birlikte bakalım." reverse>
          <div className="flex flex-wrap gap-3">
            <Link to="/bakim" className="btn-primary">Bakım Kütüphanesi</Link>
            <a href={wa('Merhaba, bitki bakımı hakkında bir sorum var.')} {...ext} className="btn-ghost">WhatsApp’tan sorun</a>
          </div>
        </Split>
        <Split photo="gift" alt="Beyaz çiçeğiyle barış çiçeği" title="Kalıcı bir hediye" text="Kesme çiçek birkaç gün yaşar, iyi bakılan bir bitki yıllarca. Kişisel notunuzu da ekleriz.">
          <div className="flex flex-wrap gap-3">
            <Link to="/bitkiler?kategori=hediye" className="btn-primary">Hediyelik bitkiler</Link>
            <Link to="/hediye-sihirbazi" className="btn-ghost">Hediye sihirbazı</Link>
          </div>
        </Split>
      </section>

      <section className="bg-sand">
        <div className="container-x grid gap-10 py-16 md:grid-cols-[1fr_1.6fr] lg:py-24">
          <div>
            <h2 className="section-title">Merak edilenler</h2>
            <Link to="/sss" className="link-line mt-6 inline-block">Tüm sorular</Link>
          </div>
          <Accordion items={homeFaqs} />
        </div>
      </section>
    </>
  )
}
