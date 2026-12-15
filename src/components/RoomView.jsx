import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import PlantArt, { plantHeightCm } from './PlantArt.jsx'
import { potColors, stands, stones, standPrice, stonePrice, STAND_LIFT_CM } from '../data/products.js'
import { useProducts } from '../products.jsx'
import { useCart, tl } from '../cart.jsx'
import { plantName, guideFor } from '../lib/plants.js'

// "Odanızda görün"
// 1) Canlı AR: bitkinin 3B modeli, telefon kamerasında zemine GERÇEK BOYUYLA konur (Android: WebXR, iPhone: AR Quick Look).
//    Ölçek sabittir; müşteri büyütüp küçültemez, etrafında dolaşabilir.
// 2) Fotoğraf: odanın fotoğrafına aynı 3B bitkinin görüntüsü konur. Boy perspektiften hesaplanır:
//    bitkinin piksel boyu = (bitki boyu / kamera yüksekliği) × (taban çizgisi − göz hizası çizgisi)
// Fotoğraflar yalnızca tarayıcıda işlenir; hiçbir yere yüklenmez.

const load3d = () => import('../lib/plant3d.js')
const loadViewer = () => import('@google/model-viewer')

const sample = () => {
  const narrow = typeof window !== 'undefined' && window.innerWidth < 640
  return {
    src: `https://images.unsplash.com/photo-1779119507174-377fd3d44785?q=80&auto=format&fit=crop&crop=right&${narrow ? 'w=1000&h=1400' : 'w=1800&h=1200'}`,
    horizon: 0.06, camH: 190, floor: 0.8, at: narrow ? [0.45, 0.9] : [0.38, 0.9],
  }
}
const CAM_HEIGHTS = [[100, 'Oturarak'], [120, 'Bel'], [140, 'Göğüs'], [160, 'Göz']]

const Icon = ({ d, size = 20, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}><path d={d} /></svg>
)
const I = {
  close: 'M6 6l12 12M18 6L6 18', camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z', image: 'M4 5h16v14H4zM4 15l4-4 5 5M14 13l2-2 4 4M15 9h.01',
  rotate: 'M20 12a8 8 0 11-2.3-5.6M20 4v5h-5', plus: 'M12 5v14M5 12h14', trash: 'M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12', save: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  bag: 'M6 8h12l-1 12H7zM9 8a3 3 0 016 0', ruler: 'M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2', back: 'M15 18l-6-6 6-6',
  info: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 8h.01',
  ar: 'M12 2l8 4.5v9L12 20l-8-4.5v-9zM12 11l8-4.5M12 11v9M12 11L4 6.5', room: 'M3 10l9-6 9 6v10H3zM9 20v-6h6v6',
}
const minBase = (sc) => Math.max(sc.floor || 0, sc.horizon + 0.04)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const cm = (n) => (n >= 100 ? `${(n / 100).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} m` : `${n} cm`)
const potHex = (id) => potColors.find((c) => c.id === id)?.hex ?? potColors[0].hex
const opts3d = (stand, stone) => ({ stand: stands.find((s) => s.id === stand)?.hex || '', stone: stones.find((s) => s.id === stone)?.hex || '' })
const isTouch = () => typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches

function loadImage(src) {
  return new Promise((ok, no) => {
    const i = new Image()
    i.crossOrigin = 'anonymous'
    i.onload = () => ok(i)
    i.onerror = no
    i.src = src
  })
}

// 3B modelden üretilen görüntüler (fotoğraf modu) — aynı bitki/renk/açı bir kez çizilir.
const spriteCache = new Map()
export function sprite(product, pot, az, stand = '', stone = '') {
  const key = `${product.id}|${product.size}|${pot}|${az}|${stand}|${stone}`
  if (!spriteCache.has(key)) {
    spriteCache.set(key, load3d().then(({ renderSprite }) => {
      const s = renderSprite(product, potHex(pot), az, 1000, opts3d(stand, stone))
      return { url: s.canvas.toDataURL('image/png'), w: s.canvas.width, h: s.canvas.height, footY: s.footY, footX: s.footX, topY: s.topY, heightCm: s.heightCm }
    }))
  }
  return spriteCache.get(key)
}
// 3B dosya (GLB) — bitki ve seçim (saksı, stand, taş) başına bir kez. AR de aynı dosyayı açar.
const glbCache = new Map()
function glbUrl(product, { pot, stand, stone }) {
  const key = `${product.id}|${product.size}|${pot}|${stand}|${stone}`
  if (!glbCache.has(key)) glbCache.set(key, load3d().then(({ plantGLB }) => plantGLB(product, potHex(pot), opts3d(stand, stone))).then(({ blob, info }) => ({ url: URL.createObjectURL(blob), info })))
  return glbCache.get(key)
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
  return { b: clamp(0.66 + l * 0.55, 0.7, 1.08), w: clamp(w * 0.8, 0, 0.2) }
}
const filterOf = (t) => `brightness(${t.b.toFixed(3)}) sepia(${t.w.toFixed(3)})`

