import Accordion from '../components/Accordion.jsx'
import { img } from '../data/products.js'
import useTitle from '../lib/useTitle.js'
import { faqGroups } from '../data/faqs.js'

export default function Faq() {
  useTitle('Sıkça Sorulanlar')
  return (
    <section className="container-x pb-16 lg:pb-24">
      <img src={img('size-hepsi', 1600, 640)} alt="Beyaz saksılarda iç mekân bitkileri" className="h-56 w-full object-cover sm:h-80 lg:h-[420px]" />
      <div className="mx-auto max-w-4xl">
        <h1 className="h-display mt-10 text-4xl sm:text-5xl">Sıkça Sorulan Sorular</h1>
        <p className="mt-4 font-ui text-[15px] text-ink/70">Cevabını bulamadığınız bir soru varsa sağ alttaki WhatsApp butonundan bize yazabilirsiniz.</p>
        {faqGroups.map((g) => (
          <div key={g.title} className="mt-10">
            <h2 className="mb-5 text-3xl">{g.title}</h2>
            <Accordion items={g.items} />
          </div>
        ))}
      </div>
    </section>
  )
}
