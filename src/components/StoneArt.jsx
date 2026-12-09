// Saksı üstü taş seçeneğinin küçük çizimi. stone: taş rengi (yoksa toprak görünür), pot: saksı rengi.
const PEBBLES = [
  [24, 23, 3.2], [30, 21.5, 2.8], [36, 23.5, 3.4], [43, 21.8, 3], [49, 23.2, 3.3], [55, 21.6, 2.7],
  [27, 25.6, 2.6], [33, 26, 3], [40, 25.4, 2.8], [46, 26.2, 3.1], [52, 25.6, 2.6], [58, 24, 2.3], [21, 24.6, 2.2],
]

export default function StoneArt({ stone, pot, className = 'mx-auto h-16 w-auto' }) {
  return (
    <svg viewBox="0 0 80 84" className={className} aria-hidden="true">
      <ellipse cx="40" cy="79" rx="27" ry="2.5" fill="#41342D" opacity=".12" />
      <path d="M40 30C29 22 29 9 40 2 51 9 51 22 40 30ZM38 31C25 30 18 22 18 12 30 12 37 20 38 31ZM42 31C55 30 62 22 62 12 50 12 43 20 42 31Z" fill="#456645" />
      <path d="M18 24H62L58 72Q57.6 76 53.6 76H26.4Q22.4 76 22 72Z" fill={pot} stroke="#41342D" strokeOpacity=".15" />
      <ellipse cx="40" cy="24" rx="22" ry="4.5" fill={pot} stroke="#41342D" strokeOpacity=".15" />
      <ellipse cx="40" cy="24.4" rx="19.5" ry="3.4" fill="#4A3224" />
      {stone && PEBBLES.map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.68} fill={stone} stroke="#000" strokeOpacity=".18" strokeWidth=".5" />
      ))}
    </svg>
  )
}
