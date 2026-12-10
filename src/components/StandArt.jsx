import { useSvgId, shade, PotDefs, PotBody, Leaves } from './artKit.jsx'

// Stand seçeneğinin çizimi. stand: ahşap rengi (yoksa saksı yerde durur), pot: saksı rengi.
// Dört açık bacaklı, halkalı ahşap stand; ahşap damarı, ışık ve yer gölgesiyle.
const leg = (x1, y1, x2, y2, w1, w2) =>
  `M${x1 - w1 / 2} ${y1}L${x1 + w1 / 2} ${y1}L${x2 + w2 / 2} ${y2}Q${x2} ${y2 + 0.8} ${x2 - w2 / 2} ${y2}Z`

function Leg({ id, x1, y1, x2, y2, w1 = 3.4, w2 = 2.4, back }) {
  return (
    <g opacity={back ? 0.85 : 1}>
      <path d={leg(x1, y1, x2, y2, w1, w2)} fill={`url(#${id}wood${back ? 'B' : ''})`} />
      <path d={`M${x1 - w1 * 0.18} ${y1 + 1}L${x2 - w2 * 0.18} ${y2 - 1}`} stroke="#fff" strokeOpacity={back ? 0.08 : 0.22} strokeWidth=".45" />
    </g>
  )
}

export default function StandArt({ stand, pot, className = 'mx-auto h-16 w-auto' }) {
  const id = useSvgId()
  const top = stand ? 22 : 48
  return (
    <svg viewBox="0 0 80 84" className={className} aria-hidden="true">
      <defs>
        <PotDefs id={id} pot={pot} />
        {stand && (
          <>
            <linearGradient id={`${id}wood`} x1="0" x2="1">
              <stop offset="0" stopColor={shade(stand, 0.28)} />
              <stop offset=".45" stopColor={stand} />
              <stop offset="1" stopColor={shade(stand, -0.38)} />
            </linearGradient>
            <linearGradient id={`${id}woodB`} x1="0" x2="1">
              <stop offset="0" stopColor={shade(stand, -0.1)} />
              <stop offset="1" stopColor={shade(stand, -0.45)} />
            </linearGradient>
          </>
        )}
      </defs>
      <ellipse cx="40" cy="80" rx={stand ? 28 : 21} ry="3.2" fill={`url(#${id}floor)`} />
      {stand && (
        <>
          <Leg id={id} x1={33} y1={46} x2={29.5} y2={77} w1={2.8} w2={2} back />
          <Leg id={id} x1={47} y1={46} x2={50.5} y2={77} w1={2.8} w2={2} back />
          <ellipse cx="40" cy="46.2" rx="17" ry="3.3" fill="none" stroke={shade(stand, -0.3)} strokeWidth="2.4" />
        </>
      )}
      <g transform={`translate(0 ${top})`}>
        <Leaves id={id} y={0.5} s={0.92} />
        <PotBody id={id} pot={pot} h={30} />
      </g>
      {stand && (
        <>
          <Leg id={id} x1={25} y1={46.5} x2={18.5} y2={79.5} />
          <Leg id={id} x1={55} y1={46.5} x2={61.5} y2={79.5} />
          <path d="M23 46.2A17 3.3 0 0 0 57 46.2" fill="none" stroke={`url(#${id}wood)`} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M24 46.6A16 2.6 0 0 0 56 46.6" fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth=".4" />
        </>
      )}
    </svg>
  )
}
