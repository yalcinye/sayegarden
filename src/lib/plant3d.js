import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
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
    return c
  }
  if (edge) {
    g.fillStyle = edge; g.fill(path)
    g.save(); g.scale(edgeK, 1)
  }
  const gr = g.createLinearGradient(-half, 0, half, 0)
  const lo = mix(dark, '#000000', 0.1), hi = mix(dark, light, 0.85), mid = mix(dark, light, 0.45)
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
        const y0 = 16 + i * 18 + (d > 0 ? 5 : 0) + (r() - 0.5) * 4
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
      ;[[-1, 30], [1, 46], [-1, 64]].forEach(([d, y]) => { g.beginPath(); g.ellipse(d * 24 * s, -y, 3.2 * s, 5.5, d * 0.5, 0, Math.PI * 2); g.fill() })
    }
    if (notches) {
      for (let i = 0; i < 4; i++) {
        const y = -25 - r() * 60, d = r() > 0.5 ? 1 : -1
        g.beginPath(); g.moveTo(d * half * 0.15, y); g.lineTo(d * half * 1.2, y - 5); g.lineTo(d * half * 1.2, y - 2); g.closePath(); g.fill()
      }
    }
    g.globalCompositeOperation = 'source-over'
  }
  return c
}

// Yaprak geometrisi: taban (0,0,0), uç +Y. Yüzey +Z'ye bakar. droop ucu aşağı büker, fold orta damardan katlar.
function leafGeo(sh, w, len, { droop = 0.2, fold = 0.12, twist = 0, segX = 4, segY = 10 } = {}) {
  const half = SPAN[sh](w), ymax = YMAX[sh]
  const k = len / 100
  const g = new THREE.PlaneGeometry(2 * half * k, (ymax - YMIN) * k, segX, segY)
  g.translate(0, ((ymax - YMIN) / 2 - ymax) * k, 0)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i)
    const t = Math.max(0, y / len)
    const z = -droop * len * t * t + fold * Math.abs(x)
    const a = twist * t
    p.setXYZ(i, x * Math.cos(a), y - droop * len * 0.25 * t * t * t, z + x * Math.sin(a))
  }
  g.computeVertexNormals()
  return g
}

// --- Bitkiyi kuran yardımcı: yaprak ve sapları malzemeye göre toplar, sonunda birleştirir.
class Builder {
  constructor(seed) { this.r = rng(seed); this.groups = new Map(); this.textures = new Map() }
  add(mat, geo) { if (!this.groups.has(mat)) this.groups.set(mat, []); this.groups.get(mat).push(geo) }
  // Yaprağı p noktasına, d yönünde koy. Yüzü olabildiğince yukarı baksın.
  leaf(mat, p, d, len, sh, w, opts = {}) {
    d = d.clone().normalize()
    const geo = leafGeo(sh, w, len, opts)
    let X = new THREE.Vector3().crossVectors(d, opts.normal || UP)
    if (X.lengthSq() < 0.01) X.set(Math.cos(opts.spin || 0), 0, Math.sin(opts.spin || 0))
    X.normalize()
    let Z = new THREE.Vector3().crossVectors(X, d)
    if (opts.normal ? Z.dot(opts.normal) < 0 : Z.y < 0) { X.negate(); Z.negate() }
    if (opts.roll) { const q = new THREE.Quaternion().setFromAxisAngle(d, opts.roll); X.applyQuaternion(q); Z.applyQuaternion(q) }
    const m = new THREE.Matrix4().makeBasis(X, d, Z).setPosition(p)
    geo.applyMatrix4(m)
    this.add(mat, geo)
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
    for (const [mat, geos] of this.groups) {
      const clean = geos.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n })
      const m = new THREE.Mesh(mergeGeometries(clean), mat)
      m.name = mat.name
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

function leafMat(name, canvas, rough) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  const m = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: rough, metalness: 0 })
  m.name = name
  return m
}
const plain = (name, color, rough = 0.85) => { const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 }); m.name = name; return m }

