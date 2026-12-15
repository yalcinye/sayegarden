import { Link } from 'react-router-dom'
import { SickPlant } from './DoctorArt.jsx'

// Bitki Doktoru'na çağıran şerit: hasta bitki yavaşça iyileşir.
export default function DoctorBanner({ className = '' }) {
  return (
    <Link to="/bitki-doktoru" className={`group grid items-center gap-2 overflow-hidden rounded-3xl bg-moss px-6 pt-8 text-cream sm:grid-cols-[1.3fr_1fr] sm:px-10 sm:pt-0 ${className}`}>
      <span className="block sm:py-10">
        <span className="block font-ui text-xs font-medium uppercase tracking-[0.2em] text-brass-light">Bitki Doktoru</span>
        <span className="mt-2 block font-serif text-3xl leading-tight sm:text-4xl lg:text-5xl">Bitkinizin nesi var?</span>
        <span className="mt-2 block max-w-md font-ui text-sm text-cream/80 sm:text-base">Yaprağı mı sarardı, boynunu mu büktü? Gördüğünüz belirtiyi seçin; olası nedenini ve bugün yapmanız gerekenleri söyleyelim.</span>
        <span className="mt-5 inline-flex rounded-full bg-cream px-6 py-3 font-ui text-sm font-medium text-moss transition-colors group-hover:bg-white">Muayeneyi başlatın</span>
      </span>
      <span className="flex items-end justify-center gap-1 self-end" aria-hidden="true">
        <SickPlant kind="sari" heal className="-mb-2 h-40 w-auto sm:h-52" />
        <SickPlant kind="sarkik" heal className="-mb-2 h-48 w-auto sm:h-64" />
      </span>
    </Link>
  )
}
