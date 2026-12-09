import { useId } from 'react'

// Ana sayfadaki "Bitkiniz suyunu çeksin" görseli: Saye Plant saksısının kesiti.
// Gerçek saksıya göre çizildi: turuncu dış saksı, krem iç saksı, yandaki kapaklı doldurma
// kanalı, alttaki su haznesi, üstte volkanik taş ve suyun köklere yükselişi.

// Her çizimde aynı şekiller çıksın diye sabit tohumlu rastgele sayı üreteci.
function rng(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}
const f1 = (n) => n.toFixed(1)

// Areka palmiyesi: dipten çıkan ince saplar, kemerlenip sarkan tüy gibi yapraklar.
const PALM = (() => {
  const r = rng(5)
  const fronds = []
  const specs = [[-1, 1.15, 0.95], [1, 1.2, 1.0], [-1, 0.95, 0.55], [1, 1.0, 0.6], [-1, 1.1, 0.25], [1, 1.12, 0.3], [-1, 0.8, 1.15], [1, 0.82, 1.2], [-1, 1.25, 0.1], [1, 0.9, 0.85], [-1, 0.7, 0.75]]
  specs.forEach(([side, h, sp], i) => {
    const bx = 352 + (i - 5) * 3
    const p = [[bx, 392], [bx + side * 8, 392 - 200 * h], [bx + side * (40 + 90 * sp), 392 - 330 * h], [bx + side * (70 + 170 * sp), 392 - 230 * h + 60 * sp]]
    const at = (t) => {
      const m = 1 - t
      return [0, 1].map((k) => m * m * m * p[0][k] + 3 * m * m * t * p[1][k] + 3 * m * t * t * p[2][k] + t * t * t * p[3][k])
    }
    const leaves = []
    for (let t = 0.36; t < 0.99; t += 0.03) {
      const [px, py] = at(t), [qx, qy] = at(t + 0.01)
      const ang = Math.atan2(qy - py, qx - px)
      const len = 62 * (1 - (t - 0.36) * 0.75) * (0.85 + r() * 0.3)
      for (const k of [-1, 1]) {
        const la = ang + k * (0.75 + r() * 0.25)
        const ex = px + Math.cos(la) * len, ey = py + Math.sin(la) * len * 0.8 + len * 0.45
        const mx = px + Math.cos(la) * len * 0.6, my = py + Math.sin(la) * len * 0.6 + len * 0.08
        leaves.push({ d: `M${f1(px)} ${f1(py)}Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}`, c: r() })
      }
    }
    const d = `M${p[0][0]} ${p[0][1]}C${p.slice(1).map((q) => `${f1(q[0])} ${f1(q[1])}`).join(' ')}`
    fronds.push({ d, w: 6 - Math.abs(i - 5) * 0.25, leaves })
  })
  return fronds
})()

// Kökler: toprağın içinde dallanır, ortadaki fitil sepetinden suya iner.
const ROOTS = (() => {
  const r = rng(7)
  const out = []
  const inside = (x, y) => {
    if (y > 584) return x > 326 && x < 374 && y < 684
    const half = 128 - (y - 400) * 0.06
    return Math.abs(x - 372) < half
  }
  const grow = (x, y, angle, len, width, depth) => {
    let px = x, py = y, d = `M${f1(x)} ${f1(y)}`
    for (let i = 0; i < 5; i++) {
      angle += (r() - 0.5) * 0.55
      let nx = px + Math.sin(angle) * (len / 5)
      let ny = py + Math.cos(angle) * (len / 5)
      if (!inside(nx, ny)) { angle = -angle * 0.6; nx = px + Math.sin(angle) * (len / 10); ny = py + Math.abs(Math.cos(angle)) * (len / 10) }
      if (!inside(nx, ny)) break
      px = nx; py = ny
      d += ` L${f1(px)} ${f1(py)}`
      if (depth < 3 && r() < 0.42) grow(px, py, angle + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7), len * 0.55, width * 0.6, depth + 1)
    }
    out.push({ d, w: width })
  }
  for (let i = 0; i < 6; i++) grow(334 + r() * 60, 412 + r() * 8, (r() - 0.5) * 1.5, 130 + r() * 90, 3, 0)
  grow(350, 560, 0, 120, 2.4, 1)
  grow(344, 570, 0.15, 110, 2, 2)
  return out
})()

// Toprak içindeki perlit taneleri.
const BITS = (() => {
  const r = rng(11)
  return Array.from({ length: 60 }, () => {
    const y = 412 + r() * 168
    const half = 124 - (y - 400) * 0.06
    return { x: 372 + (r() * 2 - 1) * half, y, s: 1.3 + r() * 2.2 }
  })
})()