// --- Türler (birim: çizimdeki birim; bitki tabanı 0) -------------------------------
const S = {
  monstera(b, n, M) {
    const count = 7 + n * 2
    for (let i = 0; i < count; i++) {
      const az = i * GOLD + b.r() * 20
      const tilt = 6 + b.r() * 30
      const len = 100 + b.r() * 300
      const d = dir(az, tilt)
      const end = along(V(0, 0, 0), d, len)
      end.y += len * 0.04
      b.tube(M.stem, [V(0, 0, 0), along(V(0, 0, 0), dir(az, tilt * 0.6), len * 0.5), end], 4.2, 2.8)
      b.leaf(i % 2 ? M.leaf : M.leaf2, end, dir(az + (b.r() - 0.5) * 30, tilt + 38 + b.r() * 34), 185 + b.r() * 60, 'heart', 0.95, { droop: -0.1, fold: 0.1, segX: 6, segY: 12 })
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
      for (let j = 0; j < 7; j++) b.leaf(j % 2 ? M.leaf : M.leaf2, p, dir(az0 + j * (360 / 7) + b.r() * 12, 62 + b.r() * 22), (60 + b.r() * 18) * s, 'lance', 0.36, { droop: 0.18, fold: 0.1, segY: 5 })
    }
    for (let i = 0; i < trunks; i++) {
      const az = i * (360 / trunks) + b.r() * 30
      const h = 560 + b.r() * 140
      const base = V(Math.cos(deg(az)) * 8, 0, Math.sin(deg(az)) * 8)
      const top = along(base, dir(az, 7 + b.r() * 5), h)
      b.tube(M.trunk, [base, along(base, dir(az, 4), h * 0.5), top], 4.5, 2.5)
      for (let j = 0; j < 5; j++) {
        const t = 0.42 + j * 0.13
        const bp = base.clone().lerp(top, t)
        const paz = az + j * GOLD
        const ep = along(bp, dir(paz, 45 + b.r() * 25), 70 + b.r() * 40)
        b.tube(M.stem, [bp, ep], 1.6, 1.2, 2)
        umbrella(ep, paz, 1)
      }
      umbrella(top, az, 1.1)
    }
  },
  areca(b, n, M) {
    const canes = 6 + n
    for (let i = 0; i < canes; i++) {
      const az = i * GOLD
      const rr = 4 + b.r() * 22
      const base = V(Math.cos(deg(az)) * rr, 0, Math.sin(deg(az)) * rr)
      const h = 340 + b.r() * 220 - rr * 3
      const top = along(base, dir(az, 4 + rr * 0.5), h)
      b.tube(M.trunk, [base, top], 3.8, 2.4, 3)
      for (let k = 0; k < 2; k++) {
        const faz = az + (k ? 140 + b.r() * 80 : (b.r() - 0.5) * 40)
        const reach = 200 + b.r() * 110
        const out = V(Math.cos(deg(faz)), 0, Math.sin(deg(faz)))
        const ctrl = top.clone().addScaledVector(out, reach * 0.35).add(V(0, 170 + b.r() * 80, 0))
        const end = top.clone().addScaledVector(out, reach).add(V(0, -40 + b.r() * 130, 0))
        const curve = new THREE.QuadraticBezierCurve3(top, ctrl, end)
        b.tube(M.stem, curve.getPoints(8), 1.6, 0.6, 8)
        for (let j = 1; j < 22; j++) {
          const u = j / 22
          const p = curve.getPoint(u), T = curve.getTangent(u)
          const L = (1 - Math.abs(u - 0.4)) * 92
          for (const s of [-1, 1]) {
            const dd = T.clone().multiplyScalar(0.55).addScaledVector(side(faz), s * 0.8).add(V(0, -0.25, 0))
            b.leaf(s > 0 ? M.leaf : M.leaf2, p, dd, L, 'lance', 0.09, { droop: 0.25, fold: 0.3, segX: 1, segY: 4 })
          }
        }
      }
    }
  },
  peace(b, n, M) {
    const count = 14 + n * 3
    for (let i = 0; i < count; i++) {
      const az = i * GOLD
      const tilt = 18 + b.r() * 45
      const plen = 150 + b.r() * 120 - tilt
      const end = along(V(0, 0, 0), dir(az, tilt), plen)
      b.tube(M.stem, [V(0, 0, 0), along(V(0, 0, 0), dir(az, tilt * 0.5), plen * 0.5), end], 1.8, 1.4, 4)
      b.leaf(i % 2 ? M.leaf : M.leaf2, end, dir(az, tilt + 22 + b.r() * 15), 170 + b.r() * 60, 'lance', 0.36, { droop: 0.3, fold: 0.18 })
    }
    for (let i = 0; i < 2 + n; i++) {
      const az = i * 140 + 30
      const top = along(V(0, 0, 0), dir(az, 6 + b.r() * 12), 330 + b.r() * 70)
      b.tube(M.stem, [V(0, 0, 0), top], 1.6, 1.4, 3)
      b.leaf(M.flower, top.clone().add(V(0, -14, 0)), dir(az, 8), 110, 'lance', 0.56, { droop: -0.1, fold: 0.45, segY: 6, normal: out(az, 0.2) })
      b.tube(M.spadix, [top.clone().add(V(0, -6, 0)), top.clone().add(V(0, 28, 0))], 2.6, 1.8, 2)
    }
  },
  yucca(b, n, M) { trunked(b, n, M, 470, 34, 16, (p) => rosette(b, M, p, 26, 170, 0.09, 110)) },
  marginata(b, n, M) { trunked(b, n, M, 560, 24, 5.5, (p) => rosette(b, M, p, 34, 150, 0.065, 125), true) },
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
    for (let i = 0; i < 30; i++) {
      const az = i * GOLD
      const tilt = 15 + b.r() * 70
      const p = along(V(0, 0, 0), dir(az, tilt), 40 + b.r() * 120 - tilt * 0.5)
      b.leaf(i % 2 ? M.leaf : M.leaf2, p, dir(az, Math.min(150, tilt + 60 + b.r() * 20)), 75 + b.r() * 25, 'heart', 0.78, { droop: -0.08, fold: 0.1, segY: 6 })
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
      b.leaf(i % 2 ? M.leaf : M.leaf2, end, dir(az, tilt + 12 + b.r() * 14), 175 + b.r() * 55, 'lance', 0.42, { droop: 0.12, fold: 0.2, twist: (b.r() - 0.5) * 0.5 })
    }
  },
  alocasia(b, n, M) {
    const count = 5 + n * 2
    for (let i = 0; i < count; i++) {
      const az = i * GOLD
      const tilt = 8 + b.r() * 34
      const len = 370 + b.r() * 150 - tilt * 2
      const end = along(V(0, 0, 0), dir(az, tilt), len)
      b.tube(M.stem, [V(0, 0, 0), along(V(0, 0, 0), dir(az, tilt * 0.4), len * 0.6), end], 4, 2.4, 6)
      b.leaf(i % 2 ? M.leaf : M.leaf2, end, dir(az, Math.min(150, tilt + 80 + b.r() * 30)), 180 + b.r() * 40, 'arrow', 0.82, { droop: -0.1, fold: 0.1 })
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
    for (let i = 0; i < 9; i++) {
      const az = i * GOLD
      const end = along(top, dir(az, 40 + b.r() * 40), 190 + b.r() * 90)
      b.tube(M.stem, [top, along(top, dir(az, 25), 80), end], 1.5, 1.1, 4)
      for (let j = 0; j < 5; j++) b.leaf(j % 2 ? M.leaf : M.leaf2, end, dir(az - 64 + j * 32, 78 + b.r() * 14), 104 + b.r() * 26, 'lance', 0.36, { droop: 0.18, fold: 0.1, segY: 6 })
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
    b.leaf(j % 3 ? M.leaf : M.leaf2, p, dir(j * GOLD, tilt), l, 'sword', w, { droop: 0.05 + tilt / 600, fold: 0.3, segX: 1, segY: 6, spin: deg(j * GOLD) })
  }
}

// Türe göre malzemeler
function materials(kind, seed) {
  const [dark, light] = PAL[KIND_PAL[kind]]
  const rough = 0.86 - (GLOSS[kind] || 0.3) * 0.26
  const L = (sh, w, o = {}) => [leafMat('leaf', leafCanvas(sh, w, { dark, light, seed, ...o }), rough), leafMat('leaf2', leafCanvas(sh, w, { dark: mix(dark, '#000000', 0.1), light: mix(dark, light, 0.75), seed: seed + 'b', ...o }), rough)]
  const spec = {
    monstera: ['heart', 0.95, { slits: true }], sansevieria: ['sword', 0.15, { edge: '#C9B75A', edgeK: 0.82, bands: true, veins: 'none' }],
    zamia: ['lance', 0.42, { veins: 'mid' }], schefflera: ['lance', 0.36, { veins: 'mid' }], areca: ['lance', 0.09, { veins: 'mid' }],
    peace: ['lance', 0.36], yucca: ['sword', 0.09, { veins: 'mid' }], marginata: ['sword', 0.065, { edge: '#8E3F3A', edgeK: 0.7, veins: 'none' }],
    compacta: ['lance', 0.24, { veins: 'mid' }], pothos: ['heart', 0.78, { variegate: true }], strelitzia: ['lance', 0.42, { notches: true }],
    alocasia: ['arrow', 0.82], lyrata: ['fiddle', 0.78], pachira: ['lance', 0.36],
  }[kind]
  const [leaf, leaf2] = L(...spec)
  const brown = { yucca: '#9C8460', marginata: '#8C8270', compacta: '#7D7458', lyrata: '#857553', pachira: '#8A7A58', schefflera: '#6B6E3F', areca: '#A9A94F' }[kind] || '#4E7B3C'
  return {
    leaf, leaf2,
    stem: plain('stem', { areca: '#9AA84A', schefflera: '#6E8A45', pachira: '#6B8A45' }[kind] || mix(dark, light, 0.55), 0.7),
    trunk: plain('trunk', brown, 0.95),
    flower: leafMat('flower', leafCanvas('lance', 0.5, { white: true, dark, light }), 0.5),
    spadix: plain('spadix', '#E8DFA8', 0.9),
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

// Mat seramik dokusu: ince taneli normal haritası (her çizimde yeniden üretilir; atılınca birlikte gider).
function grainNormal(strength = 3) {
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
  return t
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
  potMat.normalMap.repeat.set(12, 7)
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

// Dekoratif taş: toprağın üstünü örten çakıllar, üç tonda.
function stonesMesh(D, hex, seed) {
  const r = rng(seed + 'tas')
  const porous = hex === '#7B4A3A'
  const mats = [-0.16, 0, 0.12].map((p, i) => plain('stone' + i, p < 0 ? mix(hex, '#000000', -p) : mix(hex, '#FFFFFF', p), porous ? 1 : 0.5))
  const lists = [[], [], []]
  const base = new THREE.IcosahedronGeometry(1, 1)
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

// Ürün → three.js sahnesi (metre). Saksının (ya da standın) tabanı (0,0,0).
// opts: { stand: ahşap rengi (hex) | '', stone: taş rengi (hex) | '' }
export function buildPlant(product, potColor = '#E3D5BC', { stand = '', stone = '' } = {}) {
  const kind = plantKind(product)
  const size = product?.size === 'Büyük' ? 'Büyük' : 'Orta'
  const n = stemCount(product)
  const seed = (product?.slug || product?.name || kind) + kind
  const M = materials(kind, seed)
  const b = new Builder(seed)
  S[kind](b, n, M)
  const plant = b.mesh()
  const D = potDims(size)
  const pbox = new THREE.Box3().setFromObject(plant)
  const scale = (plantHeightCm(product) - D.soil) / Math.max(1, pbox.max.y)
  plant.scale.setScalar(scale)
  plant.position.y = D.soil
  const pot = new THREE.Group()
  pot.add(potMesh(size, potColor, seed), plant)
  if (kind === 'pothos') pot.add(vines(M, size, scale, seed))
  if (stone) pot.add(stonesMesh(D, stone, seed))
  const root = new THREE.Group()
  root.add(pot)
  let lift = 0, w = 0
  if (stand) {
    const st = standMesh(D, stand)
    root.add(st.group)
    lift = st.lift; w = st.w
    pot.position.y = lift
  }
  const box = new THREE.Box3().setFromObject(root)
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
    spots: {
      notch: { pos: pol(NOTCH_AZ, D.r - D.t - notchDepth(D) * 0.45, lift + D.h - 0.8), normal: [0, 1, 0] },
      liner: { pos: pol(deg(25), D.ri + 0.42, lift + D.h - 1.1), normal: [0, 1, 0] },
      water: { pos: pol(deg(-12), D.rb, lift + D.hs * 0.5), normal: nrm(deg(-12)) },
      stone: stone ? { pos: pol(deg(10), D.ri * 0.55, lift + D.soil + 1), normal: [0, 1, 0] } : null,
      stand: stand ? { pos: pol(deg(-45), D.rb + w, lift * 0.45), normal: nrm(deg(-45)) } : null,
    },
  }
  return root
}

export async function plantGLB(product, potColor, opts) {
  const scene = new THREE.Scene()
  const root = buildPlant(product, potColor, opts)
  scene.add(root)
  const buf = await new GLTFExporter().parseAsync(scene, { binary: true, maxTextureSize: 1024 })
  scene.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.normalMap?.dispose(); o.material.dispose() } })
  return { blob: new Blob([buf], { type: 'model/gltf-binary' }), info: root.userData }
}

// Fotoğraf modu için: bitkinin seçilen açıdan, şeffaf zeminli resmi.
// Döner: { canvas, footY } — footY, saksı tabanının merkezinin resimdeki dikey yeri (0–1).
let renderer = null
export function renderSprite(product, potColor, azimuth = 0, px = 900, opts) {
  const root = buildPlant(product, potColor, opts)
  root.rotation.y = deg(azimuth)
  const scene = new THREE.Scene()
  scene.add(root)
  scene.add(new THREE.HemisphereLight('#FFFDF5', '#8A8470', 1.7))
  const sun = new THREE.DirectionalLight('#FFF6E8', 2.8)
  sun.position.set(-1.5, 2.5, 2)
  scene.add(sun)
  const fill = new THREE.DirectionalLight('#E8F0FF', 0.6)
  fill.position.set(2, 1, 1)
  scene.add(fill)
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
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
  }
  renderer.setPixelRatio(1)
  renderer.setSize(W, H, false)
  renderer.setClearColor(0x000000, 0)
  renderer.render(scene, cam)
  const out = document.createElement('canvas')
  out.width = W; out.height = H
  out.getContext('2d').drawImage(renderer.domElement, 0, 0)
  const foot = V(0, 0, 0).applyMatrix4(cam.matrixWorldInverse)
  const footY = (cam.top - foot.y) / (cam.top - cam.bottom)
  const footX = (foot.x - cam.left) / (cam.right - cam.left)
  const topY = (cam.top - V(0, box.max.y, 0).applyMatrix4(cam.matrixWorldInverse).y) / (cam.top - cam.bottom)
  const totalCm = root.userData.totalCm
  scene.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.normalMap?.dispose(); o.material.dispose() } })
  return { canvas: out, footX, footY, topY, heightCm: root.userData.totalCm }
}
