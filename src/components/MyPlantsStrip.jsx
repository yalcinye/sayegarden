import { Link } from 'react-router-dom'
import { useMyPlants, waterDue } from '../lib/myPlants.js'
import { Drop } from './Icons.jsx'

// Bitkilerim'e bitki ekleyen ziyaretçiye ana sayfada kısa hatırlatma. Liste boşsa görünmez.
export default function MyPlantsStrip() {
  const mine = useMyPlants()
  if (!mine.length) return null
  const list = [...mine].map((x) => ({ x, w: waterDue(x) })).sort((a, b) => a.w.left - b.w.left)
  const due = list.filter((i) => i.w.left <= 0)
  const name = (i) => i.x.nick || i.x.name
  return (
    <section className="container-x pt-5">
      <Link to="/bitkilerim" className="flex items-center gap-4 rounded-2xl bg-mint px-5 py-4 transition-colors hover:bg-[#D8DFCF]">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${due.length ? 'bg-[#B5533C] text-white' : 'bg-cream text-moss'}`}><Drop strokeWidth={1.6} /></span>
        <span className="min-w-0 flex-1 font-ui text-sm text-ink/75"><b className="block font-serif text-xl font-medium leading-tight text-ink">Bitkilerim</b>{due.length ? `${due.slice(0, 2).map(name).join(' ve ')}${due.length > 2 ? ` ve ${due.length - 2} bitki daha` : ''}: hazneye bakma zamanı` : `Sıradaki: ${name(list[0])}, ${list[0].w.left} gün sonra`}</span>
        <span className="shrink-0 font-ui text-sm font-medium text-moss">Aç →</span>
      </Link>
    </section>
  )
}
