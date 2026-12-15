import { useState } from 'react'
import { downloadCareCalendar, feedDates } from '../lib/calendar.js'

const fmt = (d) => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })

// "Takvimime ekle": su haznesi ve besin hatırlatmalarını telefon takvimine ekler.
export default function CalendarButton({ name, weeks = 4, slug, className = '' }) {
  const [done, setDone] = useState(false)
  const feed = feedDates()[0]
  return (
    <div className={`flex flex-col gap-4 rounded-2xl bg-mint/60 p-5 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <div className="flex gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-cream text-moss" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M12 12.8c-1.4 1.9-2 3-2 3.8a2 2 0 004 0c0-.8-.6-1.9-2-3.8z" /></svg>
        </span>
        <div className="font-ui">
          <p className="font-medium text-ink">Hatırlatmaları takviminize ekleyin</p>
          <p className="mt-0.5 text-sm leading-relaxed text-ink/65">{weeks >= 4 ? 'Ayda bir' : `${weeks} haftada bir`} “haznenize bakın” hatırlatması{feed ? `, ${fmt(feed.date)} itibarıyla da besin günleri` : ''}. Telefonunuzun kendi takviminde çalışır.</p>
        </div>
      </div>
      <button onClick={() => { downloadCareCalendar(name, weeks, slug); setDone(true) }} className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-3 font-ui text-sm font-medium transition-colors ${done ? 'bg-moss-light text-cream' : 'bg-moss text-cream hover:bg-moss-dark'}`}>
        {done ? 'Takvim dosyası indirildi' : 'Takvimime ekle'}
      </button>
    </div>
  )
}
