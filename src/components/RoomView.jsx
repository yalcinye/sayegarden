import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import PlantArt, { plantHeightCm } from './PlantArt.jsx'
import { potColors } from '../data/products.js'
import { useProducts } from '../products.jsx'
import { useCart } from '../cart.jsx'
import { plantName } from '../lib/plants.js'

// "Odanızda görün": odanın fotoğrafına bitki, GERÇEK BOYUYLA yerleştirilir.
// Ölçek perspektiften gelir: yerdeki bir noktanın görüntüdeki yeri, kameraya uzaklığını verir.
//   bitkinin piksel boyu = (bitki boyu / kamera yüksekliği) × (taban çizgisi − göz hizası çizgisi)
// Böylece bitkiyi odanın gerisine çektikçe kendiliğinden küçülür, öne çektikçe büyür.
// Fotoğraf yalnızca tarayıcıda işlenir; hiçbir yere yüklenmez.

const sample = () => {
  const narrow = typeof window !== 'undefined' && window.innerWidth < 640
  return {
    src: `https://images.unsplash.com/photo-1779119507174-377fd3d44785?q=80&auto=format&fit=crop&crop=right&${narrow ? 'w=1000&h=1400' : 'w=1800&h=1200'}`,
    horizon: 0.06, camH: 190, floor: 0.8, at: narrow ? [0.45, 0.9] : [0.38, 0.9],
  }
}
const CAM_HEIGHTS = [[100, 'Oturarak'], [120, 'Bel'], [140, 'Göğüs'], [160, 'Göz']]
const POT_BOTTOM = 986 // PlantArt'ta saksının alt kenarı (1000 birimlik çizimde)

const Icon = ({ d, size = 20, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}><path d={d} /></svg>
)
const I = {
  close: 'M6 6l12 12M18 6L6 18', camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z', image: 'M4 5h16v14H4zM4 15l4-4 5 5M14 13l2-2 4 4M15 9h.01',
  flip: 'M12 3v18M8 7L3 12l5 5M16 7l5 5-5 5', plus: 'M12 5v14M5 12h14', trash: 'M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12', save: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  bag: 'M6 8h12l-1 12H7zM9 8a3 3 0 016 0', ruler: 'M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2', back: 'M15 18l-6-6 6-6',
}
const minBase = (sc) => Math.max(sc.floor || 0, sc.horizon + 0.04)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const cm = (n) => (n >= 100 ? `${(n / 100).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} m` : `${n} cm`)

function loadImage(src) {
  return new Promise((ok, no) => {
    const i = new Image()
    i.crossOrigin = 'anonymous'
    i.onload = () => ok(i)
    i.onerror = no
    i.src = src
  })
}

// Fotoğrafın ışığı: bölge bölge parlaklık ve sıcaklık. Bitkiler buna göre tonlanır.
function lightMap(img) {
  const c = document.createElement('canvas')
  c.width = 16; c.height = 16
  const ctx = c.getContext('2d', { willReadFrequently: true })
  try {
    ctx.drawImage(img, 0, 0, 16, 16)
    const d = ctx.getImageData(0, 0, 16, 16).data
    const cells = []
    for (let i = 0; i < 256; i++) {
      const [r, g, b] = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]
      cells.push({ l: (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255, warm: (r - b) / 255 })
    }
    const side = (x0, x1) => { let s = 0, n = 0; for (let y = 0; y < 16; y++) for (let x = x0; x < x1; x++) { s += cells[y * 16 + x].l; n++ } return s / n }
    return { cells, lightFrom: side(0, 8) > side(8, 16) ? -1 : 1 }
  } catch {
    return null
  }
}
function toneAt(map, x, y) {
  if (!map) return { b: 1, w: 0 }
  let l = 0, w = 0, n = 0
  for (let dy = -3; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
    const cx = clamp(Math.round(x * 15) + dx, 0, 15), cy = clamp(Math.round(y * 15) + dy, 0, 15)
    const c = map.cells[cy * 16 + cx]; l += c.l; w += c.warm; n++
  }
  l /= n; w /= n
  return { b: clamp(0.62 + l * 0.62, 0.68, 1.1), w: clamp(w * 0.9, 0, 0.22) }
}
const filterOf = (t) => `brightness(${t.b.toFixed(3)}) sepia(${t.w.toFixed(3)}) saturate(${(0.92 + t.b * 0.08).toFixed(3)})`

