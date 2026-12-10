import { Link } from 'react-router-dom'
import { posts, postDate } from '../data/posts.js'
import { img } from '../data/products.js'
import useTitle, { useDescription } from '../lib/useTitle.js'

export default function Blog() {
  useTitle('Blog')
  useDescription('Salon bitkileri, bakım ve kendi kendini sulayan saksılar üzerine Saye Plant yazıları.')
  const [first, ...rest] = posts
  return (
    <section className="container-x py-10 lg:py-16">
      <div className="max-w-2xl">
        <p className="font-ui text-xs font-medium uppercase tracking-[0.2em] text-brass">Saye Plant</p>
        <h1 className="h-display mt-2 text-5xl sm:text-6xl">Blog</h1>
        <p className="mt-4 font-ui leading-relaxed text-ink/75">Bitkiler, bakım ve saksılarımız üzerine; deneyimle yazılmış, sade ve işe yarar yazılar.</p>
      </div>

      {first && (
        <Link to={`/blog/${first.slug}`} className="group mt-10 grid overflow-hidden rounded-2xl bg-sand md:grid-cols-2">
          <span className="block overflow-hidden"><img src={img(first.cover, 900, 700)} alt="" className="aspect-[4/3] h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]" /></span>
          <span className="flex flex-col justify-center p-6 sm:p-10">
            <span className="w-fit rounded-full bg-cream px-3 py-1 font-ui text-xs font-medium text-moss">{first.tag}</span>
            <span className="mt-4 block font-serif text-3xl leading-tight group-hover:text-moss-light sm:text-4xl">{first.title}</span>
            <span className="mt-3 block font-ui leading-relaxed text-ink/70">{first.description}</span>
            <span className="mt-5 block font-ui text-sm text-ink/55">{postDate(first.date)} · {first.minutes} dk okuma</span>
            <span className="btn-primary mt-6 w-fit">Yazıyı okuyun</span>
          </span>
        </Link>
      )}

      {rest.length > 0 && (
        <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <li key={p.slug}>
              <Link to={`/blog/${p.slug}`} className="group block">
                <span className="block overflow-hidden rounded-2xl bg-sand"><img src={img(p.cover, 700, 500)} alt="" loading="lazy" className="aspect-[7/5] w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]" /></span>
                <span className="mt-4 block font-ui text-xs font-medium text-moss">{p.tag}</span>
                <span className="mt-1 block font-serif text-2xl leading-tight group-hover:text-moss-light">{p.title}</span>
                <span className="mt-2 line-clamp-2 block font-ui text-sm leading-relaxed text-ink/70">{p.description}</span>
                <span className="mt-3 block font-ui text-xs text-ink/55">{postDate(p.date)} · {p.minutes} dk okuma</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
