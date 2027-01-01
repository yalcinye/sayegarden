import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { STAND_LIFT_CM } from '../data/products.js'
import { rng, mix, shape, plantKind, stemCount, plantHeightCm, PAL, KIND_PAL, GLOSS } from '../components/PlantArt.jsx'

// Her bitkinin, Saye saksısı içindeki 3B modeli.
// Çizimlerle aynı türler ve oranlar; birim santimetre, en sonda metreye çevrilir (AR gerçek boyu metre ister).
// Bitki "plant units" ile kurulur (çizimdeki ~600 birimlik boy), sonra gerçek boyuna ölçeklenir.

const UP = new THREE.Vector3(0, 1, 0)
const deg = (d) => (d * Math.PI) / 180
const GOLD = 137.508

export const POT = {
  Orta: { r: 13, h: 23 },
  Büyük: { r: 17, h: 30 },
}

// --- Yaprak dokusu: çizimdeki yaprak biçimi, damarlar ve desenleriyle bir tuvale çizilir.
const SPAN = {
  lance: (w) => w * 50 * 0.82, sword: (w) => w * 50 * 0.8, heart: (w) => w * 100 * 0.6, arrow: (w) => w * 100 * 0.56, fiddle: (w) => w * 100 * 0.52,
}
const YMAX = { lance: 2, sword: 2, heart: 14, arrow: 14, fiddle: 2 }
const YMIN = -103

function leafCanvas(sh, w, { dark, light, edge, edgeK = 0.72, veins = 'side', slits = false, variegate = false, bands = false, white = false, notches = false, seed = 'x' }) {
  const half = SPAN[sh](w)
  const ymax = YMAX[sh]
  const H = 1024
  const sy = H / (ymax - YMIN)
  const W = Math.max(32, Math.min(1024, Math.round(((2 * half) * sy) / 8) * 8))
  const sx = W / (2 * half)
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')
  g.setTransform(sx, 0, 0, sy, W / 2, -YMIN * sy)
  const path = new Path2D(shape(sh, w))
  const r = rng(seed)

  if (white) {
    const gr = g.createLinearGradient(-half, 0, half, 0)
    gr.addColorStop(0, '#E9E6DA'); gr.addColorStop(0.5, '#FFFFFC'); gr.addColorStop(1, '#E2DFD2')
    g.fillStyle = gr; g.fill(path)
    return cutOut(g, c, sh, false, '#E9E6DA')
  }
  if (edge) {
    g.fillStyle = edge; g.fill(path)
    g.save(); g.scale(edgeK, 1)
  }
  const gr = g.createLinearGradient(-half, 0, half, 0)
  const lo = mix(dark, '#000000', 0.1), hi = mix(dark, light, 0.62), mid = mix(dark, light, 0.34)
  gr.addColorStop(0, lo); gr.addColorStop(0.38, hi); gr.addColorStop(0.5, mid); gr.addColorStop(0.62, hi); gr.addColorStop(1, lo)
  g.fillStyle = gr; g.fill(path)
  g.save(); g.clip(path)
  // uca doğru hafif açılma
  const tip = g.createLinearGradient(0, 0, 0, -100)
  tip.addColorStop(0, 'rgba(0,0,0,.18)'); tip.addColorStop(0.35, 'rgba(0,0,0,0)'); tip.addColorStop(1, 'rgba(255,255,220,.08)')
  g.fillStyle = tip; g.fillRect(-half, YMIN, half * 2, ymax - YMIN)
  if (bands) {
    g.strokeStyle = 'rgba(190,210,180,.28)'; g.lineWidth = 3.2
    for (let y = -6; y > -98; y -= 7 + r() * 5) { g.beginPath(); g.moveTo(-half, y); g.quadraticCurveTo(0, y - 3 - r() * 3, half, y); g.stroke() }
  }
  if (variegate) {
    g.fillStyle = 'rgba(236,226,150,.55)'
    for (let i = 0; i < 5; i++) {
      const x = (r() - 0.5) * half * 1.4, y = -15 - r() * 75
      g.beginPath(); g.ellipse(x, y, 3 + r() * 9, 9 + r() * 16, (r() - 0.5) * 1.2, 0, Math.PI * 2); g.fill()
    }
  }
  if (veins !== 'none') {
    g.strokeStyle = mix(light, '#FFFFFF', 0.25); g.globalAlpha = 0.55; g.lineWidth = Math.max(0.9, 1.6 * (half / 40))
    g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(1, -50, 0, -97); g.stroke()
    if (veins === 'side') {
      g.globalAlpha = 0.22; g.lineWidth = 0.8
      for (let y = -12; y > -92; y -= 9) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(s * half * 0.4, y - 6, s * half, y - 16); g.stroke() }
    }
    g.globalAlpha = 1
  }
  g.restore()
  if (edge) g.restore()
  // ince koyu kenar
  g.strokeStyle = mix(dark, '#000000', 0.4); g.globalAlpha = 0.5; g.lineWidth = 1.2 / sx; g.stroke(path); g.globalAlpha = 1

  if (slits || notches) {
    g.globalCompositeOperation = 'destination-out'
    g.fillStyle = '#000'
    if (slits) {
      // Gerçek deve tabanı gibi: her yanda 4 yarık, kenarda geniş, orta damara doğru incelir, uca doğru eğik kıvrılır.
      const s = half / 57
      ;[-1, 1].forEach((d) => [0, 1, 2, 3].forEach((i) => {
        const y0 = 16 + i * 18 + (d > 0 ? 5 : 0) + (r() - 0.5) * 2
        const x0 = d * (12 + r() * 4) * s, xe = d * 95 * s
        const rise = 20 + i * 3, wide = 6 + r() * 3
        g.beginPath()
        g.moveTo(x0, -y0)
        g.quadraticCurveTo(d * 48 * s, -y0 - rise * 0.35, xe, -y0 - rise)
        g.lineTo(xe, -y0 - rise + wide * 1.6)
        g.quadraticCurveTo(d * 48 * s, -y0 - rise * 0.35 + wide, x0, -y0 + 1.4)
        g.closePath(); g.fill()
      }))
      // orta damar yanında küçük oval delikler
      ;[[-1, 29], [1, 51.5], [-1, 65]].forEach(([d, y]) => { g.beginPath(); g.ellipse(d * 21 * s, -y, 2.8 * s, 3.8, d * 0.5, 0, Math.PI * 2); g.fill() })
    }
    if (notches) {
      for (let i = 0; i < 4; i++) {
        const y = -25 - r() * 60, d = r() > 0.5 ? 1 : -1
        g.beginPath(); g.moveTo(d * half * 0.15, y); g.lineTo(d * half * 1.2, y - 5); g.lineTo(d * half * 1.2, y - 2); g.closePath(); g.fill()
      }
    }
    if (slits) roundEdges(g, c)
    g.globalCompositeOperation = 'source-over'
  }
  return cutOut(g, c, sh, slits || notches, edge || lo)
}

// Yarıkların kenardaki sivri köşelerini yuvarlar: saydamlık küçük ölçekte yumuşatılıp maske olarak geri uygulanır.
function roundEdges(g, c) {
  const w = Math.round(c.width / 4), h = Math.round(c.height / 4)
  const m = document.createElement('canvas')
  m.width = w; m.height = h
  const x = m.getContext('2d', { willReadFrequently: true })
  x.drawImage(c, 0, 0, w, h)
  const img = x.getImageData(0, 0, w, h), R = 4
  let a = new Float32Array(w * h)
  for (let i = 0; i < a.length; i++) a[i] = img.data[i * 4 + 3]
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 0], [0, 1]]) {
    const o = new Float32Array(w * h)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      let s = 0
      for (let k = -R; k <= R; k++) { const p = i + dx * k, q = j + dy * k; if (p >= 0 && q >= 0 && p < w && q < h) s += a[q * w + p] }
      o[j * w + i] = s / (2 * R + 1)
    }
    a = o
  }
  for (let i = 0; i < a.length; i++) { img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = 0; img.data[i * 4 + 3] = Math.max(0, Math.min(255, (a[i] - 128) * 3 + 128)) }
  x.putImageData(img, 0, 0)
  g.save()
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.globalCompositeOperation = 'destination-in'
  g.drawImage(m, 0, 0, c.width, c.height)
  g.restore()
}

