import { Link } from 'react-router-dom'
import SetCard from '../components/SetCard.jsx'
import { buildSets } from '../data/sets.js'
import { SALES_OPEN } from '../data/products.js'
import { useProducts } from '../products.jsx'
import useTitle, { useDescription } from '../lib/useTitle.js'

export default function Sets() {
  useTitle('Hazır Setler')
  useDescription('Aynı ışığı seven, yan yana yakışan salon bitkileri. Köşenizi seçin' + (SALES_OPEN ? '; bitkileri tek tek ya da birlikte sepete ekleyin.' : ', bitkileri yan yana görün.'))
  const { products, loading } = useProducts()
  const [first, ...rest] = buildSets(products)
  return (
    <section className="container-x py-10 lg:py-16">
      <div className="max-w-2xl">
        <p className="eyebrow">Hazır setler</p>
        <h1 className="h-display mt-2 text-5xl sm:text-6xl">Köşenizi tamamlayın</h1>
        <p className="mt-4 font-ui leading-relaxed text-ink/75">Aynı ışığı seven, yan yana yakışan bitkileri sizin için bir araya getirdik. Odanıza uyan köşeden bir bitki de alabilirsiniz, hepsini de.</p>
      </div>
      {first ? (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:gap-7">
          <div className="md:col-span-2"><SetCard set={first} wide /></div>
          {rest.map((s) => <SetCard key={s.id} set={s} />)}
        </div>
      ) : <p className="py-20 text-center font-serif text-2xl text-ink/60">{loading ? 'Setler hazırlanıyor…' : 'Şu an hazır setimiz yok.'}</p>}
      <div className="mt-14 flex flex-col items-start gap-4 rounded-3xl bg-sand p-7 sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <p className="font-serif text-3xl leading-tight">Kendi köşenizi mi kurmak istersiniz?</p>
        <Link to="/bitki-bulucu" className="btn-primary shrink-0">Bitki Bulucu’yu açın</Link>
      </div>
    </section>
  )
}
