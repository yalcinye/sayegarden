import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import Accordion from '../components/Accordion.jsx'
import Reveal from '../components/Reveal.jsx'
import PotArt from '../components/PotArt.jsx'
import { testimonials, img } from '../data/products.js'
import { homeFaqs } from '../data/faqs.js'
import { useProducts } from '../products.jsx'
import { ChevronLeft, ChevronRight, Chat, Truck, Shield, Drop, Leaf } from '../components/Icons.jsx'

const wa = (text) => `https://wa.me/905399892929?text=${encodeURIComponent(text)}`
const ext = { target: '_blank', rel: 'noopener noreferrer' }

const Photo = ({ name }) => <img src={img(name, 1000, 760)} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" />

function Split({ media, title, text, children, reverse = false, tone = 'bg-sand' }) {
  return (
    <section className={tone}>
      <Reveal className={`container-x grid items-center gap-8 py-10 md:grid-cols-2 md:gap-12 lg:py-12 ${reverse ? 'md:[&>*:first-child]:order-2' : ''}`}>
        {media}
        <div className="text-center">
          <h2 className="h-display mx-auto max-w-sm text-3xl sm:text-4xl lg:text-[2.75rem]">{title}</h2>
          <p className="mx-auto mt-4 max-w-xs font-ui text-[15px] leading-relaxed text-ink/80">{text}</p>
          <div className="mt-6">{children}</div>
        </div>
      </Reveal>
    </section>
  )
}

function Reviews() {
  const [i, setI] = useState(0)
  const t = testimonials[i]
  const go = (d) => setI((i + d + testimonials.length) % testimonials.length)
  const arrow = 'grid h-9 w-9 place-items-center rounded-full border border-ink/10 shadow-sm transition-colors hover:border-ink/40'
  return (
    <section className="container-x grid items-center gap-8 py-12 md:grid-cols-2 lg:py-14">
      <h2 className="h-display text-4xl sm:text-5xl">2.400'den fazla<br />mutlu bitki ebeveyni</h2>
      <figure className="rounded-lg border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
        <blockquote key={i} className="min-h-[96px] animate-[fade_0.5s_ease] text-center font-ui leading-relaxed">“{t.text}”</blockquote>
        <div className="mt-5 flex items-center justify-between">
          <button onClick={() => go(-1)} className={arrow} aria-label="Önceki yorum"><ChevronLeft width={16} height={16} /></button>
          <figcaption className="font-ui text-sm text-ink/70">{t.name} · {t.city}</figcaption>
          <button onClick={() => go(1)} className={arrow} aria-label="Sonraki yorum"><ChevronRight width={16} height={16} /></button>
        </div>
      </figure>
    </section>
  )
}

// Her kart bir kategoriye gider; içinde ürün olmayan kategori gösterilmez.
function Selections({ products }) {
  const sets = [
    ['kolay', 'size-orta', 'Bakımı Kolay Seçki', 'Bitkilerle yeni tanışanlara'],
    ['evcil-dostu', 'home-premium', 'Evcil Dostu Seçki', 'Kedili ve köpekli evlere'],
    ['az-isik', 'size-hepsi', 'Az Işık Seçkisi', 'Loş odalara ve ofislere'],
  ].filter(([id]) => products.some((p) => p.categories.includes(id)))
  if (!sets.length) return null
  return (
    <section className="bg-sand">
      <Reveal className="container-x py-14 lg:py-20">
        <h2 className="section-title">Her Mekâna Uygun Bitki Seçkileri</h2>
        <p className="mt-3 text-center font-ui text-[15px] text-ink/75">Evinize ve yaşamınıza uyan bitkileri bir araya getirdik</p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {sets.map(([id, photo, title, text]) => (
            <Link key={id} to={`/bitkiler?kategori=${id}`} className="group block overflow-hidden rounded-lg bg-white">
              <span className="block overflow-hidden"><img src={img(photo, 700, 560)} alt="" loading="lazy" className="aspect-[5/4] w-full object-cover transition-transform duration-700 group-hover:scale-105" /></span>
              <span className="block p-5 text-center">
                <span className="block text-xl">{title}</span>
                <span className="mt-1 block font-ui text-sm text-ink/70">{text}</span>
                <span className="mt-3 inline-block font-semibold text-moss underline-offset-4 group-hover:underline">Seçkiyi gör</span>
              </span>
            </Link>
          ))}
        </div>
      </Reveal>
    </section>
  )
}

const gallery = ['size-hepsi', 'gallery-1', 'gallery-2', 'home-trail', 'gallery-3', 'home-long-life', 'size-buyuk']

