import { Link } from 'react-router-dom'

const LEAF = 'M0-2C-3-8-16-12-16-22C-16-29-11-32-7-32C-3-32 0-30 0-26C0-30 3-32 7-32C11-32 16-29 16-22C16-12 3-8 0-2Z'
// Küçük boyda ince damarlar karışır; orada sade damarlar kullanılır.
const VEINS = 'M0-5V-22M-1-8C-3-14-5-20-6-28M-2-9C-6-14-9-18-12-25M1-8C3-14 5-20 6-28M2-9C6-14 9-18 12-25'
const VEINS_SMALL = 'M0-6V-21M-1-9C-4-14-6-18-8-25M1-9C4-14 6-18 8-25'

// Saye Garden'ın dört yapraklı yoncası.
export function Clover({ detailed = false, className = '' }) {
  return (
    <svg viewBox="-35 -35 70 98" className={className} aria-hidden="true" fill="none" strokeLinecap="round">
      <path d="M0 0C-9 18-12 40 3 60" stroke="currentColor" strokeWidth="2.8" />
      {[18, 108, 198, 288].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d={LEAF} fill="currentColor" />
          <path d={detailed ? VEINS : VEINS_SMALL} stroke="#BE9C67" strokeWidth={detailed ? 0.9 : 1.3} />
        </g>
      ))}
    </svg>
  )
}

// Ölçüler em cinsindendir: logonun boyu yazı boyutuyla değişir. Yoncanın sapı yazıyı soldan sarar.
export default function Logo({ light = false, large = false, className = '' }) {
  return (
    <Link to="/" className={`inline-flex items-start font-serif font-bold leading-none tracking-[0.06em] ${large ? 'text-[34px]' : 'text-[21px]'} ${light ? 'text-cream' : 'text-moss'} ${className}`} aria-label="Saye Plant ana sayfa">
      <Clover detailed={large} className="h-[2.8em] w-[2em] shrink-0" />
      <span className="-ml-[0.62em] pt-[0.86em]" aria-hidden="true">
        <span className="ml-[0.72em] block">SAYE</span>
        <span className="block">PLANT</span>
      </span>
    </Link>
  )
}