// Yaprağın dış hattı çizimden çıkarılır ve yaprak gerçekten o biçimde kesilir (saydamlık yok): kenarlar her ekranda pürüzsüz.
// Tek parça yapraklar için satır satır genişlik; yarıklı ve loblu yapraklar için tam dış hat.
function cutOut(g, c, sh, pierced, under) {
  const outline = pierced || sh === 'heart' || sh === 'arrow'
  const w = outline ? Math.round(c.width / 4) : 64, h = outline ? Math.round(c.height / 4) : 256
  const m = document.createElement('canvas')
  m.width = w; m.height = h
  const x = m.getContext('2d', { willReadFrequently: true })
  x.imageSmoothingQuality = 'high'
  x.drawImage(c, 0, 0, w, h)
  const px = x.getImageData(0, 0, w, h).data
  const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : px[(j * w + i) * 4 + 3])
  c.cut = outline ? { loops: trace(at, w, h) } : { rows: rowsOf(at, w, h) }
  c.grids = new Map()
  // Dokunun boş kalan yeri yaprak rengiyle dolar; küçülünce kenarda açık ya da koyu iz kalmaz.
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.globalAlpha = 1
  g.globalCompositeOperation = 'destination-over'
  g.fillStyle = under
  g.fillRect(0, 0, c.width, c.height)
  g.globalCompositeOperation = 'source-over'
  return c
}
function rowsOf(at, w, h) {
  const rows = []
  for (let j = 0; j < h; j++) {
    let sum = 0
    for (let i = 0; i < w; i++) sum += at(i, j)
    rows.push(sum / 255 / w / 2) // yarım genişlik (uv)
  }
  const on = rows.map((v, j) => (v > 0.004 ? j : -1)).filter((j) => j >= 0)
  return { half: rows, top: on[0], bottom: on[on.length - 1], h }
}
// Yürüyen kareler: 128 eşiğinde dış hat ve delikler, uv cinsinden kapalı halkalar
function trace(at, w, h) {
  const next = new Map()
  const mix01 = (a, b) => (128 - a) / (b - a)
  for (let j = -1; j < h; j++) for (let i = -1; i < w; i++) {
    const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1)
    const k = (a > 128 ? 1 : 0) | (b > 128 ? 2 : 0) | (c > 128 ? 4 : 0) | (d > 128 ? 8 : 0)
    if (k === 0 || k === 15) continue
    const T = [i + mix01(a, b), j, `h${i},${j}`], B = [i + mix01(d, c), j + 1, `h${i},${j + 1}`]
    const Le = [i, j + mix01(a, d), `v${i},${j}`], Ri = [i + 1, j + mix01(b, c), `v${i + 1},${j}`]
    const seg = { 1: [Le, T], 2: [T, Ri], 3: [Le, Ri], 4: [Ri, B], 5: [Le, T, Ri, B], 6: [T, B], 7: [Le, B], 8: [B, Le], 9: [B, T], 10: [T, Ri, B, Le], 11: [B, Ri], 12: [Ri, Le], 13: [Ri, T], 14: [T, Le] }[k]
    for (let q = 0; q < seg.length; q += 2) next.set(seg[q][2], { p: seg[q], to: seg[q + 1][2] })
  }
  const loops = []
  while (next.size) {
    const start = next.keys().next().value
    const pts = []
    let key = start
    while (next.has(key)) { const n = next.get(key); next.delete(key); pts.push([n.p[0], n.p[1]]); key = n.to }
    if (pts.length > 10) {
      const half = pts.length >> 1
      const L = [...thin(pts.slice(0, half + 1), 0.45).slice(0, -1), ...thin([...pts.slice(half), pts[0]], 0.45).slice(0, -1)]
      if (L.length > 3) loops.push(L.map(([x, y]) => new THREE.Vector2(Math.min(1, Math.max(0, (x + 0.5) / w)), Math.min(1, Math.max(0, 1 - (y + 0.5) / h)))))
    }
  }
  return loops.sort((a, b) => Math.abs(THREE.ShapeUtils.area(b)) - Math.abs(THREE.ShapeUtils.area(a)))
}
// Düz giden noktaları atar (Douglas–Peucker)
function thin(p, eps) {
  if (p.length < 3) return p
  const [ax, ay] = p[0], [bx, by] = p[p.length - 1], L = Math.hypot(bx - ax, by - ay) || 1e-6
  let m = 0, at = 0
  for (let i = 1; i < p.length - 1; i++) { const d = Math.abs((by - ay) * (p[i][0] - ax) - (bx - ax) * (p[i][1] - ay)) / L; if (d > m) { m = d; at = i } }
  return m <= eps ? [p[0], p[p.length - 1]] : [...thin(p.slice(0, at + 1), eps).slice(0, -1), ...thin(p.slice(at), eps)]
}
// Düz yaprak ağı (uv + üçgenler); bükülebilmesi için enine ve boyuna bölünür. Yaprak başına değil, tür başına bir kez.
function leafGrid(c, segX, segY) {
  const key = `${segX}|${segY}`
  if (c.grids.has(key)) return c.grids.get(key)
  const uv = [], index = []
  if (c.cut.rows) {
    const { half, top, bottom, h } = c.cut.rows
    for (let j = 0; j <= segY; j++) {
      const y = bottom + ((top - bottom) * j) / segY
      const r = half[Math.round(y)]
      for (let i = 0; i <= segX; i++) uv.push(0.5 + r * ((2 * i) / segX - 1), 1 - (y + 0.5) / h)
    }
    const n = segX + 1
    for (let j = 0; j < segY; j++) for (let i = 0; i < segX; i++) { const a = j * n + i; index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n) }
  } else {
    const outer = []
    for (const L of c.cut.loops) {
      const into = outer.find((o) => inside(L[0], o.pts))
      if (into) into.holes.push(L); else outer.push({ pts: L, holes: [] })
    }
    let tris = []
    for (const o of outer) {
      const all = [o.pts, ...o.holes].flat()
      for (const t of THREE.ShapeUtils.triangulateShape(o.pts, o.holes)) tris.push(t.map((i) => [all[i].x, all[i].y]))
    }
    for (let i = 1; i < segX; i++) tris = slice(tris, 0, i / segX)
    for (let j = 1; j < segY; j++) tris = slice(tris, 1, j / segY)
    const ids = new Map()
    for (const t of tris) {
      if ((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]) < 0) t.reverse()
      for (const p of t) {
        const k = `${p[0].toFixed(5)},${p[1].toFixed(5)}`
        if (!ids.has(k)) { ids.set(k, uv.length / 2); uv.push(p[0], p[1]) }
        index.push(ids.get(k))
      }
    }
  }
  const G = { uv: new Float32Array(uv), index }
  c.grids.set(key, G)
  return G
}
function inside(p, poly) {
  let on = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j]
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) on = !on
  }
  return on
}
// Üçgenleri x ya da y = v çizgisinden böler
function slice(tris, ax, v) {
  const res = []
  for (const t of tris) {
    const lo = [], hi = []
    for (let i = 0; i < 3; i++) {
      const a = t[i], b = t[(i + 1) % 3], da = a[ax] - v, db = b[ax] - v
      if (da <= 1e-7) lo.push(a)
      if (da >= -1e-7) hi.push(a)
      if ((da > 1e-7 && db < -1e-7) || (da < -1e-7 && db > 1e-7)) { const k = da / (da - db), p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; p[ax] = v; lo.push(p); hi.push(p) }
    }
    for (const q of [lo, hi]) for (let i = 2; i < q.length; i++) {
      const A = q[0], B = q[i - 1], C = q[i]
      if (Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) > 1e-9) res.push([A, B, C])
    }
  }
  return res
}

// Yaprak geometrisi: taban (0,0,0), uç +Y. Yüzey +Z'ye bakar. droop ucu aşağı büker, fold orta damardan katlar.
function leafGeo(canvas, sh, w, len, { droop = 0.2, fold = 0.12, twist = 0, segX = 4, segY = 12 } = {}) {
  const half = SPAN[sh](w), ymax = YMAX[sh], span = ymax - YMIN
  const k = len / 100
  const { uv, index } = leafGrid(canvas, Math.max(2, segX), segY)
  const p = new Float32Array((uv.length / 2) * 3)
  for (let i = 0; i < uv.length / 2; i++) {
    const x = (uv[i * 2] - 0.5) * 2 * half * k, y = (uv[i * 2 + 1] * span - ymax) * k
    const t = Math.max(0, y / len)
    const z = -droop * len * t * t + fold * Math.abs(x)
    const a = twist * t
    p[i * 3] = x * Math.cos(a); p[i * 3 + 1] = y - droop * len * 0.25 * t * t * t; p[i * 3 + 2] = z + x * Math.sin(a)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(p, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uv.slice(), 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// --- Bitkiyi kuran yardımcı: yaprak ve sapları malzemeye göre toplar, sonunda birleştirir.
class Builder {
  constructor(seed) { this.r = rng(seed); this.c = rng(seed + 'ton'); this.groups = new Map(); this.textures = new Map() }
  add(mat, geo, tint = [1, 1, 1], leaf = false) { geo.userData = { tint, leaf }; if (!this.groups.has(mat)) this.groups.set(mat, []); this.groups.get(mat).push(geo) }
  // Yaprağı p noktasına, d yönünde koy. Yüzü olabildiğince yukarı baksın.
  leaf(mat, p, d, len, sh, w, opts = {}) {
    d = d.clone().normalize()
    const geo = leafGeo(mat.map.image, sh, w, len, opts)
    let X = new THREE.Vector3().crossVectors(d, opts.normal || UP)
    if (X.lengthSq() < 0.01) X.set(Math.cos(opts.spin || 0), 0, Math.sin(opts.spin || 0))
    X.normalize()
    let Z = new THREE.Vector3().crossVectors(X, d)
    if (opts.normal ? Z.dot(opts.normal) < 0 : Z.y < 0) { X.negate(); Z.negate() }
    if (opts.roll) { const q = new THREE.Quaternion().setFromAxisAngle(d, opts.roll); X.applyQuaternion(q); Z.applyQuaternion(q) }
    const m = new THREE.Matrix4().makeBasis(X, d, Z).setPosition(p)
    geo.applyMatrix4(m)
    // Her yaprağın tonu biraz farklı: kimi koyu, kimi taze ve sarımsı
    const v = 0.76 + this.c() * 0.34, warm = this.c() * 0.12
    this.add(mat, geo, mat.name === 'flower' ? [1, 1, 1] : [v * (0.94 + warm), v, v * (1 - warm)], true)
  }
  tube(mat, pts, r0, r1 = r0, seg = 8) {
    const curve = new THREE.CatmullRomCurve3(pts)
    const geo = new THREE.TubeGeometry(curve, seg, 1, 6, false)
    // uca doğru incelt
    const p = geo.attributes.position
    const N = seg + 1, R = 7
    for (let i = 0; i < N; i++) {
      const t = i / seg
      const c = curve.getPointAt(Math.min(1, t))
      const rr = r0 + (r1 - r0) * t
      for (let j = 0; j < R; j++) {
        const k = i * R + j
        const v = new THREE.Vector3(p.getX(k), p.getY(k), p.getZ(k)).sub(c).multiplyScalar(rr).add(c)
        p.setXYZ(k, v.x, v.y, v.z)
      }
    }
    geo.computeVertexNormals()
    this.add(mat, geo)
  }
  mesh() {
    const root = new THREE.Group()
    // Bitkinin içi ve dibi gölgede kalır, dışa ve yukarı doğru aydınlanır (köşe renkleriyle, çizim maliyeti yok).
    let R = 1, H = 1
    for (const geos of this.groups.values()) for (const g of geos) {
      const p = g.attributes.position
      for (let i = 0; i < p.count; i += 3) { R = Math.max(R, Math.hypot(p.getX(i), p.getZ(i))); H = Math.max(H, p.getY(i)) }
    }
    const sm = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
    for (const [mat, geos] of this.groups) {
      for (const g of geos) {
        const { tint, leaf } = g.userData, p = g.attributes.position, uv = g.attributes.uv
        const col = new Float32Array(p.count * 3)
        for (let i = 0; i < p.count; i++) {
          const rad = Math.hypot(p.getX(i), p.getZ(i)) / R, y = p.getY(i) / H
          const ao = leaf ? (0.52 + 0.48 * sm(Math.max(rad * 1.25, y * 1.02))) * (0.72 + 0.28 * sm(uv.getY(i) / 0.3)) : 0.5 + 0.5 * sm(y * 2.2)
          for (let k = 0; k < 3; k++) col[i * 3 + k] = Math.min(1, tint[k] * ao)
        }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3))
      }
      const m = new THREE.Mesh(mergeGeometries(geos), mat)
      m.name = mat.name
      m.userData.spans = geos.map((g) => g.index.count) // yaprak yaprak ayırabilmek için (iPhone)
      root.add(m)
    }
    return root
  }
}

const dir = (az, tilt) => new THREE.Vector3(Math.sin(deg(tilt)) * Math.cos(deg(az)), Math.cos(deg(tilt)), Math.sin(deg(tilt)) * Math.sin(deg(az)))
const along = (p, d, l) => p.clone().addScaledVector(d, l)
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const out = (az, up = 0) => V(Math.cos(deg(az)), up, Math.sin(deg(az))).normalize()
const side = (az) => V(-Math.sin(deg(az)), 0, Math.cos(deg(az)))

// Yaprak kabartması: orta damar çöker, yan damarların arası hafifçe şişer.
const bumpCache = new Map()
function leafBump(veins) {
  if (bumpCache.has(veins)) return bumpCache.get(veins)
  const W = 128, H = 256
  const hgt = (x, y) => {
    const u = Math.abs((x / W) * 2 - 1), v = y / H
    const mid = -1.6 * Math.exp(-((u / 0.05) ** 2))
    if (veins === 'side') return mid + 1.15 * Math.sqrt(Math.abs(Math.sin(Math.PI * (v * 11.5 + u * 1.7))))
    if (veins === 'mid') return mid + 0.25 * Math.sin(u * 26)
    return 0.4 * Math.sin(u * 34) + 0.5 * Math.cos(u * 5)
  }
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d'), img = g.createImageData(W, H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = hgt(x - 1, y) - hgt(x + 1, y), dy = hgt(x, y + 1) - hgt(x, y - 1)
    const l = Math.hypot(dx, dy, 1), i = (y * W + x) * 4
    img.data[i] = (dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255
  }
  g.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 4
  bumpCache.set(veins, t)
  return t
}
// Işığı geçiren yaprak: güneş arkadan vurunca sarı-yeşil parlar.
const translucent = (sh) => {
  sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
    float sayeBack = saturate( dot( - normal, directionalLights[ 0 ].direction ) * 0.85 + 0.15 );
    reflectedLight.directDiffuse += diffuseColor.rgb * vec3( 1.25, 1.3, 0.5 ) * directionalLights[ 0 ].color * sayeBack * 0.15;
  #endif`)
}

function leafMat(name, canvas, rough, veins) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  const m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: rough, metalness: 0, vertexColors: true })
  if (veins) { m.normalMap = leafBump(veins); m.normalScale.setScalar(0.55) }
  m.envMapIntensity = 0.4 // beyaz stüdyo ışığı yaprağın rengini soldurmasın
  if (name !== 'flower') m.color.setRGB(0.86, 0.9, 0.6) // canlı, sıcak yeşil
  m.onBeforeCompile = translucent
  m.customProgramCacheKey = () => 'saye-yaprak'
  m.name = name
  return m
}
const plain = (name, color, rough = 0.85) => { const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 }); m.name = name; return m }

