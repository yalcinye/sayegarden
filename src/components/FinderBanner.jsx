import { Link } from 'react-router-dom'
import { ICONS } from '../pages/PlantFinder.jsx'

// Bitki Bulucu'ya çağıran şerit. Simgeler yavaşça süzülür (telefonda da).
export default function FinderBanner({ className = '' }) {
  return (
    <Link to="/bitki-bulucu" className={`group relative flex flex-col gap-6 overflow-hidden rounded-3xl bg-mint px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:py-10 ${className}`}>
      <div className="relative max-w-xl">
        <p className="eyebrow">Bitki Bulucu</p>
        <p className="mt-2 font-serif text-3xl leading-tight text-ink sm:text-4xl lg:text-5xl">Hangi bitki size uygun?</p>
        <p className="mt-2 font-ui text-sm text-ink/70 sm:text-base">Evinizin ışığını, zamanınızı ve evcil dostlarınızı sorduğumuz 4 kısa soru. Size en uygun bitkileri hemen önerelim.</p>
        <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-moss px-6 py-3 font-ui text-sm font-medium text-cream transition-colors group-hover:bg-moss-dark">Testi başlatın <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform group-hover:translate-x-1"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
      </div>
      <div className="relative flex shrink-0 gap-3 sm:grid sm:grid-cols-2 sm:gap-4" aria-hidden="true">
        {['b', 'c', 'evet', 'Büyük'].map((k, i) => (
          <span key={k} className="finder-float grid h-16 w-16 place-items-center rounded-2xl bg-cream text-moss shadow-sm sm:h-24 sm:w-24" style={{ animationDelay: `${i * 0.6}s` }}>
            <svg viewBox="0 0 56 56" className="h-10 w-10 sm:h-14 sm:w-14">{ICONS[k]}</svg>
          </span>
        ))}
      </div>
    </Link>
  )
}
