import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { shrinkPhoto } from '../lib/photo.js'
import { setPlantPhoto } from '../lib/myPlants.js'
import { FirstDayArt } from './FirstDayBanner.jsx'

// Bitkilerim kartında: bitkinin eve geldiği günün fotoğrafı. Gönderilene kadar yalnızca bu cihazda kalır.
// 30 günlük garanti için 48 saat içinde /ilk-gun sayfasından gönderilir (fotoğraf ve geliş günü oraya hazır gider); until: son gün (süre geçtiyse boş).
export default function FirstDayPhoto({ x, title, say, until }) {
  const input = useRef(null)
  const [state, setState] = useState('')
  const pick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setState('bekle')
    try {
      const ok = setPlantPhoto(x.id, await shrinkPhoto(file))
      setState(ok ? '' : 'dolu')
      if (ok) say(`${title}: ilk gün fotoğrafı eklendi.`)
    } catch { setState('hata') }
  }
  const link = 'py-1.5 underline underline-offset-4 hover:text-moss-light'
  return (
    <div className="mt-4 rounded-2xl border border-brass/35 p-3.5 font-ui text-sm">
      <input ref={input} type="file" accept="image/*" onChange={pick} className="sr-only" tabIndex={-1} aria-hidden="true" />
      {x.photo ? (
        <>
          <p className="font-medium">{x.sent ? 'İlk gün fotoğrafı gönderildi' : 'İlk gün fotoğrafı kayıtlı'}</p>
          {!x.sent && <p className="mt-0.5 leading-snug text-ink/70">{until ? <>30 günlük garanti için bir adım kaldı: fotoğrafı <b className="font-medium text-ink">en geç {until}</b> günü, ilk 48 saat dolmadan bize gönderin.</> : 'Fotoğraf yalnızca bu cihazda duruyor.'}</p>}
          {!x.sent && until && (
            <Link to="/ilk-gun" state={{ plant: x.id }} className="mt-3 block rounded-full bg-moss px-3 py-3 text-center text-sm font-medium text-cream transition-colors hover:bg-moss-dark">Bize gönderin</Link>
          )}
          <div className="mt-1 flex flex-wrap gap-x-5 text-moss">
            <a href={x.photo} download={`${x.slug}-ilk-gun.jpg`} className={link}>Fotoğrafı indir</a>
            <button onClick={() => input.current.click()} className={link}>Değiştir</button>
            <button onClick={() => { setPlantPhoto(x.id, ''); say(`${title}: ilk gün fotoğrafı kaldırıldı.`) }} className={link}>Kaldır</button>
          </div>
        </>
      ) : (
        <div className="flex items-center gap-4">
          <FirstDayArt className="h-20 w-16 shrink-0" />
          <div className="min-w-0">
            <p className="font-medium">İlk gün fotoğrafı</p>
            <p className="mt-0.5 leading-snug text-ink/70">{until ? <>Bitkinizin tamamı görünsün. 30 günlük garanti için <b className="font-medium text-ink">en geç {until}</b> günü, ilk 48 saat dolmadan bize göndermeniz gerekir.</> : 'Bitkinizin ilk günlerinden bir fotoğraf ekleyin; ne kadar büyüdüğünü ileride görün.'}</p>
            <button onClick={() => input.current.click()} disabled={state === 'bekle'} className="mt-2 rounded-full border border-moss px-4 py-2 text-xs font-medium text-moss transition-colors hover:bg-moss hover:text-cream disabled:opacity-60">{state === 'bekle' ? 'Hazırlanıyor…' : 'Fotoğraf ekle'}</button>
          </div>
        </div>
      )}
      {(state === 'dolu' || state === 'hata') && <p role="alert" className="mt-2 text-xs text-[#B5533C]">{state === 'dolu' ? 'Tarayıcının kayıt alanı dolu, fotoğraf saklanamadı.' : 'Bu dosya açılamadı. Başka bir fotoğraf deneyin.'}</p>}
    </div>
  )
}
