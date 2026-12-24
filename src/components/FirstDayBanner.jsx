import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { firstDayReady } from '../lib/firstDay.js'

export function FirstDayArt({ className = '' }) {
  return (
    <svg viewBox="0 0 60 76" className={className} aria-hidden="true">
    <path d="M4 14V4h10M46 4h10v10M56 62v10H46M14 72H4V62" fill="none" stroke="#B08D57" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    {[-46, 46, -20, 22, 0].map((r) => <path key={r} transform={`translate(30 46) rotate(${r})`} d="M0 0C-8-7-9-22 0-31C9-22 8-7 0 0Z" fill={Math.abs(r) > 40 ? '#7FA27C' : r ? '#4E7A54' : '#386343'} />)}
    <path d="M19 45h22l-2.5 20h-17z" fill="#C2683F" />
  </svg>
  )
}

// Bakım kartlığındaki QR /bakim'ı açar; yeni teslim alan müşteri fotoğraf sayfasına buradan geçer.
// Veritabanı kurulumu (supabase/ilk-gun-fotografi.sql) yapılana kadar görünmez.
export default function FirstDayBanner({ className = '' }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    firstDayReady().then((ok) => alive && setReady(ok))
    return () => { alive = false }
  }, [])
  if (!ready) return null
  return (
    <aside className={`mx-auto flex max-w-3xl flex-col gap-5 rounded-3xl bg-mint p-5 sm:flex-row sm:items-center sm:p-6 ${className}`}>
      <div className="flex min-w-0 flex-1 items-center gap-5">
        <FirstDayArt className="h-24 w-[4.75rem] shrink-0" />
        <div>
          <h2 className="font-serif text-2xl font-medium leading-tight sm:text-3xl">Bitkiniz yeni mi geldi?</h2>
          <p className="mt-1.5 font-ui text-sm leading-relaxed text-ink/75">48 saat içinde fotoğrafını gönderin, 30 günlük garantiniz geçerli olsun.</p>
        </div>
      </div>
      <Link to="/ilk-gun" className="btn-primary shrink-0 text-center">Fotoğraf gönderin</Link>
    </aside>
  )
}