// --- Türler (birim: çizimdeki birim; bitki tabanı 0) -------------------------------
const S = {
  monstera(b, n, M) {
    // Uzun saplar dışa kıvrılır; yapraklar yüzünü dışarı ve yukarı döner, uçları sarkar.
    const count = 10 + n * 2
    for (let i = 0; i < count; i++) {
      const az = i * GOLD + b.r() * 20
      const t = i / (count - 1) // 0: ortadaki uzun, 1: dıştaki kısa
      const tilt = 5 + t * 36 + b.r() * 8
      const len = 430 - t * 190 + b.r() * 50
      const end = along(V(0, 0, 0), dir(az, tilt), len)
      b.tube(M.stem, [V(0, 0, 0), along(V(0, 0, 0), dir(az, tilt * 0.45), len * 0.55), end], 4.6, 2.8, 10)
      b.leaf(i % 2 ? M.leaf : M.leaf2, end, dir(az + (b.r() - 0.5) * 40, 96 + t * 14 + b.r() * 18), 180 + b.r() * 55, 'heart', 0.95, { droop: 0.16, fold: -0.1, segX: 8, segY: 12, normal: out(az, 0.75), roll: (b.r() - 0.5) * 0.5 })
    }
  },
  sansevieria(b, n, M) {
    const count = 8 + n * 2
    for (let i = 0; i < count; i++) {
      const az = i * GOLD
      const rr = 6 + b.r() * 26
      const p = V(Math.cos(deg(az)) * rr, 0, Math.sin(deg(az)) * rr)
      const len = 560 - (rr / 32) * 260 + b.r() * 90
      b.leaf(i % 2 ? M.leaf : M.leaf2, p, dir(az, 2 + (rr / 32) * 16 + b.r() * 6), len, 'sword', 0.15, { droop: 0.03, fold: 0.25, twist: (b.r() - 0.5) * 1.2, spin: deg(az), segX: 2, segY: 12 })
    }
  },
  zamia(b, n, M) {
    const count = 6 + n * 2
    for (let i = 0; i < count; i++) {
      const az = i * GOLD + b.r() * 15
      const tilt = 14 + b.r() * 34
      const len = 540 - tilt * 3 + b.r() * 60
      const mid = along(V(0, 0, 0), dir(az, tilt * 0.5), len * 0.5)
      const curve = new THREE.QuadraticBezierCurve3(V(0, 0, 0), mid, along(V(0, 0, 0), dir(az, tilt), len))
      b.tube(M.stem, curve.getPoints(6), 4.5, 2.2)
      for (let j = 0; j < 7; j++) {
        const t = 0.32 + j * 0.1
        const p = curve.getPoint(t), T = curve.getTangent(t)
        for (const s of [-1, 1]) {
          const dd = T.clone().multiplyScalar(Math.cos(deg(50))).addScaledVector(side(az), s * Math.sin(deg(50)))
          b.leaf(s > 0 ? M.leaf : M.leaf2, p, dd, 92 + b.r() * 16, 'lance', 0.46, { droop: 0.08, fold: 0.06, segY: 5, normal: out(az, 0.6) })
        }
      }
      b.leaf(M.leaf, curve.getPoint(1), curve.getTangent(1), 82, 'lance', 0.46, { droop: 0.05, segY: 5, normal: out(az, 0.6) })
    }
  },
  schefflera(b, n, M) {
    const trunks = 3 + n
    const umbrella = (p, az0, s) => {
      for (let j = 0; j < 8; j++) b.leaf(j % 2 ? M.leaf : M.leaf2, p, dir(az0 + j * 45 + b.r() * 10, 74 + b.r() * 22), (88 + b.r() * 22) * s, 'lance', 0.42, { droop: 0.22, fold: 0.1, segX: 2, segY: 6 })
    }
    for (let i = 0; i < trunks; i++) {
      const az = i * (360 / trunks) + b.r() * 30
      const h = 470 + b.r() * 190
      const base = V(Math.cos(deg(az)) * 10, 0, Math.sin(deg(az)) * 10)
      const top = along(base, dir(az, 6 + b.r() * 6), h)
      b.tube(M.trunk, [base, along(base, dir(az, 4), h * 0.5), top], 5, 2.5)
      for (let j = 0; j < 9; j++) {
        const t = 0.26 + j * 0.082
        const bp = base.clone().lerp(top, t)
        const paz = az + j * GOLD
        const ep = along(bp, dir(paz, 42 + b.r() * 20), 66 + b.r() * 36)
        b.tube(M.stem, [bp, ep], 1.6, 1.2, 2)
        umbrella(ep, paz, 0.95)
      }
      umbrella(top, az, 1.1)
    }
  },
  areca(b, n, M) {
    const canes = 8 + n * 2
    for (let i = 0; i < canes; i++) {
      const az = i * GOLD
      const rr = 4 + b.r() * 26
      const base = V(Math.cos(deg(az)) * rr, 0, Math.sin(deg(az)) * rr)
      const h = 250 + b.r() * 230 - rr * 3
      const top = along(base, dir(az, 4 + rr * 0.55), h)
      b.tube(M.trunk, [base, top], 4, 2.6, 3)
      for (let k = 0; k < 3; k++) {
        const faz = az + k * 120 + (b.r() - 0.5) * 60
        const reach = 150 + b.r() * 110
        const o = V(Math.cos(deg(faz)), 0, Math.sin(deg(faz)))
        const ctrl = top.clone().addScaledVector(o, reach * 0.34).add(V(0, 190 + b.r() * 110, 0))
        const end = top.clone().addScaledVector(o, reach).add(V(0, 10 + b.r() * 150, 0))
        const curve = new THREE.QuadraticBezierCurve3(top, ctrl, end)
        b.tube(M.stem, curve.getPoints(8), 1.8, 0.6, 8)
        for (let j = 3; j < 25; j++) {
          const u = j / 25
          const p = curve.getPoint(u), T = curve.getTangent(u)
          const L = (1 - Math.abs(u - 0.42) * 0.95) * 118
          for (const s of [-1, 1]) {
            const dd = T.clone().multiplyScalar(0.62).addScaledVector(side(faz), s * 0.8).add(V(0, -0.2 - b.r() * 0.18, 0))
            b.leaf(s > 0 ? M.leaf : M.leaf2, p, dd, L, 'lance', 0.12, { droop: 0.3, fold: 0.3, segX: 1, segY: 4 })
          }
        }
      }
    }
  },
  peace(b, n, M) {
    const count = 24 + n * 4
    for (let i = 0; i < count; i++) {
      const az = i * GOLD
      const t = i / count
      const tilt = 10 + t * 48 + b.r() * 8
      const plen = 215 - t * 120 + b.r() * 50
      const end = along(V(0, 0, 0), dir(az, tilt), plen)
      b.tube(M.stem, [V(0, 0, 0), along(V(0, 0, 0), dir(az, tilt * 0.5), plen * 0.5), end], 1.9, 1.4, 4)
      b.leaf(i % 2 ? M.leaf : M.leaf2, end, dir(az, tilt + 16 + b.r() * 18), 175 + b.r() * 55, 'lance', 0.42, { droop: 0.42, fold: 0.16, segY: 12, normal: out(az, 1.1) })
    }
    for (let i = 0; i < 3 + n; i++) {
      const az = i * 130 + 30
      const top = along(V(0, 0, 0), dir(az, 7 + b.r() * 13), 400 + b.r() * 70)
      b.tube(M.stem, [V(0, 0, 0), top], 1.7, 1.4, 3)
      b.leaf(M.flower, top.clone().add(V(0, -14, 0)), dir(az, 8), 118, 'lance', 0.6, { droop: -0.1, fold: 0.45, segY: 6, normal: out(az, 0.2) })
      b.tube(M.spadix, [top.clone().add(V(0, -6, 0)).addScaledVector(out(az), 5), top.clone().add(V(0, 46, 0)).addScaledVector(out(az), 10)], 4.2, 3, 2)
    }
  },
  yucca(b, n, M) { trunked(b, n, M, 470, 34, 16, (p) => rosette(b, M, p, 48, 190, 0.1, 125)) },
  marginata(b, n, M) { trunked(b, n, M, 560, 24, 5.5, (p) => rosette(b, M, p, 64, 165, 0.075, 135), true) },
  compacta(b, n, M) {
    trunked(b, n, M, 540, 30, 7, (top, base) => {
      for (let j = 0; j < 64; j++) {
        const t = 0.42 + (j / 64) * 0.58
        const p = base.clone().lerp(top, t)
        b.leaf(j % 3 ? M.leaf : M.leaf2, p, dir(j * GOLD, 75 - t * 55 + (b.r() - 0.5) * 18), 86 + b.r() * 30, 'lance', 0.24, { droop: 0.15, fold: 0.15, segY: 5 })
      }
    })
  },
  pothos(b, n, M) {
    for (let i = 0; i < 52; i++) {
      const az = i * GOLD
      const t = i / 52
      const tilt = 8 + t * 74
      const p = along(V(0, 0, 0), dir(az, tilt), 175 - t * 85 + b.r() * 30)
      b.tube(M.stem, [V(0, 0, 0), along(V(0, 0, 0), dir(az, tilt * 0.6), p.length() * 0.6), p], 1.5, 1.1, 4)
      b.leaf(i % 2 ? M.leaf : M.leaf2, p, dir(az + (b.r() - 0.5) * 50, 80 + t * 45 + b.r() * 16), 80 + b.r() * 32, 'heart', 0.78, { droop: 0.14, fold: -0.12, segY: 7, normal: out(az, 0.8), roll: (b.r() - 0.5) * 0.6 })
    }
  },
  strelitzia(b, n, M) {
    const count = 5 + n * 3
    for (let i = 0; i < count; i++) {
      const az = i * GOLD
      const tilt = 4 + b.r() * 26
      const len = 420 + b.r() * 220 - tilt * 3
      const base = V(Math.cos(deg(az)) * 6, 0, Math.sin(deg(az)) * 6)
      const end = along(base, dir(az, tilt), len)
      b.tube(M.stem, [base, along(base, dir(az, tilt * 0.6), len * 0.55), end], 3.5, 2.2, 6)
      b.leaf(i % 2 ? M.leaf : M.leaf2, end, dir(az, tilt + 12 + b.r() * 14), 235 + b.r() * 70, 'lance', 0.5, { droop: 0.14, fold: 0.16, segX: 6, segY: 12, normal: out(az, 0.5), twist: (b.r() - 0.5) * 0.5 })
    }
  },
  alocasia(b, n, M) {
    const count = 7 + n * 2
    for (let i = 0; i < count; i++) {
      const az = i * GOLD
      const t = i / (count - 1)
      const tilt = 3 + t * 25 + b.r() * 5
      const len = 480 - t * 210 + b.r() * 60
      const end = along(V(0, 0, 0), dir(az, tilt), len)
      b.tube(M.stem, [V(0, 0, 0), along(V(0, 0, 0), dir(az, tilt * 0.4), len * 0.6), end], 5, 2.6, 8)
      b.leaf(i % 2 ? M.leaf : M.leaf2, end, dir(az, 116 + b.r() * 28), 240 + b.r() * 55, 'arrow', 0.82, { droop: 0.12, fold: -0.12, segX: 8, segY: 12, normal: out(az, 0.6), roll: (b.r() - 0.5) * 0.4 })
    }
  },
  lyrata(b, n, M) {
    heights(n, 600).forEach((h, i) => {
      const az = i * 120 + 20
      const base = n === 1 ? V(0, 0, 0) : V(Math.cos(deg(az)) * 14, 0, Math.sin(deg(az)) * 14)
      const top = along(base, dir(az, n === 1 ? 2 : 8), h)
      b.tube(M.trunk, [base, base.clone().lerp(top, 0.5).add(V(3, 0, 0)), top], 5, 3, 6)
      for (let j = 0; j < 18; j++) {
        const t = 0.28 + (j / 18) * 0.72
        const p = base.clone().lerp(top, t)
        const laz = az + j * GOLD
        b.leaf(j % 3 ? M.leaf : M.leaf2, p, dir(laz, 75 - t * 40 + (b.r() - 0.5) * 16), (175 + b.r() * 35) * (1.1 - t * 0.3), 'fiddle', 0.8, { droop: 0.1, fold: 0.1, normal: out(laz, 0.9) })
      }
      b.leaf(M.leaf, top, dir(az, 8), 90, 'fiddle', 0.6, { droop: 0.05 })
    })
  },
  pachira(b, n, M) {
    const h = 330
    for (let s = 0; s < 3; s++) {
      const pts = []
      for (let k = 0; k <= 8; k++) {
        const a = k * 1.1 + s * 2.1
        pts.push(V(Math.sin(a) * 9, (h * k) / 8, Math.cos(a) * 9))
      }
      b.tube(M.trunk, pts, 7, 5, 16)
    }
    const top = V(0, h, 0)
    for (let i = 0; i < 17; i++) {
      const az = i * GOLD
      const t = i / 16
      const end = along(top, dir(az, 10 + t * 78 + b.r() * 8), 235 - t * 70 + b.r() * 50)
      b.tube(M.stem, [top, along(top, dir(az, 25), 80), end], 1.5, 1.1, 4)
      for (let j = 0; j < 6; j++) b.leaf(j % 2 ? M.leaf : M.leaf2, end, dir(az + j * 60, 82 + b.r() * 22), 132 + b.r() * 34, 'lance', 0.4, { droop: 0.24, fold: 0.1, segX: 2, segY: 7 })
    }
  },
}
function heights(n, base) { return n === 1 ? [base] : n === 2 ? [base * 0.72, base] : [base * 0.55, base * 0.78, base] }
function trunked(b, n, M, base, spread, radius, crown, wobble = false) {
  heights(n, base).forEach((h, i) => {
    const az = i * 120 + 30
    const p0 = n === 1 ? V(0, 0, 0) : V(Math.cos(deg(az)) * spread * 0.5, 0, Math.sin(deg(az)) * spread * 0.5)
    const top = along(p0, dir(az, n === 1 ? 3 : 6 + i * 3), h)
    const midp = p0.clone().lerp(top, 0.5)
    if (wobble) midp.add(V((b.r() - 0.5) * 50, 0, (b.r() - 0.5) * 50))
    b.tube(M.trunk, [p0, midp, top], radius, radius * 0.75, 8)
    crown(top, p0)
  })
}
function rosette(b, M, p, count, len, w, maxTilt) {
  for (let j = 0; j < count; j++) {
    const tilt = (maxTilt * (j + 0.5)) / count + (b.r() - 0.5) * 10
    const l = len * (0.65 + 0.35 * Math.cos(deg(tilt * 0.6))) * (0.85 + b.r() * 0.3)
    b.leaf(j % 3 ? M.leaf : M.leaf2, p, dir(j * GOLD, tilt), l, 'sword', w, { droop: 0.06 + tilt / 420, fold: 0.3, segX: 1, segY: 6, spin: deg(j * GOLD) })
  }
}

