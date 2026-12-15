import { seasonNow } from '../data/season.js'
import { Drop, Sun, Leaf, Help } from './Icons.jsx'

const LOOK = {
  kis: { bg: '#DCE5E6', art: 'kar' },
  ilkbahar: { bg: '#E3E8DC', art: 'yaprak' },
  yaz: { bg: '#F3E6C8', art: 'gunes' },
  sonbahar: { bg: '#EFDFCF', art: 'yaprak' },
}

// Köşedeki mevsim çizimi: kar tanesi, güneş ya da yapraklar. Yavaşça salınır.
function Art({ kind, season }) {
  if (kind === 'kar') return (
    <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round">
      {[[150, 70, 1], [60, 130, 0.5], [215, 150, 0.6]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          {[0, 60, 120].map((a) => <path key={a} transform={`rotate(${a})`} d="M0-46V46M-10-34L0-24L10-34M-10 34L0 24L10 34" />)}
        </g>
      ))}
    </g>
  )
  if (kind === 'gunes') return (
    <g fill="#E9B949" stroke="#E9B949" strokeWidth="6" strokeLinecap="round" opacity=".75">
      <circle cx="150" cy="90" r="36" stroke="none" />
      {[...Array(8)].map((_, i) => <path key={i} transform={`rotate(${i * 45} 150 90)`} d="M150 38V24" />)}
    </g>
  )
  const c = season === 'ilkbahar' ? ['#7C9A6E', '#4E6B54', '#A9BF9B'] : ['#C2683F', '#B08D57', '#8F4A2E']
  return <g opacity=".7">{[[150, 80, 25, 1.1], [80, 130, -35, 0.7], [215, 145, 60, 0.75]].map(([x, y, r, s], i) => (
    <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M0 40C-30 20-26-20 0-44C26-20 30 20 0 40Z" fill={c[i]} /><path d="M0 52V-30" stroke="#FBF8F2" strokeWidth="2" fill="none" /></g>
  ))}</g>
}

// Bulunduğunuz aya göre kendiliğinden değişen bakım notları.
export default function SeasonCard({ className = '' }) {
  const s = seasonNow()
  const look = LOOK[s.key]
  const items = [[Drop, 'Su', s.su], [Sun, 'Işık', s.isik], [Leaf, 'Besin', s.besin], [Help, 'Dikkat', s.dikkat]]
  return (
    <section aria-label={`${s.month} ayı bakım notları`} className={`relative overflow-hidden rounded-3xl px-6 py-9 sm:px-10 lg:py-12 ${className}`} style={{ background: look.bg }}>
      <svg viewBox="0 0 270 200" className="finder-float pointer-events-none absolute -right-16 -top-6 h-36 sm:-right-8 sm:h-52 lg:right-4" aria-hidden="true"><Art kind={look.art} season={s.key} /></svg>
      <div className="relative">
        <p className="eyebrow">Bu ay bakım</p>
        <h2 className="mt-2 max-w-[75%] font-serif text-3xl leading-tight text-ink sm:text-4xl lg:text-5xl">{s.month} ayında bitkileriniz</h2>
        <p className="mt-2 max-w-md font-ui text-sm text-ink/70 sm:text-base">{s.line}</p>
        <ul className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {items.map(([I, label, [t, d]]) => (
            <li key={label} className="rounded-2xl bg-cream/85 p-5">
              <p className="flex items-center gap-2 font-ui text-xs font-medium text-moss"><I width={18} height={18} strokeWidth={1.5} /> {label}</p>
              <h3 className="mt-2 font-serif text-2xl leading-tight">{t}</h3>
              <p className="mt-1.5 font-ui text-sm leading-relaxed text-ink/70">{d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
