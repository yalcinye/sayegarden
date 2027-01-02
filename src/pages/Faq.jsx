import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Accordion, { plainAnswer } from '../components/Accordion.jsx'
import { Search, Chat } from '../components/Icons.jsx'
import { img } from '../data/products.js'
import { faqGroups } from '../data/faqs.js'
import { plain, slugify } from '../lib/plants.js'
import { wa, ext } from '../lib/whatsapp.js'
import useTitle, { useDescription } from '../lib/useTitle.js'

// Her soru kendi adresini alır (ör. /sss#kargo-ucreti-ne-kadar); bağlantıyla açılınca o soru açık gelir.
const groups = faqGroups.map((g) => ({ ...g, items: g.items.map((f) => ({ ...f, id: slugify(f.q) })) }))

// Arama motorları için yapılandırılmış veri: sorular aramada doğrudan görünebilir.
function useFaqSchema() {
  useEffect(() => {
    const s = document.createElement('script')
    s.type = 'application/ld+json'
    s.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: groups.flatMap((g) => g.items).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plainAnswer(f.a) } })),
    })
    document.head.appendChild(s)
    return () => s.remove()
  }, [])
}

export default function Faq() {
  useTitle('Sıkça Sorulanlar')
  useDescription('Kendi kendini sulayan saksılar, bitki bakımı, teslimat, 30 günlük garanti ve hediye seçenekleri hakkında merak edilenler.')
  useFaqSchema()
  const { hash } = useLocation()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState('')

  useEffect(() => {
    const id = decodeURIComponent(hash.slice(1))
    if (!groups.some((g) => g.items.some((f) => f.id === id))) return
    setOpen(id)
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
  }, [hash])

  const q = plain(query.trim())
  const shown = useMemo(
    () => groups.map((g) => ({ ...g, items: g.items.filter((f) => plain(`${f.q} ${plainAnswer(f.a)}`).includes(q)) })).filter((g) => g.items.length),
    [q]
  )
  const count = shown.reduce((n, g) => n + g.items.length, 0)

  return (
    <>
      <section className="container-x pb-12 lg:pb-16">
        <img src={img('size-hepsi', 1600, 640)} alt="Beyaz saksılarda iç mekân bitkileri" className="h-56 w-full rounded-b-lg object-cover sm:h-80 lg:h-[380px]" />
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="h-display mt-10 text-5xl sm:text-6xl">Sıkça Sorulanlar</h1>
          <p className="mt-4 font-ui leading-relaxed text-ink/75">Saksılarımız, bitki bakımı, teslimat ve hediye hakkında merak ettikleriniz.</p>
          <label className="mx-auto mt-8 flex max-w-md items-center gap-3 border-b border-ink/30 pb-2 focus-within:border-moss">
            <Search width={18} height={18} strokeWidth={1.5} className="text-ink/60" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Sorunuzu yazın, ör. kargo" aria-label="Sorularda ara" className="w-full bg-transparent font-ui text-base focus:outline-none" />
          </label>
          {q && <p className="mt-3 font-ui text-sm text-ink/60" role="status">{count ? `${count} soru bulundu` : ''}</p>}
        </div>
      </section>

      <div className="container-x grid gap-x-16 pb-20 md:grid-cols-[200px_1fr] lg:gap-x-24">
        <nav aria-label="Konular" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-8 font-ui text-sm md:sticky md:top-48 md:mx-0 md:flex-col md:gap-0 md:self-start md:px-0">
          {shown.map((g) => <a key={g.id} href={`#${g.id}`} className="shrink-0 rounded-full bg-sand px-4 py-1.5 text-ink/80 hover:text-moss md:bg-transparent md:px-0 md:py-2 md:hover:underline">{g.title}</a>)}
        </nav>
        <div className="max-w-3xl">
          {shown.length === 0 ? (
            <p className="py-10 font-serif text-2xl text-ink/70">Bu aramaya uyan bir soru bulamadık.</p>
          ) : shown.map((g) => (
            <section key={g.id} id={g.id} className="scroll-mt-44 pb-12 first:-mt-1">
              <h2 className="mb-5 text-3xl sm:text-4xl">{g.title}</h2>
              <Accordion
                items={g.items}
                open={g.items.findIndex((f) => f.id === open)}
                onToggle={(n) => setOpen(open === g.items[n].id ? '' : g.items[n].id)}
              />
            </section>
          ))}

          <div className="mt-4 flex flex-col items-start gap-5 rounded-lg bg-moss p-8 text-cream sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <Chat className="mt-1 shrink-0 text-brass-light" strokeWidth={1.4} />
              <div>
                <h2 className="text-3xl">Cevabını bulamadınız mı?</h2>
                <p className="mt-1 font-ui text-sm text-cream/80">Bitki seçimi ya da bakımıyla ilgili her sorunuzda yanınızdayız.</p>
              </div>
            </div>
            <a href={wa()} {...ext} className="btn-light shrink-0">WhatsApp’tan yazın</a>
          </div>
        </div>
      </div>
    </>
  )
}