// Yerleşimin ölçüleri: sahnedeki piksel kutusu.
function layout(item, sp, box, scene) {
  const h = sp.heightCm || plantHeightCm(item.product)
  const px = Math.max(8, (h / scene.camH) * (item.base - scene.horizon) * box.h)
  const H = px / (sp.footY - sp.topY)
  const W = H * (sp.w / sp.h)
  const pw = ((2 * (item.product.size === 'Büyük' ? 17 : 13)) / h) * px // saksı genişliği (piksel)
  return { h, px, W, H, pw, left: item.x * box.w - sp.footX * W, top: item.base * box.h - sp.footY * H }
}

function Placed({ item, sp, box, scene, selected, onDown }) {
  const L = layout(item, sp, box, scene)
  const tone = toneAt(scene.light, item.x, item.base)
  const lightFrom = scene.light?.lightFrom ?? 1
  return (
    <>
      {/* temas gölgesi ve yere düşen gölge */}
      <div className="pointer-events-none absolute rounded-[50%]" style={{ left: item.x * box.w - L.pw * 0.95, top: item.base * box.h - L.pw * 0.2, width: L.pw * 1.9, height: L.pw * 0.4, background: 'radial-gradient(closest-side, rgba(0,0,0,.45), rgba(0,0,0,0))' }} />
      <img src={sp.url} alt="" className="pointer-events-none absolute max-w-none" style={{ left: L.left, top: L.top, width: L.W, height: L.H, transformOrigin: `${sp.footX * 100}% ${sp.footY * 100}%`, transform: `scaleY(.26) skewX(${lightFrom * -40}deg)`, filter: 'brightness(0) blur(5px)', opacity: 0.2 }} />
      <img src={sp.url} alt={plantName(item.product)} className="pointer-events-none absolute max-w-none" style={{ left: L.left, top: L.top, width: L.W, height: L.H, filter: filterOf(tone) }} />
      <div data-handle className="absolute cursor-grab touch-none active:cursor-grabbing" style={{ left: item.x * box.w - Math.max(L.pw * 0.8, L.W * 0.22), top: item.base * box.h - L.px, width: Math.max(L.pw * 1.6, L.W * 0.44), height: L.px + L.pw * 0.2 }} onPointerDown={(e) => onDown(e, item.uid)} />
      {selected && (
        <>
          <div className="pointer-events-none absolute rounded-[50%] border-2 border-dashed border-white/75" style={{ left: item.x * box.w - L.pw * 0.85, top: item.base * box.h - L.pw * 0.17, width: L.pw * 1.7, height: L.pw * 0.34 }} />
          <div className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap rounded-full bg-black/60 px-2.5 py-1 font-ui text-[11px] text-white backdrop-blur" style={{ left: item.x * box.w, top: Math.max(4, item.base * box.h - L.px - 30) }}>
            {plantName(item.product)} · {cm(L.h)}
          </div>
        </>
      )}
    </>
  )
}

// --- 3B görüntüleyici + canlı AR -------------------------------------------------
// Stüdyo zemininde döner model; ölçü çizgileri, saksıyı tanıtan noktalar ve hazır açılar.
const VIEWS = {
  front: { orbit: '18deg 76deg auto', target: 'auto auto auto' },
  top: { orbit: '30deg 28deg auto', target: 'auto auto auto' },
}
// Önden görünüm: bitki, saksı ve stand çerçeveye tam sığar; üstteki ve alttaki düğmelerin altında kalmaz.
const frontView = ({ box, potRadiusCm }, el, p) => {
  const w = el.clientWidth || 340, h = el.clientHeight || 420
  const pad = p.wide && w > h * 1.2 ? { top: p.wide, bottom: p.wide } : p // geniş çerçevede düğmeler köşede kalır
  const H = box.max[1]
  const R = Math.max(potRadiusCm / 100, ...[box.min[0], box.max[0], box.min[2], box.max[2]].map(Math.abs)) // model dönerken de sığsın
  const t = Math.tan(Math.PI / 12) // 30 derecelik görüş açısının yarısı
  const usable = Math.max(0.5, (h - pad.top - pad.bottom) / h)
  const d = 0.35 * R + Math.max((H * 0.97 + R * 0.24) / (2 * t * usable), R / (t * (w / h) * 0.95))
  const y = H / 2 - ((pad.bottom - pad.top) / 2) * ((2 * t * d) / h)
  return { orbit: `18deg 76deg ${d.toFixed(2)}m`, target: `0m ${y.toFixed(3)}m 0m`, fov: '30deg' }
}
const PAD = { top: 52, bottom: 68 }
const potView = (info) => ({
  orbit: `28deg 70deg ${Math.max(0.6, (info.potRadiusCm * 5.6) / 100).toFixed(2)}m`,
  target: `0m ${((info.liftCm + info.potHeightCm * 0.62) / 100).toFixed(3)}m 0m`,
})
// Ölçü görünümü: etiketler çerçeveye sığsın diye biraz geriden, tam önden.
const dimsView = ({ box }) => {
  const w = box.max[0] - box.min[0], h = box.max[1]
  return { orbit: `0deg 82deg ${(Math.max(h * 1.25, w) * 2.9).toFixed(2)}m`, target: `${((box.min[0] + box.max[0]) / 2 - 0.04).toFixed(3)}m ${(h * 0.5).toFixed(3)}m 0m` }
}
const vec = (a) => a.map((v) => `${v.toFixed(4)}m`).join(' ')

