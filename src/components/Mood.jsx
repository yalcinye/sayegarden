// Gündüz / Akşam: 3B sahnenin ışığı ve arka planı birlikte değişir. Işığın kendisi: lib/stage3d.js → mood()
const DAY = 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'
const NIGHT = 'M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z'

// Akşam duvarı: sağ üstteki lambadan yayılan sıcak ışık. Kapsayıcıda "isolate" olmalı.
export function EveningWall({ on }) {
  return <div aria-hidden="true" className={`evening-wall pointer-events-none absolute inset-0 -z-10 transition-opacity duration-1000 ${on ? 'opacity-100' : 'opacity-0'}`} />
}

// compact: yazılar gizlenir (always) ya da yalnızca telefonda gizlenir (phone)
export default function MoodToggle({ evening, setEvening, compact = '', className = '' }) {
  const label = compact === 'always' ? 'sr-only' : compact === 'phone' ? 'sr-only sm:not-sr-only' : ''
  return (
    <div role="group" aria-label="Işık" className={`pointer-events-auto flex shrink-0 gap-0.5 rounded-full bg-white/85 p-0.5 shadow-sm backdrop-blur ${className}`}>
      {[[false, 'Gündüz', DAY], [true, 'Akşam', NIGHT]].map(([v, t, d]) => (
        <button key={t} type="button" onClick={() => setEvening(v)} aria-pressed={evening === v} title={t} className={`inline-flex min-h-[30px] min-w-[34px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 font-ui text-xs font-medium transition-colors ${evening === v ? 'bg-moss text-cream' : 'text-moss hover:bg-moss/10'}`}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
          <span className={label}>{t}</span>
        </button>
      ))}
    </div>
  )
}
