import { useSvgId, shade } from './artKit.jsx'

// Aksesuar çizimleri: toprak ve taş paketleri, besin şişesi, yaprak bakım seti. Gerçek fotoğraflar gelene kadar kullanılır.
const LEAF = 'M0-2C-3-8-16-12-16-22C-16-29-11-32-7-32C-3-32 0-30 0-26C0-30 3-32 7-32C11-32 16-29 16-22C16-12 3-8 0-2Z'
const Mark = ({ x, y, s, fill }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0C-9 18-12 40 3 60" stroke={fill} strokeWidth="3" fill="none" strokeLinecap="round" />
    {[18, 108, 198, 288].map((a) => <path key={a} d={LEAF} transform={`rotate(${a})`} fill={fill} />)}
  </g>
)
const serif = "'Cormorant Garamond', Georgia, serif"
const sans = "'DM Sans', system-ui, sans-serif"

// Paketin penceresinden görünen taşlar: her açılışta aynı yerleşim
const STONES = (() => {
  let seed = 11
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const out = []
  for (let k = 0; k < 2600 && out.length < 95; k++) {
    const x = 100 + (rnd() * 2 - 1) * 48, y = 172 + (rnd() * 2 - 1) * 36, r = 4.6 + rnd() * 3
    if (out.some((p) => Math.hypot(p.x - x, p.y - y) < (p.r + r) * 0.72)) continue
    out.push({ x, y, r, k: 0.7 + rnd() * 0.25, rot: rnd() * 180, t: (rnd() - 0.5) * 0.24, p: rnd() })
  }
  return out.sort((a, b) => a.y - b.y)
})()
const CRUMBS = STONES.filter((_, i) => i % 3 === 0)

const BAG = 'M44 34Q100 29 156 34L160 62Q168 140 161 222Q160 232 150 233Q100 238 50 233Q40 232 39 222Q32 140 40 62Z'

