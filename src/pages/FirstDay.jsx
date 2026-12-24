import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { sendFirstDay, FirstDayError } from '../lib/firstDay.js'
import { iso, today, plusDays, useMyPlants, patchPlant } from '../lib/myPlants.js'
import { wa, ext } from '../lib/whatsapp.js'
import useTitle, { useDescription } from '../lib/useTitle.js'

const field = 'mt-2 w-full rounded-xl border border-ink/25 bg-white px-4 py-3.5 font-ui text-base focus:border-moss focus:outline-none focus:ring-1 focus:ring-moss'
const Corners = () => <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-4 h-[calc(100%-2rem)] w-[calc(100%-2rem)] text-brass" aria-hidden="true"><path d="M0 14V0H14M86 0H100V14M100 86V100H86M14 100H0V86" fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" /></svg>

// /ilk-gun: bakım kartındaki QR'dan (/foto) ya da Bitkilerim'den açılır; Bitkilerim'den gelince kayıtlı fotoğraf ve geliş günü hazırdır. Müşteri sipariş numarasını yazar, fotoğrafı ekler; giriş gerekmez.
export default function FirstDay() {
  useTitle('İlk gün fotoğrafı')
  useDescription('Bitkinizin ilk gün fotoğrafını gönderin, 30 günlük Saye garantisi geçerli olsun.')
  const [params] = useSearchParams()
  const plantId = useLocation().state?.plant
  const plant = useMyPlants().find((x) => x.id === plantId)
  const [order, setOrder] = useState(params.get('siparis') || '')
  const [name, setName] = useState('')
  const [arrived, setArrived] = useState(plant?.since || iso(today()))
  const [other, setOther] = useState(Boolean(plant) && plant.since < iso(plusDays(today(), -1)))
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)
  const input = useRef(null)
  useEffect(() => {
    if (!file) return setPreview('')
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  // Bitkilerim'de kayıtlı fotoğraf bir kez hazır gelir
  useEffect(() => {
    if (!plant?.photo) return
    let alive = true
    fetch(plant.photo).then((r) => r.blob()).then((b) => alive && setFile((f) => f || b)).catch(() => {})
    return () => { alive = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    if (!file) return setError('Önce bitkinizin fotoğrafını ekleyin.')
    setBusy(true); setError('')
    try { setDone(await sendFirstDay({ order, name, arrived, file })); if (plant) patchPlant(plant.id, { sent: true }); window.scrollTo(0, 0) } catch (x) { setError(x instanceof FirstDayError ? x.message : 'Şu an gönderilemedi. Yeniden deneyin.') }
    setBusy(false)
  }
  const days = [[iso(today()), 'Bugün'], [iso(plusDays(today(), -1)), 'Dün']]

  if (done) return (
    <section className="bg-moss text-cream">
      <div className="container-x grid min-h-[70vh] items-center gap-10 py-14 md:grid-cols-2 lg:gap-20">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-xs p-8 md:max-w-sm"><img src={preview} alt="Gönderdiğiniz fotoğraf" className="h-full w-full rounded-lg object-cover" /><Corners /></div>
        <div role="status">
          <h1 className="h-display text-5xl sm:text-6xl">Fotoğrafınız bize ulaştı</h1>
          <dl className="mt-7 grid max-w-sm grid-cols-[auto_1fr] gap-x-6 gap-y-2 font-ui text-sm">
            <dt className="text-cream/70">Sipariş</dt><dd className="font-medium">{order}</dd>
            <dt className="text-cream/70">Gönderildi</dt><dd className="font-medium">{done.toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</dd>
          </dl>
          <p className="mt-6 max-w-md font-ui leading-relaxed text-cream/80">Başka bir şey yapmanıza gerek yok. Bitkiniz 30 gün içinde solarsa sipariş numaranızla bize yazın.</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 font-ui">
            <Link to="/bitkilerim" className="rounded-full bg-cream px-7 py-3.5 font-medium text-moss transition-colors hover:bg-white">Su günlerini takip edin</Link>
            <Link to="/bakim" className="text-sm underline underline-offset-4">Bakım rehberi</Link>
          </div>
        </div>
      </div>
    </section>
  )
  return (
    <section className="container-x py-8 lg:py-14">
      <form onSubmit={submit} className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2 lg:gap-16">
        <div className="md:order-2">
          <h1 className="h-display text-5xl sm:text-6xl">İlk gün fotoğrafı</h1>
          <p className="mt-4 font-ui leading-relaxed text-ink/75">Bitkiniz geldikten sonraki 48 saat içinde bir fotoğrafını gönderin, 30 günlük garantiniz geçerli olsun.</p>
          <div className="mt-6 md:hidden"><Picker {...{ preview, input }} /></div>
          <label className="mt-7 block font-ui text-sm font-medium">Sipariş numarası
            <input value={order} onChange={(e) => setOrder(e.target.value)} required maxLength={20} autoComplete="off" autoCapitalize="characters" className={field} />
            <span className="mt-1.5 block text-xs font-normal text-ink/60">Bakım kartınızın arkasında yazar. Bulamazsanız WhatsApp’tan bize sorun.</span>
          </label>
          <label className="mt-5 block font-ui text-sm font-medium">Adınız soyadınız
            <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={80} autoComplete="name" className={field} />
          </label>
          <fieldset className="mt-5 font-ui text-sm">
            <legend className="font-medium">Bitkiniz ne zaman geldi?</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[...days, ['', 'Daha önce']].map(([v, t]) => {
                const on = v ? !other && arrived === v : other
                return <button type="button" key={t} aria-pressed={on} onClick={() => { setOther(!v); setArrived(v || iso(plusDays(today(), -2))) }} className={`rounded-xl border px-2 py-3.5 transition-colors ${on ? 'border-moss bg-mint/60 ring-1 ring-moss' : 'border-ink/20 hover:border-moss/50'}`}>{t}</button>
              })}
            </div>
            {other && <input type="date" aria-label="Geldiği gün" required value={arrived} min={iso(plusDays(today(), -60))} max={iso(today())} onChange={(e) => setArrived(e.target.value)} className={field} />}
          </fieldset>
          {error && <p role="alert" className="mt-5 rounded-xl bg-[#F8E4DC] px-4 py-3 font-ui text-sm text-[#8F3D29]">{error}</p>}
          <button disabled={busy} className="btn-primary mt-7 w-full disabled:opacity-60">{busy ? 'Gönderiliyor…' : 'Fotoğrafı gönder'}</button>
          <p className="mt-4 font-ui text-xs leading-relaxed text-ink/60">Yazdıklarınızı ve fotoğrafınızı yalnızca garanti takibi için kullanırız; sitede yayınlanmaz. Sorun yaşarsanız <a href={wa('Merhaba, ilk gün fotoğrafımı siteden gönderemedim.')} {...ext} className="underline underline-offset-2">bize yazın</a>.</p>
        </div>
        <div className="hidden md:order-1 md:block"><Picker {...{ preview, input }} /></div>
        <input ref={input} type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile(f); setError('') } e.target.value = '' }} className="sr-only" tabIndex={-1} aria-hidden="true" />
      </form>
    </section>
  )
}