// Türe göre malzemeler
function materials(kind, seed) {
  const [dark, light] = PAL[KIND_PAL[kind]]
  const rough = 0.8 - (GLOSS[kind] || 0.3) * 0.28
  const L = (sh, w, o = {}) => [leafMat('leaf', leafCanvas(sh, w, { dark, light, seed, ...o }), rough, o.veins || 'side'), leafMat('leaf2', leafCanvas(sh, w, { dark: mix(dark, '#000000', 0.1), light: mix(dark, light, 0.75), seed: seed + 'b', ...o }), rough, o.veins || 'side')]
  const spec = {
    monstera: ['heart', 0.95, { slits: true }], sansevieria: ['sword', 0.15, { edge: '#C9B75A', edgeK: 0.82, bands: true, veins: 'none' }],
    zamia: ['lance', 0.42, { veins: 'mid' }], schefflera: ['lance', 0.36, { veins: 'mid' }], areca: ['lance', 0.09, { veins: 'mid' }],
    peace: ['lance', 0.36], yucca: ['sword', 0.09, { veins: 'mid' }], marginata: ['sword', 0.065, { edge: '#8A4A40', edgeK: 0.84, veins: 'none' }],
    compacta: ['lance', 0.24, { veins: 'mid' }], pothos: ['heart', 0.78, { variegate: true }], strelitzia: ['lance', 0.42, { notches: true }],
    alocasia: ['arrow', 0.82], lyrata: ['fiddle', 0.78], pachira: ['lance', 0.36],
  }[kind]
  const [leaf, leaf2] = L(...spec)
  if (kind === 'areca' || kind === 'pothos') [leaf, leaf2].forEach((m) => m.color.setRGB(0.76, 0.9, 0.78)) // rengi zaten sıcak
  const brown = { yucca: '#9C8460', marginata: '#8C8270', compacta: '#7D7458', lyrata: '#857553', pachira: '#8A7A58', schefflera: '#6B6E3F', areca: '#A9A94F' }[kind] || '#4E7B3C'
  const vc = (m) => { m.vertexColors = true; return m }
  return {
    leaf, leaf2,
    stem: vc(plain('stem', { areca: '#9AA84A', schefflera: '#6E8A45', pachira: '#6B8A45' }[kind] || mix(dark, light, 0.55), 0.6)),
    trunk: vc(plain('trunk', brown, 0.95)),
    flower: leafMat('flower', leafCanvas('lance', 0.5, { white: true, dark, light }), 0.5),
    spadix: vc(plain('spadix', '#E8DFA8', 0.9)),
  }
}

// --- Saye saksısı: iki katlı silindir. Alt bölme (su haznesi) biraz içeride, üst bölme taşar.
// İçinde krem iç saksı; iki saksı arasındaki boşluk su haznesidir, iç saksının tabanından sarkan pamuk fitil
// suyu toprağa taşır. Dolum ağzı: arka solda, kenarda hilal biçimli kapaklı açıklık. Birim: cm, taban (0,0,0).
// Açılar three.js Lathe düzeninde: x = sin(a)·r, z = cos(a)·r; kamera +Z'den bakar.
const LINER = '#CDB497'
const NOTCH_AZ = deg(225) // arka sol
const NOTCH_W = deg(66)
const notchDepth = (D) => D.r * 0.3 // hilalin en geniş yeri (cm)

export function potDims(size) {
  const { r, h } = POT[size]
  const t = 0.75 // duvar kalınlığı
  const rl = r - t - 0.12 // iç saksı dış yarıçapı
  return { r, h, t, rb: r * 0.93, hs: h * 0.36, rl, ri: rl - 0.85, soil: h - 3.4 }
}

// Mat seramik dokusu: ince taneli normal haritası (bir kez üretilir, hep aynısı kullanılır).
let grain = null
function grainNormal(strength = 3) {
  if (grain) return grain
  const N = 256
  let hg = new Float32Array(N * N).map(() => Math.random())
  for (let k = 0; k < 2; k++) {
    const o = new Float32Array(N * N)
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let s = 0
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += hg[((y + dy + N) % N) * N + ((x + dx + N) % N)]
      o[y * N + x] = s / 9
    }
    hg = o
  }
  const c = document.createElement('canvas')
  c.width = c.height = N
  const g = c.getContext('2d')
  const img = g.createImageData(N, N)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = (hg[y * N + ((x + N - 1) % N)] - hg[y * N + ((x + 1) % N)]) * strength
    const dy = (hg[((y + N - 1) % N) * N + x] - hg[((y + 1) % N) * N + x]) * strength
    const l = Math.hypot(dx, dy, 1), i = (y * N + x) * 4
    img.data[i] = (dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255
  }
  g.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(12, 7)
  return (grain = t)
}

function soilTexture(seed) {
  const r = rng(seed + 'toprak')
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#3B2B20'; g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 2600; i++) {
    const v = r()
    g.fillStyle = v < 0.45 ? 'rgba(20,12,8,.55)' : v < 0.85 ? 'rgba(92,70,52,.45)' : 'rgba(170,150,120,.5)'
    const s = 0.8 + r() * 2.6
    g.beginPath(); g.ellipse(r() * 256, r() * 256, s, s * (0.5 + r() * 0.5), r() * 3, 0, Math.PI * 2); g.fill()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// Saksı kenarına oturan hilal: dış kenar çember yayı, iç kenar ortada dep kadar içeri girer.
function crescent(R0, dep, y, N = 28) {
  const pos = [], idx = []
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = NOTCH_AZ - NOTCH_W / 2 + NOTCH_W * u, ri = R0 - dep * Math.sin(Math.PI * u)
    pos.push(Math.sin(a) * R0, y, Math.cos(a) * R0, Math.sin(a) * ri, y, Math.cos(a) * ri)
    if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((N + 1) * 4).fill(0), 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function potMesh(size, color, seed) {
  const { r, h, t, rb, hs, rl, ri, soil } = potDims(size)
  const P = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y))
  const potMat = new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, normalMap: grainNormal(), normalScale: new THREE.Vector2(0.45, 0.45) })
  potMat.name = 'pot'
  const g = new THREE.Group()
  const add = (geo, mat, name) => { const m = new THREE.Mesh(geo, mat); m.name = name; g.add(m); return m }
  // dış saksı: alt bölme içeride, basamak, üst bölme, yuvarlatılmış ağız, iç duvar
  add(new THREE.LatheGeometry(P([
    [0, 0], [rb - 0.6, 0], [rb - 0.12, 0.15], [rb, 0.6], [rb, hs - 0.3], [rb + 0.2, hs], [r - 0.35, hs], [r - 0.06, hs + 0.28], [r, hs + 0.7],
    [r, h - 0.4], [r - 0.1, h - 0.1], [r - 0.3, h], [r - t + 0.15, h], [r - t, h - 0.25], [r - t, hs + 1], [0, hs + 1],
  ]), 96), potMat, 'pot')
  const linerMat = plain('liner', LINER, 0.85)
  linerMat.side = THREE.DoubleSide
  // iç saksı
  add(new THREE.LatheGeometry(P([[rl, hs + 1.2], [rl, h - 1.35], [rl - 0.15, h - 1.1], [ri + 0.15, h - 1.1], [ri, h - 1.35], [ri, soil - 0.3], [0, soil - 0.3]]), 72), linerMat, 'liner')
  // dolum ağzı: kenarda hilal biçimli kapak; altında ince karanlık aralık
  const dep = notchDepth({ r })
  add(crescent(r - t, dep + 0.35, h - 1.05), plain('notch', '#2A221B', 1), 'notch')
  const lidMat = plain('lid', '#EFE5CF', 0.7)
  lidMat.side = THREE.DoubleSide
  add(crescent(r - t - 0.05, dep, h - 0.85), lidMat, 'lid')
  const soilMat = new THREE.MeshStandardMaterial({ map: soilTexture(seed), roughness: 1, metalness: 0 })
  soilMat.name = 'soil'
  add(new THREE.CircleGeometry(ri, 48).rotateX(-Math.PI / 2).translate(0, soil, 0), soilMat, 'soil')
  return g
}

