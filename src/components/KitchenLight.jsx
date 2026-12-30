import { useState } from 'react'
import { useSvgId } from './artKit.jsx'
import KitchenPhoto from './KitchenPhoto.jsx'
import { bushSize } from './KitchenSet.jsx'
import { Check, Leaf } from './Icons.jsx'
import { kitchenPlants, kitchenPlant, bushPhoto, sunLevel, sunFit, sunSet, plantList } from '../data/kitchen.js'

const SIDES = [
  ['dogu', 'Sabah', 'Doğu'],
  ['guney', 'Öğlen', 'Güney'],
  ['bati', 'Akşamüstü', 'Batı'],
  ['kuzey', 'Hiç vurmaz ya da çok az', 'Kuzey'],
]
const FAR = ['Hemen önünde', '1–2 metre içeride', '2 metreden uzakta']
const RESULT = [
  ['Burası bu bitkilere az gelir', 'Gün ışığı çok az ulaşıyor. Seti pencerenin hemen önüne alın ya da bitki lambasıyla destekleyin.'],
  ['Burada nane yaşar', 'Nane yarı gölgeye uyar ama daha seyrek büyür. Ötekiler için daha güneşli bir pencere önü gerekir.'],
  ['Burası yapraklılar için uygun', 'Yarım gün güneş naneyle kekiğe yeter. Fesleğenler, reyhan, biberiye ve çilek de yaşar ama daha yavaş büyür. Domates, biber ve lavanta daha çok güneş ister.'],
  ['Burası bütün bitkilere uygun', 'En bol ışığı alan yer burası. Yazın toprağı daha çabuk kurur, haznenin suyuna daha sık bakın.'],
]
const FIT = { iyi: 'Uygun', olur: 'İdare eder', yok: 'Güneşi az gelir' }

