import { useState } from 'react'
import { Link } from 'react-router-dom'
import { KITCHEN, kitchenSizes, kitchenPlants, kitchenUrl, fillSet } from '../data/kitchen.js'
import { priceText } from './Soon.jsx'
import KitchenPhoto from './KitchenPhoto.jsx'
import KitchenArt, { KitchenPlace } from './KitchenArt.jsx'

// Ana sayfadaki Mutfak Bahçesi tanıtımı: set boyu ve bitkiler buradan denenir.
export default function KitchenFeature() {
  const [plants, setPlants] = useState(['biberiye', 'kekik', 'biber'])
  const [slot, setSlot] = useState(0)
  const n = plants.length
  const put = (id) => { setPlants(plants.map((p, i) => (i === slot ? id : p))); setSlot((slot + 1) % n) }
  return (
    <div className="grid overflow-hidden rounded-3xl bg-mint md:grid-cols-[1fr_1.1fr]">
      <div className="relative h-[330px] overflow-hidden sm:h-[420px] md:h-auto md:min-h-[540px]">
        <KitchenPlace place="mutfak" className="absolute inset-0 h-full w-full" />
        <KitchenArt plants={plants} onPick={setSlot} active={slot} title={KITCHEN.name} className="absolute inset-x-0 bottom-[4%] h-[90%] w-full" />
      </div>
      <div className="min-w-0 p-7 sm:p-10 lg:p-14">
        <p className="eyebrow">Yeni kategori</p>
        <h2 className="h-display mt-2 text-5xl lg:text-6xl">{KITCHEN.name}</h2>
        <p className="mt-4 max-w-md font-ui leading-relaxed text-ink/75">Tek hazneden su içen 2, 3 ya da 4 saksı. On bitki arasından seçin: tezgâhta fesleğen, balkonda çeri domates.</p>
        <div className="mt-6 flex gap-2" role="group" aria-label="Set boyu">
          {kitchenSizes.map((s) => <button key={s.n} onClick={() => { setPlants(s.n > n ? [...plants, ...fillSet(['cilek', 'lavanta'], s.n - n)] : plants.slice(0, s.n)); setSlot(0) }} aria-pressed={n === s.n} className={`h-11 rounded-full px-5 font-ui text-sm font-medium ring-1 transition-colors ${n === s.n ? 'bg-moss text-cream ring-moss' : 'ring-ink/20 hover:bg-cream'}`}>{s.name}</button>)}
        </div>
        <ul className="mt-6 grid max-w-md grid-cols-5 gap-x-2 gap-y-4 sm:gap-x-4" aria-label="Bitki seçin">
          {kitchenPlants.map((p) => (
            <li key={p.id}><button onClick={() => put(p.id)} aria-label={`${slot + 1}. saksıya ${p.name}`} className="group block w-full text-center">
              <KitchenPhoto id={p.id} className={`aspect-square w-full rounded-full ring-2 ring-offset-2 ring-offset-mint transition ${plants[slot] === p.id ? 'ring-moss' : 'ring-transparent group-hover:ring-moss/40'}`} />
              <span className="mt-2 block font-ui text-[11px] leading-tight sm:text-xs">{p.name}</span>
            </button></li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap items-center gap-5">
          <Link to={kitchenUrl(plants)} className="btn-primary">Setinizi kurun</Link>
          <span className="font-ui text-sm text-ink/70">{priceText(kitchenSizes.find((s) => s.n === n).price)}</span>
        </div>
      </div>
    </div>
  )
}
