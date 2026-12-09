import { useId } from 'react'

// Ana sayfadaki "Sulamayı saksıya bırakın" adımlarının hareketli çizimleri.
// Saye Plant saksısı: ortası basamaklı silindir, kil rengi, üstü pomza taşı, içinde şeflera.
// FillScene: sulama kabıyla yandaki hazne ağzına su dökülür. DrinkScene: saksının kesiti; hazne suyu köklere yükselir.
// Hareketler "azaltılmış hareket" tercihinde durur.

const C = {
  bg: '#E3EADB', arch: '#EEF2E7', shadow: '#2B3A2A',
  clay: '#C2683F', clayLight: '#D37E55', clayDark: '#A3532F', clayDeep: '#7E3E22',
  cream: '#EFE6D6', creamDark: '#DCCFB9',
  soil: '#5A3C2A', soilDark: '#3F2A1D', root: '#F1E4CC',
  water: '#8EC5D8', waterLight: '#BFE0EA', waterDeep: '#5FA3BF',
  leaf: ['#2C5631', '#386B3B', '#4A8449'], rib: '#A8CC97', stem: '#5E7B3E',
  can: '#1F3529', canLight: '#2F4C3B', brass: '#B8955A',
}

const CSS = `
.sp-flow{stroke-dasharray:16 10;animation:sp-flow .55s linear infinite}
@keyframes sp-flow{to{stroke-dashoffset:-26}}
.sp-pop{animation:sp-pop 1.1s ease-out infinite;opacity:0}
@keyframes sp-pop{0%{transform:translate(0,0);opacity:0}25%{opacity:1}100%{transform:translate(var(--dx),-16px);opacity:0}}
.sp-wave{animation:sp-wave 3.2s linear infinite}
@keyframes sp-wave{to{transform:translateX(-120px)}}
.sp-rise{animation:sp-rise 2.8s ease-in infinite;opacity:0}
@keyframes sp-rise{0%{transform:translateY(0);opacity:0}18%{opacity:.95}100%{transform:translateY(var(--up));opacity:0}}
.sp-sway{transform-box:fill-box;transform-origin:50% 100%;animation:sp-sway 6s ease-in-out infinite}
@keyframes sp-sway{50%{transform:rotate(1.2deg)}}
.sp-pulse{animation:sp-pulse 2.4s ease-in-out infinite}
@keyframes sp-pulse{50%{opacity:.45;transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.sp-flow,.sp-pop,.sp-wave,.sp-rise,.sp-sway,.sp-pulse{animation:none}.sp-pop,.sp-rise{opacity:.9}}
`

// Bitki: geniş, oval, parlak yapraklı bir salon bitkisi (kauçuk benzeri).
// [düğüm x, y, açı, ölçek, arka yaprak mı]
const LEAVES = [
  [352, 176, -4, 1.0, 0], [350, 214, -38, 0.92, 1], [354, 210, 34, 0.94, 1],
  [326, 246, -62, 0.98, 0], [380, 238, 58, 1.0, 0], [300, 284, -30, 0.86, 1], [404, 278, 28, 0.88, 1],
  [334, 300, -78, 0.9, 0], [370, 296, 76, 0.92, 0], [290, 330, -56, 0.8, 0], [414, 326, 54, 0.82, 0],
  [340, 352, -96, 0.72, 0], [364, 350, 98, 0.74, 0],
]
const LEAF = 'M0 0C30-8 46-58 4-118C-44-62-30-8 0 0Z'

function Plant({ base = 432 }) {
  return (
    <g className="sp-sway">
      <path d={`M352 ${base}C348 380 356 280 352 176`} stroke={C.stem} strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d={`M350 ${base}C336 400 312 360 300 284`} stroke={C.stem} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d={`M354 ${base}C370 400 396 360 404 278`} stroke={C.stem} strokeWidth="5" fill="none" strokeLinecap="round" />
      {[...LEAVES].sort((p, q) => q[4] - p[4]).map(([x, y, r, k, back], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
          <path d={LEAF} fill={back ? C.leaf[0] : C.leaf[1]} />
          <path d="M0 0C30-8 46-58 4-118C14-70 12-30 0 0Z" fill={back ? C.leaf[0] : C.leaf[2]} opacity=".55" />
          <path d="M0-2C2-40 4-80 4-114" stroke={C.rib} strokeOpacity={back ? 0.35 : 0.7} strokeWidth="2" fill="none" />
          {!back && <path d="M-14-40C-20-60-18-80-8-96" stroke="#fff" strokeOpacity=".22" strokeWidth="4" fill="none" strokeLinecap="round" />}
        </g>
      ))}
    </g>
  )
}

