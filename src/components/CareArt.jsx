import { useId } from 'react'
import { lower } from '../lib/plants.js'

// Bakım rehberindeki resimli anlatımlar: ışık için oda çizimi, sulama için dört adım, sıcaklık çizelgesi.
const INK = '#262B26'
const POT = '#E3D5BC'
const LEAF = '#4E6B54'
const LEAF_LIGHT = '#7C9A6E'
const OK = '#2F6B45'
const MID = '#8A6420'
const NO = '#B5533C'

// Odadaki dört konum. Rehberde "best" en iyi yeri, "spots" uyum sağladığı bütün yerleri söyler (ör. best 'b', spots 'bc').
export const SPOTS = [
  ['a', 'Güneş alan pencere önü', 'Günün bir kısmında güneş doğrudan vurur.'],
  ['b', 'Aydınlık oda, dolaylı ışık', 'Pencereden bir iki metre içeride; güneş vurmaz ama oda aydınlıktır.'],
  ['c', 'Pencereden uzak, loş köşe', 'Gün ışığı ancak dolaylı ve az ulaşır.'],
  ['d', 'Yalnızca lamba ışığı', 'Penceresiz oda ya da koridor.'],
]

// Rehberi olmayan bitkilerde uygun konumlar "Işık ihtiyacı" alanından tahmin edilir.
export function spotsFor(p, guide) {
  if (guide?.spots) return guide.spots
  const t = lower(p.light)
  return [/direkt|güneş/.test(t) && 'a', /parlak|orta|dolaylı/.test(t) && 'b', /(^|[^a-zçğıöşü])az([^a-zçğıöşü]|$)|loş/.test(t) && 'c'].filter(Boolean).join('')
}

// Bitkinin en iyi durduğu yer. Rehberi yoksa: doğrudan güneş istiyorsa pencere önü, değilse aydınlık oda.
export function bestSpots(p, guide) {
  if (guide?.best) return guide.best
  const all = spotsFor(p, guide)
  return all.includes('a') ? 'a' : all.includes('b') ? 'b' : all
}

// Işık filtresi: güneşli ve aydınlıkta yalnız orada en iyi duranlar, loşta ve lambada dayanabilenler listelenir.
// Böylece "burada da yaşar" ile "burası en iyi yeri" birbirine karışmaz.
export const inLight = (p, guide, id) => (id === 'a' || id === 'b' ? bestSpots(p, guide) : spotsFor(p, guide)).includes(id)

function Plant({ x, y, s, n, level }) {
  const ok = level !== 'no'
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
        {[[-24, -2], [-10, 6], [6, -4], [20, 4], [-2, 0]].map(([r, d], i) => (
          <path key={i} transform={`rotate(${r} 0 -28)`} d={`M-4 -28C-7 ${-52 + d} -6 ${-70 + d} 0 ${-88 + d}C5 ${-70 + d} 6 ${-52 + d} 4 -28Z`} fill={i % 2 ? LEAF_LIGHT : LEAF} />
        ))}
        <path d="M-15 0L-18 -27H18L15 0Z" fill={POT} />
        <rect x="-20" y="-32" width="40" height="6" rx="1" fill={POT} />
      </g>
      <g transform="translate(22 -8)">
        <circle r="11" fill={{ best: OK, ok: MID, no: NO }[level]} stroke="#FBF8F2" strokeWidth="2" />
        <path d={ok ? 'M-5 0l3.5 3.5L5.5 -4' : 'M-4 -4l8 8M4 -4l-8 8'} stroke="#FBF8F2" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(0 -110)">
        <circle r="10" fill="#FBF8F2" stroke={INK} strokeWidth="1.2" />
        <text y="4.5" textAnchor="middle" fontSize="13" fontFamily="DM Sans, sans-serif" fontWeight="600" fill={INK}>{n}</text>
      </g>
    </g>
  )
}

