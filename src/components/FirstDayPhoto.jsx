import { useRef, useState } from 'react'
import { shrinkPhoto } from '../lib/photo.js'
import { setPlantPhoto } from '../lib/myPlants.js'
import { wa, ext } from '../lib/whatsapp.js'

// Bitkilerim kartında: bitkinin eve geldiği günün fotoğrafı. Fotoğraf yalnızca bu cihazda kalır.
export default function FirstDayPhoto({ x, title, say, day }) {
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
          <p className="font-medium">İlk gün fotoğrafı kayıtlı</p>
          <p className="mt-0.5 leading-snug text-ink/70">Dilerseniz fotoğrafı bize de gönderin; bitkinizin nasıl ulaştığını birlikte görelim.</p>
          <div className="mt-1 flex flex-wrap gap-x-5 text-moss">
            <a href={wa(`Merhaba, bitkim elime ulaştı.\nBitkim: ${x.name}\nGeldiği gün: ${day}\nFotoğrafını bu sohbete ekliyorum.`)} {...ext} className={link}>WhatsApp’ı açın</a>
            <a href={x.photo} download={`${x.slug}-ilk-gun.jpg`} className={link}>Fotoğrafı indir</a>
            <button onClick={() => input.current.click()} className={link}>Değiştir</button>
            <button onClick={() => { setPlantPhoto(x.id, ''); say(`${title}: ilk gün fotoğrafı kaldırıldı.`) }} className={link}>Kaldır</button>
          </div>
          <p className="mt-1 text-xs text-ink/55">Sohbet açılınca fotoğrafı kendiniz ekleyin.</p>
        </>
      ) : (
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 60 76" className="h-20 w-16 shrink-0" aria-hidden="true">
            <path d="M4 14V4h10M46 4h10v10M56 62v10H46M14 72H4V62" fill="none" stroke="#B08D57" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            {[-46, 46, -20, 22, 0].map((r) => <path key={r} transform={`translate(30 46) rotate(${r})`} d="M0 0C-8-7-9-22 0-31C9-22 8-7 0 0Z" fill={Math.abs(r) > 40 ? '#7FA27C' : r ? '#4E7A54' : '#386343'} />)}
            <path d="M19 45h22l-2.5 20h-17z" fill="#C2683F" />
          </svg>
          <div className="min-w-0">
            <p className="font-medium">İlk gün fotoğrafı</p>
            <p className="mt-0.5 leading-snug text-ink/70">Bitkiniz geldiği gün tamamı görünecek şekilde çekin; ne kadar büyüdüğünü ileride görün.</p>
            <button onClick={() => input.current.click()} disabled={state === 'bekle'} className="mt-2 rounded-full border border-moss px-4 py-2 text-xs font-medium text-moss transition-colors hover:bg-moss hover:text-cream disabled:opacity-60">{state === 'bekle' ? 'Hazırlanıyor…' : 'Fotoğraf ekle'}</button>
          </div>
        </div>
      )}
      {(state === 'dolu' || state === 'hata') && <p role="alert" className="mt-2 text-xs text-[#B5533C]">{state === 'dolu' ? 'Tarayıcının kayıt alanı dolu, fotoğraf saklanamadı.' : 'Bu dosya açılamadı. Başka bir fotoğraf deneyin.'}</p>}
    </div>
  )
}
