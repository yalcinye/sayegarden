import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from '../components/Icons.jsx'
import { useProducts } from '../products.jsx'
import { toPlants, plain } from '../lib/plants.js'
import { wa, ext } from '../lib/whatsapp.js'
import useTitle, { useDescription } from '../lib/useTitle.js'
import SeasonCard from '../components/SeasonCard.jsx'
import FirstDayBanner from '../components/FirstDayBanner.jsx'
import DoctorBanner from '../components/DoctorBanner.jsx'
import { BAMBOO, bambooPhoto } from '../data/bamboo.js'

export default function CareLibrary() {
  useTitle('Bakım Kütüphanesi')
  useDescription('Salon bitkilerinin bakım rehberleri: sulama, ışık, sıcaklık, büyüme ve sık görülen sorunlar. Bitkinizi bulun, adım adım okuyun.')
  const { products, loading, failed, reload } = useProducts()
  const [query, setQuery] = useState('')
  const q = plain(query.trim())
  const plants = toPlants(products).filter((p) => plain([p.name, p.latin, ...(p.guide?.names ?? [])].join(' ')).includes(q))
  const bamboo = plain(BAMBOO.keys).includes(q)

  return (
    <section className="container-x py-10 lg:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="h-display text-5xl sm:text-6xl">Bakım Kütüphanesi</h1>
        <p className="mt-4 font-ui leading-relaxed text-ink/75">Işığı, suyu, sevdiği köşe. Bitkinizi bulun, ona nasıl bakacağınızı adım adım okuyun.</p>
        <label className="mx-auto mt-8 flex max-w-md items-center gap-3 border-b border-ink/30 pb-2 focus-within:border-moss">
          <Search width={18} height={18} strokeWidth={1.5} className="text-ink/60" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Bitkinizin adını yazın" aria-label="Bakım kütüphanesinde ara" className="w-full bg-transparent font-ui text-base focus:outline-none" />
        </label>
      </div>
      {!q && <FirstDayBanner className="mt-10" />}

      {loading ? (
        <p className="py-20 text-center font-ui text-ink/50">Rehberler yükleniyor…</p>
      ) : failed && products.length === 0 ? (
        <div className="py-20 text-center"><p className="font-serif text-2xl">Rehberleri şu an yükleyemedik.</p><button onClick={reload} className="btn-primary mt-6">Tekrar dene</button></div>
      ) : plants.length === 0 && !bamboo ? (
        <div className="py-20 text-center">
          <p className="font-serif text-2xl text-ink/70">Bu bitki kütüphanemizde henüz yok.</p>
          <a href={wa('Merhaba, bitki bakımı hakkında bir sorum var.')} {...ext} className="btn-ghost mt-6">WhatsApp’tan sorun</a>
        </div>
      ) : (
        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {plants.map((p) => (
            <li key={p.slug}>
              <Link to={`/bakim/${p.slug}`} className="group block">
                <span className="block overflow-hidden rounded-lg bg-sand"><img src={p.first.image} alt="" loading="lazy" className="aspect-square w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]" /></span>
                <span className="mt-4 block font-serif text-xl font-medium leading-tight group-hover:text-moss-light sm:text-2xl">{p.name}</span>
                <span className="mt-1 block font-serif italic text-ink/65">{p.latin}</span>
              </Link>
            </li>
          ))}
          {bamboo && (
            <li>
              <Link to={`${BAMBOO.to}#bakim`} className="group block">
                <span className="block overflow-hidden rounded-lg bg-sand"><img src={bambooPhoto(700, 700)} alt="" loading="lazy" className="aspect-square w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]" /></span>
                <span className="mt-4 block font-serif text-xl font-medium leading-tight group-hover:text-moss-light sm:text-2xl">{BAMBOO.name}</span>
                <span className="mt-1 block font-serif italic text-ink/65">{BAMBOO.latin}</span>
              </Link>
            </li>
          )}
        </ul>
      )}
      {!q && <SeasonCard className="mt-16 lg:mt-24" />}
      <DoctorBanner className="mt-6" />
    </section>
  )
}
