import { useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import { testimonials, faqs, img } from '../data/products.js'
import { useProducts } from '../products.jsx'
import { ChevronLeft, ChevronRight, ChevronDown, Chat, Truck, Shield, Drop, Leaf } from '../components/Icons.jsx'

const WHATSAPP = `https://wa.me/905399892929?text=${encodeURIComponent('Merhaba, bitki bakımı hakkında bir sorum var.')}`

function Split({ image, title, text, cta, to, href, reverse = false, tone = 'bg-sand', icon }) {
  const Btn = href ? 'a' : Link
  const linkProps = href ? { href, target: '_blank', rel: 'noopener noreferrer' } : { to }
  return (
    <section className={tone}>
      <div className={`container-x grid items-center gap-8 py-14 md:grid-cols-2 md:gap-14 lg:py-20 ${reverse ? 'md:[&>*:first-child]:order-2' : ''}`}>
        <img src={img(image, 1000, 760)} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" />
        <div className="text-center">
          <h2 className="h-display mx-auto max-w-sm text-4xl sm:text-5xl">{title}</h2>
          <p className="mx-auto mt-4 max-w-xs font-ui text-[15px] leading-relaxed text-ink/75">{text}</p>
          <Btn {...linkProps} className={icon ? 'btn-ghost mt-7' : 'btn-primary mt-7'}>{icon}{cta}</Btn>
        </div>
      </div>
    </section>
  )
}

function Reviews() {
  const [i, setI] = useState(0)
  const t = testimonials[i]
  const go = (d) => setI((i + d + testimonials.length) % testimonials.length)
  return (
    <section className="container-x grid items-center gap-8 py-14 md:grid-cols-2 lg:py-16">
      <h2 className="h-display text-4xl sm:text-5xl">2.400'den fazla<br />mutlu bitki ebeveyni</h2>
      <figure className="rounded-lg border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
        <blockquote className="min-h-[96px] text-center text-lg leading-relaxed">“{t.text}”</blockquote>
        <div className="mt-5 flex items-center justify-between">
          <button onClick={() => go(-1)} className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 hover:border-ink/40" aria-label="Önceki yorum"><ChevronLeft width={16} height={16} /></button>
          <figcaption className="font-ui text-sm text-ink/70">{t.name} · {t.city}</figcaption>
          <button onClick={() => go(1)} className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 hover:border-ink/40" aria-label="Sonraki yorum"><ChevronRight width={16} height={16} /></button>
        </div>
      </figure>
    </section>
  )
}

function HomeFaq() {
  const [open, setOpen] = useState(-1)
  return (
    <section className="container-x grid gap-8 py-14 md:grid-cols-[1fr_1.2fr] lg:py-20">
      <h2 className="h-display text-4xl sm:text-5xl">Sıkça Sorulan<br />Sorular</h2>
      <div className="space-y-3">
        {faqs.map((f, n) => (
          <div key={f.q} className="rounded-md border border-ink/10 bg-white">
            <button onClick={() => setOpen(open === n ? -1 : n)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left" aria-expanded={open === n}>
              <span>{f.q}</span>
              <ChevronDown width={18} height={18} className={`shrink-0 transition-transform ${open === n ? 'rotate-180' : ''}`} />
            </button>
            {open === n && <p className="px-5 pb-5 font-ui text-sm leading-relaxed text-ink/70">{f.a}</p>}
          </div>
        ))}
        <Link to="/sss" className="inline-block pt-2 font-ui text-sm text-moss underline-offset-4 hover:underline">Tüm soruları gör</Link>
      </div>
    </section>
  )
}

export default function Home() {
  const { products } = useProducts()
  const favorites = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 4)
  return (
    <>
      {/* Hero */}
      <section className="relative grid h-[78vh] max-h-[760px] min-h-[480px] place-items-center overflow-hidden">
        <img src={img('home-hero', 2000, 1200)} alt="Bitkilerle dolu aydınlık bir salon" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative px-4 text-center text-white">
          <h1 className="h-display text-5xl drop-shadow-sm sm:text-6xl lg:text-7xl">Bitkilerimiz<br />Kendini Sular</h1>
          <Link to="/bitkiler" className="btn-glass mt-8">Haydi Başlayalım</Link>
        </div>
      </section>

      <Reviews />

      {/* Güven şeridi */}
      <section className="border-y border-ink/10">
        <div className="container-x grid grid-cols-2 gap-6 py-7 font-ui text-sm md:grid-cols-4">
          {[[Drop, 'Kendi kendini sulayan saksı'], [Truck, 'Kapınıza özenli teslimat'], [Shield, '30 gün bitki garantisi'], [Leaf, 'Seradan özenle seçilmiş']].map(([I, t]) => (
            <p key={t} className="flex items-center justify-center gap-2.5 text-center text-ink/80"><I className="shrink-0 text-moss" /> {t}</p>
          ))}
        </div>
      </section>

      {/* Nasıl çalışır */}
      <section id="nasil" className="scroll-mt-28 bg-sand">
        <div className="container-x py-14 lg:py-20">
          <h2 className="section-title">İşte Böyle Çalışır</h2>
          <div className="mx-auto mt-6 h-px w-40 border-t border-dashed border-ink/30" />
          <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6">
            {[
              ['home-step-1', 'Bitkinizi ve saksı renginizi seçin'],
              ['home-step-2', 'Ayda bir kez su haznesini doldurun'],
              ['home-step-3', 'Bitkiniz tam ihtiyacı kadar suyu alır'],
            ].map(([key, text], n) => (
              <div key={key} className="text-center">
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-white text-lg shadow-sm">{n + 1}</span>
                <p className="mx-auto mt-3 max-w-[14rem] font-ui text-[15px] text-ink/80">{text}</p>
                <img src={img(key, 700, 760)} alt="" loading="lazy" className="mt-5 aspect-[7/8] w-full rounded-lg object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Boyutlar */}
      <section className="container-x py-14 lg:py-20">
        <h2 className="section-title">Size Uygun Boyutu Bulun</h2>
        <p className="mt-3 text-center font-ui text-[15px] text-ink/70">Bitkilerimiz her alana uyan farklı boyut ve saksılarda gelir</p>
        <div className="mt-10 grid gap-4 md:grid-cols-[1fr_1fr_1.15fr]">
          <div className="grid grid-cols-2 gap-4 md:col-span-2">
            {[['size-kucuk', 'Küçük', '/bitkiler?boyut=Küçük'], ['size-orta', 'Orta', '/bitkiler?boyut=Orta'], ['size-buyuk', 'Büyük', '/bitkiler?boyut=Büyük'], ['cat-hediye', 'Hediyelik', '/bitkiler?kategori=hediye']].map(([key, label, to]) => (
              <Link key={key} to={to} className="group text-center">
                <span className="block overflow-hidden rounded-lg"><img src={img(key, 600, 480)} alt="" loading="lazy" className="aspect-[5/4] w-full object-cover transition-transform duration-700 group-hover:scale-105" /></span>
                <span className="mt-2 block text-lg group-hover:text-moss">{label}</span>
              </Link>
            ))}
          </div>
          <Link to="/bitkiler" className="group flex flex-col text-center">
            <span className="block flex-1 overflow-hidden rounded-lg"><img src={img('size-hepsi', 700, 900)} alt="" loading="lazy" className="h-full min-h-[280px] w-full object-cover transition-transform duration-700 group-hover:scale-105" /></span>
            <span className="mt-2 block text-lg group-hover:text-moss">Tüm Bitkiler</span>
          </Link>
        </div>
      </section>

      {/* Çok sevilenler */}
      {favorites.length > 0 && (
        <section className="container-x pb-14 lg:pb-20">
          <h2 className="section-title">En Çok Sevilenler</h2>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {favorites.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          <div className="mt-10 text-center"><Link to="/bitkiler" className="btn-primary">Tüm bitkileri gör</Link></div>
        </section>
      )}

      <Split image="home-premium" title="Özenle Seçilmiş Kaliteli Bitkiler" text="Seramızdan yalnızca en sağlıklı bitkileri seçip özenle paketleyerek kapınıza gönderiyoruz." cta="Haydi Başlayalım" to="/bitkiler" />
      <Split tone="bg-cream" reverse image="home-expert" title="Bitki Uzmanlarına Her Zaman Ulaşın" text="Bakımı kolaylaştırmak için buradayız. Bitkinizle ilgili her sorunuzda bize yazın." cta="Bize yazın" href={WHATSAPP} icon={<Chat width={18} height={18} />} />
      <Split image="gift" title="Uzun Ömürlü Bir Hediye" text="Sevdiklerinize doğayı paylaşmanın anlamlı bir yolu. Kişisel notunuzla, özel kutusunda." cta="Hediyelik bitkiler" to="/bitkiler?kategori=hediye" />

      <HomeFaq />
    </>
  )
}