export function Viewer3D({ product, cfg, view, setView, dims, tour, onAr, onStatus, id = 'saye-3d', pad = PAD }) {
  const mv = useRef(null)
  const svg = useRef(null)
  const [model, setModel] = useState(null) // { url, info }
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(true)
  const [spot, setSpot] = useState(null)
  useEffect(() => {
    let live = true
    setBusy(true)
    Promise.all([glbUrl(product, cfg), loadViewer()]).then(([m]) => { if (live) setModel(m) }).catch(() => live && onStatus('error'))
    return () => { live = false }
  }, [product, cfg, onStatus])
  useEffect(() => {
    const el = mv.current
    if (!el || !model) return
    const onLoad = () => { setReady(true); setBusy(false); onAr(Boolean(el.canActivateAR)); draw() }
    const onArStatus = (e) => onStatus(e.detail?.status)
    el.addEventListener('load', onLoad)
    el.addEventListener('ar-status', onArStatus)
    el.addEventListener('camera-change', draw)
    if (el.loaded) onLoad()
    return () => { el.removeEventListener('load', onLoad); el.removeEventListener('ar-status', onArStatus); el.removeEventListener('camera-change', draw) }
  }, [model]) // eslint-disable-line react-hooks/exhaustive-deps

  // Ölçü çizgileri: model-viewer noktaların ekrandaki yerini verir, çizgiler SVG ile çizilir.
  const draw = useCallback(() => {
    const el = mv.current, s = svg.current
    if (!el || !s) return
    for (const line of s.querySelectorAll('line')) {
      const [a, b] = line.dataset.ends.split(',')
      const A = el.queryHotspot?.(`hotspot-${a}`), B = el.queryHotspot?.(`hotspot-${b}`)
      if (!A || !B) continue
      line.setAttribute('x1', A.canvasPosition.x); line.setAttribute('y1', A.canvasPosition.y)
      line.setAttribute('x2', B.canvasPosition.x); line.setAttribute('y2', B.canvasPosition.y)
    }
  }, [])
  useEffect(() => {
    const ts = [0, 80, 300, 900].map((d) => setTimeout(draw, d))
    window.addEventListener('resize', draw)
    return () => { ts.forEach(clearTimeout); window.removeEventListener('resize', draw) }
  }, [dims, model, draw])

  // Açı değişimi
  useEffect(() => {
    const el = mv.current
    if (!el || !model || (view === 'free' && !tour)) return
    const look = () => (view === 'pot' || tour ? potView(model.info) : dims ? dimsView(model.info) : view === 'top' ? VIEWS.top : frontView(model.info, el, pad))
    const v = look()
    el.resetTurntableRotation?.(0) // otomatik dönüş modeli çevirir; noktalar modelle birlikte doğru yere gelsin
    el.cameraTarget = v.target
    el.cameraOrbit = v.orbit
    el.fieldOfView = v.fov || 'auto'
    // Ekran döner ya da boyutu değişirse yeniden sığdır
    const ro = new ResizeObserver(() => { const n = look(); el.cameraTarget = n.target; el.cameraOrbit = n.orbit })
    ro.observe(el)
    return () => ro.disconnect()
  }, [view, tour, dims, model, pad])
  // Stand ya da saksı değişince, elle çevrilmiş olsa bile ürünün tamamı yeniden görünsün
  const lastCfg = useRef(cfg)
  useEffect(() => {
    if (lastCfg.current === cfg) return
    lastCfg.current = cfg
    if (view === 'free') setView('front')
  }, [cfg, view, setView])
  useEffect(() => { if (!tour) setSpot(null) }, [tour])

  const info = model?.info
  const box = info?.box
  const g = guideFor(product)
  const standName = stands.find((s) => s.id === cfg.stand)?.name
  const stoneName = stones.find((s) => s.id === cfg.stone)?.name
  const spots = info ? [
    ['notch', 'Dolum ağzı', 'Hilal biçimli kapağı kaldırıp suyu buradan dökün. Su toprağa değil, iki saksı arasındaki hazneye iner.'],
    ['liner', 'İç saksı', 'Bitki toprağıyla bu krem renkli iç saksıda durur. Tabanı haznedeki suyun üstündedir; kökler suyun içinde beklemez.'],
    ['water', 'Su haznesi', `İki saksı arasındaki boşlukta su birikir. İç saksının tabanından sarkan pamuk fitil, bu suyu ihtiyaç kadar toprağa taşır. ${g?.weeks ? `Bu bitki için yaklaşık ${g.weeks} haftada bir bakmanız yeter.` : 'Haftalarca yetecek su tutar.'}`],
    info.spots.stone && ['stone', stoneName, 'Toprağın üstünü örter, nemi korur ve saksıyı tamamlar.'],
    info.spots.stand && ['stand', `${standName} stand`, `Dikmeler saksının basamağına tam oturur; bitkinizi yerden ${Math.round(info.liftCm)} cm yükseltir.`],
  ].filter(Boolean) : []
  const width = box ? Math.round((box.max[0] - box.min[0]) * 20) * 5 : 0
  const potD = info ? Math.round(info.potRadiusCm * 2) : 0
  const potZ = info ? info.potRadiusCm / 100 + 0.04 : 0

  return (
    <div className="relative h-full w-full">
      {model && (
        <model-viewer
          ref={mv}
          id={id}
          src={model.url}
          alt={`${product.name}, Saye saksısında 3B model`}
          ar=""
          ar-modes="webxr quick-look"
          ar-scale="fixed"
          ar-placement="floor"
          camera-controls=""
          auto-rotate={view === 'front' && !tour && !dims ? '' : undefined}
          auto-rotate-delay="2500"
          rotation-per-second="14deg"
          interaction-prompt="none"
          camera-orbit={VIEWS.front.orbit}
          min-camera-orbit="auto 18deg auto"
          max-camera-orbit="auto 92deg 12m"
          interpolation-decay="90"
          shadow-intensity="1.25"
          shadow-softness="0.75"
          environment-image="neutral"
          exposure="1.02"
          touch-action="pan-y"
          style={{ width: '100%', height: '100%', background: 'transparent', '--poster-color': 'transparent' }}
          onPointerDown={() => view !== 'free' && !tour && setView('free')}
        >
          <span slot="ar-button" />
          {box && dims && (
            <>
              <span slot="hotspot-hb" data-position={vec([box.min[0] - 0.05, 0, 0])} />
              <span slot="hotspot-ht" data-position={vec([box.min[0] - 0.05, box.max[1], 0])} />
              <span slot="hotspot-wl" data-position={vec([box.min[0], box.max[1] + 0.05, 0])} />
              <span slot="hotspot-wr" data-position={vec([box.max[0], box.max[1] + 0.05, 0])} />
              <span slot="hotspot-pl" data-position={vec([-info.potRadiusCm / 100, 0.002, potZ])} />
              <span slot="hotspot-pr" data-position={vec([info.potRadiusCm / 100, 0.002, potZ])} />
              <span slot="hotspot-hlab" data-position={vec([box.min[0] - 0.05, box.max[1] / 2, 0])} className="dim-label">{cm(info.totalCm)}<small>boy</small></span>
              <span slot="hotspot-wlab" data-position={vec([(box.min[0] + box.max[0]) / 2, box.max[1] + 0.05, 0])} className="dim-label">~{cm(width)}<small>yaprak genişliği</small></span>
              <span slot="hotspot-plab" data-position={vec([0, 0.002, potZ])} className="dim-label dim-label-low">Ø {potD} cm<small>saksı</small></span>
            </>
          )}
          {tour && spots.map(([k, title, text], i) => (
            <button key={k} slot={`hotspot-${k}`} data-position={vec(info.spots[k].pos)} data-normal={info.spots[k].normal.join(' ')} onClick={() => setSpot(spot === k ? null : k)} aria-label={title} aria-expanded={spot === k} className={`pot-spot ${spot === k ? 'is-on' : ''}`}>
              <span>{i + 1}</span>
              {spot === k && <span className="pot-card"><b>{title}</b>{text}</span>}
            </button>
          ))}
        </model-viewer>
      )}
      {dims && <svg ref={svg} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        {[['hb', 'ht'], ['wl', 'wr'], ['pl', 'pr']].map(([a, b]) => <line key={a} data-ends={`${a},${b}`} stroke="#1C3326" strokeWidth="1.5" strokeDasharray="4 4" strokeLinecap="round" />)}
      </svg>}
      {!ready && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <PlantArt product={product} potColor={potHex(cfg.pot)} className="h-3/4 w-auto animate-pulse opacity-25" />
          <p className="absolute bottom-6 font-ui text-xs text-moss/60">3B model hazırlanıyor…</p>
        </div>
      )}
      {ready && busy && <span className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 rounded-full bg-moss/85 px-3 py-1.5 font-ui text-[11px] text-cream backdrop-blur">Güncelleniyor…</span>}
      {tour && !spot && ready && <p className="pointer-events-none absolute inset-x-0 bottom-16 mx-auto w-max max-w-[90%] rounded-full bg-moss/85 px-3.5 py-1.5 text-center font-ui text-[11px] text-cream backdrop-blur">Numaralara dokunun · saksıyı çevirip inceleyin</p>}
    </div>
  )
}

