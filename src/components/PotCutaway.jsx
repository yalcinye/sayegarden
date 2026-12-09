import { useId } from 'react'

// Ana sayfadaki "Bitkiniz suyunu çeksin" görseli: kendi kendini sulayan saksının kesiti.
// Toprak, kökler, alttaki su haznesi ve suyun köklere yükselişi gösterilir.

// Her çizimde aynı kökler çıksın diye sabit tohumlu rastgele sayı üreteci.
function rng(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

function roots() {
  const r = rng(7)
  const out = []
  const grow = (x, y, angle, len, width, depth) => {
    let px = x, py = y, d = `M${x.toFixed(1)} ${y.toFixed(1)}`
    const steps = 5
    for (let i = 0; i < steps; i++) {
      angle += (r() - 0.5) * 0.5
      px += Math.sin(angle) * (len / steps)
      py += Math.cos(angle) * (len / steps)
      py = Math.min(py, 652)
      px = Math.max(218 + (py - 390) * 0.08, Math.min(482 - (py - 390) * 0.08, px))
      d += ` L${px.toFixed(1)} ${py.toFixed(1)}`
      if (depth < 3 && r() < 0.42) grow(px, py, angle + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7), len * 0.55, width * 0.6, depth + 1)
    }
    out.push({ d, w: width })
  }
  for (let i = 0; i < 6; i++) grow(310 + r() * 80, 396 + r() * 8, (r() - 0.5) * 1.4, 140 + r() * 100, 3, 0)
  return out
}
const ROOTS = roots()

// Toprak içindeki perlit taneleri ve ağaç kabuğu parçaları.
const BITS = (() => {
  const r = rng(11)
  return Array.from({ length: 70 }, () => {
    const y = 400 + r() * 250
    const half = 140 - (y - 390) * 0.09
    return { x: 350 + (r() * 2 - 1) * half, y, s: 1.4 + r() * 2.6, white: r() < 0.55, rot: r() * 180 }
  })
})()

const LEAVES = [
  [350, 70, -6, 1.15], [262, 150, -48, 1.0], [446, 140, 44, 1.05], [214, 250, -70, 0.95], [492, 240, 68, 0.95],
  [300, 210, -24, 0.9], [404, 200, 22, 0.92], [350, 160, 4, 0.85],
]

function Leaf({ x, y, r, s, id }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 -92C38 -90 64 -56 58 -10C54 26 30 58 0 86C-30 58 -54 26 -58 -10C-64 -56 -38 -90 0 -92Z" fill={`url(#${id}leaf)`} />
      <path d="M0 -92C38 -90 64 -56 58 -10C54 26 30 58 0 86" fill="none" stroke="#24451F" strokeOpacity="0.35" strokeWidth="2" />
      <path d="M0 84V-84" stroke="#B9D38E" strokeOpacity="0.85" strokeWidth="2.4" strokeLinecap="round" />
      {[-60, -32, -4, 24, 50].map((v) => (
        <path key={v} d={`M0 ${v + 12}Q22 ${v} 44 ${v - 14}M0 ${v + 12}Q-22 ${v} -44 ${v - 14}`} fill="none" stroke="#B9D38E" strokeOpacity="0.45" strokeWidth="1.4" />
      ))}
      <path d="M-30 -70C-46 -48 -50 -20 -44 6" fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="6" strokeLinecap="round" />
    </g>
  )
}

