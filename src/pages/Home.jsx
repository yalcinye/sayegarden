import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import Accordion from '../components/Accordion.jsx'
import Reveal from '../components/Reveal.jsx'
import { FillScene, DrinkScene } from '../components/PotStory.jsx'
import { PackScene } from '../components/BoxStory.jsx'
import StandArt from '../components/StandArt.jsx'
import PlantArt from '../components/PlantArt.jsx'
import { img, stands, potColors } from '../data/products.js'
import { homeFaqs } from '../data/faqs.js'
import { useProducts } from '../products.jsx'
import { wa, ext } from '../lib/whatsapp.js'
import useTitle from '../lib/useTitle.js'
import { Truck, Shield, Drop, Leaf } from '../components/Icons.jsx'

// Ana sayfada öne çıkan ürünler. Yayından kalkan olursa yerini sıradaki ürün alır.
const FEATURED = ['deve-tabani-buyuk', 'keman-yaprakli-kaucuk-2-li-buyuk', 'starlice-2-li-buyuk', 'seflera-orta']

const steps = [
  ['Hazneyi doldurun', 'Ayda bir dolum çoğu zaman yeter.', <FillScene />],
  ['Bitkiniz suyunu çeksin', 'Ne fazla ne eksik, ihtiyacı kadar.', <DrinkScene />],
  ['Siz keyfini çıkarın', 'Her gün sulamayı düşünmenize gerek kalmaz.', <img src={img('home-hero', 700, 770)} alt="" loading="lazy" className="h-full w-full object-cover" />],
]

const tiles = [
  ['size-buyuk', 'Büyük boy', '/bitkiler?boyut=Büyük'],
  ['size-orta', 'Orta boy', '/bitkiler?boyut=Orta'],
  ['pet', 'Evcil hayvan dostu', '/bitkiler?kategori=evcil-dostu'],
  ['gift', 'Hediyelik', '/bitkiler?kategori=hediye'],
]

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
  const featured = [...FEATURED.map((s) => products.find((p) => p.slug === s)).filter(Boolean), ...products.filter((p) => !FEATURED.includes(p.slug))].slice(0, 4)
  return (
    <>
      <section className="relative flex h-[calc(100svh-7rem)] max-h-[860px] min-h-[540px] items-end overflow-hidden bg-moss">
        <img src={img('shade-room', 2200, 1300)} alt="Güneşli bir salonda, gölgesi duvara düşen yucca" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/5 md:from-black/75 md:via-black/30" />
        <div className="container-x relative w-full animate-[fade_0.9s_ease] pb-24 text-cream lg:pb-20">
          <h1 className="h-display max-w-3xl text-[3.25rem] sm:text-7xl lg:text-[5.5rem]">Evinize düşen<br />en güzel gölge</h1>
          <p className="mt-5 max-w-md font-ui leading-relaxed text-cream/90">Özenle seçilmiş salon bitkileri, kendi kendini sulayan saksılarda.</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Link to="/bitkiler" className="btn-light">Koleksiyonu keşfedin</Link>
            <a href="#nasil" className="link-line">Nasıl çalışır?</a>
          </div>
        </div>
      </section>

      <section className="border-b border-ink/10">
        <div className="container-x grid grid-cols-2 gap-x-4 gap-y-5 py-7 font-ui text-[13px] sm:text-sm md:grid-cols-4">
          {[[Drop, 'Kendi kendini sulayan saksı'], [Leaf, 'Özenle seçilen bitkiler'], [Truck, 'Özel kutusunda teslimat'], [Shield, '30 gün bitki garantisi']].map(([I, t]) => (
            <p key={t} className="flex items-center gap-2.5 text-ink/80 md:justify-center"><I className="shrink-0 text-brass-dark" strokeWidth={1.4} /> {t}</p>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container-x py-16 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="section-title">Koleksiyondan seçtiklerimiz</h2>
            <Link to="/bitkiler" className="link-line">Tüm bitkiler</Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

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

      <section id="nasil" className="container-x scroll-mt-16 py-16 lg:py-28">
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

      <section id="kutu" className="container-x scroll-mt-16 pb-16 lg:pb-28">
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
            <p className="mt-4 max-w-md font-ui leading-relaxed text-ink/75">Bitkiniz saksısına sığmıyorsa bir boy büyük Saye saksısını; taze toprağı, pomzayı ve 12 aylık besiniyle kapınıza getiriyoruz. Boşalan saksınıza isterseniz yeni bir bitki de gönderiyoruz.</p>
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

      <section className="container-x py-16 lg:py-28">
        <h2 className="section-title">Mekânınıza göre seçin</h2>
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {tiles.map(([key, label, to]) => (
            <Link key={key} to={to} className="group relative block overflow-hidden rounded-lg bg-moss">
              <img src={img(key, 640, 840)} alt="" loading="lazy" className="aspect-[3/4] w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <span className="absolute inset-x-4 bottom-4 font-serif text-2xl leading-tight text-cream sm:inset-x-5 sm:bottom-5 sm:text-3xl">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-x space-y-16 pb-16 lg:space-y-28 lg:pb-28">
        <Split photo="care" alt="Sulanan bir şeflera" title="Bitkinizle baş başa kalmazsınız" text="Yaprağı mı sarardı, yerini mi sevmedi? Her bitkinin bakım rehberi kütüphanemizde. Takılırsanız fotoğrafını gönderin, birlikte bakalım." reverse>
          <div className="flex flex-wrap gap-3">
            <Link to="/bakim" className="btn-primary">Bakım Kütüphanesi</Link>
            <a href={wa('Merhaba, bitki bakımı hakkında bir sorum var.')} {...ext} className="btn-ghost">WhatsApp’tan sorun</a>
          </div>
        </Split>
        <Split photo="gift" alt="Beyaz çiçeğiyle barış çiçeği" title="Kalıcı bir hediye" text="Kesme çiçek birkaç gün yaşar, iyi bakılan bir bitki yıllarca. Kişisel notunuzu da ekleriz.">
          <div className="flex flex-wrap gap-3">
            <Link to="/bitkiler?kategori=hediye" className="btn-primary">Hediyelik bitkiler</Link>
            <Link to="/hediye-karti" className="btn-ghost">Hediye kartı</Link>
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