function Community() {
  const ref = useRef(null)
  const [at, setAt] = useState(0)
  const last = gallery.length - 1
  const room = () => ref.current.scrollWidth - ref.current.clientWidth
  const onScroll = () => setAt(room() > 0 ? Math.round((ref.current.scrollLeft / room()) * last) : 0)
  const go = (n) => ref.current.scrollTo({ left: (n / last) * room(), behavior: 'smooth' })
  return (
    <section className="py-14 lg:py-16">
      <Reveal>
        <h2 className="section-title px-4">Topluluğumuza Katılın</h2>
        <p className="mt-3 px-4 text-center font-ui text-[15px] text-ink/75">
          Yeşil köşeniz için ilham alın, <a href={wa('Merhaba, bitkimin fotoğrafını paylaşmak istiyorum.')} {...ext} className="text-moss underline underline-offset-4">bitkinizin fotoğrafını bizimle paylaşın</a>
        </p>
        <div ref={ref} onScroll={onScroll} className="no-scrollbar mt-8 flex gap-3 overflow-x-auto px-4">
          {gallery.map((k) => <img key={k} src={img(k, 600, 600)} alt="" loading="lazy" className="aspect-square w-[68vw] shrink-0 rounded-lg object-cover sm:w-[38vw] lg:w-[23vw]" />)}
        </div>
        <div className="mt-4 flex justify-center">
          {gallery.map((k, n) => (
            <button key={k} onClick={() => go(n)} aria-label={`Fotoğraf ${n + 1}`} aria-current={at === n} className="p-1.5"><span className={`block h-2 w-2 rounded-full transition-colors ${at === n ? 'bg-ink' : 'bg-ink/25'}`} /></button>
          ))}
        </div>
      </Reveal>
    </section>
  )
}

const steps = [
  ['Su haznesini ayda bir kez doldurun', <PotArt fill />],
  ['Bitkiniz tam ihtiyacı kadar suyu alır', <PotArt />],
  ['Siz de yemyeşil evinizin tadını çıkarın', <img src={img('home-hero', 700, 770)} alt="" loading="lazy" className="h-full w-full object-cover" />],
]

const sizes = [
  ['size-kucuk', 'Küçük', '/bitkiler?boyut=Küçük'],
  ['size-orta', 'Orta', '/bitkiler?boyut=Orta'],
  ['size-buyuk', 'Büyük', '/bitkiler?boyut=Büyük'],
  ['gift', 'Hediyelik', '/bitkiler?kategori=hediye'],
]

const promises = [
  ['home-long-life', 'Daha Uzun Ömürlü Bitkiler', 'Dengeli sulama, fazla ya da az su verme derdini azaltır; bitkinizin sağlıklı kalmasına yardımcı olur.'],
  ['home-expert', 'Kapınıza Güvenle Teslim', 'Bitkiniz darbeye dayanıklı özel kutusunda yola çıkar.'],
  ['home-guarantee', 'Bitki Garantisi', 'İlk 30 gün içinde bitkiniz solarsa ücretsiz yenisini gönderiyoruz.'],
  ['size-orta', 'Zamansız Tasarım', 'Sade saksılarımız dört farklı rengiyle her köşeye yakışır.'],
]

