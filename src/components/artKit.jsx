import { useId } from 'react'

// Stand ve taş çizimlerinin ortak parçaları: ışık-gölgeli saksı ve yapraklar.
export const useSvgId = () => useId().replace(/[^a-zA-Z0-9]/g, '')

// Rengi açar (p > 0) ya da koyulaştırır (p < 0).
export function shade(hex, p) {
  const n = parseInt((hex || '#cccccc').slice(1), 16)
  const t = p < 0 ? 0 : 255
  const a = Math.abs(p)
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round((t - v) * a + v))
  return `rgb(${c.join(',')})`
}

export function PotDefs({ id, pot }) {
  return (
    <>
      <linearGradient id={`${id}pot`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor={shade(pot, -0.22)} />
        <stop offset=".24" stopColor={shade(pot, 0.16)} />
        <stop offset=".5" stopColor={pot} />
        <stop offset="1" stopColor={shade(pot, -0.32)} />
      </linearGradient>
      <radialGradient id={`${id}soil`} cx=".5" cy=".35" r=".7">
        <stop offset="0" stopColor="#4A3426" />
        <stop offset="1" stopColor="#21160F" />
      </radialGradient>
      <linearGradient id={`${id}leafA`} x1="0" x2="0" y1="1" y2="0">
        <stop offset="0" stopColor="#2C4A2C" />
        <stop offset="1" stopColor="#6F9C62" />
      </linearGradient>
      <linearGradient id={`${id}leafB`} x1="0" x2="0" y1="1" y2="0">
        <stop offset="0" stopColor="#223B24" />
        <stop offset="1" stopColor="#4D7A4A" />
      </linearGradient>
      <LeafDefs id={id} />
      <radialGradient id={`${id}floor`}>
        <stop offset="0" stopColor="#2B211C" stopOpacity=".32" />
        <stop offset="1" stopColor="#2B211C" stopOpacity="0" />
      </radialGradient>
    </>
  )
}

// Saye saksısı: düz silindir gövde, alt üçte birde basamak (su haznesi), içte bej iç saksı
// ve arka solda su doldurma çentiği. Üst kenar y=0'da. rx: ağız yarıçapı, ry: elips derinliği, h: yükseklik.
export const LINER = '#CDB497'
export const soil = (rx, ry) => ({ cy: ry * 0.3, rx: rx - 3.6, ry: ry - 1.6 })

export function PotBody({ id, pot, rx = 19, ry = 3.6, h = 32 }) {
  const l = 40 - rx, r = 40 + rx, step = h * 0.64, k = 1.3
  const so = soil(rx, ry)
  return (
    <>
      {/* alt bölüm (hazne), biraz içeride */}
      <path d={`M${l + k} ${step - 1}V${h - 1.8}A${rx - k} ${ry} 0 0 0 ${r - k} ${h - 1.8}V${step - 1}Z`} fill={`url(#${id}pot)`} />
      <path d={`M${l + k} ${h - 6}V${h - 1.8}A${rx - k} ${ry} 0 0 0 ${r - k} ${h - 1.8}V${h - 6}A${rx - k} ${ry} 0 0 1 ${l + k} ${h - 6}Z`} fill="#000" opacity=".1" />
      {/* üst bölüm */}
      <path d={`M${l} 0L${l + 0.25} ${step}A${rx - 0.25} ${ry} 0 0 0 ${r - 0.25} ${step}L${r} 0Z`} fill={`url(#${id}pot)`} />
      <path d={`M${l + 0.25} ${step + 0.55}A${rx - 0.25} ${ry} 0 0 0 ${r - 0.25} ${step + 0.55}`} fill="none" stroke="#000" strokeOpacity=".22" strokeWidth=".9" />
      <path d={`M${l + 0.25} ${step - 0.2}A${rx - 0.25} ${ry} 0 0 0 ${r - 0.25} ${step - 0.2}`} fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth=".4" />
      {/* ağız: dış kenar, koyu iç duvar, bej iç saksı, toprak */}
      <ellipse cx="40" cy="0" rx={rx} ry={ry} fill={shade(pot, 0.12)} />
      <ellipse cx="40" cy={ry * 0.06} rx={rx - 0.8} ry={ry - 0.35} fill={shade(pot, -0.42)} />
      <ellipse cx="40" cy={ry * 0.24} rx={rx - 1.7} ry={ry - 0.75} fill={LINER} stroke={shade(LINER, -0.25)} strokeWidth=".3" />
      <ellipse cx={40 - rx * 0.5} cy={-ry * 0.5} rx={rx * 0.17} ry={ry * 0.22} fill={shade(pot, -0.42)} />
      <ellipse cx="40" cy={so.cy - ry * 0.04} rx={so.rx + 0.7} ry={so.ry + 0.4} fill={shade(LINER, -0.2)} />
      <ellipse cx="40" cy={so.cy} rx={so.rx} ry={so.ry} fill={`url(#${id}soil)`} />
    </>
  )
}

// Deve tabanı (Monstera) yaprağı, yerel koordinatta: sap (0,0)'dan yukarı, yaprak ayası sapın ucunda.
// Kenardan orta damara uzanan yırtıklar ve damar yanındaki delikler maskeyle oyulur.
const BLADE = 'M0 0C-4 3-12 0-12-9C-12-17-5-21.5 1-22C6-21.5 12.5-17 12-9C11.5 0 4 3 0 0Z'
const SLITS = [[-11.8, -4, -3.4, -5.5], [-12.2, -10.5, -3.2, -11.2], [-10.4, -16.5, -2.8, -16.2], [11.6, -3.6, 3.4, -5.2], [12.3, -10.2, 3.3, -11], [10.6, -16.4, 3, -16]]
const HOLES = [[-2.6, -8.2, 1, 0.6], [2.8, -13.6, 0.9, 0.55], [-2.4, -19.4, 0.7, 0.45]]

// [açı, ölçek, sap uzunluğu, ton, ayanın sapa göre eğimi]
const LEAVES = [
  [-58, 0.6, 15, 'B', -18], [56, 0.58, 14, 'B', 20], [-26, 0.78, 17, 'A', -10], [28, 0.72, 16, 'A', 12], [-4, 0.62, 21, 'B', 4],
]

export function LeafDefs({ id }) {
  return (
    <mask id={`${id}slit`} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="-16" y="-26" width="32" height="32">
      <rect x="-16" y="-26" width="32" height="32" fill="#fff" />
      {SLITS.map(([x1, y1, x2, y2], i) => <path key={i} d={`M${x1 * 1.15} ${y1 + (x1 < 0 ? -0.4 : -0.3)}L${x2} ${y2}`} stroke="#000" strokeWidth="1.25" strokeLinecap="round" />)}
      {HOLES.map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(-20 ${x} ${y})`} fill="#000" />)}
    </mask>
  )
}

// Saksıdan çıkan deve tabanı; (x, y) gövde dibi, s ölçek, lift: sapları uzatır (taş görünsün diye).
export function Leaves({ id, x = 40, y = 0, s = 1, lift = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {LEAVES.map(([a, k, stem, t, tilt], i) => {
        const L = stem + lift
        return (
          <g key={i} transform={`rotate(${a})`}>
            <path d={`M0 0Q${tilt * 0.08} ${-L * 0.6} 0 ${-L}`} fill="none" stroke="#3E6A3A" strokeWidth={1.1} strokeLinecap="round" />
            <g transform={`translate(0 ${-L}) rotate(${tilt}) scale(${k})`}>
              <path d={BLADE} fill={`url(#${id}leaf${t})`} mask={`url(#${id}slit)`} />
              <path d="M0 0Q0.6-11 1-21" fill="none" stroke="#C9DDB5" strokeOpacity=".55" strokeWidth=".55" />
              {SLITS.map(([x1, y1, x2, y2], j) => <path key={j} d={`M${x2 * 0.6} ${y2 + 0.9}L${x2 * 0.15} ${y2 + 2.4}`} stroke="#C9DDB5" strokeOpacity=".25" strokeWidth=".35" />)}
            </g>
          </g>
        )
      })}
    </g>
  )
}