function Arrow({ x1, y1, x2, y2 }) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const h = (t) => `${(x2 - 13 * Math.cos(a + t)).toFixed(1)} ${(y2 - 13 * Math.sin(a + t)).toFixed(1)}`
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x1} ${y1}L${x2} ${y2}M${h(0.55)}L${x2} ${y2}L${h(-0.55)}`} stroke="#0E3B4A" strokeOpacity="0.25" strokeWidth="9" />
      <path d={`M${x1} ${y1}L${x2} ${y2}M${h(0.55)}L${x2} ${y2}L${h(-0.55)}`} stroke="#fff" strokeWidth="4.5" />
    </g>
  )
}

export default function PotCutaway() {
  const id = useId().replace(/:/g, '')
  const u = (n) => `url(#${id}${n})`
  const soil = 'M207 388H493L470 660H230Z'
  return (
    <svg viewBox="0 0 700 770" className="h-full w-full" role="img" aria-label="Saksının kesiti: alttaki haznedeki su, toprağın içinden köklere doğru yükseliyor" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}wall`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F1ECE3" /><stop offset="1" stopColor="#E4DBCC" /></linearGradient>
        <linearGradient id={`${id}floor`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D9CBB4" /><stop offset="1" stopColor="#C9B79C" /></linearGradient>
        <linearGradient id={`${id}leaf`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5E9147" /><stop offset="0.55" stopColor="#3F7232" /><stop offset="1" stopColor="#2A5222" /></linearGradient>
        <linearGradient id={`${id}pot`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#E9E1D3" /><stop offset="0.25" stopColor="#FBF8F2" /><stop offset="0.7" stopColor="#F2ECE1" /><stop offset="1" stopColor="#D8CDBB" /></linearGradient>
        <linearGradient id={`${id}inside`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CFC4B1" /><stop offset="1" stopColor="#BFB29C" /></linearGradient>
        <linearGradient id={`${id}water`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFE0EC" stopOpacity="0.95" /><stop offset="1" stopColor="#6FA9C2" /></linearGradient>
        <linearGradient id={`${id}soil`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A3C27" /><stop offset="0.6" stopColor="#4A2F1E" /><stop offset="1" stopColor="#3A2417" /></linearGradient>
        <linearGradient id={`${id}clay`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9C5B2E" /><stop offset="0.5" stopColor="#C27A43" /><stop offset="1" stopColor="#9C5B2E" /></linearGradient>
        <linearGradient id={`${id}wet`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#2C1A10" stopOpacity="0.75" /><stop offset="1" stopColor="#2C1A10" stopOpacity="0" /></linearGradient>
        <filter id={`${id}grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="4" />
          <feColorMatrix values="0 0 0 0 0.85  0 0 0 0 0.62  0 0 0 0 0.42  0 0 0 1.6 -0.75" />
        </filter>
        <filter id={`${id}soft`}><feGaussianBlur stdDeviation="14" /></filter>
        <clipPath id={`${id}soilclip`}><path d={soil} /></clipPath>
      </defs>

      <rect width="700" height="770" fill={u('wall')} />
      <rect y="612" width="700" height="158" fill={u('floor')} />
      <path d="M0 612H700" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" />
      <ellipse cx="350" cy="712" rx="220" ry="22" fill="#3B2E22" opacity="0.28" filter={u('soft')} />

      {/* Gövdeler ve yapraklar */}
      <g stroke="#5B4632" strokeWidth="9" strokeLinecap="round" fill="none">
        <path d="M340 392C336 300 344 200 350 90" /><path d="M362 392C372 320 410 250 440 150" /><path d="M330 392C318 330 290 260 262 160" />
      </g>
      <g stroke="#6E583F" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.6">
        <path d="M345 330C300 300 250 270 216 252" /><path d="M352 300C400 280 450 260 490 242" />
      </g>
      {LEAVES.map(([x, y, r, s], i) => <Leaf key={i} x={x} y={y} r={r} s={s} id={id} />)}

      {/* Dış saksı: kesit, iç yüzey ve haznedeki su */}
      <path d="M150 358H550L522 694Q520 708 506 708H194Q180 708 178 694Z" fill={u('pot')} />
      <path d="M170 372H530L506 680Q505 690 495 690H205Q195 690 194 680Z" fill={u('inside')} />
      <path d="M181 560H519L506 680Q505 690 495 690H205Q195 690 194 680Z" fill={u('water')} />
      <path d="M182 560Q230 552 280 560T380 560T519 560" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="3" />
      <path d="M196 600H504M200 640H500" stroke="#fff" strokeOpacity="0.18" strokeWidth="6" />
      {[[214, 610, 5], [236, 650, 3.5], [480, 620, 4.5], [462, 668, 3], [226, 676, 2.5], [494, 590, 3]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff" fillOpacity="0.55" />
      ))}

      {/* Doldurma borusu */}
      <rect x="500" y="342" width="22" height="236" rx="4" fill="#F7F3EC" stroke="#CFC4B1" strokeWidth="2" />
      <rect x="504" y="470" width="14" height="104" rx="2" fill={u('water')} />
      <rect x="494" y="334" width="34" height="12" rx="4" fill="#EDE6DA" stroke="#CFC4B1" strokeWidth="2" />

      {/* İç saksı, toprak ve kökler */}
      <path d="M199 380H501L476 668H224Z" fill={u('clay')} />
      <path d={soil} fill={u('soil')} />
      <g clipPath={u('soilclip')}>
        <rect x="200" y="380" width="300" height="290" filter={u('grain')} opacity="0.55" />
        <rect x="200" y="560" width="300" height="110" fill={u('wet')} />
        {BITS.map((b, i) => b.white
          ? <circle key={i} cx={b.x} cy={b.y} r={b.s * 0.8} fill="#F3EFE6" opacity="0.8" />
          : <rect key={i} x={b.x} y={b.y} width={b.s * 2.4} height={b.s} rx="1" fill="#8A5A36" opacity="0.8" transform={`rotate(${b.rot} ${b.x} ${b.y})`} />)}
        {ROOTS.map((p, i) => <path key={i} d={p.d} fill="none" stroke="#EADBC0" strokeWidth={p.w} strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />)}
      </g>
      <ellipse cx="350" cy="388" rx="143" ry="11" fill="#6A4A33" />
      <path d="M216 386Q350 378 484 386" stroke="#7E5A3F" strokeWidth="3" fill="none" />
      <path d="M224 668H476" stroke="#7A4521" strokeWidth="4" />
      {[262, 306, 350, 394, 438].map((x) => <rect key={x} x={x - 5} y="664" width="10" height="8" rx="2" fill="#3A2417" />)}

      {/* Kesit yüzeyleri */}
      <path d="M150 358H170L194 680Q195 690 205 690V708H194Q180 708 178 694Z" fill="#F8F4EC" />
      <path d="M550 358H530L506 680Q505 690 495 690V708H506Q520 708 522 694Z" fill="#F8F4EC" />
      <path d="M150 358H550" stroke="#E2D8C8" strokeWidth="3" />

      {/* Suyun köklere yükselişi */}
      <Arrow x1={290} y1={684} x2={290} y2={618} />
      <Arrow x1={350} y1={684} x2={350} y2={608} />
      <Arrow x1={410} y1={684} x2={410} y2={618} />
      <Arrow x1={204} y1={604} x2={246} y2={574} />
      <Arrow x1={496} y1={604} x2={454} y2={574} />
    </svg>
  )
}
