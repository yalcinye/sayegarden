import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { FIRST_DAY_BUCKET, onTime } from '../lib/firstDay.js'
import OldPhotos from './OldPhotos.jsx'

const when = (d) => new Date(d).toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const dayText = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
const local = (d) => { const x = new Date(d); return new Date(x - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 16) }
const PAGE = 24

function Card({ row, url, onChange, onDelete }) {
  const [at, setAt] = useState(row.delivered_at ? local(row.delivered_at) : '')
  const [edit, setEdit] = useState(false)
  const [sure, setSure] = useState(false)
  const [error, setError] = useState('')
  const ok = onTime(row)
  const save = async (e) => {
    e.preventDefault()
    const delivered_at = at ? new Date(at).toISOString() : null
    const { error } = await supabase.from('first_day_photos').update({ delivered_at }).eq('id', row.id)
    if (error) return setError(error.message)
    setEdit(false); onChange({ ...row, delivered_at })
  }
  const remove = async () => {
    const file = await supabase.storage.from(FIRST_DAY_BUCKET).remove([`${row.id}.jpg`])
    const { error } = file.error ? file : await supabase.from('first_day_photos').delete().eq('id', row.id)
    if (error) return setError(error.message)
    onDelete(row.id)
  }
  return (
    <li className="overflow-hidden rounded-lg bg-white shadow-sm">
      <a href={url} target="_blank" rel="noreferrer" className="block bg-sand">{url ? <img src={url} alt={`Sipariş ${row.order_no}, ilk gün`} className="aspect-[4/3] w-full object-contain" /> : <span className="grid aspect-[4/3] place-items-center text-sm text-ink/60">Fotoğraf açılamadı</span>}</a>
      <div className="p-4 text-sm">
        <p className="text-xl font-bold">Sipariş {row.order_no}</p>
        <p className="text-ink/70">{row.customer}</p>
        <p className={`mt-3 rounded-md px-3 py-2 font-medium ${ok ? 'bg-mint text-moss' : 'bg-red-50 text-red-700'}`}>{ok ? '48 saat içinde gönderilmiş' : '48 saat geçtikten sonra gönderilmiş'}</p>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <dt className="text-ink/60">Fotoğraf</dt><dd>{when(row.uploaded_at)}</dd>
          <dt className="text-ink/60">Teslim</dt><dd>{row.delivered_at ? when(row.delivered_at) : <>{dayText(row.arrived_on)} <span className="text-ink/60">(müşteri yazdı)</span></>}</dd>
        </dl>
        {edit && (
          <form onSubmit={save} className="mt-3">
            <label className="block text-xs text-ink/70">Kargonun teslim saati<input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} className="mt-1 w-full rounded-md border border-ink/20 px-3 py-2 text-base" /></label>
            <button className="mt-2 rounded-full bg-moss px-4 py-2 text-xs font-medium text-cream">Kaydet</button><button type="button" onClick={() => setEdit(false)} className="ml-3 py-2 text-xs underline">Vazgeç</button>
          </form>
        )}
        {error && <p role="alert" className="mt-2 text-red-700">{error}</p>}
        <div className="mt-3 flex gap-4 text-xs text-moss">
          {sure ? <span>Fotoğraf kalıcı olarak silinsin mi? <button onClick={remove} className="ml-2 py-1 font-semibold text-red-700 underline">Evet, sil</button><button onClick={() => setSure(false)} className="ml-3 py-1 underline">Vazgeç</button></span>
            : <>{!edit && <button onClick={() => setEdit(true)} className="py-1 underline">Teslim saatini yaz</button>}<button onClick={() => setSure(true)} className="py-1 text-ink/60 underline">Sil</button></>}
        </div>
      </div>
    </li>
  )
}

// /admin/ilk-gun: sipariş numarası ya da adla arama. Arama boşken son gelenler görünür.
export default function FirstDayPhotos({ old, onOldDeleted }) {
  const [query, setQuery] = useState('')
  const [asked, setAsked] = useState('')
  const [rows, setRows] = useState(null)
  const [urls, setUrls] = useState({})
  const [more, setMore] = useState(false)
  const [error, setError] = useState('')
  const load = useCallback(async (text, from = 0) => {
    setError('')
    let q = supabase.from('first_day_photos').select('*').not('uploaded_at', 'is', null).order('uploaded_at', { ascending: false }).range(from, from + PAGE)
    const no = text.replace(/[^0-9A-Za-z-]/g, '').toUpperCase()
    if (text) q = /\d/.test(text) ? q.eq('order_no', no) : q.ilike('customer', `%${text.replace(/[%_\\]/g, '')}%`)
    const { data, error } = await q
    if (error) { setRows((r) => r || []); return setError(/first_day_photos/.test(error.message) ? 'Fotoğraf bölümü veritabanında henüz kurulmamış.' : error.message) }
    const page = data.slice(0, PAGE)
    if (page.length) {
      const s = await supabase.storage.from(FIRST_DAY_BUCKET).createSignedUrls(page.map((r) => `${r.id}.jpg`), 3600)
      setUrls((u) => ({ ...u, ...Object.fromEntries(page.map((r, i) => [r.id, s.data?.[i]?.signedUrl])) }))
    }
    setMore(data.length > PAGE)
    setAsked(text)
    setRows((r) => (from ? [...r, ...page] : page))
  }, [])
  useEffect(() => { load('') }, [load])
  return (
    <>
      <h1 className="text-2xl font-bold">İlk gün fotoğrafları</h1>
      <OldPhotos rows={old} onDeleted={(ids) => { onOldDeleted(ids); setRows((l) => l?.filter((x) => !ids.includes(x.id))) }} />
      <form onSubmit={(e) => { e.preventDefault(); load(query.trim()) }} className="mt-5 flex max-w-xl gap-2">
        <input type="search" aria-label="Sipariş numarası ya da ad" placeholder="Sipariş numarası ya da ad" value={query} onChange={(e) => { setQuery(e.target.value); if (!e.target.value) load('') }} className="min-w-0 flex-1 rounded-full border border-ink/20 bg-white px-5 py-3 text-base focus:border-moss focus:outline-none" />
        <button className="btn-primary">Ara</button>
      </form>
      {error && <p role="alert" className="mt-6 rounded-md bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {!rows && <p className="mt-6 text-ink/60">Yükleniyor…</p>}
      {rows && !error && <p className="mt-6 text-sm text-ink/70" role="status">{asked ? (rows.length ? `“${asked}” için ${rows.length}${more ? '+' : ''} fotoğraf` : `“${asked}” için fotoğraf bulunamadı. Numara yanlış yazılmış olabilir; müşterinin adıyla da arayın.`) : rows.length ? 'Son gelenler' : 'Henüz fotoğraf gelmedi.'}</p>}
      {rows?.length > 0 && <ul className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rows.map((r) => <Card key={r.id} row={r} url={urls[r.id]} onChange={(n) => setRows((l) => l.map((x) => (x.id === n.id ? n : x)))} onDelete={(id) => { onOldDeleted([id]); setRows((l) => l.filter((x) => x.id !== id)) }} />)}</ul>}
      {more && <button onClick={() => load(asked, rows.length)} className="btn-ghost mt-8">Daha fazla göster</button>}
    </>
  )
}