// Üstteki volkanik taş katmanı: düzensiz, gözenekli taşlar.
const STONES = (() => {
  const r = rng(23)
  const cols = ['#6B4038', '#7C4C40', '#58403C', '#8A5A4A', '#4B3F3D', '#9A6A58', '#5E5250']
  const out = []
  for (let row = 0; row < 4; row++) {
    for (let x = 250 + r() * 8; x < 508; x += 11 + r() * 6) {
      const y = 376 + row * 8 + r() * 5
      const rad = 5.5 + r() * 4.5
      const pts = Array.from({ length: 8 }, (_, k) => {
        const an = (k / 8) * Math.PI * 2
        const rr = rad * (0.72 + r() * 0.4)
        return `${f1(x + Math.cos(an) * rr)} ${f1(y + Math.sin(an) * rr * 0.8)}`
      })
      const pores = Array.from({ length: 2 + Math.floor(r() * 3) }, () => [x + (r() - 0.5) * rad, y + (r() - 0.5) * rad * 0.7, 0.6 + r() * 0.8])
      out.push({ d: `M${pts.join('L')}Z`, x, y, rad, c: cols[Math.floor(r() * cols.length)], pores })
    }
  }
  return out
})()

function Arrow({ x1, y1, x2, y2 }) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const h = (t) => `${f1(x2 - 12 * Math.cos(a + t))} ${f1(y2 - 12 * Math.sin(a + t))}`
  const d = `M${x1} ${y1}L${x2} ${y2}M${h(0.55)}L${x2} ${y2}L${h(-0.55)}`
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#0E3B4A" strokeOpacity="0.25" strokeWidth="8.5" />
      <path d={d} stroke="#fff" strokeWidth="4.2" />
    </g>
  )
}

