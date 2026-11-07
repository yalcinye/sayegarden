import { useState } from 'react'
import { faqs } from '../data/products.js'
import { ChevronDown } from '../components/Icons.jsx'

export default function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="container-x grid gap-8 py-12 md:grid-cols-[1fr_1.4fr] lg:py-20">
      <div>
        <h1 className="h-display text-4xl sm:text-5xl">Sıkça Sorulan<br />Sorular</h1>
        <p className="mt-4 max-w-xs font-ui text-[15px] text-ink/70">Cevabını bulamadığınız bir soru varsa sağ alttaki WhatsApp butonundan bize yazabilirsiniz.</p>
      </div>
      <div className="space-y-3">
        {faqs.map((f, i) => (
          <div key={f.q} className="rounded-md border border-ink/10 bg-white">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-lg" aria-expanded={open === i}>
              <span>{f.q}</span>
              <ChevronDown width={18} height={18} className={`shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && <p className="px-5 pb-5 font-ui text-[15px] leading-relaxed text-ink/70">{f.a}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}
