import { useSvgId, shade, PotDefs, PotBody, Leaves } from './artKit.jsx'

// Stand seçeneğinin çizimi. stand: ahşap rengi (yoksa saksı yerde durur), pot: saksı rengi.
// Üç ayaklı ahşap stand: saksıyı alttan saran halka, dışa açılan üç bacak (ikisi önde, biri arkada).
const RX = 19, RY = 3.6, H = 30
const RING_Y = 46, RING_RX = 19.6, RING_RY = 3.8

const leg = (x1, y1, x2, y2, w1, w2) =>
  `M${x1 - w1 / 2} ${y1}L${x1 + w1 / 2} ${y1}L${x2 + w2 / 2} ${y2}Q${x2} ${y2 + 0.9} ${x2 - w2 / 2} ${y2}Z`

function Leg({ id, x1, y1, x2, y2, w1 = 3.6, w2 = 2.5, back }) {
  return (
    <g>
      <path d={leg(x1, y1, x2, y2, w1, w2)} fill={`url(#${id}wood${back ? 'B' : ''})`} />
      <path d={`M${x1 - w1 * 0.2} ${y1 + 1}L${x2 - w2 * 0.2} ${y2 - 1}`} stroke="#fff" strokeOpacity={back ? 0.07 : 0.22} strokeWidth=".45" />
    </g>
  )
}

export default function StandArt({ stand, pot, className = 'mx-auto h-16 w-auto' }) {
  const id = useSvgId()
  const top = stand ? 22 : 48
  // Ön bacaklar halkaya ±30° açıyla, arka bacak tam arkada bağlanır.
  const fx = RING_RX * 0.866, fy = RING_Y + RING_RY * 0.5
  return (
    <svg viewBox="0 0 80 84" className={className} aria-hidden="true">
      <defs>
        <PotDefs id={id} pot={pot} />
        {stand && (
          <>
            <linearGradient id={`${id}wood`} x1="0" x2="1">
              <stop offset="0" stopColor={shade(stand, 0.3)} />
              <stop offset=".45" stopColor={stand} />
              <stop offset="1" stopColor={shade(stand, -0.38)} />
            </linearGradient>
            <linearGradient id={`${id}woodB`} x1="0" x2="1">
              <stop offset="0" stopColor={shade(stand, -0.15)} />
              <stop offset="1" stopColor={shade(stand, -0.5)} />
            </linearGradient>
          </>
        )}
      </defs>
      <ellipse cx="40" cy="80" rx={stand ? 29 : 22} ry="3.4" fill={`url(#${id}floor)`} />
      {stand && <Leg id={id} x1={40} y1={RING_Y - RING_RY} x2={40} y2={75} w1={3.2} w2={2.3} back />}
      <g transform={`translate(0 ${top})`}>
        <Leaves id={id} y={1.2} s={0.92} />
        <PotBody id={id} pot={pot} rx={RX} ry={RY} h={H} />
      </g>
      {stand && (
        <>
          <Leg id={id} x1={40 - fx} y1={fy} x2={15.5} y2={79.5} />
          <Leg id={id} x1={40 + fx} y1={fy} x2={64.5} y2={79.5} />
          <path d={`M${40 - RING_RX} ${RING_Y}A${RING_RX} ${RING_RY} 0 0 0 ${40 + RING_RX} ${RING_Y}`} fill="none" stroke={`url(#${id}wood)`} strokeWidth="2.8" strokeLinecap="round" />
          <path d={`M${41 - RING_RX} ${RING_Y - 0.6}A${RING_RX - 1} ${RING_RY - 0.4} 0 0 0 ${39 + RING_RX} ${RING_Y - 0.6}`} fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth=".45" />
        </>
      )}
    </svg>
  )
}