function Bag({ id, kind, hex, label }) {
  const dark = kind === 'toprak'
  const body = dark ? '#294436' : '#EFE7D8'
  const ink = dark ? '#F4EDDF' : '#1F3529'
  const porous = !dark && parseInt(hex.slice(1, 3), 16) > parseInt(hex.slice(5, 7), 16) + 40 // pomza
  return (
    <>
      <defs>
        <linearGradient id={`${id}b`}>
          <stop offset="0" stopColor={shade(body, -0.26)} /><stop offset=".17" stopColor={shade(body, 0.1)} /><stop offset=".55" stopColor={body} /><stop offset=".86" stopColor={shade(body, -0.1)} /><stop offset="1" stopColor={shade(body, -0.32)} />
        </linearGradient>
        <clipPath id={`${id}w`}><rect x="60" y="143" width="80" height="60" rx="30" /></clipPath>
        <clipPath id={`${id}c`}><path d={BAG} /></clipPath>
        <radialGradient id={`${id}v`} cx=".5" cy=".45" r=".62"><stop offset=".62" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".42" /></radialGradient>
      </defs>
      <path d={BAG} fill={`url(#${id}b)`} />
      <g clipPath={`url(#${id}c)`}>
        {/* ağız dikişi, kırışıklar ve taban katı */}
        <path d="M38 26H162V56Q100 51 38 56Z" fill="#000" opacity=".07" />
        <path d="M40 57Q100 52 160 57" stroke={dark ? '#fff' : '#000'} strokeOpacity=".22" strokeWidth="1.1" strokeDasharray="3 3" fill="none" />
        <path d="M50 64C46 92 49 112 45 138M151 66C156 96 151 122 156 148M62 62C64 72 61 80 63 88M138 62C135 72 139 80 136 90" stroke="#000" strokeOpacity=".12" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M54 70C52 100 53 150 51 206" stroke="#fff" strokeOpacity={dark ? 0.12 : 0.6} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M36 216Q100 226 164 216V240H36Z" fill="#000" opacity=".09" />
      </g>
      <Mark x={100} y={73} s={0.27} fill={ink} />
      <text x="100" y="106" textAnchor="middle" fontFamily={serif} fontWeight="700" fontSize="13" letterSpacing="1.8" fill={ink}>SAYE PLANT</text>
      <text x="100" y="121" textAnchor="middle" fontFamily={sans} fontWeight="500" fontSize="8" letterSpacing=".7" fill={ink} opacity=".8">{dark ? 'Özel toprak karışımı' : 'Dekoratif saksı taşı'}</text>
      {/* pencere: içindeki taş ya da toprak */}
      <g clipPath={`url(#${id}w)`}>
        <rect x="60" y="143" width="80" height="60" fill={dark ? '#3A281C' : shade(hex, -0.6)} />
        {dark ? (
          <>
            {STONES.map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx={p.r * 0.8} ry={p.r * 0.55} transform={`rotate(${p.rot} ${p.x} ${p.y})`} fill={shade('#452F22', p.t * 0.55)} />)}
            {/* ince lifler */}
            {STONES.filter((_, i) => i % 4 === 1).map((p, i) => <path key={i} d={`M${p.x} ${p.y}q${4 - p.p * 8} ${-2 + p.p * 3} ${6 - p.t * 20} ${p.p * 4 - 1}`} stroke="#8A6A4C" strokeOpacity=".7" strokeWidth=".8" fill="none" strokeLinecap="round" />)}
            {CRUMBS.map((p, i) => <ellipse key={i} cx={p.x + 3} cy={p.y - 2} rx={1 + p.p * 0.8} ry={0.8 + p.p * 0.6} fill={i % 3 ? '#2A1C13' : '#8A6A50'} />)}
          </>
        ) : STONES.map((p, i) => (
          <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
            <ellipse rx={p.r} ry={p.r * p.k} fill={shade(hex, p.t - 0.14)} />
            <g transform={`rotate(${-p.rot})`}><ellipse cx={-p.r * 0.2} cy={-p.r * 0.26} rx={p.r * 0.62} ry={p.r * 0.46} fill={shade(hex, 0.3 + p.t)} opacity=".6" /></g>
            {porous && <g fill={shade(hex, -0.5)} opacity=".6"><circle cx={p.r * 0.3} cy={-p.r * 0.1} r=".9" /><circle cx={-p.r * 0.35} cy={p.r * 0.2} r=".7" /><circle cx={p.r * 0.05} cy={p.r * 0.4} r=".6" /></g>}
          </g>
        ))}
        <rect x="60" y="143" width="80" height="60" rx="30" fill={`url(#${id}v)`} />
        <path d="M70 160Q80 148 98 147" stroke="#fff" strokeOpacity=".4" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      <rect x="60" y="143" width="80" height="60" rx="30" fill="none" stroke={ink} strokeOpacity=".35" />
      <text x="100" y="221" textAnchor="middle" fontFamily={sans} fontWeight="700" fontSize="11" fill={ink}>{label}</text>
    </>
  )
}

function Bottle({ id }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}g`}><stop offset="0" stopColor="#1B3024" /><stop offset=".2" stopColor="#53705F" /><stop offset=".5" stopColor="#2F4D3D" /><stop offset="1" stopColor="#14251C" /></linearGradient>
        <linearGradient id={`${id}k`}><stop offset="0" stopColor="#A98A5B" /><stop offset=".3" stopColor="#DCC39A" /><stop offset="1" stopColor="#8C6F43" /></linearGradient>
      </defs>
      <rect x="84" y="50" width="32" height="27" rx="4" fill={`url(#${id}k)`} />
      {[89, 94, 99, 104, 109].map((x) => <path key={x} d={`M${x} 54V73`} stroke="#6E5532" strokeOpacity=".4" strokeWidth="1.2" />)}
      <path d="M88 77H112V86C112 94 136 96 136 114V222Q136 232 126 232H74Q64 232 64 222V114C64 96 88 94 88 86Z" fill={`url(#${id}g)`} />
      <path d="M73 116V220" stroke="#fff" strokeOpacity=".22" strokeWidth="4" strokeLinecap="round" />
      <path d="M64 126H136V208H64Z" fill="#F4EDDF" />
      <path d="M120 126H136V208H120Z" fill="#000" opacity=".06" />
      <Mark x={100} y={142} s={0.24} fill="#1F3529" />
      <text x="100" y="174" textAnchor="middle" fontFamily={serif} fontWeight="700" fontSize="10" letterSpacing=".8" fill="#1F3529">SAYE PLANT</text>
      <text x="100" y="188" textAnchor="middle" fontFamily={sans} fontWeight="500" fontSize="8" fill="#1F3529" opacity=".8">Bitki besini</text>
    </>
  )
}