export default function Home() {
  const { products } = useProducts()
  const favorites = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 4)
  return (
    <>
      <section className="relative grid h-[78vh] max-h-[760px] min-h-[480px] place-items-center overflow-hidden">
        <img src={img('home-hero', 2000, 1200)} alt="Bitkilerle dolu aydınlık bir salon" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative animate-[fade_0.9s_ease] px-4 text-center text-white">
          <h1 className="h-display text-5xl !font-medium !leading-tight drop-shadow-sm sm:text-6xl lg:text-7xl">Bitkilerimiz<br />Kendini Sular</h1>
          <Link to="/bitkiler" className="btn-glass mt-8">Haydi Başlayalım</Link>
        </div>
      </section>

      <Reviews />

      {/* Güven şeridi */}
      <section className="border-t border-ink/10">
        <div className="container-x grid grid-cols-2 gap-6 py-7 font-ui text-sm md:grid-cols-4">
          {[[Drop, 'Kendi kendini sulayan saksı'], [Truck, 'Kapınıza özenli teslimat'], [Shield, '30 gün bitki garantisi'], [Leaf, 'Seradan özenle seçilmiş']].map(([I, t]) => (
            <p key={t} className="flex items-center justify-center gap-2.5 text-center text-ink/80"><I className="shrink-0 text-moss" /> {t}</p>
          ))}
        </div>
      </section>

      {/* Nasıl çalışır */}
      <section id="nasil" className="scroll-mt-16 bg-sand">
        <div className="container-x py-14 lg:py-20">
          <h2 className="section-title">İşte Böyle Çalışır</h2>
          <div className="mx-auto mt-6 w-64 border-t border-dashed border-ink/30" />
          <div className="mt-8 grid gap-10 md:grid-cols-3 md:gap-5">
            {steps.map(([text, media], n) => (
              <Reveal key={text} delay={n * 120} className="text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white text-2xl">{n + 1}</span>
                <p className="mx-auto mt-3 max-w-[14rem] font-ui text-[15px] md:min-h-[3rem]">{text}</p>
                <div className="mt-5 aspect-[10/11] overflow-hidden rounded-lg">{media}</div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Boyutlar */}
      <section className="container-x py-14 lg:py-20">
        <Reveal>
          <h2 className="section-title">Size Uygun Boyutu Bulun</h2>
          <p className="mt-3 text-center font-ui text-[15px] text-ink/75">Bitkilerimiz her alana uyan farklı boyut ve saksı renkleriyle gelir</p>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="grid grid-cols-2 gap-4">
              {sizes.map(([key, label, to]) => (
                <Link key={key} to={to} className="group text-center">
                  <span className="block overflow-hidden rounded-lg"><img src={img(key, 600, 600)} alt="" loading="lazy" className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-105" /></span>
                  <span className="mt-2 block text-lg group-hover:text-moss">{label}</span>
                </Link>
              ))}
            </div>
            <Link to="/bitkiler" className="group flex flex-col text-center">
              <span className="relative block min-h-[280px] flex-1 overflow-hidden rounded-lg"><img src={img('size-hepsi', 1000, 1100)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /></span>
              <span className="mt-2 block text-lg group-hover:text-moss">Tüm Bitkiler</span>
            </Link>
          </div>
        </Reveal>
      </section>

      <Selections products={products} />

      {/* Çok sevilenler */}
      {favorites.length > 0 && (
        <section className="container-x py-14 lg:py-20">
          <Reveal>
            <h2 className="section-title">En Çok Sevilenler</h2>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {favorites.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
            <div className="mt-10 text-center"><Link to="/bitkiler" className="btn-primary">Tüm bitkileri gör</Link></div>
          </Reveal>
        </section>
      )}

      <Split media={<Photo name="home-premium" />} title="Özenle Seçilmiş Kaliteli Bitkiler" text="Seramızdan yalnızca en sağlıklı bitkileri seçip özenle paketleyerek kapınıza gönderiyoruz.">
        <Link to="/bitkiler" className="btn-primary">Haydi Başlayalım</Link>
      </Split>

      <section className="container-x grid gap-x-5 gap-y-10 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:py-20">
        {promises.map(([key, title, text], n) => (
          <Reveal key={key} delay={n * 90} className="text-center">
            <img src={img(key, 600, 600)} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover sm:aspect-square" />
            <h2 className="mt-5 text-2xl leading-tight">{title}</h2>
            <p className="mx-auto mt-2 max-w-[17rem] font-ui text-sm leading-relaxed text-ink/75">{text}</p>
          </Reveal>
        ))}
      </section>

      <Split
        tone="border-t border-ink/10 bg-cream"
        reverse
        media={(
          <div className="relative">
            <Photo name="home-trail" />
            <div className="absolute bottom-4 right-4 w-52 space-y-2 font-ui text-[13px] leading-snug sm:w-60" aria-hidden="true">
              <p className="mr-8 rounded-2xl rounded-bl-sm bg-white p-3 shadow-md">Bitkimin bir yaprağı sarardı.</p>
              <p className="ml-8 rounded-2xl rounded-br-sm bg-mint p-3 shadow-md">Daha aydınlık bir yere alabilir misiniz?</p>
            </div>
          </div>
        )}
        title="Bitki Uzmanlarına Her Zaman Ulaşın"
        text="Bakımı kolaylaştırmak için buradayız. Bitkinizle ilgili her sorunuzda bize yazın."
      >
        <a href={wa('Merhaba, bitki bakımı hakkında bir sorum var.')} {...ext} className="btn-ghost"><Chat width={18} height={18} />Bize yazın</a>
      </Split>

      <Split media={<Photo name="gift" />} title="Uzun Ömürlü Bir Hediye" text="Sevdiklerinizle doğayı paylaşmanın anlamlı bir yolu. Üstelik kişisel notunuzla.">
        <Link to="/bitkiler?kategori=hediye" className="btn-primary">Hediyelik bitkiler</Link>
      </Split>

      <Community />

      <section className="bg-sand">
        <div className="container-x grid gap-8 py-12 md:grid-cols-2 lg:py-16">
          <h2 className="h-display text-4xl sm:text-5xl">Sıkça Sorulan<br />Sorular</h2>
          <div>
            <Accordion items={homeFaqs} />
            <Link to="/sss" className="mt-5 inline-block font-ui text-sm text-moss underline-offset-4 hover:underline">Tüm soruları gör</Link>
          </div>
        </div>
      </section>

      {/* Telefonda altta sabit duran buton */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-ink/10 bg-cream p-3 md:hidden">
        <Link to="/bitkiler" className="btn-primary w-full">Haydi Başlayalım</Link>
      </div>
    </>
  )
}
