import { useSvgId } from './artKit.jsx'
import { kitchenPlant, potPhoto } from '../data/kitchen.js'

// Setin üstten görünüşü: beton hazne ve saksılar 3B modelden alınmış görüntü (set-2/3/4.webp, 430 birim),
// saksıların içinde bitkilerin gerçek fotoğrafları. Sayılar saksı merkezleridir; görüntüyle birlikte değişir.
const POTS = {
  2: { half: 118, at: [[-48.4, -21.6], [48.4, 21.6]] },
  3: { half: 132, at: [[2.1, -61.2], [51.9, 32.4], [-54, 28.7]] },
  4: { half: 142, at: [[-30.5, -68.5], [68.5, -30.5], [30.5, 68.5], [-68.5, 30.5]] },
}
const R = 40.4

// active: seçili saksı. onPick(i): saksıya dokunma. names: bitki adları saksıların üstünde görünür.
export default function KitchenSet({ plants, active = -1, onPick, names, className = '', title }) {
  const id = useSvgId(), n = plants.length, { half, at } = POTS[n]
  return (
    <svg viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`} overflow="visible" className={`overflow-visible ${className}`} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{`${title}: ${plants.map((p) => kitchenPlant(p).name).join(', ')}`}</title>}
      <defs>
        <clipPath id={`${id}c`}><circle r={R} /></clipPath>
        <radialGradient id={`${id}g`} cx=".56" cy=".58" r=".56"><stop offset=".66" stopColor="#1A1409" stopOpacity="0" /><stop offset=".9" stopColor="#1A1409" stopOpacity=".3" /><stop offset="1" stopColor="#1A1409" stopOpacity=".72" /></radialGradient>
      </defs>
      <image href={`/static/mutfak/set-${n}.webp`} x="-215" y="-215" width="430" height="430" />
      {plants.map((p, i) => {
        const photo = potPhoto(p), name = kitchenPlant(p).name, w = name.length * 4.2 + 12
        return (
          <g key={i} transform={`translate(${at[i][0]} ${at[i][1]})`} onClick={onPick && (() => onPick(i))} className={onPick ? 'cursor-pointer' : undefined}>
            <g key={p} clipPath={`url(#${id}c)`} className="animate-[pagein_0.45s_ease]">
              {photo && <image href={photo} x={-R} y={-R} width={R * 2} height={R * 2} preserveAspectRatio="xMidYMid slice" />}
              {photo && <circle r={R} fill={`url(#${id}g)`} />}
            </g>
            {onPick && <circle r="46" fill="transparent" />}
            {active === i && <circle r="44" fill="none" stroke="#1F3529" strokeWidth="3" />}
            {names && <g transform="translate(0 35)" className="font-ui"><rect x={-w / 2} y="-7" width={w} height="14" rx="7" fill={active === i ? '#1F3529' : '#FBF8F2'} /><text y="2.8" textAnchor="middle" fontSize="7.8" fontWeight="600" fill={active === i ? '#FBF8F2' : '#1F3529'}>{name}</text></g>}
          </g>
        )
      })}
    </svg>
  )
}