// Mutfağın yandan görünüşü: güneş seçilen yöne, set seçilen uzaklığa kayar; ışık ona göre açılıp kısılır
function Scene({ plants, side, far, blocked, level }) {
  const id = useSvgId(), n = plants.length
  const sun = { dogu: [72, 142], guney: [122, 78], bati: [172, 142] }[side] ?? [122, 78]
  const warm = side === 'dogu' ? '#F7D9A8' : side === 'bati' ? '#F3BE86' : '#F8DC92'
  const glow = !side ? 0.3 : side === 'kuzey' ? 0.14 : blocked ? 0.25 : 0.85
  const slide = { transition: 'transform .8s cubic-bezier(.2,.8,.3,1), opacity .5s' }
  return (
    <svg viewBox="0 0 480 340" className="block h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={warm} /><stop offset="1" stopColor={warm} stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}p`} x1="0" x2="1"><stop offset="0" stopColor="#FFFDF8" /><stop offset="1" stopColor="#D8CFBE" /></linearGradient>
        <clipPath id={`${id}w`}><rect x="42" y="42" width="160" height="176" rx="4" /></clipPath>
      </defs>
      <rect width="480" height="340" fill="#EFE8DA" />
      <g stroke="#E3DAC8" strokeWidth="1.5">{[232, 256].map((y) => <path key={y} d={`M0 ${y}H480`} />)}{Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${16 + i * 32} 232V280`} />)}</g>
      <g clipPath={`url(#${id}w)`}>
        <rect x="42" y="42" width="160" height="176" fill={side === 'kuzey' ? '#C9D8DA' : '#CFE3E6'} style={{ transition: 'fill .5s' }} />
        <path d="M42 190q40-24 80-8t80-10v46H42Z" fill="#A9BFA0" />
        <g style={{ transform: `translate(${sun[0]}px, ${sun[1]}px)`, opacity: side && side !== 'kuzey' ? 1 : 0, ...slide }}><circle r="30" fill="#F5CF75" opacity=".35" /><circle r="17" fill="#EDB948" /></g>
        <g style={{ transform: `translateY(${blocked ? 0 : 180}px)`, ...slide }}>
          <path d="M42 96H112V218H42ZM118 66H202V218H118Z" fill="#B9B1A1" />
          {[0, 1, 2, 3].map((r) => [54, 82, 132, 156, 180].map((x) => <rect key={x + '-' + r} x={x} y={110 + r * 27} width="13" height="15" fill="#D9D3C6" />))}
        </g>
      </g>
      <path d="M42 42H202V218H42ZM122 42V218M42 118H202" fill="none" stroke="#FFFDF8" strokeWidth="8" strokeLinejoin="round" />
      <rect x="30" y="216" width="184" height="10" rx="3" fill="#FFFDF8" />
      <path d="M46 46H198L372 282H46Z" fill={`url(#${id}b)`} style={{ opacity: glow, transition: 'opacity .6s' }} />
      <rect y="280" width="480" height="16" fill="#C79F6C" /><rect y="280" width="480" height="4" fill="#DDBB8B" /><rect y="296" width="480" height="44" fill="#5B7263" />
      <path d="M160 296V340M320 296V340" stroke="#4B6153" strokeWidth="2" />
      <g style={{ transform: `translate(${[122, 262, 386][far ?? 0]}px, -42px) scale(1.15)`, ...slide }}>
        <ellipse cy="282" rx={n * 19 + 8} ry="4" fill="#7A5A33" opacity=".35" />
        {plants.map((p, i) => {
          const x = (i - (n - 1) / 2) * 37, size = bushSize(p) * 0.46
          return (
            <g key={i} transform={`translate(${x} 246)`}>
              <image href={bushPhoto(p)} x={-size / 2} y={9 - size} width={size} height={size} style={{ opacity: level == null || sunFit(p, level) !== 'yok' ? 1 : 0.35, transition: 'opacity .5s' }} />
              <path d="M-19 0H19L15 32a4 4 0 0 1-4 4H-11a4 4 0 0 1-4-4Z" fill={`url(#${id}p)`} />
            </g>
          )
        })}
      </g>
    </svg>
  )
}

const chip = (on) => `min-h-[48px] rounded-2xl px-4 py-2.5 text-left font-ui text-sm ring-1 transition-colors ${on ? 'bg-moss text-cream ring-moss' : 'bg-white text-ink ring-ink/15 hover:ring-moss/50'}`

// "Mutfağım uygun mu?": güneşin saati ve pencereye uzaklıktan hangi bitkilerin uyacağını söyler.
// plants: şu an seçili set. onUse(plants): önerilen seti kurar. onBack: sete geri götürür.
export default function KitchenLight({ plants, onUse, onBack }) {
  const [side, setSide] = useState(null)
  const [far, setFar] = useState(null)
  const [blocked, setBlocked] = useState(false)
  const level = side && far != null ? sunLevel(side, far, blocked) : null
  const done = level != null
  const bad = done ? [...new Set(plants)].filter((p) => sunFit(p, level) === 'yok') : []
  const offer = done && level > 0 ? sunSet(level, plants.length) : null

  return (
    <div className="overflow-hidden rounded-3xl bg-mint/70 p-5 sm:p-10 lg:p-14">
      <h2 className="section-title">Mutfağım uygun mu?</h2>
      <p className="mt-3 max-w-xl font-ui leading-relaxed text-ink/75">İki soruya cevap verin, hangi bitkilerin sizde mutlu olacağını söyleyelim.</p>
      <div className="mt-8 grid items-center gap-7 md:grid-cols-2 lg:gap-14">
        <div className="overflow-hidden rounded-2xl"><Scene plants={plants} side={side} far={far} blocked={blocked} level={level} /></div>
        <div>
          <fieldset>
            <legend className="font-ui text-[15px] font-medium">Güneş pencerenize ne zaman vuruyor?</legend>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {SIDES.map(([k, t, d]) => (
                <button key={k} type="button" aria-pressed={side === k} onClick={() => setSide(k)} className={chip(side === k)}>
                  <span className="block font-medium leading-tight">{t}</span><span className={`mt-0.5 block text-xs ${side === k ? 'text-cream/80' : 'text-ink/65'}`}>{d}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-6">
            <legend className="font-ui text-[15px] font-medium">Set pencereye ne kadar yakın duracak?</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {FAR.map((t, i) => <button key={t} type="button" aria-pressed={far === i} onClick={() => setFar(i)} className={chip(far === i)}>{t}</button>)}
            </div>
          </fieldset>
          <label className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-3 font-ui text-sm">
            <input type="checkbox" checked={blocked} onChange={(e) => setBlocked(e.target.checked)} className="h-5 w-5 shrink-0 accent-[#1F3529]" />
            Pencerenin önünü bina ya da ağaç kapatıyor
          </label>
        </div>
      </div>

      <div aria-live="polite">
        {done && (
          <div className="mt-8 animate-[fade_0.5s_ease] rounded-2xl bg-cream p-5 sm:p-8">
            <h3 className="text-3xl leading-tight sm:text-4xl">{RESULT[level][0]}</h3>
            <p className="mt-2 max-w-2xl font-ui leading-relaxed text-ink/75">{RESULT[level][1]}</p>
            <ul className="mt-7 grid grid-cols-3 gap-x-2 gap-y-6 sm:grid-cols-5 lg:grid-cols-10">
              {[...kitchenPlants].sort((a, b) => 'iyi olur yok'.indexOf(sunFit(a.id, level)) - 'iyi olur yok'.indexOf(sunFit(b.id, level))).map(({ id, name }) => {
                const fit = sunFit(id, level)
                return (
                  <li key={id} className="text-center font-ui">
                    <span className="relative mx-auto block w-16">
                      <KitchenPhoto id={id} close className={`h-16 w-16 rounded-full transition duration-500 ${fit === 'yok' ? 'opacity-40 grayscale' : ''}`} />
                      {fit !== 'yok' && <span className={`absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full ring-2 ring-cream ${fit === 'iyi' ? 'bg-moss text-cream' : 'bg-brass-light text-ink'}`}>{fit === 'iyi' ? <Check width={14} height={14} /> : <Leaf width={14} height={14} />}</span>}
                    </span>
                    <span className="mt-2 block text-[13px] font-medium leading-tight">{name}</span>
                    <span className={`mt-0.5 block text-xs ${fit === 'iyi' ? 'text-moss' : 'text-ink/65'}`}>{FIT[fit]}</span>
                  </li>
                )
              })}
            </ul>
            {offer && (
              <div className="mt-8 flex flex-col gap-4 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-ui text-sm leading-relaxed text-ink/80">{bad.length === 0 ? 'Şu an seçtiğiniz bitkiler buraya uyuyor.' : <>Seçtiklerinizden {plantList(bad)} burada zorlanır. Önerimiz: <b className="font-medium">{[...new Set(offer)].map((p) => kitchenPlant(p).name).join(', ')}</b>.</>}</p>
                <button type="button" onClick={() => (bad.length === 0 ? onBack() : onUse(offer))} className="btn-primary shrink-0">{bad.length === 0 ? 'Setime dön' : 'Önerilen seti kur'}</button>
              </div>
            )}
            <p className="mt-6 font-ui text-xs leading-relaxed text-ink/60">Bu bir ön fikirdir. Kışın günler kısalır, aynı pencere daha az ışık alır; bitkiler yavaşlar.</p>
          </div>
        )}
      </div>
    </div>
  )
}
