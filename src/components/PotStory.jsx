import { useId } from 'react'

// Ana sayfadaki "Sulamayı saksıya bırakın" adımlarının hareketli çizimleri.
// Saye saksısı: Bazalt Gri, iç içe iki parça; dış saksı ile krem iç saksı arasındaki boşluk su haznesidir.
// Arka solda kenarda dolum ağzı. İçinde deve tabanı (Monstera).
// FillScene: sulama kabıyla dolum ağzından su dökülür. DrinkScene: önü kesilmiş saksı; su iki saksı arasından
// hazneye iner, iç saksının tabanından sarkan pamuk fitil suyu toprağa ve köklere taşır.
// Hareketler her cihazda oynar (bilerek "azaltılmış hareket" kapısı yok).

const C = {
  pot: '#5A5D60', potLight: '#74777A', potDark: '#45484B', potDeep: '#2C2E31',
  liner: '#D5B892', linerDark: '#B9966F', linerDeep: '#A07D58',
  soil: '#4B3324', soilDark: '#2E1F15',
  water: '#8EC5D8', waterLight: '#C4E4EE', waterDeep: '#4F94B2',
  stem: '#4F7A3E', stemLight: '#8DB271',
  can: '#1F3529', canLight: '#2F4C3B', brass: '#B8955A',
  ink: '#1F2A22', cream: '#FBF7F0',
}

const CSS = `
.sp-flow{stroke-dasharray:16 10;animation:sp-flow .55s linear infinite}
@keyframes sp-flow{to{stroke-dashoffset:-26}}
.sp-pop{animation:sp-pop 1.1s ease-out infinite;opacity:0}
@keyframes sp-pop{0%{transform:translate(0,0);opacity:0}25%{opacity:1}100%{transform:translate(var(--dx),-16px);opacity:0}}
.sp-wave{animation:sp-wave 3.2s linear infinite}
@keyframes sp-wave{to{transform:translateX(-120px)}}
.sp-rise{animation:sp-rise 3s ease-in infinite;opacity:0}
@keyframes sp-rise{0%{transform:translateY(0);opacity:0}15%{opacity:.95}100%{transform:translateY(var(--up));opacity:0}}
.sp-sway{transform-box:fill-box;transform-origin:50% 100%;animation:sp-sway 7s ease-in-out infinite}
@keyframes sp-sway{50%{transform:rotate(1deg)}}
.sp-pulse{animation:sp-pulse 2.4s ease-in-out infinite}
@keyframes sp-pulse{50%{opacity:.45;transform:translateY(-3px)}}
`

// ---------- Deve tabanı (Monstera) ----------
// Yaprak ayası yerel koordinatta: sapın bağlandığı girinti (0,0), uç yukarıda (-y).
const MB = 'M0 0C-22 16.5-66 0-66-49.5C-66-93.5-27.5-118.3 5.5-121C33-118.3 68.8-93.5 66-49.5C63.3 0 22 16.5 0 0Z'
// Kenardan orta damara uzanan yırtıklar: [kenar x, y, iç x, y]
const SLITS = [
  [-72, -30, -14, -20], [-72, -61, -13, -50], [-62, -91, -11, -80], [-40, -113, -8, -100],
  [74, -28, 17, -22], [74, -61, 16, -52], [64, -93, 14, -82], [42, -115, 11, -102],
]
const HOLES = [[-31, -36, -25], [33, -40, 25], [-29, -67, -25], [31, -71, 25], [-22, -96, -30], [25, -99, 30]]
const wedge = ([ex, ey, ix, iy]) => {
  const dx = ix - ex, dy = iy - ey, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l
  const p = (x, y, w) => [`${(x + nx * w).toFixed(1)} ${(y + ny * w).toFixed(1)}`, `${(x - nx * w).toFixed(1)} ${(y - ny * w).toFixed(1)}`]
  const [a, b] = p(ex, ey, 6), [c, d] = p(ix, iy, 1.6)
  return `M${a}L${c}L${d}L${b}Z`
}
const SLIT_PATHS = SLITS.map(wedge)

