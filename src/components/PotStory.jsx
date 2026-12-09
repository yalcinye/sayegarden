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
@media (prefers-reduced-motion:reduce){.sp-flow,.sp-pop,.sp-wave,.sp-rise,.sp-sway{animation:none}.sp-pop,.sp-rise{opacity:.9}}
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

// Kesitteki kökler: ana kökler elle, ince saçak kökler sabit tohumla üretilir.
const ROOTS = [
  'M370 446C368 480 362 510 348 540C338 560 318 572 302 586', 'M370 446C374 486 388 512 410 536C428 556 448 568 466 582',
  'M364 470C348 486 320 494 290 500', 'M376 468C398 482 432 490 466 494', 'M358 520C340 540 314 548 286 552',
  'M384 516C404 536 438 546 468 548', 'M368 500C368 540 370 580 368 652', 'M368 590C362 610 358 630 356 660', 'M370 600C376 618 380 636 380 660',
  'M348 540C344 560 336 574 318 584', 'M410 536C412 556 420 568 436 578',
]
const FINE = (() => {
  let seed = 31
  const r = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const out = []
  for (let i = 0; i < 46; i++) {
    const x = 280 + r() * 180, y = 470 + r() * 110
    const a = (r() - 0.5) * 2.4, l = 14 + r() * 22
    const ex = x + Math.sin(a) * l, ey = y + Math.abs(Math.cos(a)) * l
    out.push(`M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + ex) / 2 + (r() - 0.5) * 8).toFixed(1)} ${((y + ey) / 2).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`)
  }
  return out
})()
const GRAIN = (() => {
  let seed = 77
  const r = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  return Array.from({ length: 90 }, () => ({ x: 262 + r() * 214, y: 452 + r() * 140, r: 0.8 + r() * 1.8, w: r() < 0.45 }))
})()

function Arrow({ x1, y1, x2, y2 }) {
  const an = Math.atan2(y2 - y1, x2 - x1)
  const h = (t) => `${(x2 - 11 * Math.cos(an + t)).toFixed(1)} ${(y2 - 11 * Math.sin(an + t)).toFixed(1)}`
  const d = `M${x1} ${y1}L${x2} ${y2}M${h(0.6)}L${x2} ${y2}L${h(-0.6)}`
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#1E4A5A" strokeOpacity=".35" strokeWidth="7.5" />
      <path d={d} stroke="#fff" strokeWidth="3.6" />
    </g>
  )
}