// Saksı çakılının kalıbı: köşeler ortaktır, toprağa bakan alt yüzler çizilmez (ekran kartının işi dörtte birine iner).
let pebbleHalf = null
function pebbleBase() {
  if (pebbleHalf) return pebbleHalf
  const u = new THREE.IcosahedronGeometry(1, 1)
  u.deleteAttribute('uv'); u.deleteAttribute('normal')
  const g = mergeVertices(u, 1e-4)
  g.computeVertexNormals()
  const p = g.attributes.position, ix = g.index.array, keep = []
  for (let i = 0; i < ix.length; i += 3) if (p.getY(ix[i]) + p.getY(ix[i + 1]) + p.getY(ix[i + 2]) > -0.9) keep.push(ix[i], ix[i + 1], ix[i + 2])
  g.setIndex(keep)
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(p.count * 2), 2))
  return (pebbleHalf = g)
}

// Dekoratif taş: toprağın üstünü örten çakıllar, üç tonda.
function stonesMesh(D, hex, seed) {
  const r = rng(seed + 'tas')
  const porous = hex === '#7B4A3A'
  const mats = [-0.16, 0, 0.12].map((p, i) => plain('stone' + i, p < 0 ? mix(hex, '#000000', -p) : mix(hex, '#FFFFFF', p), porous ? 1 : 0.5))
  const lists = [[], [], []]
  const base = pebbleBase()
  const R = D.ri - 0.4
  const n = Math.round(R * R * 2.6)
  for (let i = 0; i < n; i++) {
    const rad = Math.sqrt(r()) * R, a = r() * Math.PI * 2
    const s = 0.42 + r() * 0.38
    const geo = base.clone().scale(s * (0.9 + r() * 0.45), s * (0.55 + r() * 0.2), s * (0.9 + r() * 0.45)).rotateY(r() * Math.PI)
    geo.translate(Math.cos(a) * rad, D.soil + s * 0.3 + (i % 2) * 0.3, Math.sin(a) * rad)
    lists[i % 3].push(geo)
  }
  const g = new THREE.Group()
  lists.forEach((l, i) => { const m = new THREE.Mesh(mergeGeometries(l), mats[i]); m.name = 'stone'; g.add(m) })
  return g
}

// Ahşap stand: dört dikme saksının alt bölmesine yaslanır, üst uçları basamağın altında biter;
// saksı çapraz latalar üstünde durur, yerden yükselir.
function woodTexture(hex) {
  const c = document.createElement('canvas')
  c.width = 128; c.height = 512
  const g = c.getContext('2d')
  g.fillStyle = hex; g.fillRect(0, 0, 128, 512)
  const r = rng(hex)
  const dark = hex === '#232323'
  for (let i = 0; i < 46; i++) {
    const x = r() * 128, w = 0.6 + r() * 2.2
    g.strokeStyle = r() < 0.6 ? `rgba(0,0,0,${dark ? 0.25 : 0.12 + r() * 0.14})` : `rgba(255,240,215,${dark ? 0.05 : 0.08 + r() * 0.08})`
    g.lineWidth = w
    g.beginPath(); g.moveTo(x, 0)
    for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y / 70 + i) * 2.5, y)
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function standMesh(D, hex) {
  const lift = STAND_LIFT_CM, w = D.r * 0.15, thk = w * 0.7
  const mat = new THREE.MeshStandardMaterial({ map: woodTexture(hex), roughness: hex === '#232323' ? 0.55 : 0.68, metalness: 0 })
  mat.name = 'stand'
  const posts = [], bars = []
  for (const a of [45, 135, 225, 315].map(deg)) {
    posts.push(new THREE.BoxGeometry(w, lift + D.hs, w).translate(0, (lift + D.hs) / 2, D.rb + w / 2).rotateY(a))
  }
  const len = 2 * (D.rb + w * 0.9)
  ;[45, 135].forEach((d, i) => bars.push(new THREE.BoxGeometry(w * 0.85, thk, len).translate(0, lift - thk / 2 - i * 0.04, 0).rotateY(deg(d))))
  const g = new THREE.Group()
  const m = new THREE.Mesh(mergeGeometries([...posts, ...bars].map((x) => x.toNonIndexed())), mat)
  m.name = 'stand'
  g.add(m)
  return { group: g, lift, w }
}

// Sarkan dallar (Potos): saksı ölçüsüne göre, santimetre cinsinden.
function vines(M, size, scale, seed) {
  const b = new Builder(seed + 'v')
  const { r, h } = POT[size]
  ;[[20, 1], [150, 0.8], [250, 1.15], [320, 0.7]].forEach(([az, k]) => {
    const o = V(Math.cos(deg(az)), 0, Math.sin(deg(az)))
    const pts = [o.clone().multiplyScalar(r * 0.6).setY(h), o.clone().multiplyScalar(r + 3).setY(h + 1.5), o.clone().multiplyScalar(r + 5).setY(h - 14 * k), o.clone().multiplyScalar(r + 6).setY(h - 30 * k)]
    const curve = new THREE.CatmullRomCurve3(pts)
    b.tube(M.stem, curve.getPoints(10), 0.35, 0.25, 10)
    for (let j = 1; j < 8; j++) {
      const p = curve.getPoint(j / 8)
      b.leaf(j % 2 ? M.leaf : M.leaf2, p, o.clone().add(V(0, -0.6, 0)).applyAxisAngle(UP, (j % 2 ? 0.6 : -0.6)), (55 - j * 3) * scale, 'heart', 0.78, { droop: 0.1, segY: 5 })
    }
  })
  return b.mesh()
}

// Parçalar bir kez üretilir: aynı bitkinin rengi, standı ya da taşı değişince yeniden hesap yapılmaz.
const cache = new Map()
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key) }
const plants = new Map()
// En çok 8 bitki bellekte kalır; en eskisi bırakılır.
function remember(key, P) {
  plants.set(key, P)
  if (plants.size > 8) {
    const [k, old] = plants.entries().next().value
    plants.delete(k)
    for (const g of [old.plant, old.vines]) g?.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose() } })
  }
  return P
}
function plantParts(product) {
  if (product?.bamboo) return bambooParts(product)
  const kind = plantKind(product)
  const size = product?.size === 'Büyük' ? 'Büyük' : 'Orta'
  const n = stemCount(product)
  const seed = (product?.slug || product?.name || kind) + kind
  const key = `${seed}|${size}|${n}`
  let P = plants.get(key)
  if (P) { plants.delete(key); plants.set(key, P); return P }
  const M = materials(kind, seed)
  const b = new Builder(seed)
  S[kind](b, n, M)
  const plant = b.mesh()
  const D = potDims(size)
  const pbox = new THREE.Box3().setFromObject(plant)
  const scale = (plantHeightCm(product) - D.soil) / Math.max(1, pbox.max.y)
  plant.scale.setScalar(scale)
  plant.position.y = D.soil
  return remember(key, { kind, size, seed, D, plant, vines: kind === 'pothos' ? vines(M, size, scale, seed) : null })
}
export const prepare = (product) => { plantParts(product) }

// --- Şans bambusu: cam vazo, su, taşlar, kökler ve boğumlu dallar. Birim: cm, vazonun tabanı (0,0,0).
// Vazo geçicidir: gerçek vazo seçilince yalnızca VASE ölçüleri değişir (çizimdeki ölçülerle aynı).
export const VASE = { r: 8, h: 28, t: 0.45, base: 1.3, bed: 6.6, water: 19 }
const STALK_FOOT = 2 // dalların taşlı vazodaki dip yüksekliği

// Dalların yeri: azsa yan yana ya da halka, çoksa iç içe üç halka; hepsi hafifçe dışa açılır.
function stalkSpots(n) {
  const ring = (count, rad, az0, tilt) => Array.from({ length: count }, (_, i) => ({ az: az0 + (i * 360) / count, rad, tilt }))
  const face = (count) => (count % 2 ? 72 : 90 / count - 18) // önden bakınca dallar birbirini örtmesin, sayılabilsin
  if (n === 1) return ring(1, 0, 0, 1.2)
  if (n === 2) return ring(2, 1.5, 8, 2)
  if (n === 3) return ring(3, 2.2, face(3), 2.4)
  if (n <= 5) return ring(n, 2.9, face(n), 2.6)
  if (n <= 9) return [...ring(1, 0, 0, 0.6), ...ring(n - 1, 3.6, face(n - 1), 2.6)]
  return [...ring(1, 0, 0, 0.4), ...ring(7, 2.5, 10, 1.7), ...ring(n - 8, 4.8, 0, 3)]
}

const merged = (geos, mat, name) => { const m = new THREE.Mesh(mergeGeometries(geos), mat); m.name = name; return m }

// Dal rengi bir dokudur: iPhone'un kamera ekranı köşe renklerini okumaz, dal orada beyaz görünür.
// Enine üç ayrı ton ve lif çizgileri, boyuna: 0 boğumun altındaki koyu çizgi, 0,2–0,8 gövde (koyudan açığa), 1 açık halka.
function stalkTexture() {
  const W = 384, H = 256, c = document.createElement('canvas'), r = rng('dal')
  c.width = W; c.height = H
  const g = c.getContext('2d')
  ;['#7E9F50', '#8CAA5C', '#6F9047'].forEach((hex, k) => {
    const x0 = (k * W) / 3, gr = g.createLinearGradient(0, H, 0, 0)
    gr.addColorStop(0, mix(hex, '#2E4218', 0.55)); gr.addColorStop(0.13, mix(hex, '#2E4218', 0.45)); gr.addColorStop(0.2, mix(hex, '#2E4218', 0.24))
    gr.addColorStop(0.5, hex); gr.addColorStop(0.8, mix(hex, '#D5E0A0', 0.3)); gr.addColorStop(0.9, '#C9D592'); gr.addColorStop(1, '#D3DCA4')
    g.fillStyle = gr; g.fillRect(x0, 0, W / 3, H)
    for (let i = 0; i < 46; i++) {
      g.fillStyle = r() < 0.5 ? `rgba(38,58,20,${(0.04 + r() * 0.1).toFixed(3)})` : `rgba(226,236,170,${(0.04 + r() * 0.12).toFixed(3)})`
      g.fillRect(x0 + r() * (W / 3 - 4), H * 0.12, 1 + r() * 3, H * 0.72)
    }
  })
  const x = new THREE.CanvasTexture(c)
  x.colorSpace = THREE.SRGBColorSpace
  x.generateMipmaps = false
  x.minFilter = THREE.LinearFilter
  return x
}

