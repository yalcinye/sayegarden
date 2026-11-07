import { Link } from 'react-router-dom'
export default function Logo({ light = false, className = '' }) {
  return (
    <Link to="/" className={`font-serif text-2xl italic font-semibold tracking-tight ${light ? 'text-white' : 'text-moss'} ${className}`} aria-label="Saye Garden ana sayfa">
      sayegarden
    </Link>
  )
}