function Qr({ url }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    import('qrcode').then((q) => q.toDataURL(url, { margin: 1, width: 360, color: { dark: '#1C3326', light: '#FFFFFF' } })).then(setSrc).catch(() => {})
  }, [url])
  return src ? <img src={src} alt="Telefonunuzla okutun" className="h-28 w-28 shrink-0 rounded-lg bg-white p-1.5" /> : <div className="h-28 w-28 shrink-0 rounded-lg bg-cream/10" />
}

export default function RoomView({ product, pot: initialPot, stand: initialStand = '', stone: initialStone = '', onChange, onClose }) {
  const { products } = useProducts()
  const { add } = useCart()
  const [pot, setPot] = useState(initialPot || potColors[0].id)
  const [stand, setStand] = useState(initialStand)
  const [stone, setStone] = useState(initialStone)
  const [view, setView] = useState('front')
  const [dims, setDims] = useState(false)
  const [tour, setTour] = useState(false)
  const cfg = useMemo(() => ({ pot, stand, stone }), [pot, stand, stone])
  useEffect(() => { onChange?.(cfg); setAdded(false) }, [cfg]) // eslint-disable-line react-hooks/exhaustive-deps
  const price = product.price + standPrice(stand, product.size) + stonePrice(stone)
  const totalCm = Math.round(plantHeightCm(product) + (stand ? STAND_LIFT_CM : 0))
  const [ar, setAr] = useState(null) // null: bilinmiyor, true/false
  const [arNote, setArNote] = useState('')
  const [scene, setScene] = useState(null) // { src, img, horizon, camH, floor, light }
  const [items, setItems] = useState([])
  const [sprites, setSprites] = useState({})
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
  const fileInput = useRef(null)
  const nextId = useRef(1)
  const touch = useMemo(isTouch, [])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [onClose])

  // Fotoğraf sahnesini ekrana sığdır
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

  // Yerleştirilen her bitkinin görüntüsü (renk ya da açı değişince yeniden)
  useEffect(() => {
    let live = true
    items.forEach((it) => {
      const key = `${it.uid}|${it.pot}|${it.az}`
      if (sprites[it.uid]?.key === key) return
      sprite(it.product, it.pot, it.az, it.stand, it.stone).then((sp) => live && setSprites((s) => ({ ...s, [it.uid]: { ...sp, key } })))
    })
    return () => { live = false }
  }, [items, sprites])

  useEffect(() => {
    if (!hint || mode !== 'edit') return
    const t = setTimeout(() => setHint(false), 6000)
    return () => clearTimeout(t)
  }, [hint, mode])

  const onArStatus = useCallback((s) => {
    if (s === 'failed') setArNote('Canlı görüntü bu cihazda açılamadı. Fotoğrafınızda deneyebilirsiniz.')
    if (s === 'error') setAr(false)
  }, [])
  const startAr = () => {
    setArNote('')
    const el = document.getElementById('saye-3d')
    if (el?.canActivateAR) el.activateAR()
    else setArNote('Canlı görüntü bu cihazda desteklenmiyor. Fotoğrafınızda deneyebilirsiniz.')
  }

  const newItem = (p, x, base, potId, st = stand, sn = stone) => ({ uid: nextId.current++, product: p, pot: potId || pot, stand: st, stone: sn, x, base, az: 0 })

  const open = useCallback(async (src, horizon = 0.5, camH = 140, at = [0.5, 0.86], floor = 0) => {
    setBusy(true); setNote('')
    try {
      const img = await loadImage(src)
      const it = newItem(product, at[0], at[1], pot)
      setScene({ src, img, horizon, camH, floor, light: lightMap(img) })
      setItems([it]); setSel(it.uid); setHint(true); setAdded(false); setMode('edit')
    } catch {
      setNote('Fotoğraf açılamadı. Lütfen başka bir fotoğraf deneyin.')
    } finally {
      setBusy(false)
    }
  }, [product, pot, stand, stone]) // eslint-disable-line react-hooks/exhaustive-deps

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
    const it = newItem(p, x, clamp(selected?.base ?? 0.85, minBase(scene), 1), selected?.pot, '', '')
    setItems((l) => [...l, it]); setSel(it.uid); setAdded(false); setMode('edit')
  }
  const remove = () => {
    const rest = items.filter((i) => i.uid !== sel)
    setItems(rest); setSel(rest[rest.length - 1]?.uid ?? null)
  }
  const addAll = (list) => {
    list.forEach((i) => add(i.product.id, i.pot, 1, i.stand || '', [], i.stone || ''))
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
      const lightFrom = scene.light?.lightFrom ?? 1
      for (const it of [...items].sort((a, b) => a.base - b.base)) {
        const sp = sprites[it.uid]
        if (!sp) continue
        const pic = await loadImage(sp.url)
        const L = layout(it, sp, box, scene)
        const X = L.left * s, Y = L.top * s, W = L.W * s, H = L.H * s
        const fx = X + sp.footX * W, fy = Y + sp.footY * H
        // temas gölgesi
        const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, L.pw * s * 0.95)
        g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.save(); ctx.translate(fx, fy); ctx.scale(1, 0.21); ctx.translate(-fx, -fy); ctx.fillStyle = g; ctx.fillRect(fx - L.pw * s, fy - L.pw * s, L.pw * s * 2, L.pw * s * 2); ctx.restore()
        if (filters) {
          ctx.save()
          ctx.globalAlpha = 0.2
          ctx.filter = `brightness(0) blur(${Math.max(1, Math.round(5 * s))}px)`
          ctx.translate(fx, fy)
          ctx.transform(1, 0, Math.tan((lightFrom * -40 * Math.PI) / 180) * 0.26, 0.26, 0, 0)
          ctx.drawImage(pic, -sp.footX * W, -sp.footY * H, W, H)
          ctx.restore()
        }
        ctx.save()
        if (filters) ctx.filter = filterOf(toneAt(scene.light, it.x, it.base))
        ctx.drawImage(pic, X, Y, W, H)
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
  }, [scene, box, items, sprites])

  const btn = 'inline-flex whitespace-nowrap items-center justify-center gap-2 rounded-full font-ui text-sm font-medium transition-colors disabled:opacity-60'
  const sorted = useMemo(() => [...items].sort((a, b) => a.base - b.base), [items])
  const qrUrl = typeof window !== 'undefined' ? `${location.origin}${location.pathname}?oda=1&saksi=${pot}${stand ? `&stand=${stand}` : ''}${stone ? `&tas=${stone}` : ''}` : ''
  const swatches = (value, onChange) => (
    <div className="flex items-center gap-2" role="group" aria-label="Saksı rengi">
      {potColors.map((c) => (
        <button key={c.id} onClick={() => onChange(c.id)} aria-label={`${c.name} saksı`} aria-pressed={value === c.id} title={c.name} className={`h-8 w-8 rounded-full border border-white/20 ring-2 ring-offset-2 ring-offset-[#101611] transition ${value === c.id ? 'ring-cream' : 'ring-transparent'}`} style={{ background: c.hex }} />
      ))}
    </div>
  )
  const chip = 'inline-flex whitespace-nowrap items-center gap-1.5 rounded-full px-2.5 py-1.5 sm:px-3 font-ui text-xs font-medium shadow-sm backdrop-blur transition-colors'
  const opt = 'flex flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 font-ui text-[11px] leading-tight ring-1 transition'
  const optOn = 'bg-cream/[0.14] ring-cream'
  const optOff = 'bg-cream/[0.04] ring-cream/10 hover:ring-cream/35'
  const tile = 'flex flex-col items-center gap-1.5 rounded-xl bg-cream/[0.06] px-2 py-3 font-ui text-xs ring-1 ring-cream/10 transition hover:bg-cream/10 disabled:opacity-60'

  return createPortal(
    <div className="fixed inset-0 z-[70] flex flex-col bg-[#101611] text-cream" role="dialog" aria-modal="true" aria-label="Odanızda görün">
      <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={pick} />

      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          {mode !== 'start' && (
            <button onClick={() => setMode(mode === 'edit' ? 'start' : 'edit')} aria-label="Geri" className="-ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-cream/10"><Icon d={I.back} /></button>
          )}
          <div className="min-w-0">
            <p className="font-serif text-2xl leading-tight">{mode === 'pick' ? 'Bitki ekle' : mode === 'measure' ? 'Ölçüyü ayarla' : 'Odanızda görün'}</p>
            <p className="truncate font-ui text-xs text-cream/55">{mode === 'edit' && selected ? `${selected.product.name} · gerçek boyuyla` : `${product.name} · yaklaşık ${cm(plantHeightCm(product))}`}</p>
          </div>
        </div>
        <button onClick={onClose} aria-label="Kapat" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream/10 hover:bg-cream/20"><Icon d={I.close} /></button>
      </div>

      {mode === 'start' && (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
          <div className="relative mx-3 h-[56vh] min-h-[320px] shrink-0 overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_50%_38%,#FDFBF6_0%,#F1EBDF_55%,#E3DACB_100%)] sm:mx-6 lg:mr-0 lg:h-auto lg:flex-1">
            <Viewer3D product={product} cfg={cfg} view={view} setView={setView} dims={dims} tour={tour} onAr={setAr} onStatus={onArStatus} />
            <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
              <span className="whitespace-nowrap rounded-full bg-white/80 px-3 py-1.5 font-ui text-[11px] font-medium tracking-wide text-moss shadow-sm backdrop-blur">3B · <span className="hidden sm:inline">gerçek boy </span>{cm(totalCm)}</span>
              <div className="pointer-events-auto flex gap-1.5">
                <button onClick={() => { setDims(!dims); setTour(false); if (!dims) setView('front') }} aria-pressed={dims} className={`${chip} ${dims ? 'bg-moss text-cream' : 'bg-white/80 text-moss hover:bg-white'}`}><Icon d={I.ruler} size={15} /> Ölçüler</button>
                <button onClick={() => { setTour(!tour); setDims(false) }} aria-pressed={tour} className={`${chip} ${tour ? 'bg-moss text-cream' : 'bg-white/80 text-moss hover:bg-white'}`}><Icon d={I.info} size={15} /> Saksıyı tanı</button>
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-3 flex justify-center">
              <div className="flex items-center gap-1 rounded-full bg-white/85 p-1 shadow-sm backdrop-blur" role="group" aria-label="Görünüm">
                {[['front', 'Önden'], ['top', 'Üstten'], ['pot', 'Saksı']].map(([v, t]) => (
                  <button key={v} onClick={() => { setView(v); setTour(false) }} aria-pressed={view === v && !tour} className={`rounded-full px-3.5 py-1.5 font-ui text-xs font-medium transition-colors ${view === v && !tour ? 'bg-moss text-cream' : 'text-moss hover:bg-moss/10'}`}>{t}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-5 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-6 lg:w-[410px] lg:overflow-y-auto lg:pt-1">
            <div>
              <p className="font-ui text-xs text-cream/60">Saksı rengi · <span className="text-cream">{potColors.find((c) => c.id === pot)?.name}</span></p>
              <div className="mt-2">{swatches(pot, setPot)}</div>
            </div>
            <div>
              <p className="font-ui text-xs text-cream/60">Ahşap stand · <span className="text-cream">{stands.find((s) => s.id === stand)?.name ?? 'Standsız'}</span></p>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {[{ id: '', name: 'Yok' }, ...stands].map((s) => (
                  <button key={s.id} onClick={() => setStand(s.id)} aria-pressed={stand === s.id} className={`${opt} ${stand === s.id ? optOn : optOff}`}>
                    <span className="block h-3.5 w-3.5 rounded-full border border-white/25" style={{ background: s.hex || 'transparent' }} />{s.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="font-ui text-xs text-cream/60">Saksı üstü taş · <span className="text-cream">{stones.find((s) => s.id === stone)?.name ?? 'Taşsız'}</span></p>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {[{ id: '', name: 'Yok' }, ...stones].map((s) => (
                  <button key={s.id} onClick={() => setStone(s.id)} aria-pressed={stone === s.id} className={`${opt} ${stone === s.id ? optOn : optOff}`}>
                    <span className="block h-3.5 w-3.5 rounded-full border border-white/25" style={{ background: s.hex || 'transparent' }} />{s.name.replace(' taşı', '').replace(' dolomit', '')}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl bg-cream/[0.06] px-4 py-3 ring-1 ring-cream/10">
              <div>
                <p className="font-serif text-2xl leading-none">{tl(price)}</p>
                <p className="mt-1 font-ui text-[11px] text-cream/50">{[potColors.find((c) => c.id === pot)?.name + ' saksı', stand && 'stand', stone && 'taş'].filter(Boolean).join(' · ')}</p>
              </div>
              {added ? (
                <Link to="/sepet" onClick={onClose} className={`${btn} shrink-0 bg-[#C3CFBC] px-5 py-3 text-moss`}>Sepete git</Link>
              ) : (
                <button onClick={() => addAll([{ product, pot, stand, stone }])} className={`${btn} shrink-0 bg-cream px-5 py-3 text-moss hover:bg-white`}><Icon d={I.bag} size={18} /> Sepete ekle</button>
              )}
            </div>

            {ar !== false && (touch || ar) ? (
              <div>
                <button onClick={startAr} disabled={ar === null} className={`${btn} w-full border border-cream/30 px-5 py-3.5 text-base hover:bg-cream/10`}>
                  <Icon d={I.ar} size={22} /> {ar === null ? 'Hazırlanıyor…' : 'Odanızda canlı görün'}
                </button>
                <p className="mt-2 text-center font-ui text-xs leading-relaxed text-cream/55">Kamerayı zemine doğrultun; bitki seçtiğiniz saksı ve standla, gerçek boyuyla yere konur.</p>
              </div>
            ) : !touch ? (
              <div className="flex items-center gap-4 rounded-2xl bg-cream/[0.06] p-4 ring-1 ring-cream/10">
                <Qr url={qrUrl} />
                <div>
                  <p className="font-serif text-xl leading-tight">Telefonunuzla okutun</p>
                  <p className="mt-1 font-ui text-xs leading-relaxed text-cream/60">Seçtiğiniz saksı, stand ve taşla bitkiyi telefon kameranızda odanıza gerçek boyuyla yerleştirin.</p>
                </div>
              </div>
            ) : (
              <p className="rounded-xl bg-cream/[0.06] px-4 py-3 font-ui text-xs leading-relaxed text-cream/65 ring-1 ring-cream/10">Canlı kamera görüntüsü bu tarayıcıda açılamıyor. Sayfayı Android’de <b className="text-cream">Chrome</b>, iPhone’da <b className="text-cream">Safari</b> ile açarsanız bitkiyi odanızda canlı görebilirsiniz.</p>
            )}
            {arNote && <p role="alert" className="font-ui text-xs text-[#E8B98F]">{arNote}</p>}

            <div>
              <p className="font-ui text-xs text-cream/60">{ar ? 'ya da odanızın fotoğrafında deneyin' : 'Odanızın fotoğrafında deneyin'}</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <CameraButton onShot={(src, horizon) => open(src, horizon, 140)} onFallback={() => fileInput.current.click()} className={tile} />
                <button onClick={() => fileInput.current.click()} className={tile}><Icon d={I.image} /> Galeriden</button>
                <button onClick={() => { const s = sample(); open(s.src, s.horizon, s.camH, s.at, s.floor) }} disabled={busy} className={tile}><Icon d={I.room} /> {busy ? 'Açılıyor…' : 'Örnek oda'}</button>
              </div>
              {note && <p role="alert" className="mt-2 font-ui text-xs text-[#E8B98F]">{note}</p>}
            </div>

            <p className="border-t border-cream/10 pt-4 font-ui text-[11px] leading-relaxed text-cream/40">Fotoğraf ve kamera görüntünüz yalnızca bu cihazda kalır.</p>
          </div>
        </div>
      )}

      {scene && mode !== 'start' && (
        <div ref={wrap} className={`relative mx-3 min-h-0 flex-1 sm:mx-6 ${mode === 'pick' ? 'hidden' : ''}`}>
          {box && (
            <div ref={stage} className="absolute left-1/2 top-1/2 touch-none select-none overflow-hidden rounded-xl" style={{ width: box.w, height: box.h, transform: 'translate(-50%, -50%)' }} onPointerDown={onStageTap}>
              <img src={scene.src} alt="Odanızın fotoğrafı" className="pointer-events-none h-full w-full" draggable="false" />
              {sorted.map((it) => sprites[it.uid] && (
                <Placed key={it.uid} item={it} sp={sprites[it.uid]} box={box} scene={scene} selected={mode === 'edit' && it.uid === sel} onDown={onDown} />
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
            {swatches(selected.pot, (id) => update({ pot: id }))}
            <div className="flex items-center gap-1.5">
              <button onClick={() => update({ az: (selected.az + 45) % 360 })} aria-label="Döndür" title="Döndür" className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 hover:bg-cream/20"><Icon d={I.rotate} /></button>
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
              <button onClick={() => addAll(items)} className={`${btn} bg-cream px-3 py-3 text-moss hover:bg-white`}><Icon d={I.bag} size={18} /> Sepete ekle{items.length > 1 ? ` (${items.length})` : ''}</button>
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
      <button onClick={start} className={className}><Icon d={I.camera} /> Fotoğraf çek</button>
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