function bambooStalks(n) {
  const seed = 'bambu' + n, r = rng(seed)
  const stalk = [], stalks = []
  const [dark, light] = ['#3E7A2C', '#A3CF60']
  const leaf = (name, d, l) => leafMat(name, leafCanvas('lance', 0.25, { dark: d, light: l, veins: 'mid', seed: seed + name }), 0.55, 'mid')
  const M = { leaf: leaf('leaf', dark, light), leaf2: leaf('leaf2', mix(dark, '#17401A', 0.3), mix(dark, light, 0.75)), leaf3: leaf('leaf3', mix(dark, light, 0.3), mix(light, '#E4EBA8', 0.22)), shoot: plain('shoot', '#8FB65C', 0.6) }
  M.shoot.vertexColors = true
  const b = new Builder(seed)
  const spots = stalkSpots(n), far = Math.max(...spots.map((s) => s.rad)) || 1
  spots.forEach((s, k) => {
    const d = dir(s.az, s.tilt), p0 = V(Math.cos(deg(s.az)) * s.rad, STALK_FOOT, Math.sin(deg(s.az)) * s.rad)
    const len = 80.6 - (s.rad / far) * (n > 9 ? 13 : n > 3 ? 8 : 4) - r() * 5
    const w = (n > 9 ? 0.72 : 0.88) + r() * 0.1
    // Gövde: düzgün borular, boğumlarda ince bir halka; kesik ucu açık renk
    const tone = (y) => 0.3 + 0.36 * (y / len)
    const pts = [[0, 0, 0.3], [w, 0, 0.3]]
    for (let y = 3 + r() * 2.5; y < len - 2; y += 4.6 + r() * 2.4) {
      pts.push([w * 0.985, y - 1.3, tone(y)], [w * 1.0, y - 0.5, tone(y) + 0.1], [w * 1.055, y - 0.2, 0.84], [w * 1.075, y - 0.04, 0.9], [w * 1.055, y + 0.1, 0.86], [w * 0.975, y + 0.2, 0.1], [w * 0.965, y + 0.42, tone(y) - 0.08], [w * 0.97, y + 1.4, tone(y)])
    }
    pts.push([w * 0.97, len - 0.12, 0.7], [w * 0.82, len, 0.95], [0, len, 0.95])
    const geo = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 20), uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ((k % 3) + 0.03 + uv.getX(i) * 0.94) / 3, pts[i % pts.length][2])
    geo.applyMatrix4(new THREE.Matrix4().compose(p0, new THREE.Quaternion().setFromUnitVectors(UP, d), V(1, 1, 1)))
    stalk.push(geo)
    stalks.push({ p0, d, w })
    // Filizler: dalın tepesinden yana çıkıp yukarı döner, ucunda uzun yapraklar
    const shoots = n > 9 ? 2 : 3, az0 = s.rad ? s.az : r() * 360
    for (let i = 0; i < shoots; i++) {
      const a = az0 + (i % 2 ? 150 : 0) + i * 25 + (r() - 0.5) * 50, L = 8.5 + r() * 4 - i
      const s0 = along(p0, d, len - 1.4 - i * 4.6 - r())
      const curve = new THREE.QuadraticBezierCurve3(s0, s0.clone().addScaledVector(out(a), 2.9).add(V(0, L * 0.18, 0)), s0.clone().addScaledVector(out(a), 4.1).add(V(0, L, 0)))
      b.tube(M.shoot, curve.getPoints(5), 0.36, 0.2, 7)
      const blades = n > 9 ? 7 : 9
      for (let j = 0; j < blades; j++) {
        const t = j / (blades - 1), az = a + j * GOLD, p = curve.getPoint(0.35 + t * 0.65)
        b.leaf([M.leaf, M.leaf3, M.leaf2, M.leaf][(j + k) % 4], p, dir(az, 80 - t * 58 + (r() - 0.5) * 14), (13 + r() * 4.5) * (1 - t * 0.12), 'lance', 0.25, { droop: 0.46 - t * 0.26, fold: 0.16, segX: 2, segY: 9, spin: deg(az) })
      }
    }
  })
  const g = new THREE.Group()
  const stalkMat = plain('stalk', '#FFFFFF', 0.42)
  stalkMat.map = stalkTexture()
  g.add(merged(stalk, stalkMat, 'stalk'), b.mesh())
  g.userData.stalks = stalks
  return g
}

// Kökler: ince, uca doğru incelen, kıvrımlı ve yan kollu. Dalın dibindeki boğumdan çıkar, zemine (taşlara, cama ya da yere) iner.
// sy, drop: dalların sahnedeki boy oranı ve inişi. floor: köklerin değdiği yükseklik.
function rootTube(pts, r0, r1, seg, sides) {
  const curve = new THREE.CatmullRomCurve3(pts), geo = new THREE.TubeGeometry(curve, seg, 1, sides), p = geo.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3()
  for (let i = 0; i <= seg; i++) {
    curve.getPointAt(i / seg, c)
    const rr = r0 + (r1 - r0) * (i / seg) ** 1.3
    for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(rr).add(c); p.setXYZ(k, v.x, v.y, v.z) }
  }
  return geo
}
function bambooRoots(stalks, sy, drop, floor, inStones) {
  const n = stalks.length, r = rng('kok' + n + floor), lists = [[], []], lim = VASE.r - 0.9
  const hold = (v) => { const l = Math.hypot(v.x, v.z); if (l > lim) { v.x *= lim / l; v.z *= lim / l } return v }
  const count = n > 9 ? 6 : n > 5 ? 12 : n > 1 ? 18 : 26
  for (const { p0, d, w } of stalks) for (let i = 0; i < count; i++) {
    const a = (i / count) * 720 + r() * 40, up = inStones ? 0.9 + r() * r() * 2.6 : 0.5 + r() * r() * 3.4, y0 = floor + up
    const axis = along(p0, d, ((y0 + drop) / sy - p0.y) / d.y)
    const o = out(a), q = side(a), reach = 0.7 + r() * (inStones ? 1.7 : 2.6), sway = (r() - 0.5) * 1.3
    const at = (t, y, k) => hold(V(axis.x, y, axis.z).addScaledVector(o, w * 0.8 + reach * t).addScaledVector(q, sway * k))
    const end = inStones ? floor - 0.7 : floor + 0.05
    const pts = [at(0, y0, 0), at(0.28, y0 - up * 0.1, 0.15), at(0.62, y0 - up * 0.42, 0.7), at(0.86, floor + up * 0.22, 0.5), at(1.1, end, 1.1)]
    if (!inStones) pts.push(at(1.45, end, 0.6 + r()))
    const thick = 0.05 + r() * 0.045, l = lists[r() < 0.62 ? 0 : 1]
    l.push(rootTube(pts, thick, 0.018, 14, 6))
    if (n > 9) continue
    for (let k = 0; k < 2; k++) { // yan kollar
      const c = new THREE.CatmullRomCurve3(pts), s = c.getPointAt(0.35 + r() * 0.4), b = a + (r() - 0.5) * 200, L = 0.45 + r() * 0.8
      const e = hold(s.clone().addScaledVector(out(b), L)); e.y = Math.max(end, s.y - L * (0.5 + r() * 0.5))
      const m = s.clone().lerp(e, 0.5); m.y += 0.12
      l.push(rootTube([s, m, e], thick * 0.5, 0.012, 6, 5))
    }
  }
  const g = new THREE.Group()
  ;['#C9764C', '#E0A17B'].forEach((hex, i) => lists[i].length && g.add(merged(lists[i], plain('root' + i, hex, 0.62), 'root')))
  return g
}

// Çakıllar: her biri düşüp ilk boşluğa oturur; iç içe geçmez, dalların çevresinden dolanır. top(rad): yığının üst sınırı.
let pebbleUnit = null
function pebbles(hex, seed, { R, y0, top, stalks, sizes, hidden }) {
  if (!pebbleUnit) {
    const u = new THREE.IcosahedronGeometry(1, 2)
    u.deleteAttribute('uv'); u.deleteAttribute('normal')
    pebbleUnit = mergeVertices(u, 1e-4)
  }
  const r = rng(hex + seed), FLAT = 0.74, put = [], lists = [[], [], []]
  for (let i = 0; i < 900; i++) {
    const s = sizes[0] + r() * (sizes[1] - sizes[0])
    let best = null
    for (let k = 0; k < 26; k++) {
      const rad = k % 2 ? R - s * 0.94 : Math.sqrt(r()) * (R - s), a = r() * Math.PI * 2, x = Math.sin(a) * rad, z = Math.cos(a) * rad
      if (stalks.some((q) => Math.hypot(q.x - x, q.z - z) < q.w + s * 0.72)) continue
      let y = y0 + s * FLAT
      for (const b of put) { const c = (s + b.s) * 0.8, h2 = c * c - (b.x - x) ** 2 - (b.z - z) ** 2; if (h2 > 0) y = Math.max(y, b.y + Math.sqrt(h2) * FLAT) }
      if (y <= top(rad) && (!best || y < best.y)) best = { x, y, z, s, rad }
    }
    if (best) put.push(best)
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler()
  for (const b of put) {
    if (hidden?.(b)) continue // camdan ve üstten görünmeyenler çizilmez
    const geo = pebbleUnit.clone(), p = geo.attributes.position, f1 = r() * 6, f2 = r() * 6, amp = 0.05 + r() * 0.05
    for (let i = 0; i < p.count; i++) { // hiçbiri tam küre değil
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 - amp + amp * Math.sin(x * 2.1 + f1) * Math.cos(z * 1.8 + f2) + amp * 0.6 * Math.sin(y * 2.4 + f2)
      p.setXYZ(i, x * k, y * k, z * k)
    }
    q.setFromEuler(e.set((r() - 0.5) * 0.7, r() * Math.PI * 2, (r() - 0.5) * 0.7))
    geo.applyMatrix4(m4.compose(V(b.x, b.y, b.z), q, V(b.s, b.s * (0.7 + r() * 0.14), b.s * (0.78 + r() * 0.2))))
    geo.computeVertexNormals()
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(p.count * 2), 2))
    lists[Math.floor(r() * 3)].push(geo)
  }
  const g = new THREE.Group()
  ;[-0.05, 0.12, 0.32].forEach((p, i) => lists[i].length && g.add(merged(lists[i], plain('stone' + i, p < 0 ? mix(hex, '#000000', -p) : mix(hex, '#FFFFFF', p), 0.5), 'stone')))
  return g
}