export function DrinkScene() {
  const g = useId().replace(/:/g, '')
  const top = 432
  const outer = `M200 ${top}H500L496 560H486L480 678Q479 690 467 690H233Q221 690 220 678L214 560H204Z`
  const inner = `M211 ${top}H489L485 554H475L469 678H231L225 554H215Z`
  const liner = `M250 ${top - 4}H486L478 598H388V674H348V598H260Z`
  const soil = `M257 ${top + 8}H479L472 590H382V666H354V590H266Z`
  return (
    <svg viewBox="150 316 400 440" className="h-full w-full" role="img" aria-label="Saksının kesiti: yandaki kanaldan dökülen su hazneye iner, oradan köklere yükselir" preserveAspectRatio="xMidYMid slice">
      <style>{CSS}</style>
      <defs>
        <filter id={`${g}soft`} x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="9" /></filter>
        <clipPath id={`${g}in`}><path d={inner} /></clipPath>
        <clipPath id={`${g}soil`}><path d={soil} /></clipPath>
      </defs>
      <Backdrop g={g} />

      {/* Dış saksı: kesit yüzü ve gölgeli iç duvar */}
      <path d={outer} fill={C.clay} />
      <path d={`M480 560H496L500 ${top}H489L485 554H475L469 678L480 678Z`} fill={C.clayDark} opacity=".6" />
      <path d={inner} fill={C.clayDeep} />
      <g clipPath={`url(#${g}in)`}>
        <rect x="200" y="602" width="300" height="90" fill={C.water} />
        <rect x="200" y="650" width="300" height="42" fill={C.waterDeep} opacity=".35" />
        <g className="sp-wave">
          <path d="M140 604q15-6 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0V614H140Z" fill={C.waterLight} />
        </g>
        {[[236, 640, 3], [452, 632, 2.6], [300, 672, 2.2], [430, 676, 2.4], [250, 668, 1.8]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" fillOpacity=".55" />)}
        {/* Kanaldan aşağı inen su */}
        <path d={`M231 ${top}V604`} stroke={C.water} strokeWidth="7" opacity=".6" />
        <path className="sp-flow" d={`M231 ${top}V604`} stroke="#fff" strokeWidth="3" />
      </g>
      <path d="M204 560H496" stroke={C.clayDeep} strokeWidth="3" opacity=".5" />

      {/* İç saksı (krem), toprak, kökler */}
      <path d={liner} fill={C.cream} />
      <path d={`M486 ${top - 4}L478 598H464L472 ${top - 4}Z`} fill={C.creamDark} />
      <path d={soil} fill={C.soil} />
      <g clipPath={`url(#${g}soil)`}>
        <rect x="250" y="550" width="240" height="130" fill={C.soilDark} opacity=".5" />
        {GRAIN.map((p, i) => <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={p.r.toFixed(1)} fill={p.w ? '#E9DFCF' : '#2E1E14'} opacity={p.w ? 0.75 : 0.5} />)}
        {FINE.map((d, i) => <path key={`f${i}`} d={d} stroke={C.root} strokeWidth="1.1" fill="none" strokeLinecap="round" opacity=".6" />)}
        {ROOTS.map((d, i) => <path key={i} d={d} stroke={C.root} strokeWidth={i < 2 ? 3.6 : 2.3} fill="none" strokeLinecap="round" opacity=".95" />)}
      </g>
      {[[282, 604], [312, 604], [418, 604], [448, 604], [342, 630], [388, 630], [342, 656], [388, 656]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="8" height="5" rx="2" fill={C.waterDeep} />
      ))}
      {PEBBLES.slice(0, 40).map((p, i) => (
        <ellipse key={i} cx={(368 + p.x * 104).toFixed(1)} cy={(top + 12 + Math.abs(p.y) * 6).toFixed(1)} rx={(7 * p.s).toFixed(1)} ry={(4.8 * p.s).toFixed(1)} fill={p.c} />
      ))}

      <g transform="translate(18 0)"><Plant base={top + 8} /></g>

      {/* Sulama kabı: kanala su döküyor */}
      <g transform="translate(-8 30)">
        <g transform="rotate(24 128 268)">
          <path d="M96 214C96 190 160 190 160 214" stroke={C.brass} strokeWidth="7" fill="none" strokeLinecap="round" />
          <rect x="62" y="214" width="132" height="104" rx="16" fill={C.can} />
          <rect x="62" y="214" width="34" height="104" rx="14" fill={C.canLight} />
          <rect x="62" y="236" width="132" height="6" fill={C.brass} opacity=".85" />
        </g>
        <path d="M182 330L238 340L240 348L178 346Z" fill={C.can} />
        <path d="M236 338L246 336L248 350L238 350Z" fill={C.brass} />
      </g>
      <path d={`M238 374C244 392 236 410 231 ${top + 2}`} stroke={C.water} strokeWidth="7" fill="none" strokeLinecap="round" opacity=".6" />
      <path className="sp-flow" d={`M238 374C244 392 236 410 231 ${top + 2}`} stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* Suyun köklere yükselişi */}
      <Arrow x1={368} y1={684} x2={368} y2={618} />
      <Arrow x1={296} y1={662} x2={300} y2={612} />
      <Arrow x1={442} y1={662} x2={438} y2={612} />
      {[[368, 640, -150, 0], [362, 650, -130, 1.2], [300, 612, -100, 0.5], [438, 612, -110, 1.7]].map(([x, y, up, d], i) => (
        <path key={i} className="sp-rise" d={`M${x} ${y - 7}C${x + 4} ${y - 2} ${x + 4} ${y + 3} ${x} ${y + 3}C${x - 4} ${y + 3} ${x - 4} ${y - 2} ${x} ${y - 7}Z`} fill={C.waterLight} stroke="#fff" strokeWidth="1" style={{ '--up': `${up}px`, animationDelay: `${d}s` }} />
      ))}
    </svg>
  )
}
