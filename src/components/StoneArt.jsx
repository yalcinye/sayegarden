import { useSvgId, shade, PotDefs, PotBody, Leaves } from './artKit.jsx'

// Saksı üstü taş seçeneğinin çizimi: hafif yukarıdan bakış, ışıklı-gölgeli tek tek çakıllar.
// stone: taş rengi (yoksa toprak görünür), pot: saksı rengi.
const RX = 22, RY = 8, TOP = 34

// Sabit (her açılışta aynı) çakıl yerleşimi; arkadakiler önce çizilir.
const PEBBLES = (() => {
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const out = []
  for (let k = 0; k < 900 && out.length < 34; k++) {
    const x = 40 + (rnd() * 2 - 1) * (RX - 2.5)
    const y = TOP + (rnd() * 2 - 1) * (RY - 1.6)
    const r = 2 + rnd() * 1.5
    if (((x - 40) / (RX - 2.6)) ** 2 + ((y - TOP) / (RY - 1.7)) ** 2 > 1) continue
    if (out.some((p) => ((p.x - x) / (p.r + r)) ** 2 + ((p.y - y) / ((p.r + r) * 0.6)) ** 2 < 0.55)) continue
    out.push({ x, y, r, rot: rnd() * 40 - 20, t: Math.floor(rnd() * 3), pores: rnd() })
  }
  return out.sort((a, b) => a.y - b.y)
})()
const SPECKS = PEBBLES.map((p, i) => [p.x + (i % 3) - 1, p.y + ((i * 7) % 3) - 1])
const TONES = [0, 0.1, -0.1]

export default function StoneArt({ stone, pot, className = 'mx-auto h-16 w-auto' }) {
  const id = useSvgId()
  const porous = stone && parseInt(stone.slice(1, 3), 16) > parseInt(stone.slice(5, 7), 16) + 40 // pomza
  return (
    <svg viewBox="0 0 80 84" className={className} aria-hidden="true">
      <defs>
        <PotDefs id={id} pot={pot} />
        <clipPath id={`${id}in`}><ellipse cx="40" cy={TOP + 0.5} rx={RX - 2} ry={RY - 0.9} /></clipPath>
        {stone && TONES.map((t, i) => (
          <radialGradient key={i} id={`${id}p${i}`} cx=".36" cy=".3" r=".75">
            <stop offset="0" stopColor={shade(stone, 0.5 + t)} />
            <stop offset=".5" stopColor={t < 0 ? shade(stone, t) : shade(stone, t * 0.5)} />
            <stop offset="1" stopColor={shade(stone, -0.42)} />
          </radialGradient>
        ))}
      </defs>
      <ellipse cx="40" cy="80" rx="22" ry="3.2" fill={`url(#${id}floor)`} />
      <g transform={`translate(0 ${TOP})`}>
        <PotBody id={id} pot={pot} rx={RX} ry={RY} h={42} />
      </g>
      <g clipPath={`url(#${id}in)`}>
        {stone
          ? PEBBLES.map((p, i) => (
            <g key={i} transform={`rotate(${p.rot} ${p.x} ${p.y})`}>
              <ellipse cx={p.x + 0.3} cy={p.y + 0.8} rx={p.r} ry={p.r * 0.62} fill="#000" opacity=".35" />
              <ellipse cx={p.x} cy={p.y} rx={p.r} ry={p.r * 0.62} fill={`url(#${id}p${p.t})`} />
              {porous && p.pores > 0.25 && (
                <g fill={shade(stone, -0.5)} opacity=".55">
                  <circle cx={p.x - p.r * 0.3} cy={p.y + p.r * 0.1} r=".28" />
                  <circle cx={p.x + p.r * 0.35} cy={p.y - p.r * 0.12} r=".22" />
                  <circle cx={p.x + p.r * 0.05} cy={p.y + p.r * 0.3} r=".2" />
                </g>
              )}
            </g>
          ))
          : SPECKS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={0.35 + (i % 3) * 0.15} fill="#6B4E3A" opacity=".55" />)}
        {/* ağzın iç kenarına düşen gölge */}
        <ellipse cx="40" cy={TOP - 1.2} rx={RX - 1.2} ry={RY - 1.2} fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="1.6" />
      </g>
      <Leaves id={id} y={TOP - 0.5} s={0.6} />
    </svg>
  )
}