function Picker({ preview, input }) {
  return (
    <button type="button" onClick={() => input.current.click()} className="group relative grid aspect-square w-full place-items-center overflow-hidden rounded-3xl bg-mint text-moss md:aspect-[4/5]">
      {preview
        ? <><img src={preview} alt="Seçtiğiniz fotoğraf" className="absolute inset-0 h-full w-full object-cover" /><span className="absolute bottom-8 rounded-full bg-cream/95 px-5 py-2.5 font-ui text-sm font-medium shadow-lg shadow-black/15">Fotoğrafı değiştir</span></>
        : <span className="px-8 text-center">
          <svg viewBox="-60 -66 120 70" className="mx-auto h-32 w-52 sm:h-40 sm:w-64" aria-hidden="true">{[[-52, 0.8, '#7FA27C'], [52, 0.8, '#7FA27C'], [-26, 1, '#4E7A54'], [28, 0.98, '#4E7A54'], [0, 1.16, '#386343']].map(([r, k, c]) => <path key={r} transform={`translate(0 -22) rotate(${r}) scale(${k})`} d="M0 0C-11-9-12-27 0-38C12-27 11-9 0 0Z" fill={c} />)}<path d="M-15-24H15L12 0H-12Z" fill="#C2683F" /><path d="M4-24H15L12 0H3Z" fill="#000" opacity=".1" /></svg>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-moss px-6 py-3.5 font-ui font-medium text-cream transition-colors group-hover:bg-moss-dark">Fotoğraf ekleyin</span>
          <span className="mt-3 block font-ui text-sm text-ink/70">Bitkinizin tamamı görünsün</span>
        </span>}
      <Corners />
    </button>
  )
}
