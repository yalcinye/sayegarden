import { useSvgId, shade, PotDefs, PotBody, Leaves } from './artKit.jsx'

// Stand seçeneğinin çizimi. stand: ahşap rengi (yoksa saksı yerde durur), pot: saksı rengi.
// Alçak ahşap stand: dört dik ayak, altta çapraz (X) birleşen iki lata; saksı lataların üstüne oturur.
// Hafif açıdan bakış: ayaklar plan üzerinde kare, 20° döndürülmüş.
const RX = 19, RY = 3.6, H = 30, TOP = 39
const STEP_Y = TOP + H * 0.64 // saksının iki katmanı arasındaki basamak
const A = 17, ROT = (20 * Math.PI) / 180, DEPTH = RY / RX, FLOOR = 76, BAR = 3

const POSTS = [[-A, A], [A, A], [A, -A], [-A, -A]].map(([x, z]) => {
  const X = x * Math.cos(ROT) - z * Math.sin(ROT)
  const Z = x * Math.sin(ROT) + z * Math.cos(ROT)
  // Ayak tam basamak hizasında biter (aynı derinlikteki basamak noktası)
  return { x: 40 + X, foot: FLOOR + Z * DEPTH, top: STEP_Y + Z * DEPTH, z: Z }
})
const [L, F, R, B] = POSTS // sol, ön, sağ, arka

function Post({ id, p, back }) {
  const w = 3.2
  return (
    <g>
      <rect x={p.x - w / 2} y={p.top} width={w} height={p.foot - p.top} rx=".5" fill={`url(#${id}wood${back ? 'B' : ''})`} />
      <rect x={p.x - w / 2} y={p.top} width={w} height=".8" rx=".4" fill="#fff" opacity={back ? 0.06 : 0.18} />
      <path d={`M${p.x - w * 0.22} ${p.top + 1.2}V${p.foot - 0.8}`} stroke="#fff" strokeOpacity={back ? 0.06 : 0.2} strokeWidth=".45" />
    </g>
  )
}

function Bar({ id, a, b, back }) {
  const y1 = a.foot - BAR, y2 = b.foot - BAR, t = 2.6
  return (
    <g>
      <path d={`M${a.x} ${y1 - t / 2}L${b.x} ${y2 - t / 2}L${b.x} ${y2 + t / 2}L${a.x} ${y1 + t / 2}Z`} fill={`url(#${id}woodV${back ? 'B' : ''})`} />
      <path d={`M${a.x} ${y1 - t / 2 + 0.3}L${b.x} ${y2 - t / 2 + 0.3}`} stroke="#fff" strokeOpacity={back ? 0.06 : 0.2} strokeWidth=".4" />
    </g>
  )
}

export default function StandArt({ stand, pot, className = 'mx-auto h-16 w-auto' }) {
  const id = useSvgId()
  const top = stand ? TOP : 46
  return (
    <svg viewBox="0 0 80 84" className={className} aria-hidden="true">
      <defs>
        <PotDefs id={id} pot={pot} />
        {stand && (
          <>
            <linearGradient id={`${id}wood`} x1="0" x2="1">
              <stop offset="0" stopColor={shade(stand, 0.3)} />
              <stop offset=".45" stopColor={stand} />
              <stop offset="1" stopColor={shade(stand, -0.4)} />
            </linearGradient>
            <linearGradient id={`${id}woodB`} x1="0" x2="1">
              <stop offset="0" stopColor={shade(stand, -0.15)} />
              <stop offset="1" stopColor={shade(stand, -0.5)} />
            </linearGradient>
            <linearGradient id={`${id}woodV`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={shade(stand, 0.22)} />
              <stop offset="1" stopColor={shade(stand, -0.35)} />
            </linearGradient>
            <linearGradient id={`${id}woodVB`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={shade(stand, -0.1)} />
              <stop offset="1" stopColor={shade(stand, -0.5)} />
            </linearGradient>
          </>
        )}
      </defs>
      <ellipse cx="40" cy={stand ? 78.5 : 80} rx={stand ? 30 : 22} ry="3.6" fill={`url(#${id}floor)`} />
      {stand && (
        <>
          <Post id={id} p={B} back />
          <Post id={id} p={R} back />
          <Bar id={id} a={F} b={B} back />
          <Bar id={id} a={L} b={R} />
        </>
      )}
      <g transform={`translate(0 ${top})`}>
        <Leaves id={id} y={1.2} s={0.92} />
        <PotBody id={id} pot={pot} rx={RX} ry={RY} h={H} />
      </g>
      {stand && (
        <>
          <Post id={id} p={L} />
          <Post id={id} p={F} />
        </>
      )}
    </svg>
  )
}
