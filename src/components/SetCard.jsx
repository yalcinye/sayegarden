import { useState } from 'react'
import { Link } from 'react-router-dom'
import PlantScene from './PlantScene.jsx'
import { potColors } from '../data/products.js'
import { useCart, tl } from '../cart.jsx'
import { Sun, Drop } from './Icons.jsx'

// Hazır set: sahne, bitkiler, tek saksı rengi seçimi ve tek dokunuşla sepete ekleme.
export default function SetCard({ set, wide = false, pot: start = potColors[0].id }) {
  const { add } = useCart()
  const [pot, setPot] = useState(start)
  const color = potColors.find((c) => c.id === pot)
  return (
    <article id={set.id} className={`scroll-mt-48 overflow-hidden rounded-3xl bg-white/75 ring-1 ring-ink/10 ${wide ? 'grid md:grid-cols-[1.25fr_1fr]' : 'flex flex-col'}`}>
      <PlantScene items={set.items} potColor={color.hex} scene={set.scene} bg={set.bg} label={`${set.title} seti: ${set.items.map((i) => i.p.name).join(', ')}`} className={`block w-full ${wide ? 'aspect-[36/29] h-full' : 'aspect-[36/29]'}`} />
      <div className={`flex flex-1 flex-col p-5 sm:p-7 ${wide ? 'lg:p-10' : ''}`}>
        <h2 className={`font-serif leading-tight ${wide ? 'text-4xl lg:text-5xl' : 'text-3xl sm:text-4xl'}`}>{set.title}</h2>
        <p className="mt-2 font-ui text-[15px] leading-relaxed text-ink/75">{set.text}</p>
        <div className="mt-4 space-y-1.5 font-ui text-sm text-ink/75">
          <p className="flex items-center gap-2"><Sun width={17} height={17} className="text-brass-dark" /> {set.light}</p>
          <p className="flex items-center gap-2"><Drop width={17} height={17} className="text-brass-dark" /> Haznelere {set.weeks >= 4 ? 'ayda' : `${set.weeks} haftada`} bir bakın</p>
        </div>
        <ul className="mt-5 divide-y divide-ink/10 border-y border-ink/10 font-ui text-sm">
          {set.items.map(({ p }) => <li key={p.id}><Link to={`/bitkiler/${p.slug}`} className="flex justify-between gap-3 py-2.5 hover:text-moss-light"><span className="underline decoration-ink/20 underline-offset-4">{p.name}</span><span className="shrink-0 text-ink/60">{tl(p.price)}</span></Link></li>)}
        </ul>
        <div className="mb-6 mt-5 flex flex-wrap items-center gap-3">
          <span className="font-ui text-sm">Saksılar: <span className="text-ink/60">{color.name}</span></span>
          <span className="flex gap-2.5">{potColors.map((c) => <button key={c.id} onClick={() => setPot(c.id)} aria-label={c.name} aria-pressed={pot === c.id} className={`h-8 w-8 rounded-full border border-ink/10 ring-2 ring-offset-2 ring-offset-cream transition ${pot === c.id ? 'ring-moss' : 'ring-transparent hover:ring-moss/30'}`} style={{ background: c.hex }} />)}</span>
        </div>
        <button onClick={() => set.items.forEach(({ p }) => add(p.id, pot))} className="btn-primary mt-auto w-full">{set.items.length} bitkiyi sepete ekle · {tl(set.total)}</button>
      </div>
    </article>
  )
}