// Tek bir bitki: boyu perspektiften hesaplanır, gölgesi yere düşer.
function Placed({ item, box, horizon, camH, selected, light, onDown, artRef }) {
  const art = useRef(null)
  const [top, setTop] = useState(200)
  useLayoutEffect(() => {
    const g = art.current?.querySelector('[data-plant]')
    if (!g) return
    const bb = g.getBBox()
    const k = item.product.size === 'Büyük' ? 1 : 0.76
    setTop(Math.min(762, 772 + bb.y * k))
  }, [item.product])
  const h = plantHeightCm(item.product)
  const px = Math.max(8, (h / camH) * (item.base - horizon) * box.h)
  const u = px / (POT_BOTTOM - top)
  const W = 600 * u, H = 1000 * u
  const left = item.x * box.w - W / 2, topPx = item.base * box.h - POT_BOTTOM * u
  const tone = toneAt(light, item.x, item.base)
  const flip = item.flip ? 'scaleX(-1)' : ''
  const setRef = (el) => { art.current = el; artRef(item.uid, el, { left, top: topPx, W, H, tone }) }
  return (
    <>
      {/* yere düşen gölge */}
      <div className="pointer-events-none absolute" style={{ left, top: topPx, width: W, height: H, transformOrigin: `50% ${(POT_BOTTOM / 10).toFixed(1)}%`, transform: `scaleY(.28) skewX(${(light?.lightFrom ?? 1) * -38}deg) ${flip}`, filter: 'brightness(0) blur(6px)', opacity: 0.22 }}>
        <PlantArt product={item.product} potColor="#000" className="h-full w-full" />
      </div>
      <div className="pointer-events-none absolute" style={{ left, top: topPx, width: W, height: H, transform: flip, filter: filterOf(tone) }}>
        <PlantArt ref={setRef} product={item.product} potColor={potColors.find((c) => c.id === item.pot)?.hex} className="h-full w-full" />
      </div>
      <div
        data-handle
        className="absolute cursor-grab touch-none active:cursor-grabbing"
        style={{ left: left + W * 0.22, top: item.base * box.h - px, width: W * 0.56, height: px }}
        onPointerDown={(e) => onDown(e, item.uid)}
      />
      {selected && (
        <div className="pointer-events-none absolute rounded-[50%] border-2 border-dashed border-white/70" style={{ left: item.x * box.w - W * 0.27, top: item.base * box.h - W * 0.05, width: W * 0.54, height: W * 0.1 }} />
      )}
      {selected && (
        <div className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap rounded-full bg-black/60 px-2.5 py-1 font-ui text-[11px] text-white backdrop-blur" style={{ left: item.x * box.w, top: Math.max(4, item.base * box.h - px - 30) }}>
          {plantName(item.product)} · {cm(h)}
        </div>
      )}
    </>
  )
}