function MonsteraDefs({ g }) {
  return (
    <>
      <mask id={`${g}mon`} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="-90" y="-140" width="180" height="170">
        <rect x="-90" y="-140" width="180" height="170" fill="#fff" />
        {SLIT_PATHS.map((d, i) => <path key={i} d={d} fill="#000" stroke="#000" strokeWidth="2.5" strokeLinejoin="round" />)}
        {HOLES.map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx="7.5" ry="3.6" transform={`rotate(${r} ${x} ${y})`} fill="#000" />)}
      </mask>
      <linearGradient id={`${g}lf1`} x1="0" y1="1" x2=".8" y2="0"><stop offset="0" stopColor="#1F4426" /><stop offset=".55" stopColor="#2F6235" /><stop offset="1" stopColor="#4E8549" /></linearGradient>
      <linearGradient id={`${g}lf0`} x1="0" y1="1" x2=".8" y2="0"><stop offset="0" stopColor="#173520" /><stop offset=".6" stopColor="#24502C" /><stop offset="1" stopColor="#3A6E3C" /></linearGradient>
    </>
  )
}

function Leaf({ g, a: [x, y], r, s, sx, t }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${sx * s} ${s})`}>
      <g mask={`url(#${g}mon)`}>
        <path d={MB} fill={`url(#${g}lf${t})`} />
        <path d={MB} fill="none" stroke="#0E2414" strokeOpacity=".35" strokeWidth="1.4" />
        <path d="M-44-28C-54-58-46-88-16-108" stroke="#fff" strokeOpacity={t ? 0.1 : 0.05} strokeWidth="9" fill="none" strokeLinecap="round" />
      </g>
      <path d="M0-1C2-40 4-80 5.5-117" stroke="#C9DDB0" strokeOpacity={t ? 0.75 : 0.45} strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </g>
  )
}

// base: saptaki ortak dip noktası; leaves: [{ a: [x, y] bağlantı, r: açı, s: ölçek, sx: yandan görünüş, t: 0 arka / 1 ön }]
function Monstera({ g, base: [bx, by], leaves, bud }) {
  const pet = ({ a: [x, y] }) => `M${bx} ${by}C${bx + (x - bx) * 0.08} ${by - (by - y) * 0.62} ${x - (x - bx) * 0.3} ${y + 14} ${x} ${y}`
  const back = leaves.filter((l) => !l.t), front = leaves.filter((l) => l.t)
  return (
    <g className="sp-sway">
      {back.map((l, i) => <path key={`p${i}`} d={pet(l)} stroke="#3D6430" strokeWidth="8" fill="none" strokeLinecap="round" />)}
      {back.map((l, i) => <Leaf key={`b${i}`} g={g} {...l} />)}
      {front.map((l, i) => (
        <g key={`q${i}`}>
          <path d={pet(l)} stroke={C.stem} strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d={pet(l)} stroke={C.stemLight} strokeOpacity=".45" strokeWidth="2.5" fill="none" strokeLinecap="round" transform="translate(-2 0)" />
        </g>
      ))}
      {bud && (
        <g transform={`translate(${bx + 6} ${by})`}>
          <path d={`M0 0C4 -${bud * 0.5} 10 -${bud * 0.8} 14 -${bud}`} stroke={C.stem} strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d={`M14 -${bud}C26 -${bud + 30} 24 -${bud + 70} 12 -${bud + 96}C4 -${bud + 66} 4 -${bud + 30} 14 -${bud}Z`} fill="#7DAA5E" />
          <path d={`M14 -${bud + 4}C18 -${bud + 36} 17 -${bud + 66} 12 -${bud + 92}`} stroke="#B9D69B" strokeWidth="2" fill="none" opacity=".7" />
        </g>
      )}
      {front.map((l, i) => <Leaf key={`f${i}`} g={g} {...l} />)}
    </g>
  )
}

// Matlık hissi veren ince doku.
function GrainDef({ g }) {
  return (
    <filter id={`${g}grain`} x="0" y="0" width="1" height="1">
      <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" stitchTiles="stitch" />
      <feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .09 0" />
    </filter>
  )
}