// Saksının üstündeki pomza taşları.
const PEBBLES = (() => {
  let seed = 9
  const r = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const cols = ['#7B4A3A', '#94594A', '#5E382C', '#86513F']
  return Array.from({ length: 46 }, () => {
    const a = r() * Math.PI * 2, d = Math.sqrt(r())
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 0.8 + r() * 0.5, c: cols[Math.floor(r() * cols.length)] }
  }).sort((p, q) => p.y - q.y)
})()

function Backdrop({ g }) {
  return (
    <>
      <rect width="700" height="770" fill={C.bg} />
      <path d="M150 770V318A200 200 0 0 1 550 318V770Z" fill={C.arch} />
      <ellipse cx="352" cy="702" rx="176" ry="20" fill={C.shadow} opacity=".16" filter={`url(#${g}soft)`} />
    </>
  )
}

export function FillScene() {
  const g = useId().replace(/:/g, '')
  const cx = 350, top = 432
  return (
    <svg viewBox="0 0 700 770" className="h-full w-full" role="img" aria-label="Sulama kabıyla saksının yanındaki hazne ağzına su dökülüyor" preserveAspectRatio="xMidYMid slice">
      <style>{CSS}</style>
      <defs><filter id={`${g}soft`} x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="9" /></filter></defs>
      <Backdrop g={g} />

      {/* Saksının alt ve üst gövdesi */}
      <path d={`M214 560L220 680A130 20 0 0 0 480 680L486 560Z`} fill={C.clay} />
      <path d="M410 560L486 560L480 680A130 20 0 0 1 410 697.7Z" fill={C.clayDark} />
      <path d={`M200 ${top}L204 560A146 20 0 0 0 496 560L500 ${top}Z`} fill={C.clay} />
      <path d={`M404 ${top + 18}L500 ${top}L496 560A146 20 0 0 1 404 578.6Z`} fill={C.clayDark} />
      <path d={`M214 ${top + 14}L216 556`} stroke={C.clayLight} strokeWidth="7" strokeLinecap="round" opacity=".7" />
      <path d="M214 562A136 17 0 0 0 486 562" stroke={C.clayDeep} strokeWidth="4" fill="none" opacity=".55" />

      {/* Ağız: kenar, krem iç saksı, pomza */}
      <ellipse cx={cx} cy={top} rx="150" ry="22" fill={C.clayLight} />
      <ellipse cx={cx} cy={top + 1} rx="139" ry="18" fill={C.clayDeep} />
      <ellipse cx={cx + 8} cy={top + 2} rx="126" ry="16" fill={C.cream} />
      <ellipse cx={cx + 10} cy={top + 4} rx="116" ry="12.5" fill={C.soilDark} />
      {PEBBLES.map((p, i) => (
        <ellipse key={i} cx={(cx + 10 + p.x * 104).toFixed(1)} cy={(top + 4 + p.y * 9).toFixed(1)} rx={(7 * p.s).toFixed(1)} ry={(4.4 * p.s).toFixed(1)} fill={p.c} />
      ))}
      {/* Açık hazne ağzı (hilal) */}
      <path d={`M216 ${top - 6}Q222 ${top + 12} 246 ${top + 15}Q232 ${top + 2} 236 ${top - 12}Q220 ${top - 12} 216 ${top - 6}Z`} fill="#2A211C" />
      <path d={`M222 ${top + 2}Q228 ${top + 10} 240 ${top + 12}`} stroke={C.waterLight} strokeWidth="2" fill="none" opacity=".8" />

      <Plant base={top + 4} />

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

      {/* Akan su ve sıçrayan damlalar */}
      <path d={`M246 344C254 368 246 396 234 ${top - 2}`} stroke={C.water} strokeWidth="8" fill="none" strokeLinecap="round" opacity=".55" />
      <path className="sp-flow" d={`M246 344C254 368 246 396 234 ${top - 2}`} stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      {[[-10, 0], [8, 0.35], [-2, 0.7], [14, 0.2]].map(([dx, d], i) => (
        <circle key={i} className="sp-pop" cx={232 + dx / 2} cy={top - 2} r={2.6} fill={C.waterLight} style={{ '--dx': `${dx}px`, animationDelay: `${d}s` }} />
      ))}
    </svg>
  )
}