// Vazodaki taşlar: cama yaslanır; ortadaki görünmeyen kısım tek parça koyu dolgudur.
function vaseStonesMesh(hex, stalks) {
  const R = VASE.r - VASE.t - 0.05, mid = (VASE.bed - STALK_FOOT) / 2
  const g = pebbles(hex, 'vazo', {
    R, y0: VASE.base, top: () => VASE.bed - 0.25, sizes: [0.72, 1.28], hidden: (b) => b.rad < R - 2.7 && b.y < VASE.bed - 2.2,
    stalks: stalks.map(({ p0, d, w }) => ({ x: p0.x + d.x * mid, z: p0.z + d.z * mid, w })),
  })
  const core = new THREE.Mesh(new THREE.CylinderGeometry(R - 1.8, R - 1.8, VASE.bed - VASE.base - 1.4, 40).translate(0, (VASE.bed + VASE.base - 1.4) / 2, 0), plain('core', mix(hex, '#5B564C', 0.42), 1))
  core.name = 'core'
  g.add(core)
  return g
}

// Cam: karşıdan bakınca saydam, kenara doğru belirir; parlamalar saydamlıktan etkilenmez.
const glassy = (edge) => (sh) => {
  sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
  float sayeRim = pow( 1.0 - abs( dot( normal, normalize( vViewPosition ) ) ), 2.6 );
  vec3 sayeShine = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
  diffuseColor.a = clamp( mix( diffuseColor.a, ${edge.toFixed(2)}, sayeRim ) + max( sayeShine.r, max( sayeShine.g, sayeShine.b ) ) * 0.35, 0.0, 1.0 );
  #include <opaque_fragment>`)
}
function glassMat(name, color, opacity, edge) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.06, metalness: 0, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false })
  m.name = name
  m.onBeforeCompile = glassy(edge)
  m.customProgramCacheKey = () => 'saye-cam' + edge
  return m
}
function vaseMesh() {
  const { r, h, t, base, water } = VASE
  const P = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y))
  const g = new THREE.Group()
  const add = (geo, mat, name, order) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.renderOrder = order; g.add(m) }
  add(new THREE.LatheGeometry(P([[r - t, base], [r - t, water - 0.25], [r - t - 0.02, water]]), 72), glassMat('water', '#A9D3CC', 0.16, 0.34), 'water', 2)
  add(new THREE.CircleGeometry(r - t, 64).rotateX(-Math.PI / 2).translate(0, water, 0), glassMat('water-top', '#DDF0EC', 0.34, 0.5), 'water', 3)
  add(new THREE.LatheGeometry(P([[r - 0.3, 0.02], [r, 0.4], [r, h - 0.2]]), 96), glassMat('glass', '#DCE9E5', 0.1, 0.62), 'glass', 4)
  add(new THREE.LatheGeometry(P([[0, 0.02], [r - 0.35, 0.02], [r - 0.05, 0.35], [r - 0.05, base], [0, base]]), 72), glassMat('glass-base', '#CFE3DD', 0.42, 0.8), 'glass', 4)
  add(new THREE.TorusGeometry(r - t / 2, t / 2, 10, 96).rotateX(Math.PI / 2).translate(0, h - t / 2, 0), glassMat('glass-rim', '#F2FAF8', 0.6, 0.95), 'glass', 5)
  // Pencereden vuran ince ışık çizgileri
  const shine = (a, w, y0, y1, o) => {
    const mat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFFFFF', emissiveIntensity: 0.3, roughness: 1, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide })
    mat.name = 'shine' + o
    add(new THREE.CylinderGeometry(r + 0.02, r + 0.02, y1 - y0, 6, 1, true, deg(a), deg(w)).translate(0, (y0 + y1) / 2, 0), mat, 'glass', 6)
  }
  shine(-58, 9, 3, 25.5, 0.42); shine(-44, 3, 9, 25, 0.28); shine(52, 4, 3.5, 24, 0.26); shine(168, 6, 4, 25, 0.22)
  return g
}

// Vazosuz seçilen taş: dalların dibinde, yerde duran küçük bir öbek.
function looseStones(hex, stalks) {
  return pebbles(hex, 'yer', { R: 8.6, y0: 0, top: (rad) => (rad < 5 ? 2.5 : 1.2), sizes: [0.75, 1.3], stalks: stalks.map(({ p0, w }) => ({ x: p0.x, z: p0.z, w })) })
}

function bambooParts(product) {
  const key = 'bambu|' + product.bamboo
  let P = plants.get(key)
  if (P) { plants.delete(key); plants.set(key, P); return P }
  const plant = bambooStalks(product.bamboo)
  // Yaprak uçlarıyla birlikte boy, yazdığımız boya tam eşitlenir
  plant.scale.y = plantHeightCm(product) / new THREE.Box3().setFromObject(plant).max.y
  return remember(key, { plant })
}

function buildBamboo(product, vase, stone) {
  const { plant } = bambooParts(product)
  const root = new THREE.Group()
  const stalks = plant.clone()
  const drop = vase ? (stone ? 0 : STALK_FOOT - VASE.base) : STALK_FOOT // taş yoksa dallar vazonun, vazo yoksa yerin üstünde durur
  stalks.position.y = -drop
  stalks.scale.y *= (plantHeightCm(product) + drop) / plantHeightCm(product) // vazolu ya da vazosuz, toplam boy hep aynı
  root.add(stalks)
  const list = plant.userData.stalks, n = product.bamboo
  const floor = vase ? (stone ? VASE.bed + 0.35 : VASE.base + 0.05) : stone ? 1.9 : 0.05
  root.add(once(`kok|${n}|${floor}`, () => bambooRoots(list, stalks.scale.y, drop, floor, Boolean(stone))).clone())
  if (vase) root.add(once('vazo', vaseMesh).clone())
  if (stone) root.add(once(`${vase ? 'vazotas' : 'yertas'}|${n}|${stone}`, () => (vase ? vaseStonesMesh : looseStones)(stone, list)).clone())
  const box = new THREE.Box3()
  const m = (v) => v / 100
  root.scale.setScalar(0.01)
  root.name = 'Saye Plant'
  const R = VASE.r, foot = vase || stone ? R : product.bamboo > 9 ? 6.2 : product.bamboo > 5 ? 4.4 : product.bamboo > 1 ? 3.4 : 2
  // Çerçeve her dal adedi ve seçimde aynıdır: ekrandaki boy hiç değişmez.
  box.min.set(-24, 0, -24)
  box.max.set(24, plantHeightCm(product), 24)
  root.userData = {
    kind: 'bamboo', heightCm: plantHeightCm(product), totalCm: plantHeightCm(product), potRadiusCm: foot, potHeightCm: VASE.h, liftCm: 0, standless: true,
    box: { min: box.min.toArray().map(m), max: box.max.toArray().map(m) },
    fit: { R: 0.24, wide: 0.48 },
    spots: {
      water: vase ? { pos: [m(-R * 0.5), m(VASE.water), m(R * 0.86)], normal: [0, 0, 1] } : null,
      root: { pos: [m(foot * 0.3), m(floor + 1.6), m(foot * 0.95)], normal: [0, 0, 1] },
      stone: stone ? { pos: [m(-R * 0.45), m(vase ? VASE.bed - 2.2 : 1), m(R * 0.88)], normal: [0, 0, 1] } : null,
    },
  }
  return root
}

// Stüdyo ortamı: tepede geniş yumuşak ışık, solda pencere, sağda zayıf yansıtıcı. Yapraklara ve sırlı saksıya gerçek parlama verir.
export function studioEnv(renderer) {
  const s = new THREE.Scene()
  const c = document.createElement('canvas')
  c.width = 8; c.height = 128
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128)
  gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.5, '#D6D5D0'); gr.addColorStop(0.56, '#A3A099'); gr.addColorStop(1, '#86827A')
  g.fillStyle = gr; g.fillRect(0, 0, 8, 128)
  const sky = new THREE.CanvasTexture(c)
  sky.colorSpace = THREE.SRGBColorSpace
  const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); s.add(m); return m }
  add(new THREE.SphereGeometry(10, 24, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide }))
  const box = (w, h, power, p, tint = '#FFFFFF') => {
    const m = add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }))
    m.position.set(...p); m.lookAt(0, 0, 0)
  }
  box(5, 5, 5, [0, 7, 1]); box(3.2, 5, 7, [-6, 3, 3], '#FFFAF2'); box(2.5, 4, 2.4, [6, 2, 2], '#EAF2FF'); box(4, 2, 2.2, [1, 3, -7])
  const pm = new THREE.PMREMGenerator(renderer)
  const t = pm.fromScene(s, 0.03).texture
  pm.dispose()
  s.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose() } })
  sky.dispose()
  return t
}

// Ürün → three.js sahnesi (metre). Saksının (ya da standın) tabanı (0,0,0).
// opts: { stand: ahşap rengi (hex) | '', stone: taş rengi (hex) | '' }
export function buildPlant(product, potColor = '#E3D5BC', { stand = '', stone = '' } = {}) {
  if (product?.bamboo) return buildBamboo(product, stand === 'vazo', stone)
  const { kind, size, D, plant, vines: hang } = plantParts(product)
  const pot = new THREE.Group()
  pot.name = 'pot-group'
  pot.add(once(`pot|${size}|${potColor}`, () => potMesh(size, potColor, 'saye')).clone(), plant.clone())
  if (hang) pot.add(hang.clone())
  if (stone) pot.add(once(`tas|${size}|${stone}`, () => stonesMesh(D, stone, 'saye')).clone())
  const root = new THREE.Group()
  root.add(pot)
  let lift = 0, w = 0
  if (stand) {
    const st = once(`stand|${size}|${stand}`, () => standMesh(D, stand))
    const sg = st.group.clone()
    sg.name = 'stand-group'
    root.add(sg)
    lift = st.lift; w = st.w
    pot.position.y = lift
  }
  const box = new THREE.Box3().setFromObject(root)
  // Ekrandaki boy için ölçü: stand ve taş seçilse de seçilmese de aynıdır.
  pot.updateMatrixWorld(true)
  const pb = new THREE.Box3().setFromObject(plant)
  if (hang) pb.union(new THREE.Box3().setFromObject(hang))
  const reach = Math.max(D.r, D.rb + D.r * 0.15 * 1.1)
  const m = (v) => v / 100
  const pol = (a, rad, y) => [m(Math.sin(a) * rad), m(y), m(Math.cos(a) * rad)]
  const nrm = (a) => [Math.sin(a), 0, Math.cos(a)]
  root.scale.setScalar(0.01)
  root.name = 'Saye Plant'
  root.userData = {
    kind,
    heightCm: plantHeightCm(product),
    totalCm: Math.round(plantHeightCm(product) + lift),
    potRadiusCm: D.r,
    potHeightCm: D.h,
    liftCm: lift,
    box: { min: box.min.toArray().map(m), max: box.max.toArray().map(m) },
    fit: { R: m(Math.max(reach, -pb.min.x, pb.max.x, -pb.min.z, pb.max.z)), wide: m(Math.max(reach, pb.max.x) + Math.max(reach, -pb.min.x)) },
    spots: {
      notch: { pos: pol(NOTCH_AZ, D.r - D.t - notchDepth(D) * 0.45, lift + D.h - 0.8), normal: [0, 1, 0] },
      liner: { pos: pol(deg(25), D.ri + 0.42, lift + D.h - 1.1), normal: [0, 1, 0] },
      water: { pos: pol(deg(-12), D.rb, lift + D.hs * 0.5), normal: nrm(deg(-12)) },
      stone: stone ? { pos: pol(deg(98), D.ri * 0.68, lift + D.soil + 1), normal: [0, 1, 0] } : null,
      stand: stand ? { pos: pol(deg(-45), D.rb + w, lift * 0.45), normal: nrm(deg(-45)) } : null,
    },
  }
  return root
}