// ---------- 1. adım: hazneyi doldurun ----------
const P = { cx: 350, top: 452, rx: 155, ry: 26, step: 600, rx2: 146, bot: 686 }
const ell = (cx, cy, rx, ry, t) => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]
const arcPts = (cx, cy, rx, ry, t1, t2, n = 10) => Array.from({ length: n + 1 }, (_, i) => ell(cx, cy, rx, ry, t1 + ((t2 - t1) * i) / n))
const deg = (d) => (d * Math.PI) / 180
// İç saksının arka solundaki çentik (dolum ağzı)
const NOTCH = (() => {
  const o = arcPts(P.cx, P.top + 3, 141, 23, deg(204), deg(232))
  const i = arcPts(P.cx, P.top + 14, 131, 20.5, deg(232), deg(204))
  return 'M' + [...o, ...i].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z'
})()
const NOTCH_EDGE = 'M' + arcPts(P.cx, P.top + 14, 131, 20.5, deg(206), deg(230)).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')
const [NX, NY] = ell(P.cx, P.top + 8, 136, 21.5, deg(218))

const FILL_LEAVES = [
  { a: [356, 258], r: -6, s: 1.42, sx: 0.95, t: 0 },
  { a: [252, 300], r: -50, s: 1.3, sx: 0.78, t: 0 },
  { a: [458, 292], r: 46, s: 1.36, sx: 0.78, t: 0 },
  { a: [214, 388], r: -86, s: 1.1, sx: 0.58, t: 1 },
  { a: [494, 384], r: 84, s: 1.14, sx: 0.58, t: 1 },
  { a: [302, 372], r: -24, s: 1.02, sx: 0.9, t: 1 },
  { a: [408, 366], r: 28, s: 1.06, sx: 0.88, t: 1 },
]
const SPECKS = (() => {
  let s = 11
  const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
  return Array.from({ length: 70 }, () => {
    const a = r() * Math.PI * 2, d = Math.sqrt(r())
    return [P.cx + Math.cos(a) * d * 120, P.top + 9 + Math.sin(a) * d * 17, 0.8 + r() * 1.6, r() > 0.75]
  })
})()