// ---- 2. adım: saksının önden kesilmiş yakın planı ----
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const CX = 370
// Dış saksı (basamaklı): [y, yarıçap]. İç yüzey 14 birim içeride.
const OUT = { y0: 250, r0: 270, y1: 500, r1: 264, r2: 244, y2: 690, r3: 236 }
const IN = { y0: 250, r0: 256, y1: 514, r1: 250, r2: 230, y2: 676, r3: 222 }
const K = 0.15 // perspektif (elips basıklığı)

// Basamaklı U profili + üstte arka yarım elips.
function potPath(p, cap = true) {
  const rad = 26
  const L = (r) => CX - r, R = (r) => CX + r
  return [
    `M${L(p.r0)} ${p.y0}L${L(p.r1)} ${p.y1}H${L(p.r2)}L${L(p.r3)} ${p.y2 - rad}`,
    `Q${L(p.r3)} ${p.y2} ${L(p.r3) + rad} ${p.y2}H${R(p.r3) - rad}Q${R(p.r3)} ${p.y2} ${R(p.r3)} ${p.y2 - rad}`,
    `L${R(p.r2)} ${p.y1}H${R(p.r1)}L${R(p.r0)} ${p.y0}`,
    cap ? `A${p.r0} ${p.r0 * K} 0 0 0 ${L(p.r0)} ${p.y0}Z` : 'Z',
  ].join('')
}
// İç saksı (krem): ortasında fitil kuyusu olan U.
function linerPath(rt, rb, top, bot, well, wbot, rad = 12) {
  return `M${CX - rt} ${top}L${CX - rb} ${bot - rad}Q${CX - rb} ${bot} ${CX - rb + rad} ${bot}H${CX - well}V${wbot}H${CX + well}V${bot}H${CX + rb - rad}Q${CX + rb} ${bot} ${CX + rb} ${bot - rad}L${CX + rt} ${top}A${rt} ${rt * K} 0 0 0 ${CX - rt} ${top}Z`
}
const LINER = linerPath(234, 190, 262, 600, 30, 648)
const LINER_IN = linerPath(226, 183, 262, 592, 22, 640, 9)
const SOIL_TOP = 292, WATER = 530

// Toprak dokusu: hindistan cevizi lifi gibi kısa çizgiler ve perlit taneleri.
const FIBERS = (() => {
  const r = rng(5), out = []
  for (let i = 0; i < 420; i++) {
    const x = 140 + r() * 460, y = SOIL_TOP + r() * 360, a = r() * Math.PI, l = 3 + r() * 8
    out.push({ d: `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`, c: ['#7C5236', '#8E6143', '#4B3020', '#6A442D'][i % 4], o: 0.45 + r() * 0.45 })
  }
  return out
})()
const PERLITE = (() => {
  const r = rng(13)
  return Array.from({ length: 60 }, () => ({ x: 150 + r() * 440, y: SOIL_TOP + 14 + r() * 330, r: 1.2 + r() * 2.2 }))
})()

// Kökler: dallanarak aşağı inen ana kökler ve ince saçak kökler.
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
  const base = [[1.95, 70], [1.75, 78], [1.57, 82], [1.4, 78], [1.2, 70], [2.25, 56], [0.9, 56]]
  base.forEach(([a, l]) => grow(CX + (r() - 0.5) * 16, SOIL_TOP + 14, a, l, 4.2, 4))
  out.push({ d: `M${CX} ${SOIL_TOP + 10}C${CX - 6} 420 ${CX + 8} 520 ${CX - 2} 636`, w: 4.6 })
  out.push({ d: `M${CX - 2} 600C${CX - 10} 614 ${CX - 14} 626 ${CX - 12} 638`, w: 1.6 })
  out.push({ d: `M${CX} 590C${CX + 10} 606 ${CX + 14} 622 ${CX + 12} 638`, w: 1.6 })
  return out
})()

