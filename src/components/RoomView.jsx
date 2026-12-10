import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import PlantArt from './PlantArt.jsx'
import { potColors } from '../data/products.js'
import { plantName } from '../lib/plants.js'

// "Odanızda görün": müşteri odasının fotoğrafına bitkiyi yerleştirir.
// Fotoğraf yalnızca tarayıcıda işlenir; hiçbir yere yüklenmez.

// Fotoğrafı olmayanlar için çizilmiş örnek oda.
const SAMPLE = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1100">
<defs>
<linearGradient id="w" x1="0" x2="1"><stop offset="0" stop-color="#EDE6DA"/><stop offset=".55" stop-color="#F6F1E8"/><stop offset="1" stop-color="#E4DCCE"/></linearGradient>
<linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B99872"/><stop offset="1" stop-color="#9A7A56"/></linearGradient>
<linearGradient id="sun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF8E6" stop-opacity=".9"/><stop offset="1" stop-color="#FFF8E6" stop-opacity="0"/></linearGradient>
<radialGradient id="sh"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1600" height="1100" fill="url(#w)"/>
<rect x="980" y="120" width="420" height="560" rx="6" fill="#DCE5E4"/>
<rect x="980" y="120" width="420" height="560" rx="6" fill="none" stroke="#FBF8F2" stroke-width="22"/>
<path d="M1190 120V680M980 400H1400" stroke="#FBF8F2" stroke-width="14"/>
<path d="M980 680L700 1100H1400L1400 680Z" fill="url(#sun)" opacity=".55"/>
<rect y="820" width="1600" height="280" fill="url(#fl)"/>
<path d="M0 820H1600" stroke="#8C6E4E" stroke-width="4"/>
${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 200 - 40} 1100L${i * 120 + 300} 820" stroke="#8F7150" stroke-opacity=".35" stroke-width="3"/>`).join('')}
<rect x="0" y="806" width="1600" height="16" fill="#F3EEE5"/>
<ellipse cx="420" cy="905" rx="380" ry="24" fill="url(#sh)"/>
<rect x="90" y="640" width="660" height="230" rx="40" fill="#7D8A76"/>
<rect x="60" y="590" width="120" height="270" rx="44" fill="#6F7C68"/>
<rect x="660" y="590" width="120" height="270" rx="44" fill="#6F7C68"/>
<rect x="150" y="560" width="250" height="150" rx="34" fill="#87947F"/>
<rect x="420" y="560" width="250" height="150" rx="34" fill="#87947F"/>
<rect x="210" y="610" width="120" height="80" rx="18" fill="#D9B48C"/>
<rect x="110" y="860" width="16" height="40" fill="#5B4632"/><rect x="714" y="860" width="16" height="40" fill="#5B4632"/>
<rect x="270" y="230" width="300" height="210" fill="#F7F3EC" stroke="#3B4A3F" stroke-width="10"/>
<path d="M300 410C360 330 420 380 470 300C500 340 520 360 540 410Z" fill="#B9A27C" opacity=".7"/>
</svg>`)

function useImage(src) {
  const [img, setImg] = useState(null)
  useEffect(() => {
    if (!src) return setImg(null)
    const i = new Image()
    i.onload = () => setImg(i)
    i.src = src
  }, [src])
  return img
}

const Icon = ({ d, ...p }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}><path d={d} /></svg>
)

export default function RoomView({ product, pot: initialPot, onClose }) {
  const [src, setSrc] = useState(null)
  const photo = useImage(src)
  const [pot, setPot] = useState(initialPot || potColors[0].id)
  const potHex = potColors.find((c) => c.id === pot)?.hex
  const big = product.size === 'Büyük'
  const [place, setPlace] = useState({ x: 0.5, y: 0.9, h: big ? 0.62 : 0.46, flip: false })
  const [box, setBox] = useState(null)
  const [busy, setBusy] = useState(false)
  const [hint, setHint] = useState(true)
  const wrap = useRef(null)
  const art = useRef(null)
  const pointers = useRef(new Map())
  const start = useRef(null)
  const fileInput = useRef(null)
  const cameraInput = useRef(null)

  // Açıkken sayfa kaymasın; Esc ile kapanır.
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [onClose])

  useEffect(() => () => { if (src?.startsWith('blob:')) URL.revokeObjectURL(src) }, [src])
  useEffect(() => {
    if (!hint || !src) return
    const t = setTimeout(() => setHint(false), 5000)
    return () => clearTimeout(t)
  }, [hint, src])

  // Fotoğrafı ekrana sığdır.
  useEffect(() => {
    if (!photo || !wrap.current) return
    const fit = () => {
      const { width, height } = wrap.current.getBoundingClientRect()
      const k = Math.min(width / photo.naturalWidth, height / photo.naturalHeight)
      setBox({ w: photo.naturalWidth * k, h: photo.naturalHeight * k })
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [photo])

  const pick = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setSrc(URL.createObjectURL(file))
    setPlace({ x: 0.5, y: 0.9, h: big ? 0.62 : 0.46, flip: false })
    setHint(true)
  }

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  const snapshot = () => {
    const ps = [...pointers.current.values()]
    start.current = { place, ps, d: ps.length > 1 ? dist(ps[0], ps[1]) : 0, mid: ps.length > 1 ? { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 } : ps[0] }
  }
  const down = (e) => {
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* yoksay */ }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    snapshot()
    setHint(false)
  }
  const move = (e) => {
    if (!pointers.current.has(e.pointerId) || !box) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const s = start.current
    const ps = [...pointers.current.values()]
    if (ps.length > 1 && s.d) {
      const mid = { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 }
      setPlace({ ...s.place, h: clamp(s.place.h * (dist(ps[0], ps[1]) / s.d), 0.12, 1.4), x: clamp(s.place.x + (mid.x - s.mid.x) / box.w, 0, 1), y: clamp(s.place.y + (mid.y - s.mid.y) / box.h, 0.1, 1.05) })
    } else {
      setPlace({ ...s.place, x: clamp(s.place.x + (ps[0].x - s.mid.x) / box.w, 0, 1), y: clamp(s.place.y + (ps[0].y - s.mid.y) / box.h, 0.1, 1.05) })
    }
  }
  const up = (e) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size) snapshot()
  }
  const wheel = (e) => setPlace((p) => ({ ...p, h: clamp(p.h * (e.deltaY < 0 ? 1.06 : 0.94), 0.12, 1.4) }))

  // Görüntüyü kaydet ya da paylaş: fotoğraf + bitki tek resim olur.
  const save = useCallback(async () => {
    if (!photo || !art.current) return
    setBusy(true)
    try {
      const k = Math.min(1, 2000 / Math.max(photo.naturalWidth, photo.naturalHeight))
      const cw = Math.round(photo.naturalWidth * k), ch = Math.round(photo.naturalHeight * k)
      const c = document.createElement('canvas')
      c.width = cw; c.height = ch
      const ctx = c.getContext('2d')
      ctx.drawImage(photo, 0, 0, cw, ch)
      const svg = art.current.cloneNode(true)
      const ph = place.h * ch, pw = ph * 0.6
      svg.setAttribute('width', String(Math.round(pw)))
      svg.setAttribute('height', String(Math.round(ph)))
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg))
      const plant = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url })
      ctx.save()
      ctx.translate(place.x * cw, place.y * ch - ph)
      if (place.flip) { ctx.scale(-1, 1) }
      ctx.drawImage(plant, -pw / 2, 0, pw, ph)
      ctx.restore()
      ctx.font = `${Math.round(cw / 60)}px "DM Sans", sans-serif`
      ctx.fillStyle = 'rgba(255,255,255,.85)'
      ctx.textAlign = 'right'
      ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 6
      ctx.fillText('Saye Plant', cw - cw / 50, ch - cw / 50)
      const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9))
      const file = new File([blob], `saye-plant-${product.slug}.jpg`, { type: 'image/jpeg' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `${product.name} odamda` }).catch(() => {})
      } else {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = file.name
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 4000)
      }
    } finally {
      setBusy(false)
    }
  }, [photo, place, product])

  const btn = 'inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-ui text-sm font-medium transition-colors'
  const ph = box ? place.h * box.h : 0

  // Sayfa geçiş efektinin içinde kalmasın diye doğrudan <body>'ye çizilir.
  return createPortal(
    <div className="fixed inset-0 z-[70] flex flex-col bg-[#131A15] text-cream" role="dialog" aria-modal="true" aria-label="Odanızda görün">
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="font-serif text-2xl leading-tight">Odanızda görün</p>
          <p className="truncate font-ui text-xs text-cream/60">{product.name}</p>
        </div>
        <button onClick={onClose} aria-label="Kapat" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream/10 hover:bg-cream/20">
          <Icon d="M6 6l12 12M18 6L6 18" />
        </button>
      </div>

      <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={pick} />
      <input ref={cameraInput} type="file" accept="image/*" capture="environment" className="hidden" onChange={pick} />

      {!src ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-6 pb-10 text-center">
          <PlantArt product={product} potColor={potHex} className="h-56 w-auto sm:h-72" />
          <div className="max-w-md">
            <h2 className="font-serif text-4xl leading-tight">Bitkiniz evinizde nasıl duracak?</h2>
            <p className="mt-3 font-ui text-sm leading-relaxed text-cream/70">Bitkiyi koymak istediğiniz köşenin fotoğrafını çekin. Parmağınızla taşıyın, iki parmakla büyütüp küçültün, saksı rengini deneyin.</p>
          </div>
          <div className="flex w-full max-w-sm flex-col gap-3">
            <button onClick={() => cameraInput.current.click()} className={`${btn} bg-cream text-moss hover:bg-white`}>
              <Icon d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z" /> Fotoğraf çek
            </button>
            <button onClick={() => fileInput.current.click()} className={`${btn} border border-cream/30 hover:bg-cream/10`}>
              <Icon d="M4 5h16v14H4zM4 15l4-4 5 5M14 13l2-2 4 4M15 9h.01" /> Galeriden seç
            </button>
            <button onClick={() => setSrc(SAMPLE)} className="font-ui text-sm text-cream/70 underline-offset-4 hover:text-cream hover:underline">Örnek odada dene</button>
          </div>
          <p className="max-w-xs font-ui text-xs text-cream/45">Fotoğrafınız yalnızca bu cihazda kalır, hiçbir yere yüklenmez.</p>
        </div>
      ) : (
        <>
          <div ref={wrap} className="relative mx-3 min-h-0 flex-1 sm:mx-6">
            {box && (
              <div className="absolute left-1/2 top-1/2 touch-none select-none overflow-hidden rounded-lg" style={{ width: box.w, height: box.h, transform: 'translate(-50%, -50%)' }} onWheel={wheel}>
                <img src={src} alt="Odanızın fotoğrafı" className="pointer-events-none h-full w-full" draggable="false" />
                <div
                  className="absolute cursor-grab active:cursor-grabbing"
                  style={{ width: ph * 0.6, height: ph, left: place.x * box.w - ph * 0.3, top: place.y * box.h - ph, transform: place.flip ? 'scaleX(-1)' : undefined }}
                  onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
                >
                  <PlantArt ref={art} product={product} potColor={potHex} className="pointer-events-none h-full w-full" />
                </div>
                {hint && (
                  <p className="pointer-events-none absolute inset-x-0 top-3 mx-auto w-max max-w-[90%] rounded-full bg-black/55 px-4 py-2 text-center font-ui text-xs text-white">Bitkiyi sürükleyin · iki parmakla büyütün</p>
                )}
              </div>
            )}
          </div>

          <div className="space-y-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
            <div className="mx-auto flex max-w-2xl items-center gap-3">
              <span className="font-ui text-xs text-cream/60">Boyut</span>
              <input type="range" min="12" max="140" value={Math.round(place.h * 100)} onChange={(e) => setPlace((p) => ({ ...p, h: e.target.value / 100 }))} className="flex-1 accent-[#C3CFBC]" aria-label="Bitkinin boyutu" />
              <button onClick={() => setPlace((p) => ({ ...p, flip: !p.flip }))} aria-label="Bitkiyi aynala" title="Aynala" className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 hover:bg-cream/20">
                <Icon d="M12 3v18M8 7L3 12l5 5M16 7l5 5-5 5" />
              </button>
            </div>
            <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2" role="group" aria-label="Saksı rengi">
                {potColors.map((c) => (
                  <button key={c.id} onClick={() => setPot(c.id)} aria-label={`${c.name} saksı`} aria-pressed={pot === c.id} className={`h-8 w-8 rounded-full border border-white/20 ring-2 ring-offset-2 ring-offset-[#131A15] ${pot === c.id ? 'ring-cream' : 'ring-transparent'}`} style={{ background: c.hex }} />
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={() => fileInput.current.click()} className={`${btn} border border-cream/30 px-4 hover:bg-cream/10`}>Fotoğrafı değiştir</button>
                <button onClick={save} disabled={busy} className={`${btn} bg-cream px-4 text-moss hover:bg-white disabled:opacity-60`}>
                  <Icon d="M12 4v11M7 10l5 5 5-5M5 20h14" /> {busy ? 'Hazırlanıyor…' : 'Kaydet'}
                </button>
              </div>
            </div>
            <p className="text-center font-ui text-[11px] text-cream/45">Çizim, {plantName(product)} bitkisinin saksısıyla temsilî görünümüdür; boyutu fotoğrafınıza göre ayarlayın.</p>
          </div>
        </>
      )}
    </div>,
    document.body
  )
}
