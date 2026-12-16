import { useState } from 'react'
import { Link } from 'react-router-dom'
import BambooArt from './BambooArt.jsx'
import { BAMBOO, stalks, stalkOf, vaseStones } from '../data/bamboo.js'
import { tl } from '../cart.jsx'

// Ana sayfadaki Şans Bambusu tanıtımı: sayıya dokununca dallar ve anlamı değişir.
export default function BambooFeature() {
  const [n, setN] = useState(3)
  const s = stalkOf(n)
  return (
    <div className="grid overflow-hidden rounded-3xl bg-moss text-cream md:grid-cols-[1.1fr_1fr]">
      <div className="min-w-0 p-7 sm:p-10 lg:p-14">
        <p className="font-ui text-xs font-medium uppercase tracking-[0.2em] text-brass-light">Yeni · Suda yaşar</p>
        <h2 className="h-display mt-2 text-5xl lg:text-6xl">{BAMBOO.name}</h2>
        <p className="mt-4 max-w-md font-ui leading-relaxed text-cream/80">Toprağa ihtiyaç duymadan, yalnızca suda yaşar. Her dal sayısının bir anlamı var; dileğinizi seçin.</p>
        <div className="mt-7 flex max-w-lg flex-wrap gap-2" role="group" aria-label="Dal adedi">
          {stalks.map((x) => (
            <button key={x.n} onClick={() => setN(x.n)} aria-pressed={n === x.n} aria-label={`${x.n} dal, ${x.word}`} className={`grid h-11 w-11 place-items-center rounded-full font-serif text-xl ring-1 transition-colors ${n === x.n ? 'bg-cream text-moss ring-cream' : 'ring-cream/30 hover:bg-cream/10'}`}>{x.n}</button>
          ))}
        </div>
        <div key={n} className="mt-6 min-h-[8.5rem] max-w-md animate-[fade_0.35s_ease] sm:min-h-[7rem]" aria-live="polite">
          <p className="font-serif text-3xl leading-tight text-brass-light">{n} dal · {s.word}</p>
          <p className="mt-2 font-ui text-sm leading-relaxed text-cream/85">{s.text}</p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-5">
          <Link to={`${BAMBOO.to}?adet=${n}`} className="btn-light">Dallarınızı seçin</Link>
          <span className="font-ui text-sm text-cream/80">{tl(s.price)} · {BAMBOO.height}<span className="block text-xs text-cream/65">Cam vazo ve taş isteğe bağlı</span></span>
        </div>
      </div>
      <Link to={`${BAMBOO.to}?adet=${n}`} tabIndex={-1} aria-hidden="true" className="relative order-first block h-[340px] md:order-none bg-[radial-gradient(ellipse_at_50%_40%,#FDFBF6_0%,#EFE8DA_60%,#DFD5C3_100%)] md:h-auto md:min-h-[560px]">
        <span key={n} className="absolute inset-0 animate-[pagein_0.5s_ease] p-4 sm:p-6"><BambooArt n={n} stone={vaseStones[0].hex} live className="h-full w-full" /></span>
      </Link>
    </div>
  )
}