function Arrow({ x1, y1, x2, y2, delay = 0 }) {
  const an = Math.atan2(y2 - y1, x2 - x1)
  const h = (t) => `${(x2 - 12 * Math.cos(an + t)).toFixed(1)} ${(y2 - 12 * Math.sin(an + t)).toFixed(1)}`
  const d = `M${x1} ${y1}L${x2} ${y2}M${h(0.55)}L${x2} ${y2}L${h(-0.55)}`
  return (
    <g className="sp-pulse" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ animationDelay: `${delay}s` }}>
      <path d={d} stroke="#2F6F86" strokeOpacity=".35" strokeWidth="7" />
      <path d={d} stroke="#fff" strokeWidth="3.2" />
    </g>
  )
}

// Uzun ağızlı bakır sulama kabı (sol üst köşeden giriyor).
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

export function DrinkScene() {
  const g = useId().replace(/:/g, '')
  const outerCap = `M${CX - OUT.r0} ${OUT.y0}A${OUT.r0} ${OUT.r0 * K} 0 0 1 ${CX + OUT.r0} ${OUT.y0}A${OUT.r0} ${OUT.r0 * K} 0 0 0 ${CX - OUT.r0} ${OUT.y0}ZM${CX - IN.r0} ${IN.y0}A${IN.r0} ${IN.r0 * K} 0 0 1 ${CX + IN.r0} ${IN.y0}A${IN.r0} ${IN.r0 * K} 0 0 0 ${CX - IN.r0} ${IN.y0}Z`
  const pebbles = PEBBLES.filter((p) => p.y < 0.15)
  return (
    <svg viewBox="0 0 700 770" className="h-full w-full" role="img" aria-label="Saksının kesiti: yandaki kanaldan dökülen su hazneye iner, oradan köklere yükselir" preserveAspectRatio="xMidYMid slice">
      <style>{CSS}</style>
      <defs>
        <linearGradient id={`${g}wall`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F3EEE6" /><stop offset="1" stopColor="#E6DED2" /></linearGradient>
        <linearGradient id={`${g}floor`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D9CFC0" /><stop offset="1" stopColor="#E8E0D3" /></linearGradient>
        <radialGradient id={`${g}inside`} cx=".5" cy=".35" r=".7"><stop offset="0" stopColor="#B1603A" /><stop offset="1" stopColor="#7E3B1E" /></radialGradient>
        <linearGradient id={`${g}water`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9D7E6" stopOpacity=".95" /><stop offset="1" stopColor="#5E9FBA" stopOpacity=".95" /></linearGradient>
        <linearGradient id={`${g}soil`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3A2417" /><stop offset=".5" stopColor="#5C3B27" /><stop offset="1" stopColor="#3A2417" /></linearGradient>
        <linearGradient id={`${g}cut`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#CB774E" /><stop offset=".5" stopColor="#C46B42" /><stop offset="1" stopColor="#B65F38" /></linearGradient>
        <linearGradient id={`${g}cu`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E0A061" /><stop offset=".55" stopColor="#B8712F" /><stop offset="1" stopColor="#8A5224" /></linearGradient>
        <filter id={`${g}blur`} x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="10" /></filter>
        <clipPath id={`${g}in`}><path d={potPath(IN)} /></clipPath>
        <clipPath id={`${g}soilc`}><path d={LINER_IN} /></clipPath>
      </defs>

      {/* Oda: duvar, zemin, gölge */}
      <rect width="700" height="770" fill={`url(#${g}wall)`} />
      <rect y="600" width="700" height="170" fill={`url(#${g}floor)`} />
      <path d="M0 600H700" stroke="#fff" strokeOpacity=".6" strokeWidth="2" />
      <ellipse cx={CX} cy="694" rx="250" ry="22" fill="#3B2A1E" opacity=".28" filter={`url(#${g}blur)`} />

      {/* Dış saksı: kesik yüz (U), arka iç duvar ve ağız */}
      <path d={potPath(OUT)} fill={`url(#${g}cut)`} />
      <path d={outerCap} fill="#D98E66" fillRule="evenodd" />
      <path d={potPath(IN)} fill={`url(#${g}inside)`} />

      {/* Hazne suyu */}
      <g clipPath={`url(#${g}in)`}>
        <ellipse cx={CX} cy={WATER} rx="236" ry={236 * K} fill="#CBE9F2" />
        <rect x="100" y={WATER} width="540" height="180" fill={`url(#${g}water)`} />
        <g className="sp-wave"><path d={`M100 ${WATER + 2}q15-5 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0V${WATER + 8}H100Z`} fill="#fff" opacity=".45" /></g>
        {[[160, 600, 3], [585, 590, 2.6], [250, 660, 2.4], [500, 664, 2.8], [600, 640, 2], [150, 560, 1.8], [460, 642, 1.6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" fillOpacity=".7" />)}
        <path d="M200 650q20-6 40 0t40 0M430 656q20-6 40 0t40 0" stroke="#fff" strokeOpacity=".35" strokeWidth="2" fill="none" />
      </g>

      {/* Kanala dökülen su */}
      <path d={`M126 224C128 360 150 460 156 ${WATER}`} stroke="#A9D7E6" strokeWidth="9" fill="none" strokeLinecap="round" opacity=".75" />
      <path className="sp-flow" d={`M126 224C128 360 150 460 156 ${WATER}`} stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      {[[-8, 0], [7, 0.3], [-3, 0.6], [11, 0.15]].map(([dx, d], i) => (
        <circle key={i} className="sp-pop" cx={156 + dx / 2} cy={WATER} r="2.6" fill="#fff" style={{ '--dx': `${dx}px`, animationDelay: `${d}s` }} />
      ))}

      {/* İç saksı (krem) ve toprak */}
      <path d={LINER} fill="#F1E8D8" />
      <path d={`M${CX - 234} 262A234 ${234 * K} 0 0 1 ${CX + 234} 262A234 ${234 * K} 0 0 0 ${CX - 234} 262ZM${CX - 226} 262A226 ${226 * K} 0 0 1 ${CX + 226} 262A226 ${226 * K} 0 0 0 ${CX - 226} 262Z`} fill="#FBF6EC" fillRule="evenodd" />
      <path d={LINER_IN} fill="#D6C7AE" />
      <g clipPath={`url(#${g}soilc)`}>
        {/* Toprağın üst yüzü (arka yarım) ve pomza */}
        <ellipse cx={CX} cy={SOIL_TOP} rx="226" ry={226 * K} fill="#4A3224" />
        {pebbles.map((p, i) => (
          <ellipse key={i} cx={(CX + p.x * 214).toFixed(1)} cy={(SOIL_TOP - 2 + p.y * 30).toFixed(1)} rx={(8 * p.s).toFixed(1)} ry={(5 * p.s).toFixed(1)} fill={p.c} />
        ))}
        {/* Kesik toprak yüzü */}
        <rect x="140" y={SOIL_TOP} width="460" height="360" fill={`url(#${g}soil)`} />
        {FIBERS.map((q, i) => <path key={i} d={q.d} stroke={q.c} strokeOpacity={q.o} strokeWidth="1.3" strokeLinecap="round" />)}
        {PERLITE.map((p, i) => <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={p.r.toFixed(1)} fill="#EFE8DC" opacity=".85" />)}
        {ROOT_PATHS.map((q, i) => <path key={`s${i}`} d={q.d} stroke="#1E120A" strokeOpacity=".35" strokeWidth={q.w + 1.6} fill="none" strokeLinecap="round" />)}
        {ROOT_PATHS.map((q, i) => <path key={i} d={q.d} stroke="#EFE2C8" strokeWidth={q.w} fill="none" strokeLinecap="round" />)}
        {/* Pomza katmanının kesiti */}
        {Array.from({ length: 30 }, (_, i) => <ellipse key={`p${i}`} cx={150 + i * 15.5} cy={SOIL_TOP + 4 + (i % 3) * 2} rx={8 - (i % 2) * 2} ry="5.5" fill={['#7B4A3A', '#94594A', '#5E382C'][i % 3]} />)}
      </g>
      {/* Fitil kuyusundaki delikler */}
      {[612, 628].map((y) => [CX - 26, CX + 22].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="4" height="9" rx="2" fill="#5E9FBA" />))}

      {/* Sudan köklere oklar */}
      <Arrow x1={152} y1={662} x2={196} y2={614} />
      <Arrow x1={588} y1={662} x2={544} y2={614} delay={0.6} />
      <Arrow x1={290} y1={672} x2={290} y2={614} delay={1.2} />
      <Arrow x1={450} y1={672} x2={450} y2={614} delay={1.8} />

      {/* Bitki: yakın plan, yaprakların altı görünür */}
      <g transform={`translate(${CX} ${SOIL_TOP}) scale(1.55) translate(-352 -432)`}><Plant base={432} /></g>

      <CopperCan g={g} />
    </svg>
  )
}
