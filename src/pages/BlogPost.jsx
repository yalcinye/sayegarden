import { Fragment } from 'react'
import { Link, useParams } from 'react-router-dom'
import { RichText } from '../components/Accordion.jsx'
import { FillScene, DrinkScene } from '../components/PotStory.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { useProducts } from '../products.jsx'
import { postBySlug, posts, postDate } from '../data/posts.js'
import { img } from '../data/products.js'
import { priceText } from '../components/Soon.jsx'
import { wa, ext } from '../lib/whatsapp.js'
import { Instagram } from '../components/Icons.jsx'
import { INSTAGRAM, instagramUrl } from '../lib/instagram.js'
import useTitle, { useDescription } from '../lib/useTitle.js'
import NotFound from './NotFound.jsx'

const ART = { fill: FillScene, drink: DrinkScene }
const slugify = (s) => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// **kalın** ve [bağlantı](/adres) yazımını işler.
function Rich({ text }) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i} className="font-semibold text-ink">{part}</strong> : <Fragment key={i}><RichText text={part} /></Fragment>))
}

// Yazı içinde bir bitkinin kartı: fotoğraf, ad, fiyat, kısa bilgiler.
function PlantPick({ product: p, facts = [] }) {
  return (
    <Link to={`/bitkiler/${p.slug}`} className="group flex gap-4 rounded-2xl border border-ink/10 bg-cream p-3 transition-colors hover:border-moss/40 sm:gap-5 sm:p-4">
      <img src={p.image} alt="" loading="lazy" className="h-28 w-24 shrink-0 rounded-xl object-cover sm:h-32 sm:w-28" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-serif text-xl leading-tight text-ink group-hover:text-moss-light">{p.name}</span>
        <span className="mt-0.5 text-[15px] font-semibold text-ink">{priceText(p.price)}</span>
        <span className="mt-2 space-y-0.5 text-sm leading-snug text-ink/65">{facts.map(([k, v]) => <span key={k} className="block"><span className="text-ink/45">{k}:</span> {v}</span>)}</span>
        <span className="mt-auto pt-2 text-sm font-medium text-moss">Bitkiyi inceleyin →</span>
      </span>
    </Link>
  )
}

function Block({ b, products }) {
  if (b.h3) return <h3 className="pt-4 font-serif text-2xl leading-tight text-ink sm:text-[28px]">{b.h3}</h3>
  if (b.product) {
    const p = products.find((x) => x.slug === b.product)
    return p ? <PlantPick product={p} facts={b.facts} /> : null
  }
  if (b.h) return <h2 id={slugify(b.h)} className="scroll-mt-48 pt-6 font-serif text-3xl leading-tight text-ink sm:text-4xl">{b.h}</h2>
  if (b.p) return <p><Rich text={b.p} /></p>
  if (b.ul) return <ul className="space-y-3">{b.ul.map((t, i) => <li key={i} className="relative pl-6 before:absolute before:left-0 before:top-[0.7em] before:h-2 before:w-2 before:rounded-full before:bg-moss/70"><Rich text={t} /></li>)}</ul>
  if (b.ol) return (
    <ol className="space-y-4">
      {b.ol.map((t, i) => (
        <li key={i} className="flex gap-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-moss font-ui text-sm font-semibold text-cream">{i + 1}</span><span className="pt-1"><Rich text={t} /></span></li>
      ))}
    </ol>
  )
  if (b.tip) return (
    <aside className="rounded-2xl border border-moss/15 bg-mint/50 p-5 sm:p-6">
      {b.title && <p className="font-ui text-xs font-semibold uppercase tracking-[0.16em] text-moss">{b.title}</p>}
      <p className="mt-1.5 text-ink/85"><Rich text={b.tip} /></p>
    </aside>
  )
  if (b.art) {
    const A = ART[b.art]
    return (
      <figure className="py-2">
        <div className="mx-auto aspect-[10/11] max-w-[460px] overflow-hidden rounded-2xl"><A /></div>
        {b.caption && <figcaption className="mx-auto mt-3 max-w-[460px] text-center text-sm text-ink/60">{b.caption}</figcaption>}
      </figure>
    )
  }
  if (b.qa) return (
    <div className="divide-y divide-ink/10 rounded-2xl border border-ink/10">
      {b.qa.map(([q, a]) => (
        <details key={q} className="group px-5 py-4 sm:px-6 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink">
            {q}<span className="text-xl leading-none text-moss transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="mt-2 text-ink/75"><Rich text={a} /></p>
        </details>
      ))}
    </div>
  )
  return null
}

