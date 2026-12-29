import { kitchenPlant, bushPhoto } from '../data/kitchen.js'

// Setin yandan, çapraz görünüşü: beton hazne ve desenli saksılar 3B modelden alınmış görüntü (acili-2/3/4.webp, 430 birim),
// saksılardan yükselen bitkiler gerçek fotoğraflardan (gur-*.webp). at: saksı ağzının [merkez x, merkez y, yarıçap]'ı; görüntüyle birlikte değişir.
const POTS = {
  2: { box: [3, -10, 122], at: [[-56.9, -33, 47.4], [59.4, -2.9, 49.5]] },
  3: { box: [6, -10, 133], at: [[-58.6, 7.4, 50.3], [-15, -52.7, 46], [73.5, -6.7, 49.3]] },
  4: { box: [-2, -8, 150], at: [[-90.4, -4, 49.5], [-27.1, -58.9, 45.6], [30.7, 27.7, 51.7], [86.8, -32, 47.5]] },
}

// Bitkilerin boyu (saksı ağzının yarıçapı 50 birim). gur-*.webp kareleri bu boylara göre hazırlandı: alt kenarı ağzın 28 birim önünde.
const HEIGHT = { biberiye: 82, kekik: 70, lavanta: 82, biber: 68, domates: 62, cilek: 50, nane: 66, 'top-feslegen': 60, 'yesil-feslegen': 64, reyhan: 64 }

// active: seçili saksı. onPick(i): saksıya dokunma. names: bitki adları saksıların üstünde görünür.
export default function KitchenSet({ plants, active = -1, onPick, names, className = '', title }) {
  const n = plants.length, { box: [bx, by, half], at } = POTS[n]
  // Arkadaki saksı önce çizilir
  const order = at.map((_, i) => i).sort((a, b) => at[a][1] - at[b][1])
  return (
    <svg viewBox={`${bx - half} ${by - half} ${half * 2} ${half * 2}`} overflow="visible" className={`overflow-visible ${className}`} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{`${title}: ${plants.map((p) => kitchenPlant(p).name).join(', ')}`}</title>}
      <image href={`/static/mutfak/acili-${n}.webp`} x="-215" y="-215" width="430" height="430" />
      {order.map((i) => {
        const p = plants[i], [x, y, r] = at[i], photo = bushPhoto(p), size = Math.max(122, HEIGHT[p] * 1.2 + 30)
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${(r / 50).toFixed(3)})`} onClick={onPick && (() => onPick(i))} className={onPick ? 'cursor-pointer' : undefined}>
            {active === i && <ellipse rx="54.5" ry="29" fill="none" stroke="#1F3529" strokeWidth="3" />}
            {photo && <image key={p} href={photo} x={-size / 2} y={28 - size} width={size} height={size} className="animate-[pagein_0.45s_ease]" />}
            {onPick && <path d="M-52-60H52V60H-52Z" fill="transparent" />}
          </g>
        )
      })}
      {names && at.map(([x, y, r], i) => {
        const name = kitchenPlant(plants[i]).name, w = name.length * 4.2 + 12
        return <g key={i} transform={`translate(${x} ${y + r * 0.74})`} className="pointer-events-none font-ui"><rect x={-w / 2} y="-7" width={w} height="14" rx="7" fill={active === i ? '#1F3529' : '#FBF8F2'} /><text y="2.8" textAnchor="middle" fontSize="7.8" fontWeight="600" fill={active === i ? '#FBF8F2' : '#1F3529'}>{name}</text></g>
      })}
    </svg>
  )
}
