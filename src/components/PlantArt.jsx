import { forwardRef, useId } from 'react'
import { plantName } from '../lib/plants.js'

// "Odanızda görün" için her bitkinin, Saye saksısı içinde çizilmiş hâli.
// Çizim 600×1000'lik bir alanda: saksının tabanı alt kenarda, bitki yukarı doğru büyür.

// Aynı bitki her açılışta aynı görünsün diye sabit tohumlu rastgele sayı.
export function rng(seed) {
  let a = 0
  for (const ch of seed) a = (Math.imul(a ^ ch.charCodeAt(0), 2654435761) >>> 0)
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const f = (n) => Math.round(n * 10) / 10
const rad = (d) => (d * Math.PI) / 180
export const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')

// Yaprak biçimleri: tabanı (0,0), ucu (0,-100). Sağ yarı verilir, sol yarı aynalanır.
function sym(start, segs) {
  const pts = [start, ...segs.map((s) => [s[4], s[5]])]
  let d = `M${f(start[0])} ${f(start[1])}`
  for (const s of segs) d += `C${s.map(f).join(' ')}`
  for (let i = segs.length - 1; i >= 0; i--) {
    const [c1x, c1y, c2x, c2y] = segs[i]
    const [px, py] = pts[i]
    d += `C${f(-c2x)} ${f(c2y)} ${f(-c1x)} ${f(c1y)} ${f(-px)} ${f(py)}`
  }
  return d + 'Z'
}
const SHAPES = {
  lance: (w) => { const h = w * 50; return sym([0, 0], [[h * 1.1, -18, h, -62, 0, -100]]) },
  sword: (w) => { const h = w * 50; return sym([0, 0], [[h, -8, h * 1.05, -75, 0, -100]]) },
  heart: (w) => { const W = w * 100; return sym([0, -12], [[0.25 * W, 5, 0.62 * W, -5, 0.55 * W, -45], [0.5 * W, -72, 0.15 * W, -90, 0, -100]]) },
  arrow: (w) => { const W = w * 100; return sym([0, -20], [[0.2 * W, 8, 0.58 * W, 14, 0.5 * W, -22], [0.44 * W, -58, 0.18 * W, -86, 0, -100]]) },
  fiddle: (w) => { const W = w * 100; return sym([0, 0], [[0.2 * W, -6, 0.12 * W, -38, 0.36 * W, -60], [0.6 * W, -80, 0.32 * W, -106, 0, -100]]) },
}
const shapeCache = {}
export const shape = (name, w) => (shapeCache[`${name}${w}`] ??= SHAPES[name](w))

// Hangi bitki? Latince adı ya da Türkçe adından bulunur.
export function plantKind(p) {
  const t = `${p?.latin || ''} ${p?.name || ''}`.toLocaleLowerCase('tr-TR')
  const rules = [
    ['monstera', /monstera|deve tabanı|devetabanı/], ['sansevieria', /trifasciata|sansevieria|paşa kılıcı/], ['zamia', /zamioculcas|zamia/],
    ['schefflera', /schefflera|şeflera/], ['areca', /dypsis|areka/], ['peace', /spathiphyllum|barış/], ['yucca', /yucca/],
    ['marginata', /marginata/], ['compacta', /compacta|fragrans|deremensis/], ['pothos', /epipremnum|potos|sarmaşık/],
    ['strelitzia', /strelitzia|starli/], ['alocasia', /alocasia|colocasia|fil kula/], ['lyrata', /lyrata|keman/], ['pachira', /pachira/],
  ]
  return rules.find(([, re]) => re.test(t))?.[0] ?? 'lyrata'
}
export function stemCount(p) {
  const m = family(p).match(/(\d+)\s*['’]?l[iıuü]/i)
  return m ? Math.min(3, Number(m[1])) : 1
}
const family = (p) => (p?.name || '').replace(/\s*\((Orta|Büyük)\)$/, '')

// Saksısıyla birlikte yaklaşık boy (cm). "Odanızda görün" bitkiyi bu boya sabitler.
const HEIGHTS = {
  monstera: [75, 110], sansevieria: [70, 100], zamia: [65, 95], schefflera: [90, 140], areca: [110, 160], peace: [60, 85],
  yucca: [100, 150], marginata: [100, 160], compacta: [90, 140], pothos: [45, 70], strelitzia: [110, 170], alocasia: [90, 140],
  lyrata: [100, 160], pachira: [90, 140],
}
// Şans bambusu 80–100 cm gelir; modelde ortası kullanılır.
export const plantHeightCm = (p) => p?.bamboo ? 90 : HEIGHTS[plantKind(p)][p?.size === 'Büyük' ? 1 : 0]
export const GLOSS = { zamia: 1, compacta: 1, lyrata: 0.9, alocasia: 0.8, pothos: 0.7, monstera: 0.7, peace: 0.6 }

export const PAL = {
  deep: ['#1E3D27', '#3B6942'], green: ['#2A5A34', '#4F8A48'], fresh: ['#3F7A36', '#7DAE52'], palm: ['#5A8A35', '#A3C25C'],
  sword: ['#243F2C', '#4C7451'], glossy: ['#163420', '#3A6A3E'], gold: ['#4C8A3C', '#8DB858'],
}
export const KIND_PAL = {
  monstera: 'green', sansevieria: 'sword', zamia: 'glossy', schefflera: 'green', areca: 'palm', peace: 'deep', yucca: 'fresh',
  marginata: 'deep', compacta: 'glossy', pothos: 'gold', strelitzia: 'green', alocasia: 'deep', lyrata: 'green', pachira: 'fresh',
}

// Bir yaprak: konum, açı (dikeyden, derece), uzunluk, biçim.
function Leaf({ id, x, y, a, len, sh, w, back, vein = true, mask, k }) {
  const h = Math.abs(Math.round(x * 7 + y * 3 + a * 11))
  const tone = h % 3
  const sq = 0.58 + ((h * 37) % 43) / 100
  const d = shape(sh, w)
  const m = mask ? `url(#${mask})` : undefined
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${f((len / 100) * sq)} ${f(len / 100)})`}>
      <path d={d} fill={`url(#${id}${back ? 'b' : 'f'}${tone})`} stroke={`url(#${id}e)`} strokeWidth="0.9" mask={m} />
      {!back && <path d={d} fill={`url(#${id}g)`} mask={m} />}
      {vein && <path d="M0 -3Q1.5 -50 0 -95" stroke={`url(#${id}v)`} strokeWidth="1.6" fill="none" />}
      {k}
    </g>
  )
}
const Stem = ({ d, w = 4, c = '#4F7A3A' }) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" />
const polar = (x, y, a, len) => [x + Math.sin(rad(a)) * len, y - Math.cos(rad(a)) * len]

// --- Türler ---------------------------------------------------------------
function monstera(r, n, id, mask) {
  const back = [], front = [], stems = []
  const count = 7 + n * 2
  for (let i = 0; i < count; i++) {
    const a = -58 + (116 * (i + 0.5)) / count + (r() - 0.5) * 18
    const len = 200 + r() * 290 - Math.abs(a) * 1.2
    const [x, y] = polar(0, 0, a * 0.75, len)
    stems.push(<Stem key={`s${i}`} d={`M0 0C${f(x * 0.05)} ${f(y * 0.55)} ${f(x * 0.55)} ${f(y * 1.05)} ${f(x)} ${f(y)}`} w={5} c="#4E7B3C" />)
    const L = <Leaf key={i} id={id} x={x} y={y} a={Math.max(-115, Math.min(115, a * 1.7 + (r() - 0.5) * 24))} len={150 + r() * 60} sh="heart" w={0.95} back={i % 2 === 0} mask={mask} />
    ;(i % 2 === 0 ? back : front).push(L)
  }
  return { back, stems, front }
}
function sansevieria(r, n, id) {
  const front = [], back = []
  const count = 8 + n * 2
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count - 0.5
    const x = t * 90 + (r() - 0.5) * 16
    const a = t * 34 + (r() - 0.5) * 8
    const len = 600 - Math.abs(t) * 360 + r() * 70
    const g = (
      <g key={i}>
        <g transform={`translate(${f(x)} 6) rotate(${f(a)}) scale(${f(len / 100)})`}><path d={shape('sword', 0.17)} fill="#C2B45C" /></g>
        <Leaf id={id} x={x} y={6} a={a} len={len * 0.985} sh="sword" w={0.13} vein={false} back={i % 2 === 0} k={<path d="M-4 -20L4 -24M-5 -40L5 -45M-4 -60L4 -64M-3 -78L3 -81" stroke="#9EB79B" strokeOpacity=".35" strokeWidth="2.4" />} />
      </g>
    )
    ;(Math.abs(t) > 0.25 ? back : front).push(g)
  }
  return { back, stems: [], front }
}
function zamia(r, n, id) {
  const stems = [], front = [], back = []
  const count = 6 + n * 2
  for (let i = 0; i < count; i++) {
    const a = -40 + (80 * (i + 0.5)) / count + (r() - 0.5) * 10
    const len = 560 - Math.abs(a) * 4 + r() * 60
    const [x, y] = polar(0, 0, a, len)
    const cx = x * 0.3, cy = y * 0.5
    stems.push(<Stem key={`s${i}`} d={`M0 0Q${f(cx)} ${f(cy)} ${f(x)} ${f(y)}`} w={9 - Math.abs(a) / 10} c="#3E6A34" />)
    const list = i % 2 ? front : back
    for (let j = 0; j < 7; j++) {
      const t = 0.32 + j * 0.105
      const px = 2 * (1 - t) * t * cx + t * t * x, py = 2 * (1 - t) * t * cy + t * t * y
      for (const s of [-1, 1]) list.push(<Leaf key={`${i}-${j}${s}`} id={id} x={px} y={py} a={a + s * (52 - j * 3)} len={78 + r() * 14} sh="lance" w={0.42} back={s < 0} />)
    }
    list.push(<Leaf key={`${i}t`} id={id} x={x} y={y} a={a} len={70} sh="lance" w={0.42} />)
  }
  return { back, stems, front }
}
function umbrella(key, id, x, y, a, s, r, list) {
  for (let j = 0; j < 7; j++) list.push(<Leaf key={`${key}-${j}`} id={id} x={x} y={y} a={a - 120 + j * 40 + (r() - 0.5) * 10} len={(62 + r() * 18) * s} sh="lance" w={0.36} back={j % 2 === 0} />)
}
function schefflera(r, n, id) {
  const stems = [], front = [], back = []
  const trunks = 3 + n
  for (let i = 0; i < trunks; i++) {
    const lean = (i - (trunks - 1) / 2) * 9
    const h = 560 + r() * 140
    const [tx, ty] = polar(0, 0, lean, h)
    stems.push(<Stem key={`t${i}`} d={`M${i * 6 - 10} 0Q${f(tx * 0.2)} ${f(ty * 0.5)} ${f(tx)} ${f(ty)}`} w={8} c="#6B6E3F" />)
    for (let j = 0; j < 5; j++) {
      const t = 0.42 + j * 0.13
      const bx = tx * t, by = ty * t
      const side = j % 2 ? 1 : -1
      const [ex, ey] = polar(bx, by, lean + side * (40 + r() * 25), 70 + r() * 40)
      stems.push(<Stem key={`p${i}-${j}`} d={`M${f(bx)} ${f(by)}L${f(ex)} ${f(ey)}`} w={3} c="#6E8A45" />)
      umbrella(`${i}-${j}`, id, ex, ey, lean + side * 30, 1, r, (i + j) % 2 ? front : back)
    }
    umbrella(`${i}top`, id, tx, ty, lean, 1.1, r, front)
  }
  return { back, stems, front }
}
function areca(r, n, id) {
  const stems = [], front = [], back = []
  const canes = 6 + n
  for (let i = 0; i < canes; i++) {
    const t = (i + 0.5) / canes - 0.5
    const h = 360 + r() * 220 - Math.abs(t) * 120
    const x0 = t * 60
    const [cx, cy] = polar(x0, 0, t * 30, h)
    stems.push(<Stem key={`c${i}`} d={`M${f(x0)} 0L${f(cx)} ${f(cy)}`} w={7} c="#A9A94F" />)
    const dir = t < 0 ? -1 : 1
    const fronds = 2
    for (let k = 0; k < fronds; k++) {
      const side = k === 0 ? dir : (r() > 0.5 ? dir : -dir)
      const reach = 210 + r() * 110
      const ex = cx + side * reach, ey = cy - 60 + r() * 150
      const qx = cx + side * reach * 0.35, qy = cy - 170 - r() * 80
      const list = (i + k) % 2 ? front : back
      stems.push(<Stem key={`f${i}${k}`} d={`M${f(cx)} ${f(cy)}Q${f(qx)} ${f(qy)} ${f(ex)} ${f(ey)}`} w={3.2} c="#9AA84A" />)
      for (let j = 1; j < 22; j++) {
        const u = j / 22
        const px = (1 - u) * (1 - u) * cx + 2 * (1 - u) * u * qx + u * u * ex
        const py = (1 - u) * (1 - u) * cy + 2 * (1 - u) * u * qy + u * u * ey
        const tx = 2 * (1 - u) * (qx - cx) + 2 * u * (ex - qx), ty = 2 * (1 - u) * (qy - cy) + 2 * u * (ey - qy)
        const ang = (Math.atan2(tx, -ty) * 180) / Math.PI
        const L = (1 - Math.abs(u - 0.4)) * 95
        for (const s of [-1, 1]) list.push(<Leaf key={`${i}${k}${j}${s}`} id={id} x={px} y={py} a={ang + s * 48 + side * 14} len={L} sh="lance" w={0.09} vein={false} back={s < 0} />)
      }
    }
  }
  return { back, stems, front }
}
function peace(r, n, id) {
  const stems = [], front = [], back = []
  const count = 14 + n * 3
  for (let i = 0; i < count; i++) {
    const a = -70 + (140 * (i + 0.5)) / count + (r() - 0.5) * 14
    const plen = 160 + r() * 120 - Math.abs(a)
    const [x, y] = polar(0, 0, a * 0.7, plen)
    stems.push(<Stem key={`s${i}`} d={`M0 0Q${f(x * 0.2)} ${f(y * 0.6)} ${f(x)} ${f(y)}`} w={3.5} c="#3F6B3A" />)
    ;(i % 2 ? front : back).push(<Leaf key={i} id={id} x={x} y={y} a={a * 1.25} len={170 + r() * 60} sh="lance" w={0.36} back={i % 2 === 0} />)
  }
  for (let i = 0; i < 2 + n; i++) {
    const a = -16 + i * 14 + (r() - 0.5) * 8
    const h = 430 + r() * 90
    const [x, y] = polar(0, 0, a, h)
    stems.push(<Stem key={`fl${i}`} d={`M0 0Q${f(x * 0.3)} ${f(y * 0.5)} ${f(x)} ${f(y)}`} w={3} c="#5B8445" />)
    front.push(
      <g key={`fw${i}`} transform={`translate(${f(x)} ${f(y)}) rotate(${f(a + 12)}) scale(.95)`}>
        <path d={shape('lance', 0.5)} fill={`url(#${id}w)`} />
        <path d="M0 -12Q3 -30 1 -48" stroke="#E9E2B8" strokeWidth="7" strokeLinecap="round" fill="none" />
      </g>
    )
  }
  return { back, stems, front }
}
function rosette(key, id, x, y, r, count, len, w, list, droop = 105) {
  for (let j = 0; j < count; j++) {
    const a = -droop + (2 * droop * (j + 0.5)) / count + (r() - 0.5) * 10
    const l = len * (0.65 + 0.35 * Math.cos(rad(a * 0.6))) * (0.85 + r() * 0.3)
    list.push(<Leaf key={`${key}${j}`} id={id} x={x} y={y} a={a} len={l} sh="sword" w={w} vein={false} back={j % 3 === 0} />)
  }
}
function trunkHeights(n, base) {
  return n === 1 ? [base] : n === 2 ? [base * 0.72, base] : [base * 0.55, base * 0.78, base]
}
function yucca(r, n, id) {
  const stems = [], front = [], back = []
  trunkHeights(n, 470).forEach((h, i) => {
    const x0 = n === 1 ? 0 : (i - (n - 1) / 2) * 34
    const lean = n === 1 ? 2 : (i - (n - 1) / 2) * 7
    const [tx, ty] = polar(x0, 0, lean, h)
    stems.push(<path key={`t${i}`} d={`M${f(x0 - 22)} 0L${f(tx - 13)} ${f(ty)}L${f(tx + 13)} ${f(ty)}L${f(x0 + 22)} 0Z`} fill={`url(#${id}t)`} />)
    for (let k = 1; k < 9; k++) stems.push(<path key={`r${i}${k}`} d={`M${f(x0 + (tx - x0) * k / 9 - 16)} ${f(ty * k / 9)}q16 5 32 0`} stroke="#7C6543" strokeOpacity=".45" strokeWidth="2" fill="none" />)
    rosette(`y${i}`, id, tx, ty + 8, r, 26, 170, 0.09, i % 2 ? front : back)
  })
  return { back, stems, front }
}
function marginata(r, n, id) {
  const stems = [], front = [], back = []
  trunkHeights(n, 560).forEach((h, i) => {
    const x0 = n === 1 ? 0 : (i - (n - 1) / 2) * 24
    const lean = n === 1 ? -6 : (i - (n - 1) / 2) * 14
    const [tx, ty] = polar(x0, 0, lean, h)
    const wob = (r() - 0.5) * 80
    stems.push(<Stem key={`t${i}`} d={`M${f(x0)} 0C${f(x0 + wob)} ${f(ty * 0.35)} ${f(tx - wob)} ${f(ty * 0.7)} ${f(tx)} ${f(ty)}`} w={11} c="#8C8270" />)
    const list = i % 2 ? front : back
    for (let j = 0; j < 34; j++) {
      const a = -125 + (250 * (j + 0.5)) / 34 + (r() - 0.5) * 10
      const l = (130 + r() * 40) * (0.7 + 0.3 * Math.cos(rad(a * 0.5)))
      list.push(
        <g key={`m${i}${j}`} transform={`translate(${f(tx)} ${f(ty)}) rotate(${f(a)}) scale(${f(l / 100)})`}>
          <path d={shape('sword', 0.06)} fill="#8E4A42" transform="scale(1.18 1)" />
          <path d={shape('sword', 0.06)} fill={`url(#${id}${j % 3 ? 'f' : 'b'}${j % 3})`} />
        </g>
      )
    }
  })
  return { back, stems, front }
}
function compacta(r, n, id) {
  const stems = [], front = [], back = []
  trunkHeights(n, 540).forEach((h, i) => {
    const x0 = n === 1 ? 0 : (i - (n - 1) / 2) * 30
    const lean = (i - (n - 1) / 2) * 6
    const [tx, ty] = polar(x0, 0, lean, h)
    stems.push(<Stem key={`t${i}`} d={`M${f(x0)} 0L${f(tx)} ${f(ty)}`} w={14} c="#7D7458" />)
    const list = i % 2 ? front : back
    for (let j = 0; j < 64; j++) {
      const t = 0.42 + (j / 64) * 0.58
      const px = x0 + (tx - x0) * t, py = ty * t
      const side = j % 2 ? 1 : -1
      const a = lean + side * (75 - t * 55) + (r() - 0.5) * 18
      list.push(<Leaf key={`c${i}${j}`} id={id} x={px} y={py} a={a} len={86 + r() * 30} sh="lance" w={0.24} back={j % 3 === 0} />)
    }
  })
  return { back, stems, front }
}
function pothosLeaf(key, id, x, y, a, len) {
  return (
    <Leaf key={key} id={id} x={x} y={y} a={a} len={len} sh="heart" w={0.78}
      k={<path d={shape('lance', 0.22)} transform="translate(8 -10) rotate(14) scale(.7)" fill="#E6DC8E" opacity=".5" />} />
  )
}
function pothos(r, n, id) {
  const stems = [], front = [], back = [], over = []
  for (let i = 0; i < 26; i++) {
    const a = -80 + (160 * (i + 0.5)) / 26 + (r() - 0.5) * 16
    const d = 40 + r() * 140 - Math.abs(a) * 0.6
    const [x, y] = polar(0, 0, a, d)
    ;(i % 2 ? front : back).push(pothosLeaf(i, id, x, y, a * 1.2, 75 + r() * 25))
  }
  // Saksının önünden sarkan dallar
  ;[[-90, 1], [60, 0.8], [115, 1.1]].forEach(([sx, k], v) => {
    const ey = 120 + 120 * k
    over.push(<Stem key={`v${v}`} d={`M${sx * 0.5} -6Q${sx * 1.15} 10 ${sx * 1.2} ${f(ey)}`} w={3} c="#6D8F3B" />)
    for (let j = 1; j < 7; j++) {
      const u = j / 7
      const px = (1 - u) * (1 - u) * sx * 0.5 + 2 * (1 - u) * u * sx * 1.15 + u * u * sx * 1.2
      const py = (1 - u) * (1 - u) * -6 + 2 * (1 - u) * u * 10 + u * u * ey
      over.push(pothosLeaf(`o${v}${j}`, id, px, py, (j % 2 ? 1 : -1) * 70 + 180, 55 - j * 3))
    }
  })
  return { back, stems, front, over }
}
function strelitzia(r, n, id) {
  const stems = [], front = [], back = []
  const count = 5 + n * 3
  for (let i = 0; i < count; i++) {
    const a = -32 + (64 * (i + 0.5)) / count + (r() - 0.5) * 10
    const len = 420 + r() * 220 - Math.abs(a) * 3
    const [x, y] = polar((i - count / 2) * 6, 0, a, len)
    stems.push(<Stem key={`s${i}`} d={`M${(i - count / 2) * 6} 0Q${f(x * 0.25)} ${f(y * 0.55)} ${f(x)} ${f(y)}`} w={7} c="#4D7743" />)
    ;(i % 2 ? front : back).push(
      <Leaf key={i} id={id} x={x} y={y} a={a * 1.05 + (r() - 0.5) * 16} len={175 + r() * 55} sh="lance" w={0.42} back={i % 2 === 0}
        k={<path d="M0 -30L22 -40M0 -55L-22 -66M0 -72L20 -82" stroke="#CFE0B8" strokeOpacity=".55" strokeWidth="1.4" />} />
    )
  }
  return { back, stems, front }
}
function alocasia(r, n, id) {
  const stems = [], front = [], back = []
  const count = 5 + n * 2
  for (let i = 0; i < count; i++) {
    const a = -42 + (84 * (i + 0.5)) / count + (r() - 0.5) * 10
    const len = 380 + r() * 150 - Math.abs(a) * 2
    const [x, y] = polar(0, 0, a, len)
    stems.push(<Stem key={`s${i}`} d={`M0 0Q${f(x * 0.1)} ${f(y * 0.6)} ${f(x)} ${f(y)}`} w={8} c="#5E8A4A" />)
    const out = a < 0 ? -1 : 1
    ;(i % 2 ? front : back).push(
      <Leaf key={i} id={id} x={x} y={y} a={a + out * (35 + r() * 25)} len={180 + r() * 40} sh="arrow" w={0.82} back={i % 2 === 0}
        k={<path d="M0 -40L26 -18M0 -55L32 -40M0 -70L28 -62M0 -40L-26 -18M0 -55L-32 -40M0 -70L-28 -62" stroke="#BFD9AE" strokeOpacity=".5" strokeWidth="1.3" fill="none" />} />
    )
  }
  return { back, stems, front }
}
function lyrata(r, n, id) {
  const stems = [], front = [], back = []
  trunkHeights(n, 600).forEach((h, i) => {
    const x0 = n === 1 ? 0 : (i - (n - 1) / 2) * 30
    const lean = (i - (n - 1) / 2) * 9
    const [tx, ty] = polar(x0, 0, lean, h)
    stems.push(<Stem key={`t${i}`} d={`M${f(x0)} 0Q${f(x0 + 10)} ${f(ty * 0.5)} ${f(tx)} ${f(ty)}`} w={10} c="#857553" />)
    const list = i % 2 ? front : back
    for (let j = 0; j < 13; j++) {
      const t = 0.3 + (j / 13) * 0.7
      const px = x0 + (tx - x0) * t, py = ty * t
      const side = j % 2 ? 1 : -1
      list.push(<Leaf key={`l${i}${j}`} id={id} x={px} y={py} a={lean + side * (88 - t * 50) + (r() - 0.5) * 14} len={(150 + r() * 30) * (1.1 - t * 0.35)} sh="fiddle" w={0.78} back={j % 3 === 0} />)
    }
    list.push(<Leaf key={`top${i}`} id={id} x={tx} y={ty} a={lean} len={90} sh="fiddle" w={0.6} />)
  })
  return { back, stems, front }
}
function pachira(r, n, id) {
  const stems = [], front = [], back = []
  const h = 330
  for (let s = 0; s < 3; s++) {
    let d = `M${(s - 1) * 14} 0`
    for (let k = 1; k <= 8; k++) d += `L${f(Math.sin(k * 1.1 + s * 2.1) * 12)} ${f((-h * k) / 8)}`
    stems.push(<Stem key={`b${s}`} d={d} w={14} c={['#8A7A58', '#A08D66', '#7B6C4D'][s]} />)
  }
  for (let i = 0; i < 9; i++) {
    const a = -80 + (160 * (i + 0.5)) / 9 + (r() - 0.5) * 10
    const [x, y] = polar(0, -h, a, 190 + r() * 90)
    stems.push(<Stem key={`p${i}`} d={`M0 ${-h}Q${f(x * 0.4)} ${f(y - 40)} ${f(x)} ${f(y)}`} w={3.2} c="#6B8A45" />)
    const list = i % 2 ? front : back
    for (let j = 0; j < 5; j++) list.push(<Leaf key={`l${i}${j}`} id={id} x={x} y={y} a={a - 64 + j * 32} len={104 + r() * 26} sh="lance" w={0.36} back={j % 2 === 0} />)
  }
  return { back, stems, front }
}
const KINDS = { monstera, sansevieria, zamia, schefflera, areca, peace, yucca, marginata, compacta, pothos, strelitzia, alocasia, lyrata, pachira }

function MonsteraMask({ id }) {
  const cuts = [20, 34, 48, 62, 76]
  return (
    <mask id={id} maskUnits="userSpaceOnUse" x="-80" y="-110" width="160" height="130">
      <rect x="-80" y="-110" width="160" height="130" fill="#fff" />
      {cuts.flatMap((y, i) => [-1, 1].map((s) => <path key={`${i}${s}`} d={`M${s * 9} ${-y}L${s * 70} ${-y - 10 - i}L${s * 70} ${-y - 3 - i}Z`} fill="#000" />))}
      <ellipse cx="-20" cy="-27" rx="3" ry="6" fill="#000" />
      <ellipse cx="22" cy="-41" rx="3" ry="6" fill="#000" />
    </mask>
  )
}

// Saksı (ön görünüş) ve gölgesi.
function Pot({ id, color }) {
  return (
    <>
      <ellipse cx="300" cy="988" rx="168" ry="13" fill={`url(#${id}sh)`} />
      <g filter={`url(#${id}tx)`}>
        <path d="M182 790H418L398 972Q396 986 382 986H218Q204 986 202 972Z" fill={color} />
        <path d="M182 790H418L398 972Q396 986 382 986H218Q204 986 202 972Z" fill={`url(#${id}pot)`} />
        <rect x="170" y="762" width="260" height="34" rx="6" fill={color} />
        <rect x="170" y="762" width="260" height="34" rx="6" fill={`url(#${id}pot)`} />
      </g>
      <rect x="170" y="792" width="260" height="6" fill="#000" opacity=".14" />
      <path d="M176 764H424" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
      <path d="M190 960Q300 990 410 960" stroke="#000" strokeOpacity=".08" strokeWidth="18" fill="none" />
    </>
  )
}

const PlantArt = forwardRef(function PlantArt({ product, potColor = '#E3D5BC', className, style }, ref) {
  const id = useId().replace(/:/g, '')
  const kind = plantKind(product)
  const n = stemCount(product)
  const big = product?.size === 'Büyük'
  const r = rng(`${product?.slug || kind}`)
  const mask = kind === 'monstera' ? `${id}mm` : undefined
  const parts = KINDS[kind](r, n, id, mask)
  const [dark, light] = PAL[KIND_PAL[kind]]
  // Orta boyda bitki saksıya göre biraz daha kısa.
  const k = big ? 1 : 0.76
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 1000" className={className} style={style} overflow="visible" role="img" aria-label={`${plantName(product)} saksıda`}>
      <defs>
        {[0, 1, 2].flatMap((t) => {
          const lo = mix(dark, '#000000', 0.12 - t * 0.04), hi = mix(dark, light, 0.7 + t * 0.15), mid = mix(dark, light, 0.35 + t * 0.1)
          const blo = mix(dark, '#000000', 0.3), bhi = mix(dark, light, 0.35 + t * 0.12), bmid = mix(dark, '#000000', 0.12)
          return [
            <linearGradient key={`f${t}`} id={`${id}f${t}`} x1="0" x2="1" y1="0" y2={t * 0.15}><stop offset="0" stopColor={lo} /><stop offset=".4" stopColor={hi} /><stop offset=".5" stopColor={mid} /><stop offset=".62" stopColor={hi} /><stop offset="1" stopColor={lo} /></linearGradient>,
            <linearGradient key={`b${t}`} id={`${id}b${t}`} x1="0" x2="1"><stop offset="0" stopColor={blo} /><stop offset=".42" stopColor={bhi} /><stop offset=".5" stopColor={bmid} /><stop offset="1" stopColor={blo} /></linearGradient>,
          ]
        })}
        <linearGradient id={`${id}g`} x1="0" y1="1" x2="0.25" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".45" stopColor="#fff" stopOpacity={0.2 * (GLOSS[kind] || 0.35)} /><stop offset=".72" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}e`}><stop offset="0" stopColor={mix(dark, '#000000', 0.35)} stopOpacity=".55" /><stop offset="1" stopColor={mix(dark, '#000000', 0.35)} stopOpacity=".55" /></linearGradient>
        <filter id={`${id}ds`} x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="5" dy="10" stdDeviation="8" floodColor="#0B1A10" floodOpacity=".33" /></filter>
        <filter id={`${id}bl`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.1" /></filter>
        <filter id={`${id}tx`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0" result="a" />
          <feComposite in="a" in2="SourceGraphic" operator="in" result="t" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="t" /></feMerge>
        </filter>
        <radialGradient id={`${id}ao`}><stop offset="0" stopColor="#000" stopOpacity=".55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}v`} x1="0" x2="0" y1="1" y2="0"><stop offset="0" stopColor="#D7E8C2" stopOpacity=".7" /><stop offset="1" stopColor="#D7E8C2" stopOpacity=".1" /></linearGradient>
        <linearGradient id={`${id}w`} x1="0" x2="1"><stop offset="0" stopColor="#F1EEE2" /><stop offset="1" stopColor="#FFFFFF" /></linearGradient>
        <linearGradient id={`${id}t`} x1="0" x2="1"><stop offset="0" stopColor="#6E5A3C" /><stop offset=".5" stopColor="#A38A62" /><stop offset="1" stopColor="#7A6444" /></linearGradient>
        <linearGradient id={`${id}pot`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".22" /><stop offset=".28" stopColor="#fff" stopOpacity=".16" />
          <stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".28" />
        </linearGradient>
        <radialGradient id={`${id}sh`}><stop offset="0" stopColor="#000" stopOpacity=".38" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        {mask && <MonsteraMask id={mask} />}
      </defs>
      <ellipse cx="300" cy="766" rx="124" ry="11" fill="#3B2C20" />
      <ellipse cx="300" cy="770" rx="70" ry="10" fill={`url(#${id}ao)`} />
      <g data-plant transform={`translate(300 772) scale(${k})`}>
        <g filter={`url(#${id}bl)`}>{parts.back}</g>
        <g filter={`url(#${id}ds)`}>{parts.stems}{parts.front}</g>
      </g>
      <Pot id={id} color={potColor} />
      {parts.over && <g transform={`translate(300 772) scale(${k})`}>{parts.over}</g>}
    </svg>
  )
})

export default PlantArt
