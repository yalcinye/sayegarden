import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import PlantArt, { plantHeightCm } from './PlantArt.jsx'
import { potColors, stands, stones, standPrice, stonePrice, STAND_LIFT_CM, SALES_OPEN } from '../data/products.js'
import { priceText, NotifyLink } from './Soon.jsx'
import BambooArt from './BambooArt.jsx'
import { BAMBOO, VASE_PRICE, stalks, vaseStones, vaseStone, bambooPrice, bambooExtras, bambooUrl, isSet, SET_OFF } from '../data/bamboo.js'
import MoodToggle, { EveningWall } from './Mood.jsx'
import { useProducts } from '../products.jsx'
import { useCart, tl } from '../cart.jsx'
import { plantName, guideFor } from '../lib/plants.js'

// "Odanızda görün"
// 1) Canlı AR: bitkinin 3B modeli, telefon kamerasında zemine GERÇEK BOYUYLA konur (Android: WebXR, iPhone: AR Quick Look).
//    Ölçek sabittir; müşteri büyütüp küçültemez, etrafında dolaşabilir.
// 2) Fotoğraf: odanın fotoğrafına aynı 3B bitkinin görüntüsü konur. Boy perspektiften hesaplanır:
//    bitkinin piksel boyu = (bitki boyu / kamera yüksekliği) × (taban çizgisi − göz hizası çizgisi)
//    Boy bir kez, ilk konduğu yere göre bulunur ve sürüklerken sabit kalır; cetvele dokununca bulunduğu yere göre yenilenir.
// Fotoğraflar yalnızca tarayıcıda işlenir; hiçbir yere yüklenmez.

const load3d = () => import('../lib/plant3d.js')
const loadStage = () => import('../lib/stage3d.js')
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
const noop = () => {}
const minBase = (sc) => Math.max(sc.floor || 0, sc.horizon + 0.04)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const cm = (n) => (n >= 100 ? `${(n / 100).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} m` : `${n} cm`)
export const potHex = (id) => potColors.find((c) => c.id === id)?.hex ?? potColors[0].hex
export const opts3d = (stand, stone) => ({ stand: stand === 'vazo' ? 'vazo' : stands.find((s) => s.id === stand)?.hex || '', stone: (stones.find((s) => s.id === stone) || vaseStone(stone))?.hex || '' })
// Şans bambusunda "stand" alanı cam vazoyu taşır: 'vazo' | ''.
export const VASE = 'vazo'
export const BAMBOO_SHOWN = { pot: '', stand: VASE, stone: 'beyaz' } // seçim yapılmadan önceki örnek görünüm
const heightText = (p, n = plantHeightCm(p)) => cm(n)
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
    spriteCache.set(key, load3d().then(async ({ renderSprite }) => {
      const s = renderSprite(product, potHex(pot), az, 1000, opts3d(stand, stone))
      const blob = await new Promise((ok) => s.canvas.toBlob(ok, 'image/png'))
      return { url: URL.createObjectURL(blob), w: s.canvas.width, h: s.canvas.height, footY: s.footY, footX: s.footX, topY: s.topY, heightCm: s.heightCm }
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
  const px = Math.max(8, (h / scene.camH) * (Math.max(item.ref, minBase(scene)) - scene.horizon) * box.h)
  const H = px / (sp.footY - sp.topY)
  const W = H * (sp.w / sp.h)
  const pw = ((2 * (item.product.bamboo ? (item.stand || item.stone ? 8 : 4) : item.product.size === 'Büyük' ? 17 : 13)) / h) * px // saksı genişliği (piksel)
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
            {plantName(item.product)} · {heightText(item.product)}
          </div>
        </>
      )}
    </>
  )
}