export default function PotCutaway() {
  const id = useId().replace(/:/g, '')
  const u = (n) => `url(#${id}${n})`
  const g = (n) => `${id}${n}`

  // Dış saksı: hafif daralan gövde, altta içe basamaklı taban.
  const outer = 'M146 350H554L534 640H526L520 700Q519 712 507 712H193Q181 712 180 700L174 640H166Z'
  const outerIn = 'M160 360H540L522 636H512L507 694Q506 700 500 700H200Q194 700 193 694L188 636H178Z'
  // İç saksı (krem): sol tarafta doldurma kanalını bırakır, ortada suya inen fitil sepeti var.
  const liner = 'M232 356H530L506 590H392V690H310V590H246Z'
  const linerIn = 'M242 368H518L498 580H384V682H318V580H252Z'
  const soil = 'M244 390H516L498 580H384V682H318V580H252Z'

  return (
    <svg viewBox="0 0 700 770" className="h-full w-full" role="img" aria-label="Saye Plant saksısının kesiti: alttaki haznedeki su, köklere doğru yükseliyor" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={g('wall')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2EDE4" /><stop offset="1" stopColor="#E6DDCE" /></linearGradient>
        <linearGradient id={g('floor')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#DCCDB5" /><stop offset="1" stopColor="#CBB99D" /></linearGradient>
        <linearGradient id={g('stem')} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#7C8F3A" /><stop offset=".5" stopColor="#8FB04B" /><stop offset="1" stopColor="#6E9A3C" /></linearGradient>
        <linearGradient id={g('terra')} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#A9542B" /><stop offset=".22" stopColor="#D27A48" /><stop offset=".6" stopColor="#C86C3C" /><stop offset="1" stopColor="#9E4C26" /></linearGradient>
        <linearGradient id={g('terraIn')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8E4623" /><stop offset="1" stopColor="#A2552D" /></linearGradient>
        <linearGradient id={g('cream')} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#E7DFD0" /><stop offset=".3" stopColor="#F7F3EB" /><stop offset="1" stopColor="#DCD2C1" /></linearGradient>
        <linearGradient id={g('creamIn')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D6CCBA" /><stop offset="1" stopColor="#C9BEAA" /></linearGradient>
        <linearGradient id={g('water')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFE0EC" stopOpacity=".92" /><stop offset="1" stopColor="#6CA6BF" /></linearGradient>
        <linearGradient id={g('soil')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A3C27" /><stop offset=".6" stopColor="#4A2F1E" /><stop offset="1" stopColor="#3A2417" /></linearGradient>
        <linearGradient id={g('wet')} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#2C1A10" stopOpacity=".75" /><stop offset="1" stopColor="#2C1A10" stopOpacity="0" /></linearGradient>
        <filter id={g('grain')} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="4" />
          <feColorMatrix values="0 0 0 0 0.85  0 0 0 0 0.62  0 0 0 0 0.42  0 0 0 1.6 -0.75" />
        </filter>
        <filter id={g('matte')} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="9" />
          <feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .35 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id={g('soft')}><feGaussianBlur stdDeviation="14" /></filter>
        <clipPath id={g('soilclip')}><path d={soil} /></clipPath>
        <clipPath id={g('inclip')}><path d={outerIn} /></clipPath>
      </defs>

      <rect width="700" height="770" fill={u('wall')} />
      <rect y="618" width="700" height="152" fill={u('floor')} />
      <path d="M0 618H700" stroke="#fff" strokeOpacity=".5" strokeWidth="2" />
      <ellipse cx="350" cy="716" rx="210" ry="20" fill="#3B2E22" opacity=".3" filter={u('soft')} />

      {/* Areka palmiyesi */}
      <g fill="none" strokeLinecap="round">
        {PALM.map((fr, i) => (
          <g key={i}>
            <path d={fr.d} stroke={u('stem')} strokeWidth={fr.w} />
            {fr.leaves.map((l, j) => <path key={j} d={l.d} stroke={l.c < 0.33 ? '#3B7430' : l.c < 0.66 ? '#4A8836' : '#5C9A40'} strokeWidth="3" />)}
          </g>
        ))}
      </g>

      {/* Dış saksı (turuncu) ve iç yüzeyi */}
      <path d={outer} fill={u('terra')} />
      <path d={outer} fill="#fff" filter={u('matte')} opacity=".5" />
      <path d={outerIn} fill={u('terraIn')} />

      {/* Su haznesi ve doldurma kanalındaki su */}
      <g clipPath={u('inclip')}>
        <rect x="150" y="598" width="400" height="110" fill={u('water')} />
        <path d="M150 598Q200 592 250 598T350 598T450 598T550 598" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="3" />
        <path d="M180 632H520M190 668H510" stroke="#fff" strokeOpacity=".16" strokeWidth="6" />
        {[[204, 650, 4.5], [222, 684, 3], [470, 640, 4], [450, 680, 3], [214, 618, 2.5], [492, 618, 3]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#fff" fillOpacity=".55" />
        ))}
      </g>

      {/* İç saksı (krem) */}
      <path d={liner} fill={u('cream')} />
      <path d={linerIn} fill={u('creamIn')} />
      <path d={soil} fill={u('soil')} />
      <g clipPath={u('soilclip')}>
        <rect x="240" y="380" width="290" height="310" filter={u('grain')} opacity=".55" />
        <rect x="240" y="520" width="290" height="170" fill={u('wet')} />
        {BITS.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.s} fill="#F3EFE6" opacity=".8" />)}
        {ROOTS.map((p, i) => <path key={i} d={p.d} fill="none" stroke="#EADBC0" strokeWidth={p.w} strokeLinecap="round" strokeLinejoin="round" opacity=".85" />)}
      </g>
      {/* Fitil sepetinin delikleri */}
      {[604, 626, 648, 670].map((y) => <g key={y}><rect x="311" y={y} width="6" height="10" rx="2" fill="#5D7F8E" /><rect x="385" y={y} width="6" height="10" rx="2" fill="#5D7F8E" /></g>)}

      {/* Volkanik taş katmanı */}
      {STONES.map((s, i) => (
        <g key={i}>
          <path d={s.d} fill={s.c} strokeLinejoin="round" />
          <ellipse cx={s.x - s.rad * 0.25} cy={s.y - s.rad * 0.3} rx={s.rad * 0.45} ry={s.rad * 0.25} fill="#fff" opacity=".12" />
          {s.pores.map(([px, py, pr], k) => <circle key={k} cx={f1(px)} cy={f1(py)} r={f1(pr)} fill="#24191A" opacity=".55" />)}
        </g>
      ))}

      {/* Kesit yüzeyleri: dış saksının ağzı ve iç saksının kenarı */}
      <path d="M146 350H554" stroke="#D88552" strokeWidth="4" />
      <path d="M232 356H530" stroke="#FBF8F2" strokeWidth="5" />

      {/* Doldurma kanalının kapağı */}
      <path d="M161 346H234V356H161Z" fill="#F4EFE6" />
      <path d="M161 346H234" stroke="#fff" strokeWidth="2" />
      <path d="M168 356Q197 372 226 356" fill="#E4DCCD" />

      {/* Suyun köklere yükselişi */}
      <Arrow x1={351} y1={694} x2={351} y2={612} />
      <Arrow x1={276} y1={690} x2={300} y2={622} />
      <Arrow x1={426} y1={690} x2={402} y2={622} />
    </svg>
  )
}