// iPhone yüzeylerin yalnızca önünü çizer: yaprakların arkası ayrı yüz olarak eklenir.
function twoFaced(geo) {
  const back = geo.clone(), ix = back.index.array, n = back.attributes.normal.array
  for (let i = 0; i < ix.length; i += 3) { const a = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = a }
  for (let i = 0; i < n.length; i++) n[i] = -n[i]
  return mergeGeometries([geo, back])
}
// Telefon kamerasında cam ve su, sahnedeki özel ışığı olmadan çizilir; saydamlıkları buna göre ayarlanır.
const PHONE_OPACITY = { water: 0.22, 'water-top': 0.48, glass: 0.13, 'glass-base': 0.38, 'glass-rim': 0.5 }
// iPhone köşe renklerini okumaz: yaprakların açık ve koyu tonları, tonuna göre ayrılmış dört ayrı malzemeyle verilir.
function shades(mesh) {
  const { geometry: geo, material: mat } = mesh, ix = geo.index.array, col = geo.attributes.color
  const spans = mesh.userData.spans || [ix.length], list = []
  let at = 0
  for (const n of spans) {
    const c = [0, 0, 0]
    for (let i = at; i < at + n; i++) for (let k = 0; k < 3; k++) c[k] += col.array[ix[i] * col.itemSize + k] / n
    list.push({ at, n, c, l: c[0] + c[1] + c[2] })
    at += n
  }
  const lo = Math.min(...list.map((x) => x.l)), hi = Math.max(...list.map((x) => x.l)), sets = [[], [], [], []]
  for (const x of list) sets[Math.min(3, Math.floor(((x.l - lo) / (hi - lo || 1)) * 4))].push(x)
  const g = new THREE.Group()
  g.matrixAutoUpdate = mesh.matrixAutoUpdate
  g.position.copy(mesh.position); g.quaternion.copy(mesh.quaternion); g.scale.copy(mesh.scale)
  sets.filter((s) => s.length).forEach((s, q) => {
    const ids = new Map(), index = [], total = s.reduce((a, x) => a + x.n, 0), c = [0, 1, 2].map((k) => s.reduce((a, x) => a + x.c[k] * x.n, 0) / total)
    for (const x of s) for (let i = x.at; i < x.at + x.n; i++) { if (!ids.has(ix[i])) ids.set(ix[i], ids.size); index.push(ids.get(ix[i])) }
    const sub = new THREE.BufferGeometry()
    for (const k of ['position', 'normal', 'uv']) {
      const a = geo.attributes[k], w = a.itemSize, out = new Float32Array(ids.size * w)
      for (const [from, to] of ids) for (let j = 0; j < w; j++) out[to * w + j] = a.array[from * w + j]
      sub.setAttribute(k, new THREE.BufferAttribute(out, w))
    }
    sub.setIndex(index)
    const m = mat.clone()
    m.vertexColors = false
    m.name = `${mat.name}-${q}`
    m.color.multiply(new THREE.Color().setRGB(...c, THREE.LinearSRGBColorSpace))
    m.side = THREE.FrontSide
    const both = mat.side === THREE.DoubleSide
    g.add(new THREE.Mesh(both ? twoFaced(sub) : sub, m))
  })
  return g
}
function forPhone(root, ios) {
  const extra = [], swap = []
  root.traverse((o) => {
    if (!o.isMesh) return
    const { name } = o.material
    if (name.startsWith('shine')) { extra.push(o); return }
    o.material = o.material.clone()
    o.material.normalMap = null // dosya küçük kalsın: ince kabartmalar gönderilmez
    if (name in PHONE_OPACITY) { o.material.opacity = PHONE_OPACITY[name]; o.material.side = THREE.FrontSide }
    if (ios && o.geometry.attributes.color && o.geometry.index) swap.push(o)
    else if (ios && o.material.side === THREE.DoubleSide) { o.geometry = twoFaced(o.geometry); o.material.side = THREE.FrontSide }
    else if (!ios && o.geometry.attributes.color) o.geometry = smallColors(o.geometry)
  })
  extra.forEach((o) => o.removeFromParent())
  swap.forEach((o) => { const p = o.parent; p.remove(o); p.add(shades(o)) })
  return root
}
// Köşe renkleri bayt olarak yazılır: dosya dörtte bir küçülür
function smallColors(geo) {
  const g = new THREE.BufferGeometry(), c = geo.attributes.color, out = new Uint8Array(c.count * 4)
  for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, geo.attributes[k])
  g.setIndex(geo.index)
  for (let i = 0; i < c.count; i++) { for (let k = 0; k < 3; k++) out[i * 4 + k] = Math.round(Math.min(1, c.array[i * 3 + k]) * 255); out[i * 4 + 3] = 255 }
  g.setAttribute('color', new THREE.BufferAttribute(out, 4, true))
  return g
}

// iPhone kamerası (Quick Look) için dosya. Gerçek boy metre cinsindendir.
export async function plantUSDZ(product, potColor, opts) {
  const { USDZExporter } = await import('three/examples/jsm/exporters/USDZExporter.js')
  const scene = new THREE.Scene()
  scene.add(forPhone(buildPlant(product, potColor, opts), true))
  scene.updateMatrixWorld(true)
  const buf = await new USDZExporter().parseAsync(scene, { maxTextureSize: 512 })
  return new Blob([buf], { type: 'model/vnd.usdz+zip' })
}

// Android'in 3B görüntüleyicisi için hazır parçalar (araclar/3b-parcalari.mjs üretir, api/model.js birleştirir).
export async function exportParts(products, potColors, stands, stones, bamboos, vaseStones) {
  const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js')
  const files = {}, short = (s) => (s === 'Büyük' ? 'b' : 'o')
  const put = async (name, obj) => {
    if (files[name]) return
    const scene = new THREE.Scene(), g = new THREE.Group()
    g.add(obj)
    scene.add(forPhone(g, false))
    // Gözle görülmeyen son basamaklar atılır, dosya çok daha iyi sıkışır
    g.traverse((o) => { if (o.isMesh) { o.geometry = o.geometry.clone(); for (const [k, keep] of [['position', 0xFFFFFC00], ['normal', 0xFFFE0000], ['uv', 0xFFFFF000]]) { const a = o.geometry.attributes[k]?.array; if (a) { const u = new Uint32Array(a.buffer, a.byteOffset, a.length); for (let i = 0; i < u.length; i++) u[i] = (u[i] & keep) >>> 0 } } } })
    files[name] = await new GLTFExporter().parseAsync(scene, { binary: true, maxTextureSize: 512 })
  }
  const list = { stand: STAND_LIFT_CM, saksi: potColors.map((c) => c.id), standlar: stands.map((s) => s.id), taslar: stones.map((s) => s.id), bitki: {}, bambu: {} }
  for (const p of products) {
    const { size, D, plant, vines: hang } = plantParts(p), g = new THREE.Group()
    g.add(plant.clone()); if (hang) g.add(hang.clone())
    list.bitki[p.slug] = short(size)
    await put(`bitki-${p.slug}`, g)
    for (const c of potColors) await put(`saksi-${short(size)}-${c.id}`, potMesh(size, c.hex, 'saye'))
    for (const s of stands) await put(`stand-${short(size)}-${s.id}`, standMesh(D, s.hex).group)
    for (const s of stones) await put(`tas-${short(size)}-${s.id}`, stonesMesh(D, s.hex, 'saye'))
  }
  for (const p of bamboos) {
    const n = p.bamboo, all = (list.bambu[p.slug] = {})
    for (const vase of [true, false]) for (const s of [{ id: '0', hex: '' }, ...vaseStones]) {
      const [stalks, roots, ...rest] = buildBamboo(p, vase, s.hex).children
      const k = `${vase ? 'v' : 'y'}${s.hex ? 't' : ''}`, parts = [[`dal-${n}`, stalks.position.y, stalks.scale.y], [`kok-${n}-${k}`, 0, 1]]
      stalks.position.y = 0; stalks.scale.y = 1
      await put(`dal-${n}`, stalks)
      await put(`kok-${n}-${k}`, roots)
      if (vase) { parts.push(['vazo', 0, 1]); await put('vazo', rest.shift()) }
      if (s.hex) { const f = `cakil-${n}-${vase ? 'v' : 'y'}-${s.id}`; parts.push([f, 0, 1]); await put(f, rest.shift()) }
      all[`${vase ? 'vazo' : '0'}.${s.id}`] = parts
    }
  }
  return { files, list }
}

export async function plantGLB(product, potColor, opts) {
  const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js')
  const scene = new THREE.Scene()
  const root = buildPlant(product, potColor, opts)
  forPhone(root, false)
  scene.add(root)
  const buf = await new GLTFExporter().parseAsync(scene, { binary: true, maxTextureSize: 512 })
  return { blob: new Blob([buf], { type: 'model/gltf-binary' }), info: root.userData }
}

// Fotoğraf modu için: bitkinin seçilen açıdan, şeffaf zeminli resmi.
// Döner: { canvas, footY } — footY, saksı tabanının merkezinin resimdeki dikey yeri (0–1).
// Çizimi sahnenin kendi motoru yapar (stage3d.js → sprite); ikinci bir 3B motoru açılmaz.
export function renderSprite(renderer, scene, root, px = 900) {
  const box = new THREE.Box3().setFromObject(root)
  const size = box.getSize(new THREE.Vector3())
  const elev = deg(8)
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10)
  cam.position.set(0, Math.sin(elev) * 5, Math.cos(elev) * 5)
  cam.lookAt(0, 0, 0)
  cam.updateMatrixWorld()
  // Kutunun köşelerini kameraya göre izdüşür, çerçeveyi tam sığdır.
  const pts = []
  for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) pts.push(V(x, y, z).applyMatrix4(cam.matrixWorldInverse))
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y)
  const pad = 0.01
  cam.left = Math.min(...xs) - pad; cam.right = Math.max(...xs) + pad; cam.bottom = Math.min(...ys) - pad; cam.top = Math.max(...ys) + pad
  cam.updateProjectionMatrix()
  const aspect = (cam.right - cam.left) / (cam.top - cam.bottom)
  const H = px, W = Math.round(px * aspect)
  renderer.setPixelRatio(1)
  renderer.setSize(W, H, false)
  renderer.render(scene, cam)
  const out = document.createElement('canvas')
  out.width = W; out.height = H
  out.getContext('2d').drawImage(renderer.domElement, 0, 0)
  const foot = V(0, 0, 0).applyMatrix4(cam.matrixWorldInverse)
  const footY = (cam.top - foot.y) / (cam.top - cam.bottom)
  const footX = (foot.x - cam.left) / (cam.right - cam.left)
  const topY = (cam.top - V(0, box.max.y, 0).applyMatrix4(cam.matrixWorldInverse).y) / (cam.top - cam.bottom)
  return { canvas: out, footX, footY, topY, heightCm: root.userData.totalCm }
}
