import { Link } from 'react-router-dom'

// "Saye" eski dilde gölge demektir: yaprağın bir yarısı ışıkta, diğer yarısı gölgesidir.
export function LogoMark({ className = 'h-10 w-auto' }) {
  return (
    <svg viewBox="12 0 40 64" className={className} aria-hidden="true" fill="none" strokeLinecap="round">
      <path d="M31 4C12 20 12 42 31 56ZM29 52V63H31V52Z" fill="currentColor" />
      <path d="M34 5C52 20 52 42 34 55M34 25L44 17.3M34 33.5L46.9 25.3M34 41.5L47.3 33.4M34 48.5L45.2 41.3" stroke="#B08D57" strokeWidth="1.7" />
    </svg>
  )
}

export default function Logo({ light = false, className = '' }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 ${light ? 'text-cream' : 'text-moss'} ${className}`} aria-label="Saye Plant ana sayfa">
      <LogoMark />
      <span className="font-logo leading-none" aria-hidden="true">
        <span className="block text-[25px] leading-none tracking-[0.2em]">SAYE</span>
        <span className={`mt-1.5 block font-ui text-[9px] leading-none tracking-[0.62em] ${light ? 'text-brass-light' : 'text-brass-dark'}`}>PLANT</span>
      </span>
    </Link>
  )
}
