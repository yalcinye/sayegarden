import { useId } from 'react'

// Ana sayfadaki "Sulamayı saksıya bırakın" adımlarının çizimleri.
// Saksı şekli: düz silindir, üst kısım biraz geniş, ortada yatay basamak, alt kısım hafif daralan.
// PourScene: cam sürahiyle hazne ağzına su dökülüyor. CutawayScene: saksının kesiti.

function rng(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}
const f1 = (n) => n.toFixed(1)

// Deve tabanı yaprağı: sap ucu (0,0), yaprak -y yönünde uzanır.
const LEAF = 'M0 0C-26-8-112-36-120-106C-127-168-72-214 0-208C72-214 127-168 120-106C112-36 26-8 0 0Z'
const SLITS = [0, 1, 2].flatMap((i) => [-1, 1].map((s) => `M${s * 48} ${-62 - i * 44}L${s * 150} ${-84 - i * 50}`)).join('')
const VEINS = [0, 1, 2, 3, 4].flatMap((i) => [-1, 1].map((s) => `M${s * 4} ${-24 - i * 40}Q${s * 60} ${-36 - i * 42} ${s * 112} ${-50 - i * 38}`)).join('')

// [taban x, taban y, açı, ölçek, arkada mı]
const LEAVES = [
  [252, 300, -58, 0.78, 1], [452, 292, 56, 0.8, 1], [350, 210, 4, 0.72, 1],
  [300, 236, -24, 0.95, 0], [404, 226, 26, 0.92, 0], [214, 372, -80, 0.68, 0], [494, 366, 78, 0.7, 0],
]

function Plant({ g, at, s = 0.8 }) {
  const bx = 350, by = 450
  return (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${s}) translate(-350 -450)`}>
      {LEAVES.map(([x, y, r], i) => (
        <path key={`s${i}`} d={`M${bx + (i - 3) * 4} ${by}C${bx + (i - 3) * 6} ${f1(by - 80)} ${f1((x + bx) / 2)} ${f1(y + 40)} ${x} ${y}`} stroke="#5D7F37" strokeWidth="6" fill="none" strokeLinecap="round" />
      ))}
      {LEAVES.map(([x, y, r, s, back], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          <path d={LEAF} fill={`url(#${g}leaf)`} mask={`url(#${g}slits)`} />
          <g mask={`url(#${g}slits)`} clipPath={`url(#${g}leafclip)`}>
            <path d={VEINS} stroke="#9CC47A" strokeOpacity=".35" strokeWidth="2" fill="none" />
            <path d="M-110-150C-90-190-40-205 0-206" stroke="#fff" strokeOpacity=".18" strokeWidth="10" fill="none" strokeLinecap="round" />
            {back ? <path d={LEAF} fill="#0E2410" opacity=".28" /> : null}
          </g>
          <path d="M0 0Q5-100 0-204" stroke="#A9CB86" strokeOpacity=".8" strokeWidth="3" fill="none" />
        </g>
      ))}
    </g>
  )
}

