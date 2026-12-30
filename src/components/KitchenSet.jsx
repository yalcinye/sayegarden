import { useSvgId } from './artKit.jsx'
import { kitchenPlant, bushPhoto } from '../data/kitchen.js'

// Setin güneşli mutfak tezgâhında, yandan görünüşü. Tezgâh, saksılar ve bitki gölgeleri 3B sahneden alınmış görüntü (tezgah-2/3/4.webp, 430 birim),
// saksılardan yükselen bitkiler gerçek fotoğraflardan (gur-*.webp). at: saksı ağzının [merkez x, merkez y, yarıçap, öndeki yarıçap]'ı; görüntüyle birlikte değişir.
const POTS = {
  2: { box: [2, 10, 116], at: [[-55.9, -6.7, 44.4, 15.5], [58.1, 9.1, 46.1, 16.7]] },
  3: { box: [7, 5, 121], at: [[-51.1, 16.8, 43.8, 16.2], [-13, -20, 39.9, 13.4], [64, 8.1, 42.9, 15.6]] },
  4: { box: [-1, 14, 120], at: [[-70.6, 8.8, 38.6, 14.1], [-21, -21.3, 35.4, 11.8], [24.1, 26.3, 40.5, 15.5], [67.6, -6.6, 37, 12.9]] },
}
// Bitkilerin boyu. gur-*.webp kareleri bu boylara göre hazırlandı.
const HEIGHT = { biberiye: 82, kekik: 70, lavanta: 82, biber: 68, domates: 62, cilek: 50, nane: 66, 'top-feslegen': 60, 'yesil-feslegen': 64, reyhan: 64 }
export const bushSize = (id) => Math.max(122, HEIGHT[id] * 1.2 + 30)

// active: seçili saksı. onPick(i): saksıya dokunma. names: bitki adları saksıların üstünde görünür.
export default function KitchenSet({ plants, active = -1, onPick, names, className = '', title }) {
  const id = useSvgId(), n = plants.length, { box: [bx, by, half], at } = POTS[n]
  // Arkadaki saksı önce çizilir
  const order = at.map((_, i) => i).sort((a, b) => at[a][1] - at[b][1])
  return (
    <svg viewBox={`${bx - half} ${by - half} ${half * 2} ${half * 2}`} overflow="visible" className={`overflow-visible ${className}`} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{`${title}: ${plants.map((p) => kitchenPlant(p).name).join(', ')}`}</title>}
      <image href={`/static/mutfak/tezgah-${n}.webp`} x="-215" y="-215" width="430" height="430" />
      {order.map((i) => {
        const p = plants[i], [x, y, rx, ry] = at[i], k = rx / 44.3, size = bushSize(p) * k
        return (
          <g key={i} transform={`translate(${x} ${y})`} onClick={onPick && (() => onPick(i))} className={onPick ? 'cursor-pointer' : undefined}>
            {/* Saksının ön kenarı bitkinin önünde kalır */}
            <clipPath id={`${id}c${i}`}><path d={`M-90-140H90V0H${rx}A${rx} ${ry} 0 0 1 ${-rx} 0H-90Z`} /></clipPath>
            {active === i && <ellipse rx={rx * 1.15} ry={ry * 1.2} fill="none" stroke="#1F3529" strokeWidth="2.6" />}
            <g clipPath={`url(#${id}c${i})`}><image key={p} href={bushPhoto(p)} x={-size / 2} y={19.5 * k - size} width={size} height={size} className="animate-[pagein_0.45s_ease]" /></g>
            {onPick && <path d={`M${-rx * 1.1}-55H${rx * 1.1}V60H${-rx * 1.1}Z`} fill="transparent" />}
          </g>
        )
      })}
      {names && at.map(([x, y, , ry], i) => {
        const name = kitchenPlant(plants[i]).name, w = name.length * 4 + 12
        return <g key={i} transform={`translate(${x} ${y + ry + 14})`} className="pointer-events-none font-ui"><rect x={-w / 2} y="-7" width={w} height="14" rx="7" fill={active === i ? '#1F3529' : '#FBF8F2'} /><text y="2.7" textAnchor="middle" fontSize="7.4" fontWeight="600" fill={active === i ? '#FBF8F2' : '#1F3529'}>{name}</text></g>
      })}
    </svg>
  )
}