function Kit({ id }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}g`}><stop offset="0" stopColor="#8A5B33" /><stop offset=".28" stopColor="#D69B62" /><stop offset=".6" stopColor="#B0763F" /><stop offset="1" stopColor="#734622" /></linearGradient>
        <linearGradient id={`${id}t`}><stop offset="0" stopColor="#A87B4C" /><stop offset=".4" stopColor="#D8B183" /><stop offset="1" stopColor="#8E6336" /></linearGradient>
      </defs>
      {/* kontrol kartı */}
      <g transform="rotate(7 146 140)">
        <rect x="114" y="82" width="62" height="92" rx="5" fill="#FBF8F2" stroke="#1F3529" strokeOpacity=".14" />
        <Mark x={145} y={100} s={0.2} fill="#1F3529" />
        {[126, 138, 150, 162].map((y) => (
          <g key={y}>
            <rect x="123" y={y - 4} width="7" height="7" rx="2" fill="none" stroke="#1F3529" strokeOpacity=".5" />
            <path d={`M135 ${y}H166`} stroke="#1F3529" strokeOpacity=".25" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ))}
      </g>
      {/* püskürtme şişesi */}
      <path d="M60 72H96L104 80V86H86V92H62V84H56Z" fill="#1F3529" />
      <path d="M66 84C62 96 60 100 52 106" stroke="#1F3529" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M62 92H86V104C86 112 102 116 102 132V222Q102 232 92 232H56Q46 232 46 222V132C46 116 62 112 62 104Z" fill={`url(#${id}g)`} />
      <path d="M54 136V220" stroke="#fff" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" />
      <rect x="57" y="150" width="34" height="48" rx="3" fill="#F4EDDF" />
      <Mark x={74} y={166} s={0.25} fill="#1F3529" />
      {/* fırça */}
      <g transform="rotate(-9 124 190)">
        <rect x="119" y="122" width="11" height="66" rx="5.5" fill={`url(#${id}t)`} />
        <rect x="116" y="184" width="17" height="11" rx="2" fill="#B08D57" />
        <path d="M116 195H133L136 222Q124 229 113 222Z" fill="#EADFC9" />
        <path d="M119 198L117 221M124.5 198V224M130 198L132 221" stroke="#B9A685" strokeWidth="1" />
      </g>
      {/* katlı bez */}
      <path d="M106 208Q138 200 172 207Q177 209 176 214L174 227Q173 232 168 232H110Q104 232 104 226Z" fill="#B8C7B1" />
      <path d="M105 220Q140 212 175 220" stroke="#8FA388" strokeWidth="1.6" fill="none" />
      <path d="M110 214Q140 206 170 212" stroke="#fff" strokeOpacity=".5" strokeWidth="1.4" fill="none" />
    </>
  )
}

// Toprak paketinin boyu (5, 10, 20 litre) çizimde de büyür.
const SCALE = { 5: 0.74, 10: 0.87, 20: 1 }
export default function AccessoryArt({ item, option, className = '' }) {
  const id = useSvgId()
  const o = option || item.options[0]
  const s = item.art === 'toprak' ? SCALE[o.liters] || 1 : item.art === 'tas' ? 0.9 : 1
  return (
    <svg viewBox="0 0 200 250" className={className} role="img" aria-label={`${item.name}${o.liters ? `, ${o.label}` : ''}`}>
      <defs><radialGradient id={`${id}f`}><stop offset="0" stopColor="#2B211C" stopOpacity=".34" /><stop offset="1" stopColor="#2B211C" stopOpacity="0" /></radialGradient></defs>
      <g style={{ transform: `translate(${100 - 100 * s}px, ${234 - 234 * s}px) scale(${s})`, transition: 'transform .45s cubic-bezier(.3,1.3,.5,1)' }}>
        <ellipse cx="104" cy="232" rx="84" ry="9" fill={`url(#${id}f)`} />
        {item.art === 'besin' ? <Bottle id={id} /> : item.art === 'set' ? <Kit id={id} /> : <Bag id={id} kind={item.art} hex={item.hex} label={o.label} />}
      </g>
    </svg>
  )
}