export default function BlogPost() {
  const { slug } = useParams()
  const post = postBySlug(slug)
  useTitle(post?.title)
  useDescription(post?.description)
  const { products } = useProducts()
  if (!post) return <NotFound />

  const heads = post.body.filter((b) => b.h)
  const shop = post.body.find((b) => b.shop)
  const pool = shop?.cat ? products.filter((p) => p.categories.includes(shop.cat)) : products
  const picks = [...pool.filter((p) => p.badge), ...pool.filter((p) => !p.badge)].slice(0, 4)
  const others = posts.filter((p) => p.slug !== post.slug).slice(0, 3)
  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.description,
    datePublished: post.date, image: img(post.cover, 1200, 800), inLanguage: 'tr',
    author: { '@type': 'Organization', name: 'Saye Plant' }, publisher: { '@type': 'Organization', name: 'Saye Plant' },
  }

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <header className="container-x pt-8 lg:pt-12">
        <nav aria-label="Konum" className="font-ui text-sm text-ink/55">
          <Link to="/" className="hover:text-ink">Ana sayfa</Link> / <Link to="/blog" className="hover:text-ink">Blog</Link>
        </nav>
        <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <span className="inline-block rounded-full bg-mint px-3 py-1 font-ui text-xs font-medium text-moss">{post.tag}</span>
            <h1 className="h-display mt-4 text-4xl sm:text-5xl lg:text-6xl">{post.title}</h1>
            <p className="mt-5 max-w-xl font-ui text-lg leading-relaxed text-ink/75">{post.description}</p>
            <p className="mt-5 font-ui text-sm text-ink/55">Saye Plant · {postDate(post.date)} · {post.minutes} dk okuma</p>
          </div>
          <img src={img(post.cover, 1000, 760)} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover" />
        </div>
      </header>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16 lg:py-16">
        <nav aria-label="İçindekiler" className="hidden lg:block">
          <div className="sticky top-48">
            <p className="font-ui text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">İçindekiler</p>
            <ol className="mt-4 space-y-2.5 border-l border-ink/15 font-ui text-sm">
              {heads.map((b) => <li key={b.h}><a href={`#${slugify(b.h)}`} className="-ml-px block border-l border-transparent pl-4 text-ink/65 hover:border-moss hover:text-ink">{b.h}</a></li>)}
            </ol>
          </div>
        </nav>
        <div className="max-w-[680px] space-y-5 font-ui text-[17px] leading-[1.75] text-ink/80">
          {post.body.map((b, i) => <Block key={i} b={b} products={products} />)}
          <div className="!mt-10 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-8">
            <p className="w-full text-ink/70">Sorunuz mu var? Bitki seçimi ve bakımı için bize her zaman yazabilirsiniz.</p>
            <a href={wa('Merhaba, kendi kendini sulayan saksı hakkında bir sorum var.')} {...ext} className="btn-ghost">WhatsApp’tan sorun</a>
            <Link to="/bitkiler" className="btn-primary">Bitkilere göz atın</Link>
          </div>
          <a href={instagramUrl} {...ext} className="group !mt-8 flex items-center gap-4 rounded-2xl border border-moss/15 bg-mint/50 p-5 transition-colors hover:border-moss/40 sm:p-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-moss text-cream"><Instagram width={24} height={24} /></span>
            <span className="min-w-0 leading-snug">
              <span className="block font-serif text-2xl text-ink group-hover:text-moss-light">Bizi Instagram’da takip edin</span>
              <span className="mt-1 block text-[15px] text-ink/70">@{INSTAGRAM}</span>
            </span>
            <span aria-hidden="true" className="ml-auto text-xl text-moss transition-transform group-hover:translate-x-1">→</span>
          </a>
        </div>
      </div>

      {shop && picks.length > 0 && (
        <section className="bg-sand/60">
          <div className="container-x py-14 lg:py-20">
            <div className="flex items-end justify-between gap-4">
              <h2 className="section-title max-w-xl">{shop.shop}</h2>
              <Link to={shop.cat ? `/bitkiler?kategori=${shop.cat}` : '/bitkiler'} className="hidden shrink-0 border-b border-ink pb-0.5 font-ui text-sm sm:block">Tüm bitkiler</Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">{picks.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="container-x py-14">
          <h2 className="section-title">Diğer yazılar</h2>
          <ul className="mt-8 grid gap-8 sm:grid-cols-3">
            {others.map((p) => <li key={p.slug}><Link to={`/blog/${p.slug}`} className="font-serif text-2xl hover:text-moss-light">{p.title}</Link></li>)}
          </ul>
        </section>
      )}
    </article>
  )
}
