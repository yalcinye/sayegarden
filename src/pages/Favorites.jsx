import { Link } from 'react-router-dom'
import { useProducts } from '../products.jsx'
import { useFavs } from '../favorites.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { Heart } from '../components/FavButton.jsx'
import useTitle, { useNoIndex } from '../lib/useTitle.js'

export default function Favorites() {
  useTitle('Favorilerim')
  useNoIndex()
  const { products, loading } = useProducts()
  const { ids } = useFavs()
  const list = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean)
  return (
    <section className="container-x py-10 lg:py-14">
      <p className="eyebrow">Beğendikleriniz</p>
      <h1 className="h-display mt-2 text-5xl sm:text-6xl">Favorilerim</h1>
      {loading ? (
        <p className="py-20 text-center font-ui text-ink/50">Yükleniyor…</p>
      ) : list.length ? (
        <>
          <p className="mt-3 font-ui text-sm text-ink/60">{list.length} bitki · Bu cihazda saklanır.</p>
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {list.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </>
      ) : (
        <div className="mx-auto mt-12 flex max-w-md flex-col items-center rounded-3xl bg-sand px-6 py-14 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-cream text-[#B5533C]"><Heart on={false} className="h-8 w-8" /></span>
          <p className="mt-5 font-serif text-3xl leading-tight">Henüz favoriniz yok</p>
          <p className="mt-2 font-ui text-sm text-ink/65">Beğendiğiniz bitkilerdeki kalbe dokunun; burada toplansın, sonra kolayca karar verin.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/bitki-bulucu" className="btn-primary">Bitki Bulucu’yu deneyin</Link>
            <Link to="/bitkiler" className="btn border border-ink/20 hover:border-moss">Bitkilere göz atın</Link>
          </div>
        </div>
      )}
    </section>
  )
}