// --- 3B görüntüleyici + canlı AR -------------------------------------------------
// Stüdyo ışığında döner model; ölçü çizgileri, saksıyı tanıtan noktalar ve hazır açılar. Sahne: lib/stage3d.js
const RAD = Math.PI / 180
const TAN = Math.tan(15 * RAD) // 30 derecelik görüş açısının yarısı
const PAD = { top: 52, bottom: 68 }
// Açılar: bitki, saksı ve stand çerçeveye tam sığar; üstteki ve alttaki düğmelerin altında kalmaz.
export function viewFor(kind, { box, potRadiusCm, liftCm, potHeightCm, standless }, w, h, p) {
  const frame = p.wide && w > h * 1.2 ? { top: p.wide, bottom: p.wide } : p // geniş çerçevede düğmeler köşede kalır
  const pad = kind === 'dims' ? { top: frame.top + 8, bottom: frame.bottom + (liftCm ? 40 : 8) } : frame // ölçü etiketlerine yer
  const H = box.max[1]
  const R = Math.max(potRadiusCm / 100, ...[box.min[0], box.max[0], box.min[2], box.max[2]].map(Math.abs)) // dönerken de sığsın
  const usable = (extra) => Math.max(0.5, (h - frame.top - frame.bottom - extra) / h)
  const shift = (d) => ((pad.bottom - pad.top) / 2) * ((2 * TAN * d) / h)
  const wideFit = R / (TAN * (w / h) * 0.95)
  // Bitkinin ekrandaki boyu hiç değişmez: uzaklık, en çok yer isteyen görünüme (standlı ve ölçülü) göre bir kez bulunur.
  const tall = H + (standless ? 0 : STAND_LIFT_CM - liftCm) / 100
  const wide = box.max[0] - box.min[0]
  const d = Math.max(
    0.35 * R + Math.max((tall * 0.97 + R * 0.24) / (2 * TAN * usable(0)), wideFit),
    p.solo ? 0 : 0.3 * R + Math.max(tall / (2 * TAN * usable(48)), (wide * 1.12 + 0.2) / (2 * TAN * (w / h) * 0.86)),
    p.solo || standless ? 0 : 0.2 * R + (tall * 0.56 + wide * 0.8) / (2 * TAN * usable(0)),
  )
  if (kind === 'pot') return { az: 28 * RAD, polar: 68 * RAD, r: Math.max(0.6, (potRadiusCm * (liftCm ? 8.2 : 6.2)) / 100) * Math.max(1, (0.8 * h) / w), target: [0, (liftCm ? (liftCm + potHeightCm) * 0.48 : potHeightCm * 0.42) / 100, 0] }
  if (kind === 'dims') {
    return { az: 0, polar: 84 * RAD, r: d, target: [(box.min[0] + box.max[0]) / 2 - (liftCm ? 0 : 0.04), H / 2 + 0.03 - shift(d), 0] }
  }
  if (kind === 'top') return { az: 30 * RAD, polar: 34 * RAD, r: d, target: [0, H * 0.52, 0] }
  return { az: 18 * RAD, polar: 77 * RAD, r: d, target: [0, H / 2 - shift(d), 0] }
}

// Sayfa boştayken 3B parçaları önden hazırlar; müşteri dokununca beklemez.
export function preload3d(product, first = { pot: potColors[0].id, stand: stands[0].id, stone: stones[0].id }) {
  if (navigator.connection?.saveData) return () => {}
  let live = true
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 60))
  const t = setTimeout(() => {
    Promise.all([loadStage(), load3d()]).then(([{ getStage }, { prepare }]) => idle(() => { if (!live) return; prepare(product); idle(() => { if (live) getStage().prewarm(product, potHex(first.pot), opts3d(first.stand, first.stone)) }) })).catch(() => {})
  }, 900)
  return () => { live = false; clearTimeout(t) }
}