function Defs({ g }) {
  return (
    <>
      <linearGradient id={`${g}wall`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F6F1E9" /><stop offset="1" stopColor="#E7DED0" /></linearGradient>
      <linearGradient id={`${g}floor`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D9C8AE" /><stop offset="1" stopColor="#C4AF91" /></linearGradient>
      <radialGradient id={`${g}light`} cx=".15" cy=".1" r=".8"><stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      <linearGradient id={`${g}leaf`} x1="-120" y1="-200" x2="120" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#24561F" /><stop offset=".45" stopColor="#3D7A2E" /><stop offset=".6" stopColor="#47873A" /><stop offset="1" stopColor="#2A5E24" /></linearGradient>
      <linearGradient id={`${g}pot`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#D9D3C9" /><stop offset=".18" stopColor="#F8F5F0" /><stop offset=".45" stopColor="#EEEAE3" /><stop offset=".85" stopColor="#D2CBBF" /><stop offset="1" stopColor="#B9B1A4" /></linearGradient>
      <linearGradient id={`${g}soil`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5C3F2B" /><stop offset=".6" stopColor="#4A3020" /><stop offset="1" stopColor="#3A2417" /></linearGradient>
      <linearGradient id={`${g}water`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CBE7F0" stopOpacity=".95" /><stop offset="1" stopColor="#7DB4CA" /></linearGradient>
      <linearGradient id={`${g}stream`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#D8EBF1" stopOpacity=".7" /><stop offset=".45" stopColor="#fff" stopOpacity=".95" /><stop offset="1" stopColor="#B7D3DC" stopOpacity=".7" /></linearGradient>
      <filter id={`${g}blur`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
      <filter id={`${g}grain`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="4" />
        <feColorMatrix values="0 0 0 0 .85  0 0 0 0 .62  0 0 0 0 .42  0 0 0 1.6 -.75" />
      </filter>
      <filter id={`${g}matte`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="9" />
        <feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .28 0" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
      <mask id={`${g}slits`} maskUnits="userSpaceOnUse" x="-300" y="-300" width="600" height="400">
        <rect x="-300" y="-300" width="600" height="400" fill="#fff" />
        <path d={SLITS} stroke="#000" strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="-22" cy="-120" rx="5" ry="10" fill="#000" /><ellipse cx="24" cy="-80" rx="5" ry="9" fill="#000" />
      </mask>
      <clipPath id={`${g}leafclip`}><path d={LEAF} /></clipPath>
    </>
  )
}

// Cam sürahi: dik hâlde ağız (0,-190); dökerken döndürülür.
const CARAFE = 'M-17-192H17L19-124C19-98 66-82 70-30V62Q70 82 50 82H-50Q-70 82-70 62V-30C-66-82-19-98-19-124Z'
function Carafe({ g, x, y, rot, s = 0.8 }) {
  const t = `translate(${x} ${y}) rotate(${rot}) scale(${s})`
  return (
    <g>
      <defs><clipPath id={`${g}car`}><path d={CARAFE} transform={t} /></clipPath></defs>
      <path d={CARAFE} transform={t} fill="#fff" fillOpacity=".22" />
      {/* Sürahideki su: yatay yüzeyli, ağız tarafında toplanır */}
      <g clipPath={`url(#${g}car)`}>
        <rect x={x - 200} y={y - 4} width="420" height="300" fill="#BFDDE7" opacity=".55" />
        <path d={`M${x - 200} ${y - 4}H${x + 220}`} stroke="#fff" strokeWidth="3" opacity=".9" />
      </g>
      <g transform={t} fill="none" strokeLinecap="round">
        <path d={CARAFE} stroke="#fff" strokeOpacity=".9" strokeWidth="3" />
        <path d={CARAFE} stroke="#7F9CA6" strokeOpacity=".45" strokeWidth="1.2" transform="scale(.96)" />
        <path d="M-54-20V56" stroke="#fff" strokeOpacity=".75" strokeWidth="7" />
        <path d="M54-6V50" stroke="#fff" strokeOpacity=".35" strokeWidth="4" />
        <path d="M-10-186V-130" stroke="#fff" strokeOpacity=".6" strokeWidth="3" />
        <path d="M-66 74Q0 92 66 74" stroke="#fff" strokeOpacity=".7" strokeWidth="5" />
      </g>
    </g>
  )
}

function Stream({ g, d }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#8FB3BF" strokeOpacity=".35" strokeWidth="13" />
      <path d={d} stroke={`url(#${g}stream)`} strokeWidth="9" />
      <path d={d} stroke="#fff" strokeWidth="2" transform="translate(-2 0)" />
    </g>
  )
}

const STONES = (() => {
  const r = rng(23)
  return Array.from({ length: 70 }, () => {
    const a = r() * Math.PI * 2, d = Math.sqrt(r())
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 0.6 + r() * 0.6, c: ['#6B4A3A', '#7D5847', '#57423A', '#8E6A55', '#4C3C35'][Math.floor(r() * 5)] }
  })
})()

export function PourScene() {
  const g = useId().replace(/:/g, '')
  const u = (n) => `url(#${g}${n})`
  const cx = 350, top = 470, rx = 184, ry = 28
  // Saksı gövdesi (perspektif): üst kısım, basamak, alt kısım.
  const upper = `M${cx - rx} ${top}L${cx - rx + 4} 600A${rx - 4} ${ry - 2} 0 0 0 ${cx + rx - 4} 600L${cx + rx} ${top}Z`
  const lower = `M${cx - rx + 12} 598L${cx - rx + 18} 726A${rx - 18} ${ry - 4} 0 0 0 ${cx + rx - 18} 726L${cx + rx - 12} 598Z`
  return (
    <svg viewBox="34 180 610 671" className="h-full w-full" role="img" aria-label="Cam sürahiyle saksının hazne ağzına su dökülüyor" preserveAspectRatio="xMidYMid slice">
      <defs><Defs g={g} /></defs>
      <rect width="700" height="770" fill={u('wall')} />
      <rect width="700" height="770" fill={u('light')} />
      <rect y="640" width="700" height="130" fill={u('floor')} />
      <path d="M0 640H700" stroke="#fff" strokeOpacity=".45" strokeWidth="2" />
      <ellipse cx="380" cy="744" rx="220" ry="24" fill="#3A2C20" opacity=".32" filter={u('blur')} />

      <Plant g={g} at={[cx, top + 6]} />

      {/* Saksı */}
      <path d={lower} fill={u('pot')} />
      <path d={lower} fill="#fff" filter={u('matte')} />
      <path d={upper} fill={u('pot')} />
      <path d={upper} fill="#fff" filter={u('matte')} />
      <path d={`M${cx - rx + 12} 604A${rx - 12} ${ry - 3} 0 0 0 ${cx + rx - 12} 604`} stroke="#6B6156" strokeOpacity=".28" strokeWidth="6" fill="none" />
      <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill="#F4F0EA" />
      <ellipse cx={cx} cy={top + 1} rx={rx - 10} ry={ry - 4} fill="#9C9286" />
      <ellipse cx={cx} cy={top + 5} rx={rx - 14} ry={ry - 7} fill={u('soil')} />
      <g>
        {STONES.map((s, i) => <ellipse key={i} cx={f1(cx + s.x * (rx - 26))} cy={f1(top + 5 + s.y * (ry - 11))} rx={f1(6 * s.s)} ry={f1(3.6 * s.s)} fill={s.c} />)}
      </g>
      {/* Hazne ağzı */}
      <ellipse cx="250" cy={top + 6} rx="24" ry="8" fill="#F7F4EF" />
      <ellipse cx="250" cy={top + 6} rx="17" ry="5.4" fill="#2E3B40" />
      <ellipse cx="252" cy={top + 7} rx="10" ry="2.4" fill="#9CC6D6" opacity=".7" />

      <Carafe g={g} x={153} y={356} rot={112} s={0.62} />
      <Stream g={g} d={`M262 400C268 420 258 446 252 ${top + 4}`} />
      <g fill="#fff">
        <ellipse cx="252" cy={top + 5} rx="12" ry="3" opacity=".7" />
        <circle cx="238" cy={top - 4} r="2" /><circle cx="266" cy={top - 6} r="1.6" /><circle cx="244" cy={top - 12} r="1.2" />
      </g>
    </svg>
  )
}

const ROOTS = (() => {
  const r = rng(7)
  const out = []
  const inside = (x, y) => y > 486 && y < 640 && x > 254 && x < 486
  const grow = (x, y, angle, len, width, depth) => {
    let px = x, py = y, d = `M${f1(x)} ${f1(y)}`
    for (let i = 0; i < 5; i++) {
      angle += (r() - 0.5) * 0.55
      const nx = px + Math.sin(angle) * (len / 5), ny = py + Math.cos(angle) * (len / 5)
      if (!inside(nx, ny)) break
      px = nx; py = ny
      d += `L${f1(px)} ${f1(py)}`
      if (depth < 3 && r() < 0.45) grow(px, py, angle + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7), len * 0.55, width * 0.6, depth + 1)
    }
    out.push({ d, w: width })
  }
  for (let i = 0; i < 7; i++) grow(330 + r() * 50, 490, (r() - 0.5) * 1.6, 120 + r() * 60, 3.2, 0)
  return out
})()

function Arrow({ x1, y1, x2, y2 }) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const h = (t) => `${f1(x2 - 12 * Math.cos(a + t))} ${f1(y2 - 12 * Math.sin(a + t))}`
  const d = `M${x1} ${y1}L${x2} ${y2}M${h(0.55)}L${x2} ${y2}L${h(-0.55)}`
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#0E3B4A" strokeOpacity=".25" strokeWidth="8.5" />
      <path d={d} stroke="#fff" strokeWidth="4.2" />
    </g>
  )
}

export function CutawayScene() {
  const g = useId().replace(/:/g, '')
  const u = (n) => `url(#${g}${n})`
  // Kesit: dış saksı (basamaklı), iç saksı, sol yanda doldurma borusu, altta hazne.
  const outer = 'M176 470H524L520 600H514L510 712Q509 722 499 722H201Q191 722 190 712L186 600H180Z'
  const inner = 'M188 478H512L508 596H502L498 708H202L198 596H192Z'
  const liner = 'M240 478H504L496 652H408V690H332V652H248Z'
  const soil = 'M250 492H494L488 644H400V682H340V644H256Z'
  return (
    <svg viewBox="22 180 610 671" className="h-full w-full" role="img" aria-label="Saksının kesiti: yandaki borudan dolan haznedeki su köklere yükseliyor" preserveAspectRatio="xMidYMid slice">
      <defs>
        <Defs g={g} />
        <clipPath id={`${g}in`}><path d={inner} /></clipPath>
        <clipPath id={`${g}soilc`}><path d={soil} /></clipPath>
      </defs>
      <rect width="700" height="770" fill={u('wall')} />
      <rect width="700" height="770" fill={u('light')} />
      <rect y="640" width="700" height="130" fill={u('floor')} />
      <path d="M0 640H700" stroke="#fff" strokeOpacity=".45" strokeWidth="2" />
      <ellipse cx="370" cy="730" rx="210" ry="22" fill="#3A2C20" opacity=".32" filter={u('blur')} />

      <Plant g={g} at={[370, 492]} />

      {/* Dış saksı: kesit yüzü açık, iç yüzü gölgeli */}
      <path d={outer} fill={u('pot')} />
      <path d={outer} fill="#fff" filter={u('matte')} />
      <path d={inner} fill="#B9B0A3" />
      <g clipPath={u('in')}>
        <rect x="180" y="470" width="340" height="250" fill="#000" opacity=".08" />
        {/* Hazne */}
        <rect x="180" y="644" width="340" height="80" fill={u('water')} />
        <path d="M180 644Q230 638 280 644T380 644T480 644T560 644" stroke="#fff" strokeOpacity=".9" strokeWidth="3" fill="none" />
        {[[216, 670, 4], [230, 698, 2.6], [470, 668, 3.6], [452, 700, 2.4], [292, 690, 2.2], [430, 690, 2]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" fillOpacity=".6" />)}
      </g>
      <path d="M176 470H524" stroke="#FBF9F5" strokeWidth="4" />
      <path d="M180 600H520" stroke="#8D8478" strokeOpacity=".35" strokeWidth="3" />

      {/* Doldurma borusu */}
      <rect x="200" y="452" width="30" height="210" rx="4" fill="#E9E4DB" />
      <rect x="205" y="560" width="20" height="98" fill={u('water')} />
      <rect x="205" y="462" width="20" height="98" fill="#fff" opacity=".35" />
      <rect x="196" y="446" width="38" height="12" rx="4" fill="#F7F4EF" />

      {/* İç saksı, toprak, kökler */}
      <path d={liner} fill="#D9D2C6" />
      <path d={soil} fill={u('soil')} />
      <g clipPath={u('soilc')}>
        <rect x="240" y="480" width="270" height="210" filter={u('grain')} opacity=".55" />
        {ROOTS.map((p, i) => <path key={i} d={p.d} stroke="#EADBC0" strokeWidth={p.w} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity=".88" />)}
        <path d="M370 600V680M362 640Q354 660 350 680M378 630Q388 656 392 680" stroke="#EADBC0" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
      {[0, 1, 2, 3].map((i) => <rect key={i} x={262 + i * 58} y="646" width="20" height="5" rx="2" fill="#6F8D99" />)}
      <g>{STONES.slice(0, 46).map((s, i) => <ellipse key={i} cx={f1(372 + s.x * 118)} cy={f1(494 + Math.abs(s.y) * 8)} rx={f1(7 * s.s)} ry={f1(5 * s.s)} fill={s.c} />)}</g>

      <Carafe g={g} x={119} y={336} rot={112} s={0.62} />
      <Stream g={g} d="M228 380C234 400 222 426 215 448" />

      <Arrow x1={370} y1={704} x2={370} y2={622} />
      <Arrow x1={300} y1={702} x2={318} y2={630} />
      <Arrow x1={440} y1={702} x2={422} y2={630} />
    </svg>
  )
}