export default function RoomView({ product, pot: initialPot, onClose }) {
  const { products } = useProducts()
  const { add } = useCart()
  const [scene, setScene] = useState(null) // { src, img, horizon, camH, light }
  const [items, setItems] = useState([])
  const [sel, setSel] = useState(null)
  const [box, setBox] = useState(null)
  const [mode, setMode] = useState('start') // start | edit | pick | measure
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [hint, setHint] = useState(true)
  const [added, setAdded] = useState(false)
  const wrap = useRef(null)
  const stage = useRef(null)
  const drag = useRef(null)
  const arts = useRef({})
  const fileInput = useRef(null)
  const nextId = useRef(1)

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [onClose])

  useEffect(() => {
    if (!scene?.img || !wrap.current) return
    const fit = () => {
      if (!wrap.current) return
      const { width, height } = wrap.current.getBoundingClientRect()
      if (!width || !height) return
      const k = Math.min(width / scene.img.naturalWidth, height / scene.img.naturalHeight)
      setBox({ w: scene.img.naturalWidth * k, h: scene.img.naturalHeight * k })
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [scene?.img, mode])

  useEffect(() => {
    if (!hint || mode !== 'edit') return
    const t = setTimeout(() => setHint(false), 6000)
    return () => clearTimeout(t)
  }, [hint, mode])

  const newItem = (p, x, base, pot) => ({ uid: nextId.current++, product: p, pot: pot || potColors[0].id, x, base, flip: false })

  const open = useCallback(async (src, horizon = 0.5, camH = 140, at = [0.5, 0.86], floor = 0) => {
    setBusy(true); setNote('')
    try {
      const img = await loadImage(src)
      const it = newItem(product, at[0], at[1], initialPot)
      setScene({ src, img, horizon, camH, floor, light: lightMap(img) })
      setItems([it]); setSel(it.uid); setHint(true); setAdded(false); setMode('edit')
    } catch {
      setNote('Fotoğraf açılamadı. Lütfen başka bir fotoğraf deneyin.')
    } finally {
      setBusy(false)
    }
  }, [product, initialPot])

  const pick = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) open(URL.createObjectURL(file))
  }

  // --- Sürükleme: bitki yerde kayar, boyu kendiliğinden değişir.
  const toLocal = (e) => {
    const r = stage.current.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
  }
  const onDown = (e, uid) => {
    if (mode !== 'edit') return
    e.stopPropagation()
    const el = e.currentTarget
    try { el.setPointerCapture(e.pointerId) } catch { /* yoksay */ }
    const it = items.find((i) => i.uid === uid)
    const [x, y] = toLocal(e)
    drag.current = { uid, dx: it.x - x, dy: it.base - y }
    setSel(uid); setHint(false)
    el.onpointermove = (ev) => {
      const [mx, my] = toLocal(ev)
      const d = drag.current
      if (!d) return
      setItems((list) => list.map((i) => (i.uid === d.uid ? { ...i, x: clamp(mx + d.dx, 0.02, 0.98), base: clamp(my + d.dy, minBase(scene), 1.02) } : i)))
    }
    el.onpointerup = el.onpointercancel = () => { el.onpointermove = null; drag.current = null }
  }
  // Boş bir yere dokununca seçili bitki oraya gider.
  const onStageTap = (e) => {
    if (mode !== 'edit' || !sel || e.target.closest('[data-handle]')) return
    const [x, y] = toLocal(e)
    if (y <= minBase(scene)) return
    setItems((list) => list.map((i) => (i.uid === sel ? { ...i, x: clamp(x, 0.02, 0.98), base: clamp(y, minBase(scene), 1.02) } : i)))
    setHint(false)
  }
  const onHorizonDown = (e) => {
    e.stopPropagation()
    const el = e.currentTarget
    try { el.setPointerCapture(e.pointerId) } catch { /* yoksay */ }
    el.onpointermove = (ev) => {
      const [, y] = toLocal(ev)
      setScene((s) => ({ ...s, horizon: clamp(y, 0.02, 0.9) }))
    }
    el.onpointerup = el.onpointercancel = () => { el.onpointermove = null }
  }

  const selected = items.find((i) => i.uid === sel)
  const update = (patch) => setItems((list) => list.map((i) => (i.uid === sel ? { ...i, ...patch } : i)))
  const addPlant = (p) => {
    const n = items.length
    const x = clamp((selected?.x ?? 0.5) + (n % 2 ? 0.24 : -0.24) * Math.ceil(n / 2), 0.1, 0.9)
    const it = newItem(p, x, clamp(selected?.base ?? 0.85, minBase(scene), 1), selected?.pot)
    setItems((l) => [...l, it]); setSel(it.uid); setAdded(false); setMode('edit')
  }
  const remove = () => {
    const rest = items.filter((i) => i.uid !== sel)
    setItems(rest); setSel(rest[rest.length - 1]?.uid ?? null)
  }
  const addAll = () => {
    items.forEach((i) => add(i.product.id, i.pot, 1))
    setAdded(true)
  }

  // --- Kaydet / paylaş: fotoğraf + gölgeler + bitkiler tek resim.
  const save = useCallback(async () => {
    if (!scene || !box) return
    setBusy(true); setNote('')
    try {
      const img = scene.img
      const k = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight))
      const cw = Math.round(img.naturalWidth * k), ch = Math.round(img.naturalHeight * k)
      const s = cw / box.w
      const c = document.createElement('canvas')
      c.width = cw; c.height = ch
      const ctx = c.getContext('2d')
      ctx.drawImage(img, 0, 0, cw, ch)
      const filters = 'filter' in ctx
      for (const it of [...items].sort((a, b) => a.base - b.base)) {
        const a = arts.current[it.uid]
        if (!a?.el) continue
        const svg = a.el.cloneNode(true)
        svg.setAttribute('width', String(Math.round(a.W * s)))
        svg.setAttribute('height', String(Math.round(a.H * s)))
        const pic = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg)))
        const L = a.left * s, T = a.top * s, W = a.W * s, H = a.H * s
        const foot = H * (POT_BOTTOM / 1000)
        if (filters) {
          ctx.save()
          ctx.globalAlpha = 0.22
          ctx.filter = `brightness(0) blur(${Math.round(6 * s)}px)`
          ctx.translate(L + W / 2, T + foot)
          ctx.transform(1, 0, 0, 0.28, 0, 0)
          ctx.transform(1, 0, Math.tan(((scene.light?.lightFrom ?? 1) * -38 * Math.PI) / 180), 1, 0, 0)
          if (it.flip) ctx.scale(-1, 1)
          ctx.drawImage(pic, -W / 2, -foot, W, H)
          ctx.restore()
        }
        ctx.save()
        if (filters) ctx.filter = filterOf(a.tone)
        ctx.translate(L + W / 2, T)
        if (it.flip) ctx.scale(-1, 1)
        ctx.drawImage(pic, -W / 2, 0, W, H)
        ctx.restore()
      }
      ctx.font = `${Math.round(cw / 55)}px "DM Sans", sans-serif`
      ctx.fillStyle = 'rgba(255,255,255,.9)'
      ctx.textAlign = 'right'
      ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 8
      ctx.fillText('Saye Plant', cw - cw / 45, ch - cw / 45)
      const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9))
      const file = new File([blob], 'saye-plant-odam.jpg', { type: 'image/jpeg' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Saye Plant odamda' }).catch(() => {})
      } else {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = file.name
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 4000)
      }
    } catch {
      setNote('Resim hazırlanamadı. Ekran görüntüsü alarak da kaydedebilirsiniz.')
    } finally {
      setBusy(false)
    }
  }, [scene, box, items])

  const btn = 'inline-flex whitespace-nowrap items-center justify-center gap-2 rounded-full font-ui text-sm font-medium transition-colors disabled:opacity-60'
  const sorted = useMemo(() => [...items].sort((a, b) => a.base - b.base), [items])
  const setArt = useCallback((uid, el, m) => { if (el) arts.current[uid] = { el, ...m } }, [])

  return createPortal(
    <div className="fixed inset-0 z-[70] flex flex-col bg-[#101611] text-cream" role="dialog" aria-modal="true" aria-label="Odanızda görün">
      <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={pick} />

      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          {(mode === 'pick' || mode === 'measure') && (
            <button onClick={() => setMode('edit')} aria-label="Geri" className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full hover:bg-cream/10"><Icon d={I.back} /></button>
          )}
          <div className="min-w-0">
            <p className="font-serif text-2xl leading-tight">{mode === 'pick' ? 'Bitki ekle' : mode === 'measure' ? 'Ölçüyü ayarla' : 'Odanızda görün'}</p>
            <p className="truncate font-ui text-xs text-cream/55">{mode === 'edit' && selected ? `${selected.product.name} · gerçek boyuyla` : product.name}</p>
          </div>
        </div>
        <button onClick={onClose} aria-label="Kapat" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream/10 hover:bg-cream/20"><Icon d={I.close} /></button>
      </div>

      {mode === 'start' && (
        <div className="flex flex-1 flex-col items-center justify-center gap-7 overflow-y-auto px-6 pb-10 text-center">
          <div className="relative">
            <div className="absolute inset-x-10 bottom-1 h-5 rounded-[50%] bg-black/60 blur-md" />
            <PlantArt product={product} potColor={potColors.find((c) => c.id === initialPot)?.hex} className="relative h-56 w-auto sm:h-72" />
          </div>
          <div className="max-w-md">
            <p className="font-ui text-xs tracking-[0.12em] text-[#C3CFBC]">GERÇEK BOYUYLA · yaklaşık {cm(plantHeightCm(product))}</p>
            <h2 className="mt-3 font-serif text-4xl leading-tight">Bitkiniz evinizde nasıl duracak?</h2>
            <p className="mt-3 font-ui text-sm leading-relaxed text-cream/70">Köşenizin fotoğrafını çekin, bitkiyi yere yerleştirin. Odanın gerisine çektikçe küçülür, öne aldıkça büyür; tıpkı gerçeği gibi.</p>
          </div>
          <div className="flex w-full max-w-sm flex-col gap-3">
            <CameraButton onShot={(src, horizon) => open(src, horizon, 140)} onFallback={() => fileInput.current.click()} className={`${btn} bg-cream px-5 py-3.5 text-moss hover:bg-white`} />
            <button onClick={() => fileInput.current.click()} className={`${btn} border border-cream/25 px-5 py-3.5 hover:bg-cream/10`}><Icon d={I.image} /> Galeriden seç</button>
            <button onClick={() => { const s = sample(); open(s.src, s.horizon, s.camH, s.at, s.floor) }} disabled={busy} className="mt-1 font-ui text-sm text-cream/70 underline-offset-4 hover:text-cream hover:underline">{busy ? 'Açılıyor…' : 'Örnek odada dene'}</button>
          </div>
          {note && <p role="alert" className="font-ui text-sm text-[#E8B98F]">{note}</p>}
          <p className="max-w-xs font-ui text-xs text-cream/40">Fotoğrafınız yalnızca bu cihazda kalır, hiçbir yere yüklenmez.</p>
        </div>
      )}

      {scene && mode !== 'start' && (
        <div ref={wrap} className={`relative mx-3 min-h-0 flex-1 sm:mx-6 ${mode === 'pick' ? 'hidden' : ''}`}>
          {box && (
            <div ref={stage} className="absolute left-1/2 top-1/2 touch-none select-none overflow-hidden rounded-xl" style={{ width: box.w, height: box.h, transform: 'translate(-50%, -50%)' }} onPointerDown={onStageTap}>
              <img src={scene.src} alt="Odanızın fotoğrafı" className="pointer-events-none h-full w-full" draggable="false" />
              {sorted.map((it) => (
                <Placed key={it.uid} item={it} box={box} horizon={scene.horizon} camH={scene.camH} light={scene.light} selected={mode === 'edit' && it.uid === sel} onDown={onDown} artRef={setArt} />
              ))}
              {mode === 'measure' && (
                <div className="absolute inset-x-0 z-10 -translate-y-1/2 cursor-ns-resize py-4" style={{ top: scene.horizon * box.h }} onPointerDown={onHorizonDown}>
                  <div className="border-t-2 border-dashed border-[#E8B98F]" />
                  <span className="absolute left-2 top-1/2 translate-y-2 rounded-full bg-[#E8B98F] px-2.5 py-1 font-ui text-[11px] font-medium text-moss">Göz hizası · {cm(scene.camH)} · sürükleyin</span>
                </div>
              )}
              {hint && mode === 'edit' && (
                <p className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-max max-w-[92%] rounded-full bg-black/60 px-4 py-2 text-center font-ui text-xs text-white backdrop-blur">Bitkiyi sürükleyin ya da yere dokunun · uzaklaştıkça küçülür</p>
              )}
            </div>
          )}
        </div>
      )}

      {mode === 'edit' && selected && (
        <div className="space-y-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            <div className="flex items-center gap-2" role="group" aria-label="Saksı rengi">
              {potColors.map((c) => (
                <button key={c.id} onClick={() => update({ pot: c.id })} aria-label={`${c.name} saksı`} aria-pressed={selected.pot === c.id} className={`h-8 w-8 rounded-full border border-white/20 ring-2 ring-offset-2 ring-offset-[#101611] ${selected.pot === c.id ? 'ring-cream' : 'ring-transparent'}`} style={{ background: c.hex }} />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button onClick={() => update({ flip: !selected.flip })} aria-label="Aynala" title="Aynala" className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 hover:bg-cream/20"><Icon d={I.flip} /></button>
              <button onClick={() => setMode('measure')} aria-label="Ölçüyü ayarla" title="Ölçüyü ayarla" className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 hover:bg-cream/20"><Icon d={I.ruler} /></button>
              {items.length > 1 && <button onClick={remove} aria-label="Bu bitkiyi kaldır" title="Kaldır" className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 hover:bg-cream/20"><Icon d={I.trash} /></button>}
            </div>
          </div>
          <div className="mx-auto grid max-w-2xl grid-cols-[auto_auto_minmax(0,1fr)] gap-2">
            <button onClick={() => setMode('pick')} className={`${btn} border border-cream/25 px-3.5 py-3 hover:bg-cream/10 sm:px-4`}><Icon d={I.plus} size={18} /> Bitki</button>
            <button onClick={save} disabled={busy} className={`${btn} border border-cream/25 px-3.5 py-3 hover:bg-cream/10 sm:px-4`}><Icon d={I.save} size={18} /> {busy ? '…' : 'Kaydet'}</button>
            {added ? (
              <Link to="/sepet" onClick={onClose} className={`${btn} bg-[#C3CFBC] px-4 py-3 text-moss`}>Eklendi · Sepete git</Link>
            ) : (
              <button onClick={addAll} className={`${btn} bg-cream px-3 py-3 text-moss hover:bg-white`}><Icon d={I.bag} size={18} /> Sepete ekle{items.length > 1 ? ` (${items.length})` : ''}</button>
            )}
          </div>
          {note && <p role="alert" className="text-center font-ui text-xs text-[#E8B98F]">{note}</p>}
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 font-ui text-[11px] text-cream/45">
            <span>{items.length > 1 ? 'Düzenlemek için bir bitkiye dokunun.' : 'Boy tutmuyor mu? Cetvelden ölçüyü ayarlayın.'}</span>
            <button onClick={() => fileInput.current.click()} className="shrink-0 underline underline-offset-2 hover:text-cream">Fotoğrafı değiştir</button>
          </div>
        </div>
      )}

      {mode === 'measure' && scene && (
        <div className="space-y-4 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
          <p className="mx-auto max-w-2xl font-ui text-sm leading-relaxed text-cream/75">Turuncu çizgiyi duvarda, telefonun fotoğrafı çektiği yüksekliğe getirin. Telefonu dik ve düz tuttuysanız çizgi ortada kalır. Boylar buna göre hesaplanır.</p>
          <div className="mx-auto max-w-2xl">
            <p className="font-ui text-xs text-cream/55">Fotoğrafı hangi yükseklikten çektiniz?</p>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {CAM_HEIGHTS.map(([v, t]) => (
                <button key={v} onClick={() => setScene((s) => ({ ...s, camH: v }))} aria-pressed={scene.camH === v} className={`rounded-lg border px-2 py-2.5 font-ui text-xs transition-colors ${scene.camH === v ? 'border-cream bg-cream text-moss' : 'border-cream/20 hover:border-cream/50'}`}>
                  <span className="block font-medium">{t}</span><span className="block opacity-70">{cm(v)}</span>
                </button>
              ))}
            </div>
          </div>
          <button onClick={() => setMode('edit')} className={`${btn} mx-auto flex w-full max-w-2xl bg-cream px-5 py-3 text-moss hover:bg-white`}>Tamam</button>
        </div>
      )}

      {mode === 'pick' && (
        <div className="flex-1 overflow-y-auto px-4 pb-8 sm:px-6">
          <p className="mx-auto mb-4 max-w-3xl font-ui text-sm text-cream/60">Yanına bir bitki daha koyun; hepsi gerçek boylarıyla yerleşir.</p>
          <div className="mx-auto grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
            {products.map((p) => (
              <button key={p.id} onClick={() => addPlant(p)} className="flex flex-col items-center overflow-hidden rounded-xl bg-cream/5 pb-3 text-center ring-1 ring-cream/10 transition hover:bg-cream/10">
                <PlantArt product={p} potColor={potColors[0].hex} className="h-40 w-full" />
                <span className="mt-1 block px-2 font-serif text-lg leading-tight">{p.name}</span>
                <span className="block font-ui text-xs text-cream/55">Yaklaşık {cm(plantHeightCm(p))}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>,
    document.body
  )
}

// Telefonda kamerayı sayfanın içinde açar; çekim anında telefonun eğimini ölçer,
// böylece göz hizası çizgisi kendiliğinden doğru yere gelir.
function CameraButton({ onShot, onFallback, className }) {
  const [on, setOn] = useState(false)
  const [level, setLevel] = useState(null)
  const video = useRef(null)
  const stream = useRef(null)
  const tilt = useRef(null)
  const onTilt = useRef((e) => { if (e.beta != null) { tilt.current = e.beta; setLevel(e.beta) } })

  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    window.removeEventListener('deviceorientation', onTilt.current)
  }
  useEffect(() => stop, [])

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia) { onFallback(); return }
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        await DeviceOrientationEvent.requestPermission().catch(() => {})
      }
      window.addEventListener('deviceorientation', onTilt.current)
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1920 } }, audio: false })
      setOn(true)
      requestAnimationFrame(() => { if (video.current) { video.current.srcObject = stream.current; video.current.play().catch(() => {}) } })
    } catch {
      stop()
      onFallback()
    }
  }
  const shoot = () => {
    const v = video.current
    if (!v?.videoWidth) return
    const c = document.createElement('canvas')
    c.width = v.videoWidth; c.height = v.videoHeight
    c.getContext('2d').drawImage(v, 0, 0)
    // Göz hizası: telefon aşağı bakıyorsa çizgi yukarı kayar. Ana kameranın görüş açısı ~66° (uzun kenar).
    const long = Math.max(c.width, c.height)
    const vFov = 2 * Math.atan(Math.tan((33 * Math.PI) / 180) * (c.height / long))
    const down = tilt.current == null ? 0 : ((90 - tilt.current) * Math.PI) / 180
    const horizon = clamp(0.5 - Math.tan(down) / (2 * Math.tan(vFov / 2)), 0.05, 0.85)
    c.toBlob((b) => { stop(); setOn(false); onShot(URL.createObjectURL(b), horizon) }, 'image/jpeg', 0.92)
  }
  const ok = level != null && Math.abs(90 - level) < 6

  return (
    <>
      <button onClick={start} className={className}><Icon d={I.camera} /> Kamerayı aç</button>
      {on && createPortal(
        <div className="fixed inset-0 z-[80] flex flex-col bg-black">
          <video ref={video} playsInline muted className="min-h-0 flex-1 object-cover" />
          <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-white/50" />
          <div className="absolute inset-x-0 top-4 flex justify-center px-4">
            <span className={`rounded-full px-4 py-2 text-center font-ui text-xs font-medium text-white ${ok ? 'bg-[#25D366]' : 'bg-black/60'}`}>
              {level == null ? 'Bitkiyi koyacağınız köşeye doğrultun, zemin görünsün' : ok ? 'Harika, telefon düz' : 'Telefonu dik ve düz tutun'}
            </span>
          </div>
          <div className="flex items-center justify-between bg-black px-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5">
            <button onClick={() => { stop(); setOn(false) }} className="font-ui text-sm text-white/80">Vazgeç</button>
            <button onClick={shoot} aria-label="Fotoğraf çek" className="h-[72px] w-[72px] rounded-full border-4 border-white bg-white/20 transition active:scale-95" />
            <span className="w-12" />
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