const LEVEL = { best: ['En iyi yeri', 'bg-[#2F6B45]', 'text-[#2F6B45]'], ok: ['Uyum sağlar', 'bg-[#8A6420]', 'text-[#8A6420]'], no: ['Önermiyoruz', 'bg-[#B5533C]', 'text-[#B5533C]'] }
export function LightRoom({ spots = '', best = spots, name }) {
  const level = (k) => (best.includes(k) ? 'best' : spots.includes(k) ? 'ok' : 'no')
  const id = useId().replace(/:/g, '')
  return (
    <figure>
      <svg viewBox="0 0 640 380" className="w-full rounded-lg" role="img" aria-label={`${name} için ışık: ${SPOTS.map(([k, t]) => `${t}: ${LEVEL[level(k)][0]}`).join('; ')}`}>
        <defs>
          <linearGradient id={`${id}d`} x1="0" x2="1"><stop offset="0" stopColor={INK} stopOpacity="0" /><stop offset="1" stopColor={INK} stopOpacity="0.3" /></linearGradient>
          <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2D58C" stopOpacity="0.9" /><stop offset="1" stopColor="#F2D58C" stopOpacity="0" /></linearGradient>
        </defs>
        <rect width="640" height="380" fill="#F1ECE1" />
        <path d="M0 0L170 50V250L0 380Z" fill="#E9E2D3" />
        <path d="M640 0L470 50V250L640 380Z" fill="#E9E2D3" />
        <path d="M0 380L170 250H470L640 380Z" fill="#F7F3EA" />
        <rect x="170" y="50" width="300" height="200" fill="#F4EFE5" />
        <g fill="none" stroke={INK} strokeWidth="1.3" strokeOpacity="0.55">
          <path d="M0 0L170 50H470L640 0M0 380L170 250H470L640 380M170 50V250M470 50V250" />
        </g>
        {/* Sol duvardaki güneşli pencere ve yere düşen güneş */}
        <path d="M120 186L48 210L150 372L268 330Z" fill="#F2D58C" opacity="0.55" />
        <g stroke={INK} strokeWidth="1.5" fill="#DCEAF0">
          <path d="M48 92L120 96V186L48 210Z" />
          <path d="M84 94V198M48 151L120 141" fill="none" />
        </g>
        {/* Arka duvardaki pencere */}
        <g stroke={INK} strokeWidth="1.5" fill="#DCEAF0">
          <rect x="236" y="82" width="74" height="84" />
          <path d="M273 82V166M236 124H310" fill="none" />
        </g>
        <path d="M236 166H310L330 250H216Z" fill="#FBF6E8" opacity="0.8" />
        {/* Pencereden uzak, loş köşe */}
        <path d="M352 50H470V250L640 380H352Z" fill={`url(#${id}d)`} />
        {/* Ara duvar ve lambalı bölüm */}
        <path d="M470 50L520 33V320L470 250Z" fill="#E2DACA" stroke={INK} strokeWidth="1.3" strokeOpacity="0.55" />
        <path d="M560 0V40" stroke={INK} strokeWidth="1.4" />
        <path d="M542 52Q560 30 578 52Z" fill="#FBF8F2" stroke={INK} strokeWidth="1.4" />
        <path d="M545 52H575L612 300H508Z" fill={`url(#${id}l)`} opacity="0.75" />
        <Plant x={178} y={322} s={1.05} n={1} level={level('a')} />
        <Plant x={286} y={262} s={0.82} n={2} level={level('b')} />
        <Plant x={418} y={262} s={0.82} n={3} level={level('c')} />
        <Plant x={566} y={330} s={1.05} n={4} level={level('d')} />
      </svg>
      <figcaption>
        <ol className="mt-5 grid gap-x-6 gap-y-4 font-ui text-sm sm:grid-cols-2">
          {SPOTS.map(([k, t, x], i) => (
            <li key={k} className="flex items-start gap-3">
              <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold text-cream ${LEVEL[level(k)][1]}`}>{i + 1}</span>
              <span><b className="font-medium text-ink">{t}</b> <span className={LEVEL[level(k)][2]}>· {LEVEL[level(k)][0]}</span><span className="block text-ink/60">{x}</span></span>
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  )
}

// Saksı kesiti: üstte toprak, altta su haznesi, sağda doldurma ağzı.
function Pot({ level, dry, children }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 120 120" className="w-full" aria-hidden="true">
      <defs><clipPath id={id}><circle cx="60" cy="60" r="56" /></clipPath></defs>
      <circle cx="60" cy="60" r="56" fill="#FBF8F2" />
      <g clipPath={`url(#${id})`} stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
        <path d="M60 66C60 52 61 40 60 22" fill="none" stroke={LEAF} strokeWidth="3" />
        <path d="M60 44C50 32 38 30 28 36C36 46 50 48 60 44Z" fill={LEAF_LIGHT} />
        <path d="M60 34C68 20 80 16 92 20C86 32 72 36 60 34Z" fill={LEAF} />
        <path d="M60 24C54 14 56 6 62 2C68 8 66 16 60 24Z" fill={LEAF_LIGHT} />
        <path d="M26 64H94L87 124H33Z" fill={POT} />
        <path d="M29 68H91L89 88H31Z" fill={dry ? '#B48A64' : '#7A5034'} />
        <path d={`M${31 + (level - 88) * 0.12} ${level}H${89 - (level - 88) * 0.12}L87 124H33Z`} fill="#BFD9E2" />
        <path d="M31 88H89" fill="none" strokeDasharray="3 3" strokeOpacity="0.6" />
        <rect x="80" y="50" width="9" height="38" fill="#FBF8F2" />
        {children}
      </g>
      <circle cx="60" cy="60" r="56" fill="none" stroke={INK} strokeWidth="1.4" />
    </svg>
  )
}

function Calendar({ weeks }) {
  const [num, unit] = weeks >= 4 ? [weeks / 4, 'AY'] : [weeks, 'HAFTA']
  return (
    <svg viewBox="0 0 120 120" className="w-full" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="#F1E3C2" />
      {[...Array(12)].map((_, i) => <path key={i} transform={`rotate(${i * 30} 60 60)`} d="M60 8V14" stroke="#CDB083" strokeWidth="2" strokeLinecap="round" />)}
      <rect x="32" y="34" width="56" height="54" rx="5" fill="#FBF8F2" stroke={INK} strokeWidth="1.4" />
      <path d="M32 50V39a5 5 0 0 1 5-5h46a5 5 0 0 1 5 5v11Z" fill="#B08D57" stroke={INK} strokeWidth="1.4" />
      <path d="M45 28v12M75 28v12" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <text x="60" y="74" textAnchor="middle" fontSize="20" fontFamily="DM Sans, sans-serif" fontWeight="600" fill={INK}>{num}</text>
      <text x="60" y="83.5" textAnchor="middle" fontSize="7.5" letterSpacing="1" fontFamily="DM Sans, sans-serif" fontWeight="600" fill={INK}>{unit}</text>
    </svg>
  )
}

export function WaterSteps({ weeks = 4, dry = false }) {
  const every = weeks >= 4 ? (weeks === 4 ? 'Ayda bir' : `${weeks / 4} ayda bir`) : weeks === 1 ? 'Haftada bir' : `${weeks} haftada bir`
  const steps = [
    [<Pot level={78}><path d="M112 14L94 30L99 35L117 19Z" fill="#DCEAF0" /><path d="M93 38q-2 4 0 6q2-2 0-6ZM88 44q-2 4 0 6q2-2 0-6Z" fill="#7FB3C6" /></Pot>, 'Hazneyi taşırmadan doldurun'],
    [<Calendar weeks={weeks} />, `${every} su haznesini kontrol edin`],
    [<Pot level={112} dry><g transform="translate(98 34)"><circle r="12" fill="#FBF8F2" /><path d="M-7 -3a8 8 0 0 1 14 -1M7 3a8 8 0 0 1 -14 1" fill="none" /><path d="M6 -8l1 4-4 0M-6 8l-1-4 4 0" fill="none" /><path d="M0 -4q-3 4 0 7q3-3 0-7Z" fill="#7FB3C6" /></g></Pot>, dry ? 'Hazne boşaldıktan 1–2 hafta sonra doldurun' : 'Hazne boşalıp toprak kuruyunca yeniden doldurun'],
    [<Pot level={104} dry><path d="M44 30L50 29L53 80L47 81Z" fill="#C69C6D" /></Pot>, 'Emin değilseniz toprağa tahta bir çubuk batırın: kuru çıkarsa sulama vakti'],
  ]
  return (
    <ol className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
      {steps.map(([art, text], i) => (
        <li key={i} className="text-center">
          <div className="mx-auto max-w-[150px]">{art}</div>
          <span className={`mx-auto mt-3 inline-grid h-6 min-w-6 place-items-center rounded-full px-2 font-ui text-xs font-semibold ${i < 3 ? 'bg-mint text-moss-dark' : 'bg-brass/20 text-brass-dark'}`}>{i < 3 ? i + 1 : 'İpucu'}</span>
          <p className="mx-auto mt-2 max-w-[180px] font-ui text-sm leading-snug text-ink/80">{text}</p>
        </li>
      ))}
    </ol>
  )
}

// "18–27 °C" gibi bir aralığı 5–35 °C ölçeğinde gösterir.
export function TempScale({ temp }) {
  const [lo, hi] = (temp.match(/\d+/g) || []).map(Number)
  if (!hi) return null
  const pos = (t) => `${((t - 5) / 30) * 100}%`
  return (
    <div className="pt-2" role="img" aria-label={`Uygun sıcaklık ${lo} ile ${hi} derece arası`}>
      <div className="relative h-3 rounded-full bg-gradient-to-r from-[#BFD9E2] via-[#E3E8DC] to-[#EBC28F]">
        <div className="absolute inset-y-0 rounded-full bg-moss" style={{ left: pos(lo), right: `calc(100% - ${pos(hi)})` }} />
      </div>
      <div className="relative mt-2 h-10 font-ui text-xs text-ink/60">
        <span className="absolute left-0">5 °C<br />Soğuk</span>
        <span className="absolute -translate-x-1/2 text-center font-medium text-moss" style={{ left: `calc((${pos(lo)} + ${pos(hi)}) / 2)` }}>{lo}–{hi} °C<br />İdeal</span>
        <span className="absolute right-0 text-right">35 °C<br />Sıcak</span>
      </div>
    </div>
  )
}
