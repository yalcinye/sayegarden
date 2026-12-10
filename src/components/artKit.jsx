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
      <radialGradient id={`${id}floor`}>
        <stop offset="0" stopColor="#2B211C" stopOpacity=".32" />
        <stop offset="1" stopColor="#2B211C" stopOpacity="0" />
      </radialGradient>
    </>
  )
}

// Saksı gövdesi (üst kenar y=0'da). rx: ağız yarıçapı, ry: ağız elipsinin derinliği, h: yükseklik.
export function PotBody({ id, pot, rx = 19, ry = 3.6, h = 32 }) {
  const l = 40 - rx, r = 40 + rx, b = h
  return (
    <>
      <path d={`M${l} 0L${l + 3.2} ${b - 3}Q${l + 3.5} ${b} ${l + 6.5} ${b}H${r - 6.5}Q${r - 3.5} ${b} ${r - 3.2} ${b - 3}L${r} 0Z`} fill={`url(#${id}pot)`} />
      {/* su haznesi çizgisi */}
      <path d={`M${l + 2.6} ${b - 8}Q40 ${b - 8 + ry * 0.55} ${r - 2.6} ${b - 8}`} fill="none" stroke="#000" strokeOpacity=".09" strokeWidth=".6" />
      <path d={`M${l + 3.2} ${b - 3}Q${l + 3.5} ${b} ${l + 6.5} ${b}H${r - 6.5}Q${r - 3.5} ${b} ${r - 3.2} ${b - 3}`} fill="none" stroke="#000" strokeOpacity=".12" strokeWidth=".5" />
      <ellipse cx="40" cy="0" rx={rx} ry={ry} fill={shade(pot, 0.1)} stroke={shade(pot, -0.28)} strokeWidth=".45" />
      <ellipse cx="40" cy={ry * 0.08} rx={rx - 2} ry={ry - 0.9} fill={`url(#${id}soil)`} />
    </>
  )
}

const LEAVES = [
  [-78, 14, 6.5, 'B'], [76, 15, 6.5, 'B'], [-56, 18, 7.5, 'B'], [54, 17, 7.5, 'A'], [-32, 21, 8.5, 'A'], [34, 20, 8, 'B'],
  [-12, 23, 8.5, 'A'], [14, 22, 8, 'A'], [0, 17, 7, 'B'],
]

// Saksıdan çıkan yapraklı bitki; (x, y) gövde dibi.
export function Leaves({ id, x = 40, y = 0, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {LEAVES.map(([a, len, w, t], i) => (
        <g key={i} transform={`rotate(${a})`}>
          <path d={`M0 0V${-len * 0.35}`} stroke="#355A34" strokeWidth=".9" />
          <path d={`M0 ${-len * 0.25}C${w * 0.75} ${-len * 0.45} ${w * 0.55} ${-len * 0.9} 0 ${-len}C${-w * 0.55} ${-len * 0.9} ${-w * 0.75} ${-len * 0.45} 0 ${-len * 0.25}Z`} fill={`url(#${id}leaf${t})`} />
          <path d={`M0 ${-len * 0.27}Q${w * 0.06} ${-len * 0.6} 0 ${-len * 0.95}`} fill="none" stroke="#B9D3A6" strokeOpacity=".5" strokeWidth=".4" />
          <path d={`M0 ${-len * 0.25}C${w * 0.75} ${-len * 0.45} ${w * 0.55} ${-len * 0.9} 0 ${-len}`} fill="none" stroke="#000" strokeOpacity=".12" strokeWidth=".35" />
        </g>
      ))}
    </g>
  )
}