export function FillScene() {
  const g = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { cx, top, rx, ry, step, rx2, bot } = P
  const upper = `M${cx - rx} ${top}L${cx - rx + 2} ${step}A${rx - 2} ${ry} 0 0 0 ${cx + rx - 2} ${step}L${cx + rx} ${top}Z`
  const lower = `M${cx - rx2} ${step - 6}V${bot - 10}Q${cx - rx2} ${bot} ${cx - rx2 + 12} ${bot + 4}A${rx2 - 12} ${ry - 3} 0 0 0 ${cx + rx2 - 12} ${bot + 4}Q${cx + rx2} ${bot} ${cx + rx2} ${bot - 10}V${step - 6}Z`
  return (
    <svg viewBox="0 0 700 770" className="h-full w-full" role="img" aria-label="Sulama kabıyla saksının arka solundaki dolum ağzına su dökülüyor" preserveAspectRatio="xMidYMid slice">
      <style>{CSS}</style>
      <defs>
        <MonsteraDefs g={g} />
        <GrainDef g={g} />
        <linearGradient id={`${g}wall`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F4EFE7" /><stop offset="1" stopColor="#E4DCCF" /></linearGradient>
        <linearGradient id={`${g}oak`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D8BC95" /><stop offset="1" stopColor="#C4A178" /></linearGradient>
        <linearGradient id={`${g}body`} x1="0" x2="1"><stop offset="0" stopColor="#3E4144" /><stop offset=".16" stopColor="#6D7073" /><stop offset=".38" stopColor="#606366" /><stop offset=".72" stopColor="#4E5154" /><stop offset="1" stopColor="#323437" /></linearGradient>
        <radialGradient id={`${g}in`} cx=".5" cy=".2" r=".8"><stop offset="0" stopColor="#3A3D40" /><stop offset="1" stopColor="#1E2022" /></radialGradient>
        <radialGradient id={`${g}soil`} cx=".5" cy=".4" r=".7"><stop offset="0" stopColor="#523828" /><stop offset="1" stopColor="#2A1B12" /></radialGradient>
        <linearGradient id={`${g}light`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <filter id={`${g}soft`} x="-30%" y="-150%" width="160%" height="400%"><feGaussianBlur stdDeviation="10" /></filter>
        <filter id={`${g}s3`} x="-10%" y="-100%" width="120%" height="300%"><feGaussianBlur stdDeviation="3" /></filter>
        <clipPath id={`${g}potc`}><path d={upper} /><path d={lower} /></clipPath>
      </defs>

      {/* Oda: duvar, pencere ışığı, meşe masa */}
      <rect width="700" height="770" fill={`url(#${g}wall)`} />
      <path d="M0 0H260L120 640H0Z" fill={`url(#${g}light)`} opacity=".5" />
      <rect y="628" width="700" height="142" fill={`url(#${g}oak)`} />
      <path d="M0 628H700" stroke="#fff" strokeOpacity=".55" strokeWidth="2" />
      {[668, 702, 741].map((y, i) => <path key={y} d={`M0 ${y}C160 ${y - 6} 300 ${y + 5} 460 ${y - 2}S640 ${y + 4} 700 ${y}`} stroke="#A9865C" strokeOpacity={0.22 - i * 0.04} strokeWidth="1.5" fill="none" />)}
      <ellipse cx={cx + 18} cy={bot + 16} rx="176" ry="22" fill="#2E2219" opacity=".32" filter={`url(#${g}soft)`} />

      {/* Saksı gövdesi: alt hazne, basamak, üst gövde */}
      <path d={lower} fill={`url(#${g}body)`} />
      <path d={`M${cx - rx2} ${step + 4}A${rx2} ${ry - 2} 0 0 0 ${cx + rx2} ${step + 4}`} stroke="#000" strokeOpacity=".35" strokeWidth="8" fill="none" filter={`url(#${g}s3)`} clipPath={`url(#${g}potc)`} />
      <path d={upper} fill={`url(#${g}body)`} />
      <path d={`M${cx - rx + 2} ${step - 1}A${rx - 2} ${ry} 0 0 0 ${cx + rx - 2} ${step - 1}`} stroke="#fff" strokeOpacity=".12" strokeWidth="1.5" fill="none" />
      <rect x={cx - rx} y={top - ry} width={rx * 2} height={bot - top + ry * 2} clipPath={`url(#${g}potc)`} filter={`url(#${g}grain)`} />
      <path d={`M${cx - rx + 22} ${top + 30}V${step - 10}`} stroke="#fff" strokeOpacity=".07" strokeWidth="18" strokeLinecap="round" />

      {/* Ağız: dış kenar, koyu iç duvar, bej iç saksı, toprak */}
      <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill={C.potLight} />
      <ellipse cx={cx} cy={top + 1} rx={rx - 7} ry={ry - 1.5} fill={`url(#${g}in)`} />
      <ellipse cx={cx} cy={top + 3} rx="141" ry="23" fill={C.liner} />
      <ellipse cx={cx} cy={top + 5} rx="133" ry="21" fill={C.linerDark} />
      <ellipse cx={cx} cy={top + 9} rx="128" ry="19" fill={`url(#${g}soil)`} />
      {SPECKS.map(([x, y, r, light], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(1)} fill={light ? '#EDE5D8' : '#6E4C35'} opacity={light ? 0.8 : 0.6} />)}
      {/* Dolum ağzı: iç saksının çentiği */}
      <path d={NOTCH} fill="#151618" />
      <path d={NOTCH_EDGE} stroke={C.linerDeep} strokeWidth="2.5" fill="none" />
      <path d={`M${NX - 10} ${NY + 1}q10 4 20 0`} stroke={C.waterLight} strokeWidth="2" fill="none" opacity=".8" />

      <Monstera g={g} base={[cx + 2, top + 8]} leaves={FILL_LEAVES} bud={96} />

      {/* Sulama kabı */}
      <g transform="rotate(24 128 268)">
        <path d="M96 214C96 190 160 190 160 214" stroke={C.brass} strokeWidth="7" fill="none" strokeLinecap="round" />
        <rect x="62" y="214" width="132" height="104" rx="16" fill={C.can} />
        <rect x="62" y="214" width="34" height="104" rx="14" fill={C.canLight} />
        <rect x="62" y="236" width="132" height="6" fill={C.brass} opacity=".85" />
        <path d="M58 250C30 250 30 300 58 300" stroke={C.can} strokeWidth="9" fill="none" strokeLinecap="round" />
      </g>
      <path d="M182 330L238 340L240 348L178 346Z" fill={C.can} />
      <path d="M236 338L246 336L248 350L238 350Z" fill={C.brass} />

      {/* Çentiğe akan su */}
      <path d={`M246 344C252 372 ${NX + 4} 396 ${NX} ${NY}`} stroke={C.water} strokeWidth="8" fill="none" strokeLinecap="round" opacity=".6" />
      <path className="sp-flow" d={`M246 344C252 372 ${NX + 4} 396 ${NX} ${NY}`} stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      {[[-10, 0], [8, 0.35], [-2, 0.7], [14, 0.2]].map(([dx, d], i) => (
        <circle key={i} className="sp-pop" cx={NX + dx / 2} cy={NY - 2} r={2.6} fill={C.waterLight} style={{ '--dx': `${dx}px`, animationDelay: `${d}s` }} />
      ))}
    </svg>
  )
}

// ---------- 2. adım: önü kesilmiş saksı ----------
const CX = 350
const K = 0.11 // elips basıklığı
// Dış saksı kesit profili (U) ve iç yüzeyi
const OUTER = `M50 232L52 520L62 528V686Q62 712 88 712H612Q638 712 638 686V528L648 520L650 232Z`
const INNER = `M62 232L64 514L75 523V678Q75 700 97 700H603Q625 700 625 678V523L636 514L638 232Z`
// İç saksı: düz tabanlı; ortadaki delikten pamuk fitil haznedeki suya sarkar.
const LINER_OUT = `M84 246L100 556Q100 572 116 572H584Q600 572 600 556L616 246Z`
const LINER_IN = `M92 246L108 553Q108 564 119 564H581Q592 564 592 553L608 246Z`
// Pamuk fitil: toprağın içinden tabandaki delikten geçer, hazne dibinde kıvrılır.
const WICK = `M${CX + 6} 430C${CX - 18} 470 ${CX + 16} 520 ${CX} 560L${CX} 600C${CX} 640 ${CX - 24} 664 ${CX - 58} 682C${CX - 92} 698 ${CX - 54} 706 ${CX - 14} 700`
const SOIL_TOP = 300, WATER = 612

const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const FIBERS = (() => {
  const r = rng(5), out = []
  for (let i = 0; i < 520; i++) {
    const x = 96 + r() * 510, y = SOIL_TOP + r() * 390, a = r() * Math.PI, l = 3 + r() * 8
    out.push({ d: `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`, c: ['#7C5236', '#8E6143', '#3F2819', '#6A442D'][i % 4], o: 0.4 + r() * 0.45 })
  }
  return out
})()
const PERLITE = (() => {
  const r = rng(13)
  return Array.from({ length: 70 }, () => ({ x: 104 + r() * 490, y: SOIL_TOP + 12 + r() * 370, r: 1.2 + r() * 2.4 }))
})()
const ROOT_PATHS = (() => {
  const r = rng(21), out = []
  const grow = (x, y, ang, len, w, depth) => {
    const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len
    const mx = (x + ex) / 2 + (r() - 0.5) * len * 0.5, my = (y + ey) / 2 + (r() - 0.5) * len * 0.3
    out.push({ d: `M${x.toFixed(1)} ${y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, w })
    if (depth <= 0) return
    const n = depth > 2 ? 2 : 2 + Math.floor(r() * 2)
    for (let i = 0; i < n; i++) grow(ex, ey, ang + (r() - 0.5) * 1.3, len * (0.62 + r() * 0.2), Math.max(0.7, w * 0.62), depth - 1)
  }
  ;[[2.05, 72], [1.8, 82], [1.57, 86], [1.34, 82], [1.1, 72], [2.4, 60], [0.75, 60]].forEach(([a, l]) => grow(CX + (r() - 0.5) * 16, SOIL_TOP + 14, a, l, 4.4, 4))
  out.push({ d: `M${CX} ${SOIL_TOP + 10}C${CX - 8} 430 ${CX + 10} 540 ${CX - 2} 676`, w: 5 })
  ;[[600, -12], [622, 12], [646, -10], [662, 9]].forEach(([y, dx]) => out.push({ d: `M${CX - 1} ${y}C${CX + dx * 0.6} ${y + 10} ${CX + dx} ${y + 18} ${CX + dx * 1.3} ${y + 26}`, w: 1.6 }))
  return out
})()

function Arrow({ x1, y1, x2, y2, delay = 0 }) {
  const an = Math.atan2(y2 - y1, x2 - x1)
  const h = (t) => `${(x2 - 12 * Math.cos(an + t)).toFixed(1)} ${(y2 - 12 * Math.sin(an + t)).toFixed(1)}`
  const d = `M${x1} ${y1}L${x2} ${y2}M${h(0.55)}L${x2} ${y2}L${h(-0.55)}`
  return (
    <g className="sp-pulse" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ animationDelay: `${delay}s` }}>
      <path d={d} stroke="#2F6F86" strokeOpacity=".4" strokeWidth="7" />
      <path d={d} stroke="#fff" strokeWidth="3.2" />
    </g>
  )
}

// Etiket: noktadan çizgiyle krem renkli kapsüle.
function Label({ at: [px, py], to: [tx, ty], text, end }) {
  const w = text.length * 13.2 + 34, x = end ? tx - w : tx
  return (
    <g>
      <path d={`M${px} ${py}L${end ? tx : tx} ${ty}`} stroke={C.cream} strokeWidth="2" strokeOpacity=".9" />
      <circle cx={px} cy={py} r="5" fill={C.cream} stroke={C.ink} strokeOpacity=".25" />
      <rect x={x} y={ty - 21} width={w} height="42" rx="21" fill={C.cream} fillOpacity=".96" />
      <text x={x + w / 2} y={ty + 8} textAnchor="middle" fontFamily="DM Sans, ui-sans-serif, sans-serif" fontSize="23" fontWeight="600" fill={C.ink}>{text}</text>
    </g>
  )
}

function CopperCan({ g }) {
  return (
    <g>
      <path d="M20 150L66 104L131 213Q132 220 126 223L119 222Z" fill={`url(#${g}cu)`} />
      <path d="M60 116L127 216" stroke="#F4C894" strokeWidth="2.5" strokeLinecap="round" opacity=".6" />
      <path d="M118 218L130 212L134 224L122 228Z" fill="#8A5224" />
      <g transform="rotate(30 -20 80)">
        <rect x="-110" y="20" width="180" height="122" rx="26" fill={`url(#${g}cu)`} />
        <rect x="-110" y="34" width="180" height="9" fill="#E2B169" opacity=".85" />
        <rect x="-110" y="118" width="180" height="7" fill="#7A4520" opacity=".5" />
        <path d="M40 30V132" stroke="#F4C894" strokeWidth="6" strokeLinecap="round" opacity=".55" />
      </g>
    </g>
  )
}

const DRINK_LEAVES = [
  { a: [210, 40], r: -48, s: 1.35, sx: 0.8, t: 0 },
  { a: [500, 30], r: 46, s: 1.4, sx: 0.8, t: 0 },
  { a: [262, 150], r: -24, s: 1.1, sx: 0.85, t: 1 },
  { a: [452, 140], r: 28, s: 1.15, sx: 0.85, t: 1 },
]

export function DrinkScene() {
  const g = useId().replace(/[^a-zA-Z0-9]/g, '')
  const RO = 300, RI = 288
  const rimBack = `M${CX - RO} 232A${RO} ${RO * K} 0 0 1 ${CX + RO} 232L${CX + RI} 232A${RI} ${RI * K} 0 0 0 ${CX - RI} 232Z`
  const innerBack = `M${CX - RI} 232A${RI} ${RI * K} 0 0 1 ${CX + RI} 232Z`
  const stream = `M126 224C104 236 76 250 72 300C70 400 78 500 84 ${WATER}`
  return (
    <svg viewBox="0 0 700 770" className="h-full w-full" role="img" aria-label="Saksının kesiti: dolum ağzından dökülen su iki saksı arasındaki hazneye iner, pamuk fitil suyu toprağa ve köklere taşır" preserveAspectRatio="xMidYMid slice">
      <style>{CSS}</style>
      <defs>
        <MonsteraDefs g={g} />
        <linearGradient id={`${g}wall`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F3EEE6" /><stop offset="1" stopColor="#E6DED2" /></linearGradient>
        <linearGradient id={`${g}oak`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D8BC95" /><stop offset="1" stopColor="#C4A178" /></linearGradient>
        <linearGradient id={`${g}cutf`} x1="0" x2="1"><stop offset="0" stopColor="#6A6D70" /><stop offset=".5" stopColor="#5E6164" /><stop offset="1" stopColor="#525558" /></linearGradient>
        <linearGradient id={`${g}inside`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3B3E41" /><stop offset="1" stopColor="#24262A" /></linearGradient>
        <linearGradient id={`${g}water`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9D7E6" stopOpacity=".95" /><stop offset="1" stopColor="#4F94B2" stopOpacity=".95" /></linearGradient>
        <linearGradient id={`${g}soil`} x1="0" x2="1"><stop offset="0" stopColor="#35211A" /><stop offset=".5" stopColor="#573A27" /><stop offset="1" stopColor="#35211A" /></linearGradient>
        <linearGradient id={`${g}wet`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C3A4A" stopOpacity="0" /><stop offset="1" stopColor="#1C3A4A" stopOpacity=".55" /></linearGradient>
        <linearGradient id={`${g}lin`} x1="0" x2="1"><stop offset="0" stopColor="#DCC29E" /><stop offset="1" stopColor="#C9A97F" /></linearGradient>
        <linearGradient id={`${g}cu`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E0A061" /><stop offset=".55" stopColor="#B8712F" /><stop offset="1" stopColor="#8A5224" /></linearGradient>
        <filter id={`${g}blur`} x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="10" /></filter>
        <clipPath id={`${g}inc`}><path d={INNER} /></clipPath>
        <clipPath id={`${g}soilc`}><path d={LINER_IN} /></clipPath>
      </defs>

      {/* Oda */}
      <rect width="700" height="770" fill={`url(#${g}wall)`} />
      <rect y="640" width="700" height="130" fill={`url(#${g}oak)`} />
      <path d="M0 640H700" stroke="#fff" strokeOpacity=".55" strokeWidth="2" />
      <ellipse cx={CX} cy="712" rx="300" ry="20" fill="#2E2219" opacity=".3" filter={`url(#${g}blur)`} />

      {/* Dış saksı: kesik duvar, iç arka duvar, arka ağız */}
      <path d={OUTER} fill={`url(#${g}cutf)`} />
      <path d={INNER} fill={`url(#${g}inside)`} />
      <path d={rimBack} fill="#7D8083" />
      <path d={innerBack} fill="#2F3235" />
      {/* basamağın iç tarafı */}
      <path d="M64 514L75 523M636 514L625 523" stroke="#1A1B1D" strokeOpacity=".6" strokeWidth="2" />

      {/* Hazne suyu */}
      <g clipPath={`url(#${g}inc)`}>
        <ellipse cx={CX} cy={WATER} rx="276" ry={276 * K} fill="#CFEAF2" />
        <rect x="60" y={WATER} width="580" height="110" fill={`url(#${g}water)`} />
        <g className="sp-wave"><path d={`M60 ${WATER + 2}q15-5 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0V${WATER + 8}H60Z`} fill="#fff" opacity=".45" /></g>
        {[[130, 668, 3], [592, 660, 2.6], [220, 684, 2.4], [480, 686, 2.8], [560, 640, 2], [150, 636, 1.8], [446, 650, 1.6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" fillOpacity=".7" />)}
      </g>

      {/* Dolum kanalından inen su */}
      <path d={stream} stroke="#A9D7E6" strokeWidth="9" fill="none" strokeLinecap="round" opacity=".8" />
      <path className="sp-flow" d={stream} stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      {[[-8, 0], [7, 0.3], [-3, 0.6], [11, 0.15]].map(([dx, d], i) => (
        <circle key={i} className="sp-pop" cx={84 + dx / 2} cy={WATER} r="2.6" fill="#fff" style={{ '--dx': `${dx}px`, animationDelay: `${d}s` }} />
      ))}

      {/* İç saksı: arka kenar, toprak yüzü, kesik duvar */}
      <ellipse cx={CX} cy="246" rx="282" ry={282 * K} fill={C.liner} />
      <ellipse cx={CX} cy="248" rx="262" ry={262 * K} fill="#BE9B75" />
      <ellipse cx={CX} cy={SOIL_TOP} rx="252" ry={252 * K} fill="#4A3223" />
      <path d={LINER_OUT} fill={`url(#${g}lin)`} />
      {/* sağdaki kenar kesiti (solda dolum ağzı açık) */}
      <path d="M592 240H636V250H592Z" fill={`url(#${g}lin)`} />
      <path d="M592 240H636" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />

      <g clipPath={`url(#${g}soilc)`}>
        <rect x="90" y={SOIL_TOP} width="520" height="400" fill={`url(#${g}soil)`} />
        {FIBERS.map((q, i) => <path key={i} d={q.d} stroke={q.c} strokeOpacity={q.o} strokeWidth="1.3" strokeLinecap="round" />)}
        {PERLITE.map((p, i) => <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={p.r.toFixed(1)} fill="#EFE8DC" opacity=".85" />)}
        {/* fitilin çevresinde ıslak toprak */}
        <ellipse cx={CX} cy="560" rx="150" ry="120" fill={`url(#${g}wet)`} />
        {ROOT_PATHS.map((q, i) => <path key={`s${i}`} d={q.d} stroke="#1E120A" strokeOpacity=".35" strokeWidth={q.w + 1.6} fill="none" strokeLinecap="round" />)}
        {ROOT_PATHS.map((q, i) => <path key={i} d={q.d} stroke="#EFE2C8" strokeWidth={q.w} fill="none" strokeLinecap="round" />)}
        {/* yükselen su */}
        {[[CX - 26, 0], [CX + 22, 0.7], [CX - 4, 1.4], [CX + 34, 2.1], [CX - 40, 2.6]].map(([x, d], i) => (
          <circle key={i} className="sp-rise" cx={x} cy="556" r="4" fill="#A9D7E6" style={{ '--up': `-${180 + (i % 3) * 40}px`, animationDelay: `${d}s` }} />
        ))}
      </g>
      <path d={LINER_OUT} fill="none" stroke="#8E6E4C" strokeOpacity=".35" strokeWidth="1.2" />
      {/* tabandaki fitil deliği ve pamuk fitil (ıslak kısmı koyu) */}
      <rect x={CX - 11} y="563" width="22" height="10" rx="3" fill="#2B2D30" />
      <path d={WICK} stroke="#6B5A3E" strokeOpacity=".35" strokeWidth="13" fill="none" strokeLinecap="round" />
      <path d={WICK} stroke="#E4D3AE" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d={WICK} stroke="#B49B6E" strokeWidth="10" fill="none" strokeDasharray="2.5 5" />
      <path d={WICK} stroke="#4F94B2" strokeOpacity=".28" strokeWidth="10" fill="none" strokeLinecap="round" />
      {/* fitilden yukarı tırmanan su */}
      {[0, 0.8, 1.6].map((d, i) => (
        <circle key={i} className="sp-rise" cx={CX} cy="640" r="3.4" fill="#fff" style={{ '--up': '-76px', animationDelay: `${d}s` }} />
      ))}

      {/* Sudan köklere oklar */}
      <Arrow x1={226} y1={668} x2={286} y2={668} />
      <Arrow x1={474} y1={656} x2={396} y2={632} delay={0.6} />
      <Arrow x1={CX} y1={560} x2={CX} y2={470} delay={1.2} />

      {/* Bitki */}
      <Monstera g={g} base={[CX, SOIL_TOP + 4]} leaves={DRINK_LEAVES} />

      <CopperCan g={g} />

      {/* Etiketler */}
      <Label at={[80, 420]} to={[118, 420]} text="Dolum ağzı" />
      <Label at={[596, 440]} to={[578, 380]} text="İç saksı" end />
      <Label at={[CX, 620]} to={[CX - 104, 738]} text="Pamuk fitil" />
      <Label at={[560, 676]} to={[640, 738]} text="Su haznesi" end />
    </svg>
  )
}
