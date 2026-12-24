import { useState } from 'react'
import { KEEP_DAYS, deleteFirstDay } from '../lib/firstDay.js'

const day = (d) => new Date(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })

// Saklama süresi dolan ilk gün fotoğrafları. Hepsi seçili gelir; anlaşmazlığı süren müşterinin işareti kaldırılır.
// Fotoğrafı hiç yüklenmemiş yarım kayıtlar da listelenir: onlarda da müşterinin adı durur.
export default function OldPhotos({ rows, onDeleted }) {
  const [keep, setKeep] = useState([])
  const [open, setOpen] = useState(false)
  const [sure, setSure] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(0)
  if (!rows.length) return done ? <p role="status" className="mt-5 rounded-lg bg-mint p-4 text-sm font-medium text-moss">{done} eski kayıt silindi.</p> : null
  const chosen = rows.filter((r) => !keep.includes(r.id))
  const toggle = (id) => { setSure(false); setKeep((k) => (k.includes(id) ? k.filter((x) => x !== id) : [...k, id])) }
  const remove = async () => {
    setBusy(true); setError('')
    const { ids, error } = await deleteFirstDay(chosen)
    setBusy(false); setSure(false)
    if (ids.length) { setDone((n) => n + ids.length); onDeleted(ids) }
    if (error) setError(ids.length ? `${ids.length} kayıt silindi, kalanlar silinemedi. Yeniden deneyin.` : 'Silinemedi. Bağlantınızı kontrol edip yeniden deneyin.')
  }
  return (
    <section aria-labelledby="eski-kayitlar" className="mt-5 rounded-lg border border-brass/50 bg-white p-4 text-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div>
          <h2 id="eski-kayitlar" className="font-ui text-base font-semibold">{KEEP_DAYS} günü dolan {rows.length} kayıt var</h2>
          <p className="mt-1 text-ink/70">Müşteriye verdiğimiz sözü tutmak için silinmeleri gerekir.</p>
        </div>
        <button type="button" onClick={() => { setOpen(!open); setSure(false) }} aria-expanded={open} className="min-h-[44px] rounded-full border border-moss px-5 font-medium text-moss hover:bg-mint">{open ? 'Listeyi kapat' : 'Listeyi aç'}</button>
      </div>
      {open && (
        <>
          <p className="mt-4 text-ink/70">Anlaşmazlığı süren bir müşteri varsa işaretini kaldırın, onun kaydı kalır.</p>
          <ul className="mt-2 max-h-80 divide-y divide-ink/10 overflow-y-auto border-y border-ink/10">
            {rows.map((r) => (
              <li key={r.id}>
                <label className="flex min-h-[48px] cursor-pointer items-center gap-3 py-2">
                  <input type="checkbox" checked={!keep.includes(r.id)} disabled={busy} onChange={() => toggle(r.id)} className="h-5 w-5 shrink-0 accent-[#1F3529]" />
                  <span className="min-w-0"><span className="block font-medium">Sipariş {r.order_no} · {r.customer}</span><span className="block text-xs text-ink/65">{day(r.created_at)}{r.uploaded_at ? '' : ' · fotoğraf yüklenmemiş'}</span></span>
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {sure
              ? <><span>{chosen.length} kayıt kalıcı olarak silinsin mi? Geri alınamaz.</span>
                <button type="button" onClick={remove} disabled={busy} className="min-h-[44px] rounded-full bg-red-700 px-5 font-medium text-white disabled:opacity-60">{busy ? 'Siliniyor…' : 'Evet, sil'}</button>
                <button type="button" onClick={() => setSure(false)} disabled={busy} className="min-h-[44px] px-2 underline">Vazgeç</button></>
              : <button type="button" onClick={() => setSure(true)} disabled={!chosen.length} className="min-h-[44px] rounded-full bg-moss px-5 font-medium text-cream disabled:opacity-40">{chosen.length ? `Seçili ${chosen.length} kaydı sil` : 'Seçili kayıt yok'}</button>}
          </div>
        </>
      )}
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
    </section>
  )
}