export function Viewer3D({ product, cfg, view, setView, dims, tour, evening = false, onStatus, id = 'saye-3d-view', pad = PAD, free = false }) {
  const host = useRef(null)
  const over = useRef(null)
  const svg = useRef(null)
  const stage = useRef(null)
  const [info, setInfo] = useState(null)
  const [ready, setReady] = useState(false)
  const [spot, setSpot] = useState(null)
  const now = useRef({})
  now.current = { view, setView, dims, tour, pad, info, cfg, evening }

  // Açıyı uygula (ekran boyutu değişince de çağrılır)
  const aim = useCallback((instant) => {
    const s = stage.current, n = now.current
    if (!s || !n.info || !s.w) return
    const kind = n.tour ? 'pot' : n.dims ? 'dims' : n.view === 'top' ? 'top' : 'front'
    // Elle çevrilmişse açıya dokunulmaz; ama sahne yeni açıldıysa önce ürünün tamamı gösterilir (yoksa kamera taşların dibinde kalır).
    if (n.view === 'free' && !n.tour && s.placed) return
    s.look(viewFor(kind, n.info, s.w, s.h, n.pad), instant)
    s.spin(kind === 'front')
  }, [])

  useEffect(() => {
    let live = true
    const el = host.current
    loadStage().then(({ getStage }) => {
      if (!live) return
      const s = getStage()
      stage.current = s
      s.placed = false
      s.mood(now.current.evening, true)
      s.attach(el, {
        free,
        onGrab: () => { const n = now.current; if (n.view !== 'free' && !n.tour) n.setView('free') },
        onResize: () => aim(true),
        // Etiketler, noktalar ve ölçü çizgileri modelle birlikte hareket eder
        onFrame: (st) => {
          over.current?.querySelectorAll('[data-p]').forEach((e) => {
            const p = e.dataset.p.split(',').map(Number), [x, y] = st.project(p)
            e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`
            if (e.dataset.n) e.firstChild.dataset.below = y < 170 // kart yukarıda sığmıyorsa aşağı açılır, yanlardan da taşmaz
            if (e.dataset.n) e.style.setProperty('--dx', `${Math.max(120 - x, Math.min(0, st.w - 120 - x)).toFixed(0)}px`)
            if (e.dataset.n) e.firstChild.dataset.visible = st.faces(p, e.dataset.n.split(',').map(Number))
          })
          svg.current?.querySelectorAll('line').forEach((l) => {
            const v = l.dataset.ends.split(',').map(Number), a = st.project(v.slice(0, 3)), b = st.project(v.slice(3))
            l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1])
          })
        },
      })
      setInfo(s.show(product, potHex(now.current.cfg.pot), opts3d(now.current.cfg.stand, now.current.cfg.stone)))
    }).catch(() => live && onStatus('error'))
    return () => { live = false; stage.current?.detach(el); stage.current = null }
  }, [product, free]) // eslint-disable-line react-hooks/exhaustive-deps

  // Seçim değişince yalnızca o parça değişir: beklemeden görünür. Elle çevrilmişse ürünün tamamı yeniden gösterilir.
  const lastCfg = useRef(cfg)
  useEffect(() => {
    if (lastCfg.current === cfg) return
    const old = lastCfg.current
    lastCfg.current = cfg
    if (!stage.current) return
    setInfo(stage.current.show(product, potHex(cfg.pot), opts3d(cfg.stand, cfg.stone)))
    if (old.stand !== cfg.stand && now.current.view === 'free') setView('front')
  }, [cfg, product, setView])

  useEffect(() => { stage.current?.mood(evening) }, [evening])

  const first = useRef(true)
  useEffect(() => {
    if (!info) return
    aim(first.current)
    if (first.current) { first.current = false; stage.current?.warm().then(() => setReady(true)) }
  }, [info, view, dims, tour, aim])
  useEffect(() => { if (!tour) setSpot(null) }, [tour])
  useEffect(() => { stage.current?.wake() }, [spot])

  const box = info?.box
  const g = guideFor(product)
  const standName = stands.find((s) => s.id === cfg.stand)?.name
  const stoneName = stones.find((s) => s.id === cfg.stone)?.name
  const spots = info && product.bamboo ? [
    info.spots.water && ['water', 'Su', 'Bambunuz toprakta değil, suda yaşar. Suyu haftada bir yenileyin; kökler her zaman suyun altında kalsın.'],
    ['root', 'Kızıl kökler', 'Şans bambusunun kökleri doğal olarak turuncu ve kızıldır. Bitkiniz suyu bu köklerle içer.'],
    info.spots.stone && ['stone', vaseStone(cfg.stone)?.name, 'Dalları dik tutar ve vazoyu tamamlar. Su yenilerken taşları da durulayın.'],
  ].filter(Boolean) : info ? [
    ['notch', 'Dolum ağzı', 'Hilal biçimli kapağı kaldırıp suyu buradan dökün. Su toprağa değil, iki saksı arasındaki hazneye iner.'],
    ['liner', 'İç saksı', `Bitki toprağıyla bu krem renkli iç saksıda durur. Tabanı haznedeki suyun üstündedir; kökler suyun içinde beklemez. Dış saksının çapı ${Math.round(info.potRadiusCm * 2)} cm.`],
    ['water', 'Su haznesi', `İki saksı arasındaki boşlukta su birikir. İç saksının tabanından sarkan pamuk fitil, bu suyu ihtiyaç kadar toprağa taşır. ${g?.weeks ? `Bu bitki için yaklaşık ${g.weeks} haftada bir bakmanız yeter.` : 'Haftalarca yetecek su tutar.'}`],
    info.spots.stone && ['stone', stoneName, 'Toprağın üstünü örter, nemi korur ve saksıyı tamamlar.'],
    info.spots.stand && ['stand', `${standName} stand`, `Dikmeler saksının basamağına tam oturur; bitkinizi yerden ${Math.round(info.liftCm)} cm yükseltir.`],
  ].filter(Boolean) : []
  const potR = info ? info.potRadiusCm / 100 : 0
  const lift = info ? info.liftCm / 100 : 0
  const at = (p) => p.map((v) => v.toFixed(4)).join(',')
  const spotEl = 'absolute left-0 top-0 will-change-transform'

  return (
    <div id={id} className="relative h-full w-full overflow-hidden" role="img" aria-label={`${product.name}, ${product.bamboo ? (cfg.stand ? 'cam vazoda' : 'vazosuz') : 'Saye saksısında'} 3B model`}>
      <div ref={host} className={`h-full w-full transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`} />
      {dims && box && <svg ref={svg} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        {[
          [[box.min[0] - 0.05, 0, 0], [box.min[0] - 0.05, box.max[1], 0]],
          [[box.min[0] - 0.05, box.max[1], 0], [0, box.max[1], 0]],
          lift && [[potR + 0.07, 0, 0], [potR + 0.07, lift, 0]],
          lift && [[potR + 0.03, lift, 0], [box.max[0] + 0.05, lift, 0]],
          lift && [[box.max[0] + 0.05, lift, 0], [box.max[0] + 0.05, box.max[1], 0]],
          lift && [[0, box.max[1], 0], [box.max[0] + 0.05, box.max[1], 0]],
        ].filter(Boolean).map(([a, b], i) => <line key={i} data-ends={`${at(a)},${at(b)}`} stroke={evening ? '#F6E7D2' : '#1C3326'} strokeWidth="1.5" strokeDasharray="4 4" strokeLinecap="round" />)}
      </svg>}
      <div ref={over} className="pointer-events-none absolute inset-0">
        {box && dims && (
          <>
            <div className={spotEl} data-p={at([box.min[0] - 0.05, box.max[1] / 2, 0])}><span className="dim-label">{Math.round(info.totalCm)} cm<small>{lift ? 'toplam boy' : product.bamboo ? 'ortalama boy' : 'bitki boyu'}</small></span></div>
            {lift > 0 && <div className={spotEl} data-p={at([0, 0, 0])}><span className="dim-label dim-label-low">{Math.round(info.liftCm)} cm<small>stand boyu</small></span></div>}
            {lift > 0 && <div className={spotEl} data-p={at([box.max[0] + 0.05, (lift + box.max[1]) / 2, 0])}><span className="dim-label">{Math.round(info.totalCm) - Math.round(info.liftCm)} cm<small>bitki boyu</small></span></div>}
          </>
        )}
        {tour && spots.map(([k, title, text], i) => (
          <div key={k} className={`${spotEl} pointer-events-auto ${spot === k ? 'z-10' : ''}`} data-p={at(info.spots[k].pos)} data-n={info.spots[k].normal.join(',')}>
            <button onClick={() => setSpot(spot === k ? null : k)} aria-label={title} aria-expanded={spot === k} className={`pot-spot ${spot === k ? 'is-on' : ''}`}>
              <span>{i + 1}</span>
              {spot === k && <span className="pot-card"><b>{title}</b>{text}</span>}
            </button>
          </div>
        ))}
      </div>
      {!ready && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {product.bamboo ? <BambooArt n={product.bamboo} vase={Boolean(cfg.stand)} stone={vaseStone(cfg.stone)?.hex || ''} className="h-3/4 w-auto animate-pulse opacity-25" /> : <PlantArt product={product} potColor={potHex(cfg.pot)} className="h-3/4 w-auto animate-pulse opacity-25" />}
        </div>
      )}
      {tour && !spot && ready && <p className="pointer-events-none absolute inset-x-0 bottom-16 mx-auto w-max max-w-[90%] rounded-full bg-moss/85 px-3.5 py-1.5 text-center font-ui text-[11px] text-cream backdrop-blur">Numaralara dokunun · {product.bamboo ? 'bambuyu' : 'saksıyı'} çevirip inceleyin</p>}
    </div>
  )
}

// Telefon kamerasında canlı görünüm: gerçek boyutlu model dosyası arka planda, yalnızca dokunmatik cihazda hazırlanır.
function ArModel({ product, cfg, onAr, onStatus }) {
  const ref = useRef(null)
  const [url, setUrl] = useState('')
  useEffect(() => {
    let live = true
    onAr(null)
    const t = setTimeout(() => {
      Promise.all([glbUrl(product, cfg), loadViewer()]).then(([m]) => { if (live) setUrl(m.url) }).catch(() => live && onStatus('error'))
    }, 1100)
    return () => { live = false; clearTimeout(t) }
  }, [product, cfg, onAr, onStatus])
  useEffect(() => {
    const el = ref.current
    if (!el || !url) return
    const onLoad = () => onAr(Boolean(el.canActivateAR))
    const onState = (e) => onStatus(e.detail?.status)
    const onError = () => onStatus('error')
    el.addEventListener('load', onLoad)
    el.addEventListener('ar-status', onState)
    el.addEventListener('error', onError)
    if (el.loaded) onLoad()
    return () => { el.removeEventListener('load', onLoad); el.removeEventListener('ar-status', onState); el.removeEventListener('error', onError) }
  }, [url, onAr, onStatus])
  if (!url) return null
  return (
    <div className="pointer-events-none absolute inset-0 opacity-0" aria-hidden="true">
      <model-viewer ref={ref} id="saye-3d" src={url} loading="eager" reveal="auto" ar="" ar-modes="webxr quick-look" ar-scale="fixed" ar-placement="floor" interaction-prompt="none" shadow-intensity="1" style={{ width: '100%', height: '100%', background: 'transparent' }}><span slot="ar-button" /></model-viewer>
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

export default function RoomView({ product, pot: initialPot, stand: initialStand = '', stone: initialStone = '', evening = false, setEvening, onChange, onClose, onStalks, sample: startSample = false }) {
  const { products } = useProducts()
  const { add, addBamboo } = useCart()
  const bam = product.bamboo // şans bambusu: saksı ve stand yok, dal adedi ve vazodaki taş var
  const [pot, setPot] = useState(initialPot || (bam ? '' : potColors[0].id))
  const [stand, setStand] = useState(initialStand)
  const [stone, setStone] = useState(initialStone)
  const [view, setView] = useState('front')
  const [dims, setDims] = useState(false)
  const [tour, setTour] = useState(false)
  // Bambuda henüz vazo ve taş seçilmediyse örnek görünüm gösterilir; fiyata ve sepete eklenmez.
  const [asSample, setAsSample] = useState(startSample)
  const cfg = useMemo(() => (asSample ? BAMBOO_SHOWN : { pot, stand, stone }), [asSample, pot, stand, stone])
  useEffect(() => { setAdded(false) }, [product])
  useEffect(() => { if (!asSample) onChange?.(cfg); setAdded(false) }, [cfg]) // eslint-disable-line react-hooks/exhaustive-deps
  const price = bam ? bambooPrice(bam, stand, stone) : product.price + standPrice(stand, product.size) + stonePrice(stone)
  const totalCm = Math.round(plantHeightCm(product) + (stand && !bam ? STAND_LIFT_CM : 0))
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
      const key = `${it.uid}|${it.pot}|${it.stand}|${it.stone}|${it.az}`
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

  const newItem = (p, x, base, potId, st = stand, sn = stone) => ({ uid: nextId.current++, product: p, pot: potId || pot, stand: st, stone: sn, x, base, ref: base, az: 0 })

  const open = useCallback(async (src, horizon = 0.5, camH = 140, at = [0.5, 0.86], floor = 0) => {
    setBusy(true); setNote('')
    try {
      const img = await loadImage(src)
      const it = { ...newItem(product, at[0], at[1], pot, cfg.stand, cfg.stone), sample: asSample }
      setScene({ src, img, horizon, camH, floor, light: lightMap(img) })
      setItems([it]); setSel(it.uid); setHint(true); setAdded(false); setMode('edit')
    } catch {
      setNote('Fotoğraf açılamadı. Lütfen başka bir fotoğraf deneyin.')
    } finally {
      setBusy(false)
    }
  }, [product, cfg]) // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) open(URL.createObjectURL(file))
  }

  const measure = () => { setItems((l) => l.map((i) => ({ ...i, ref: i.base }))); setMode('measure') }

  // --- Sürükleme: bitki yerde kayar, boyu sabit kalır.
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
    const it = newItem(p, x, clamp(selected?.base ?? 0.85, minBase(scene), 1), potColors.find((c) => c.id === selected?.pot)?.id || potColors[0].id, '', '')
    if (items[0]) it.ref = items[0].ref // yan yana bitkiler aynı ölçekte durur
    setItems((l) => [...l, it]); setSel(it.uid); setAdded(false); setMode('edit')
  }
  const remove = () => {
    const rest = items.filter((i) => i.uid !== sel)
    setItems(rest); setSel(rest[rest.length - 1]?.uid ?? null)
  }
  const addAll = (list) => {
    list.forEach((i) => i.product.bamboo ? addBamboo(i.product.bamboo, i.sample ? '' : i.stand, i.sample ? '' : i.stone, 1) : add(i.product.id, i.pot, 1, i.stand || '', [], i.stone || ''))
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
  const qrUrl = typeof window === 'undefined' ? '' : bam ? `${location.origin}${asSample ? `${BAMBOO.to}?adet=${bam}` : bambooUrl({ n: bam, vase: stand, stone })}&oda=1` : `${location.origin}${location.pathname}?oda=1&saksi=${pot}${stand ? `&stand=${stand}` : ''}${stone ? `&tas=${stone}` : ''}`
  // Cam vazo ve taş: ikisi de isteğe bağlı; seçiliye yeniden dokununca kalkar.
  const vaseSwatches = (v, onPick) => {
    const pill = (key, on, label, hex, patch) => <button key={key} onClick={() => onPick({ stand: v.stand, stone: v.stone, ...patch })} aria-pressed={on} className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 font-ui text-xs ring-1 transition ${on ? 'bg-cream/[0.14] ring-cream' : 'ring-cream/15 hover:ring-cream/40'}`}>{hex && <span className="h-3.5 w-3.5 rounded-full border border-white/25" style={{ background: hex }} />}{label}</button>
    return (
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Cam vazo ve taş">
        {pill('set', isSet(v.stand, v.stone), SALES_OPEN ? `Hazır set · ${tl(SET_OFF)} indirim` : 'Hazır set', '', isSet(v.stand, v.stone) ? { stand: '', stone: '' } : { stand: VASE, stone: v.stone || 'beyaz' })}
        {pill('vazo', v.stand === VASE, 'Cam vazo', '', { stand: v.stand ? '' : VASE })}
        {vaseStones.map((s) => pill(s.id, v.stone === s.id, s.name, s.hex, { stone: v.stone === s.id ? '' : s.id }))}
      </div>
    )
  }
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
            <p className="truncate font-ui text-xs text-cream/55">{mode === 'edit' && selected ? `${selected.product.name} · gerçek boyuyla` : `${product.name} · ${bam ? `${bam} dal · yaklaşık ${cm(plantHeightCm(product))}` : `yaklaşık ${cm(plantHeightCm(product))}`}`}</p>
          </div>
        </div>
        <button onClick={onClose} aria-label="Kapat" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream/10 hover:bg-cream/20"><Icon d={I.close} /></button>
      </div>

      {mode === 'start' && (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
          <div className="relative isolate mx-3 h-[56vh] min-h-[320px] shrink-0 overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_50%_38%,#FDFBF6_0%,#F1EBDF_55%,#E3DACB_100%)] sm:mx-6 lg:mr-0 lg:h-auto lg:flex-1">
            <EveningWall on={evening} />
            {touch && <ArModel product={product} cfg={cfg} onAr={setAr} onStatus={onArStatus} />}
            <Viewer3D free product={product} cfg={cfg} view={view} setView={setView} dims={dims} tour={tour} evening={evening} onStatus={noop} />
            <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
              <span className="whitespace-nowrap rounded-full bg-white/80 px-3 py-1.5 font-ui text-[11px] font-medium tracking-wide text-moss shadow-sm backdrop-blur">3B · <span className="hidden sm:inline">gerçek boy </span>{heightText(product, totalCm)}</span>
              <div className="pointer-events-auto flex gap-1.5">
                <button onClick={() => { setDims(!dims); setTour(false); if (!dims) setView('front') }} aria-pressed={dims} className={`${chip} ${dims ? 'bg-moss text-cream' : 'bg-white/80 text-moss hover:bg-white'}`}><Icon d={I.ruler} size={15} /> Ölçüler</button>
                <button onClick={() => { setTour(!tour); setDims(false) }} aria-pressed={tour} className={`${chip} ${tour ? 'bg-moss text-cream' : 'bg-white/80 text-moss hover:bg-white'}`}><Icon d={I.info} size={15} /> {bam ? 'Yakından tanı' : 'Saksıyı tanı'}</button>
              </div>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex items-center justify-center gap-2">
              <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-white/85 p-1 shadow-sm backdrop-blur" role="group" aria-label="Görünüm">
                {[['front', 'Önden'], ['top', 'Üstten']].map(([v, t]) => (
                  <button key={v} onClick={() => { setView(v); setTour(false) }} aria-pressed={view === v && !tour} className={`rounded-full px-3.5 py-1.5 font-ui text-xs font-medium transition-colors ${view === v && !tour ? 'bg-moss text-cream' : 'text-moss hover:bg-moss/10'}`}>{t}</button>
                ))}
              </div>
              <MoodToggle evening={evening} setEvening={setEvening} compact="always" />
            </div>
          </div>

          <div className="space-y-5 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-6 lg:w-[410px] lg:overflow-y-auto lg:pt-1">
            {bam ? <>
              <div>
                <p className="font-ui text-xs text-cream/60">Dal adedi · <span className="text-cream">{bam} dal, {stalks.find((s) => s.n === bam).word.toLocaleLowerCase('tr-TR')}</span></p>
                <div className="mt-2 grid grid-cols-9 gap-1.5" role="group" aria-label="Dal adedi">
                  {stalks.map((s) => <button key={s.n} onClick={() => onStalks(s.n)} aria-label={`${s.n} dal, ${s.word}`} aria-pressed={bam === s.n} className={`rounded-lg py-2 text-center font-serif text-xl leading-tight ring-1 transition ${bam === s.n ? optOn : optOff}`}>{s.n}</button>)}
                </div>
              </div>
              <div>
                <p className="font-ui text-xs text-cream/60">İsteğe bağlı · <span className="text-cream">{SALES_OPEN ? `vazo +${tl(VASE_PRICE)}, taş +${tl(vaseStones[0].price)}` : 'cam vazo ve taş'}</span></p>
                <div className="mt-2">{vaseSwatches({ stand, stone }, (c) => { setStand(c.stand); setStone(c.stone); setAsSample(false) })}</div>
                {asSample && <p className="mt-2 font-ui text-[11px] leading-relaxed text-cream/60">Görseldeki vazo ve taş örnektir. Seçmezseniz yalnızca bambu gelir.</p>}
              </div>
            </> : <>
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
            </>}

            <div className="flex items-center justify-between gap-3 rounded-2xl bg-cream/[0.06] px-4 py-3 ring-1 ring-cream/10">
              <div>
                <p className={`font-serif leading-none ${SALES_OPEN ? 'text-2xl' : 'text-xl'}`}>{priceText(price)}</p>
                <p className="mt-1 font-ui text-[11px] text-cream/50">{bam ? `${bam} dal · ${isSet(stand, stone) ? 'hazır set, ' : ''}${bambooExtras(stand, stone)}` : [potColors.find((c) => c.id === pot)?.name + ' saksı', stand && 'stand', stone && 'taş'].filter(Boolean).join(' · ')}</p>
              </div>
              {!SALES_OPEN ? <NotifyLink what={bam ? `${BAMBOO.name} (${bam} dal)` : product.name} className={`${btn} shrink-0 bg-cream px-4 py-3 text-moss hover:bg-white`} /> : added ? (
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
                <p className="mt-2 text-center font-ui text-xs leading-relaxed text-cream/55">{bam ? 'Kamerayı sehpanıza, masanıza ya da zemine doğrultun; bambunuz gerçek boyuyla oraya konur.' : 'Kamerayı zemine doğrultun; bitki seçtiğiniz saksı ve standla, gerçek boyuyla yere konur.'}</p>
              </div>
            ) : !touch ? (
              <div className="flex items-center gap-4 rounded-2xl bg-cream/[0.06] p-4 ring-1 ring-cream/10">
                <Qr url={qrUrl} />
                <div>
                  <p className="font-serif text-xl leading-tight">Telefonunuzla okutun</p>
                  <p className="mt-1 font-ui text-xs leading-relaxed text-cream/60">{bam ? 'Seçtiğiniz bambuyu telefon kameranızda odanıza gerçek boyuyla yerleştirin.' : 'Seçtiğiniz saksı, stand ve taşla bitkiyi telefon kameranızda odanıza gerçek boyuyla yerleştirin.'}</p>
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
                <p className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-max max-w-[92%] rounded-full bg-black/60 px-4 py-2 text-center font-ui text-xs text-white backdrop-blur">Bitkiyi sürükleyin ya da yere dokunun · boyu sabit kalır</p>
              )}
            </div>
          )}
        </div>
      )}

      {mode === 'edit' && selected && (
        <div className="space-y-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            {selected.product.bamboo ? vaseSwatches(selected.sample ? { stand: '', stone: '' } : selected, (c) => update({ ...c, sample: false })) : swatches(selected.pot, (id) => update({ pot: id }))}
            <div className="flex items-center gap-1.5">
              <button onClick={() => update({ az: (selected.az + 45) % 360 })} aria-label="Döndür" title="Döndür" className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 hover:bg-cream/20"><Icon d={I.rotate} /></button>
              <button onClick={measure} aria-label="Ölçüyü ayarla" title="Ölçüyü ayarla" className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 hover:bg-cream/20"><Icon d={I.ruler} /></button>
              {items.length > 1 && <button onClick={remove} aria-label="Bu bitkiyi kaldır" title="Kaldır" className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 hover:bg-cream/20"><Icon d={I.trash} /></button>}
            </div>
          </div>
          <div className="mx-auto grid max-w-2xl grid-cols-[auto_auto_minmax(0,1fr)] gap-2">
            <button onClick={() => setMode('pick')} className={`${btn} border border-cream/25 px-3.5 py-3 hover:bg-cream/10 sm:px-4`}><Icon d={I.plus} size={18} /> Bitki</button>
            <button onClick={save} disabled={busy} className={`${btn} border border-cream/25 px-3.5 py-3 hover:bg-cream/10 sm:px-4`}><Icon d={I.save} size={18} /> {busy ? '…' : 'Kaydet'}</button>
            {!SALES_OPEN ? <NotifyLink what={items.map((i) => (i.product.bamboo ? `${BAMBOO.name} (${i.product.bamboo} dal)` : i.product.name)).join(' ve ')} className={`${btn} bg-cream px-3 py-3 text-moss hover:bg-white`} /> : added ? (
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
          <p className="mx-auto max-w-2xl font-ui text-sm leading-relaxed text-cream/75">Turuncu çizgiyi duvarda, telefonun fotoğrafı çektiği yüksekliğe getirin. Telefonu dik ve düz tuttuysanız çizgi ortada kalır. Boy, bitkinin şu an durduğu yere göre yeniden hesaplanır ve öyle kalır.</p>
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
