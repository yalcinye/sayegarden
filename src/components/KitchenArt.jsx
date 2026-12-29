import { useSvgId, shade } from './artKit.jsx'
import { kitchenPlant } from '../data/kitchen.js'

// Mutfak Bahçesi seti: yonca biçimli beton haznede yuvarlak, çizgi desenli saksılar. Bitkiler kodla çizilir; kendi fotoğraflarınız gelince yerini alır.
const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
const f1 = (n) => n.toFixed(1)
const rad = (a) => (a * Math.PI) / 180
// Dipten eğilerek çıkan sap: nokta ve yön verir
const stem = (x0, lean, h) => {
  const bend = Math.sin(rad(lean)) * h
  const at = (t) => [x0 + bend * t * t, -h * t * (1 - 0.1 * Math.abs(Math.sin(rad(lean))) * t)]
  const dir = (t) => (Math.atan2(2 * bend * t, h) * 180) / Math.PI
  const [ex, ey] = at(1)
  return { at, dir, d: `M${f1(x0)} 4Q${f1(x0)} ${f1(-h * 0.5)} ${f1(ex)} ${f1(ey)}` }
}
const leafPath = (l, w) => `M0 0C${f1(-w)} ${f1(-l * 0.3)} ${f1(-w * 0.8)} ${f1(-l * 0.75)} 0 ${f1(-l)}C${f1(w * 0.8)} ${f1(-l * 0.75)} ${f1(w)} ${f1(-l * 0.3)} 0 0Z`
const T = (x, y, r = 0, s = 1) => `translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${s})`

function build(kind) {
  const r = rnd({ biberiye: 71, kekik: 412, lavanta: 93, biber: 55, domates: 207, cilek: 31, nane: 88, 'top-feslegen': 140, reyhan: 64, 'yesil-feslegen': 64 }[kind]), out = []
  let k = 0
  const add = (el) => out.push(<g key={k++}>{el}</g>)
  if (kind === 'biberiye') {
    for (let i = 0; i < 11; i++) {
      const u = i / 10 - 0.5, h = 104 - Math.abs(u) * 62 + r() * 16, st = stem(u * 46, u * 66 + (r() - 0.5) * 8, h), c = ['#4C7544', '#5F8C4E', '#7BA75F'][i % 3]
      let d = ''
      for (let t = 0.08; t < 1.01; t += 0.046) for (const side of [-1, 1]) {
        const [x, y] = st.at(t), a = rad(st.dir(t) + side * (52 - t * 24)), l = 11.5 - t * 3.5
        d += `M${f1(x)} ${f1(y)}l${f1(Math.sin(a) * l)} ${f1(-Math.cos(a) * l)}`
      }
      add(<><path d={st.d} stroke="#7A6A4C" strokeWidth="2" fill="none" /><path d={d} stroke={c} strokeWidth="2.5" strokeLinecap="round" fill="none" /></>)
    }
  } else if (kind === 'kekik') {
    for (let i = 0; i < 26; i++) {
      const u = (i * 0.618) % 1 - 0.5, h = 66 - Math.abs(u) * 26 + r() * 14, st = stem(u * 58, u * 104, h), c = ['#5E8250', '#779A62', '#8FAF76'][i % 3]
      add(<><path d={st.d} stroke="#8A7452" strokeWidth="1.1" fill="none" />{[0.3, 0.45, 0.6, 0.74, 0.87, 1].map((t) => { const [x, y] = st.at(t), a = st.dir(t); return <g key={t} transform={T(x, y, a)}><ellipse cx="-3.4" cy="0" rx="3.7" ry="2.3" transform="rotate(24)" fill={c} /><ellipse cx="3.4" cy="0" rx="3.7" ry="2.3" transform="rotate(-24)" fill={shade('#6E9159', i % 2 ? 0.14 : 0)} /></g> })}</>)
    }
  } else if (kind === 'lavanta') {
    for (let i = 0; i < 20; i++) { const u = i / 19 - 0.5, h = 46 - Math.abs(u) * 14 + r() * 10; add(<path transform={T(u * 50, 2, u * 92)} d={leafPath(h, 3)} fill={['#8CA08A', '#73897A', '#A2B39B'][i % 3]} />) }
    for (let i = 0; i < 12; i++) {
      const u = i / 11 - 0.5, st = stem(u * 32, u * 58 + (r() - 0.5) * 6, 104 - Math.abs(u) * 36 + r() * 16)
      add(<><path d={st.d} stroke="#83987E" strokeWidth="1.5" fill="none" />{[0.72, 0.77, 0.82, 0.87, 0.92, 0.97, 1.02].map((t, j) => { const [x, y] = st.at(t), w = 4.6 - j * 0.42; return <g key={t} transform={T(x, y, st.dir(t))}><ellipse cx={-w * 0.6} rx={w * 0.72} ry="3.1" fill="#7D68AC" /><ellipse cx={w * 0.6} rx={w * 0.72} ry="3.1" fill="#9682C2" /><ellipse cy="-1.4" rx={w * 0.55} ry="2.5" fill="#B3A2D6" /></g> })}</>)
    }
  } else if (kind === 'nane') {
    const leaf = 'M0 0C-5-2-8-7-7.5-11L-9-13L-6.6-15.5L-7-18L-4.4-19.5L-4-22L0-26L4-22L4.4-19.5L7-18L6.6-15.5L9-13L7.5-11C8-7 5-2 0 0Z'
    for (let i = 0; i < 11; i++) {
      const u = ((i * 5) % 11) / 10 - 0.5, st = stem(u * 44, u * 58 + (r() - 0.5) * 8, 94 - Math.abs(u) * 48 + r() * 12), c = ['#4B8A45', '#5EA052', '#73B25F'][i % 3]
      add(<><path d={st.d} stroke="#7F9A55" strokeWidth="2" fill="none" />{[0.3, 0.48, 0.66, 0.82, 0.96].map((t) => { const [x, y] = st.at(t), q = 0.96 - t * 0.38; return <g key={t} transform={T(x, y, st.dir(t))}>{(t > 0.9 ? [-46, 46, 0] : [-74, 74]).map((a) => <g key={a} transform={`rotate(${a}) scale(${f1(q * 10) / 10})`}><path d={leaf} fill={a > 0 ? shade(c, -0.1) : c} /><path d="M0-2V-21" stroke="#D9EBC0" strokeOpacity=".6" strokeWidth="1" /></g>)}</g> })}</>)
    }
  } else if (kind === 'top-feslegen') {
    add(<path d="M-6 4C-10-10-16-18-22-26M0 4V-30M6 4C10-10 16-18 22-26" stroke="#7D8F4C" strokeWidth="2.6" fill="none" />)
    add(<ellipse cx="0" cy="-46" rx="42" ry="37" fill="#5F9437" />)
    for (let i = 0; i < 210; i++) {
      const q = Math.sqrt((i + 0.5) / 210), a = i * 2.39996, x = Math.cos(a) * q * 45, y = -47 + Math.sin(a) * q * 40, lit = (-y - 8) / 80 - x / 260
      add(<path transform={T(x, y, (x / 45) * 70 + (r() - 0.5) * 80, 0.8 + r() * 0.35)} d="M0 3C-4 0-4-6 0-9C4-6 4 0 0 3Z" fill={lit > 0.62 ? '#A9D25B' : lit > 0.4 ? '#8FC04B' : lit > 0.2 ? '#77AB40' : '#5F9437'} />)
    }
  } else if (kind === 'reyhan' || kind === 'yesil-feslegen') {
    const C = kind === 'reyhan' ? ['#4A2A49', '#65395F', '#7F4B74'] : ['#4B7F3A', '#649A48', '#80B35C'], vein = kind === 'reyhan' ? '#C79BB8' : '#DCEBC0'
    for (let i = 0; i < 9; i++) {
      const u = ((i * 4) % 9) / 8 - 0.5, st = stem(u * 40, u * 62, 88 - Math.abs(u) * 40 + r() * 8)
      add(<><path d={st.d} stroke={shade(C[1], 0.15)} strokeWidth="2.2" fill="none" />{[0.36, 0.58, 0.8, 1].map((t, j) => { const [x, y] = st.at(t), q = 1.02 - t * 0.3; return <g key={t} transform={T(x, y, st.dir(t))}>{(j === 3 ? [-62, 62, -24, 24] : [-78, 78]).map((a, m) => <g key={a} transform={`rotate(${a}) scale(${f1((m > 1 ? q * 0.8 : q) * 10) / 10})`}><path d="M0 0C-11-3-12-16 0-28C12-16 11-3 0 0Z" fill={C[(i + j + m) % 3]} /><path d="M0-1V-23" stroke={vein} strokeOpacity=".5" strokeWidth="1" /></g>)}</g> })}</>)
    }
  } else if (kind === 'biber') {
    const L = (x, y, a, s, c) => <g transform={T(x, y, a, s)}><path d={leafPath(38, 13)} fill={c} /><path d="M0-1V-33" stroke="#CFE0B6" strokeOpacity=".5" strokeWidth="1.1" /></g>
    add(<path d="M0 4C-1-22 1-38 0-56M0-40C-10-54-18-62-22-76M0-46C10-60 18-66 24-80" stroke="#5B7E43" strokeWidth="3.4" fill="none" strokeLinecap="round" />)
    for (const [x, y, a, s] of [[0, -30, -96, 0.86], [0, -30, 98, 0.86], [-22, -76, -60, 0.9], [24, -80, 62, 0.9], [-12, -60, -108, 0.9], [14, -64, 110, 0.92]]) add(L(x, y, a, s, '#3C6B38'))
    for (const [x, y, a, s] of [[0, -54, -30, 0.95], [0, -56, 26, 1], [-22, -76, -8, 0.95], [24, -80, 12, 0.92], [0, -58, 0, 1.15]]) add(L(x, y, a, s, '#54894A'))
    for (const [x, y, a, c] of [[-24, -74, 170, '#F0D84A'], [-9, -62, 186, '#F3E068'], [25, -78, 191, '#F0D84A'], [9, -80, 176, '#F3E068'], [16, -46, 200, '#E98A2E'], [-20, -42, 162, '#F0D84A']]) add(<g transform={T(x, y, a)}><path d="M0-8C1-5 0-3 0 0" stroke="#4E7A3C" strokeWidth="2.2" fill="none" /><path d="M-5.5 0C-6 13-3 25 2 31C5 24 6.5 12 5.5 0C3-3-3-3-5.5 0Z" fill={c} /><path d="M-2.6 4C-3 12-1.6 18 0 22" stroke="#fff" strokeOpacity=".45" strokeWidth="1.7" fill="none" strokeLinecap="round" /><path d="M-6 1C-3-4 3-4 6 1C3 3-3 3-6 1Z" fill="#4E7A3C" /></g>)
  } else if (kind === 'domates') {
    const sub = 'M0 0C-6-2-9-7-8-12L-5-11C-6-16-3-21 0-25C3-21 6-16 5-11L8-12C9-7 6-2 0 0Z'
    const L = (x, y, a, s, c) => <g transform={T(x, y, a, s)}><path d="M0 0V-34" stroke="#6C8F4B" strokeWidth="1.8" />{[[-10, -66], [-10, 66], [-22, -58], [-22, 58], [-33, 0]].map(([yy, aa], i) => <path key={i} transform={T(0, yy, aa, i === 4 ? 0.95 : 0.76)} d={sub} fill={c} />)}</g>
    add(<path d="M0 4C1-24-1-44 0-66M0-30C-9-44-16-50-20-62M0-36C9-48 16-54 21-66" stroke="#63873F" strokeWidth="3.2" fill="none" strokeLinecap="round" />)
    for (const [x, y, a, s] of [[0, -26, -92, 0.8], [0, -28, 94, 0.8], [-20, -62, -72, 0.84], [21, -66, 74, 0.84], [0, -60, -38, 0.88], [0, -60, 38, 0.88]]) add(L(x, y, a, s, '#42703A'))
    for (const [x, y, a, s] of [[-18, -60, -22, 0.84], [20, -64, 22, 0.82], [0, -64, 0, 0.98]]) add(L(x, y, a, s, '#5F9150'))
    for (const [x, y, c, q] of [[-24, -34, '#D2402D', 7.4], [-13, -27, '#DE5638', 7.8], [-28, -20, '#E08A3A', 6.6], [22, -40, '#D2402D', 7.6], [31, -28, '#DE5638', 7], [15, -28, '#8FB04B', 6.2]]) add(<g transform={T(x, y)}><circle r={q} fill={c} /><ellipse cx={-q * 0.32} cy={-q * 0.3} rx={q * 0.3} ry={q * 0.22} fill="#fff" opacity=".55" /><path d={`M0 ${f1(-q + 1.4)}l-5-1.4M0 ${f1(-q + 1.4)}l5-1.4M0 ${f1(-q + 1.4)}l-3 3.4M0 ${f1(-q + 1.4)}l3 3.4M0 ${f1(-q + 1.4)}v-5`} stroke="#4E7A3C" strokeWidth="1.8" strokeLinecap="round" /></g>)
  } else {
    const one = 'M0 0C-7-3-11-9-10.5-15L-8-15.5L-8-20L-4.6-20L-3.4-24L0-23L3.4-24L4.6-20L8-20L8-15.5L10.5-15C11-9 7-3 0 0Z'
    const tri = (x, y, a, s, c) => <g transform={T(x, y, a, s)}>{[-70, 70, 0].map((q) => <g key={q} transform={`rotate(${q})`}><path d={one} fill={q ? c : shade(c.length === 7 ? c : '#5E9150', 0.1)} /><path d="M0-2V-19" stroke="#D7E6BD" strokeOpacity=".55" strokeWidth="1" /></g>)}</g>
    const pts = [[-40, -26, -44, 1], [40, -28, 44, 1], [-26, -50, -26, 1.04], [27, -52, 26, 1.04], [0, -62, 0, 1.1], [-12, -30, -14, 0.98], [15, -30, 16, 0.98]]
    add(<path d={pts.map(([x, y]) => `M${x * 0.2} 4Q${x * 0.35} ${y * 0.7} ${x} ${y}`).join('')} stroke="#7FA05C" strokeWidth="2" fill="none" />)
    pts.forEach(([x, y, a, s], i) => add(tri(x, y, a, s, i < 4 ? '#3F7038' : '#55894A')))
    for (const [x, y] of [[-4, -42], [31, -44]]) add(<g transform={T(x, y)}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-4.6" rx="3.4" ry="4" transform={`rotate(${a})`} fill="#fff" stroke="#D9D3C2" strokeWidth=".5" />)}<circle r="2.7" fill="#E3B23C" /></g>)
    for (const [x, y, a, s, c] of [[-32, 2, 8, 1, '#CC2F35'], [-17, 9, -4, 0.92, '#D83F3F'], [25, 5, -8, 1, '#CC2F35'], [38, -6, -12, 0.8, '#E9A08E']]) add(<g transform={T(x, y, a, s)}><path d="M0-14V-2" stroke="#7FA05C" strokeWidth="1.8" /><path d="M0 17C-7 13-10.5 5-9 0C-7-4-3-4 0-3C3-4 7-4 9 0C10.5 5 7 13 0 17Z" fill={c} />{[[-4, 2], [4, 2], [0, 5], [-5, 7], [5, 7], [-2, 11], [2.6, 10.6]].map(([p, q]) => <ellipse key={p + ':' + q} cx={p} cy={q} rx=".75" ry="1.15" fill="#F6DE9A" />)}<path d="M-8-1C-4-6 4-6 8-1C4 0 2 2 0 0C-2 2-4 0-8-1Z" fill="#4E8442" /></g>)
  }
  return out
}
const cache = {}
const plantArt = (id) => (cache[id] ??= build(id))

// Tek bitki; küçük seçim düğmelerinde kullanılır.
export function KitchenPlantArt({ id, className }) {
  return <svg viewBox="-60 -124 120 146" className={className} aria-hidden="true">{plantArt(id)}</svg>
}

// Setin şekli: yuvarlak göbekler yumuşak boyunlarla birleşir (2'li, 3'lü yonca, 4'lü yonca).
// Yer düzlemi (x, z), üstten önden bakış: ekranda y = z * K.
const K = 0.6, LOBE = 53, NECK = 17, GAP = 106, H = 27, POT_R = 45, POT_H = 50
const TURN = { 2: 14, 3: 38, 4: 24 }
const lobes = (n) => Array.from({ length: n }, (_, i) => {
  const R = n === 2 ? GAP / 2 : GAP / 2 / Math.sin(Math.PI / n), a = rad(TURN[n] + (360 / n) * i)
  return { x: Math.cos(a) * R, z: Math.sin(a) * R }
})
const outline = (cs, inset = 0) => {
  const r = LOBE - inset, f = NECK + inset, n = cs.length, pt = ([x, z]) => `${f1(x)} ${f1(z * K)}`
  const necks = cs.map((c, i) => {
    const e = cs[(i + 1) % n], dx = (e.x - c.x) / GAP, dz = (e.z - c.z) / GAP, h = Math.sqrt((r + f) ** 2 - (GAP / 2) ** 2)
    const m = [(c.x + e.x) / 2 + dz * h, (c.z + e.z) / 2 - dx * h], on = (p) => [p.x + ((m[0] - p.x) * r) / (r + f), p.z + ((m[1] - p.z) * r) / (r + f)]
    return { out: on(c), into: on(e) }
  })
  return necks.map((k, i) => {
    const from = necks[(i + n - 1) % n].into, c = cs[i]
    const turn = (Math.atan2(k.out[1] - c.z, k.out[0] - c.x) - Math.atan2(from[1] - c.z, from[0] - c.x) + Math.PI * 4) % (Math.PI * 2)
    return `${i ? '' : `M${pt(from)}`}A${r} ${f1(r * K)} 0 ${turn > Math.PI ? 1 : 0} 1 ${pt(k.out)}A${f} ${f1(f * K)} 0 0 0 ${pt(k.into)}`
  }).join('') + 'Z'
}
const SHAPES = Object.fromEntries([2, 3, 4].map((n) => { const cs = lobes(n); return [n, { cs, out: outline(cs), inn: outline(cs, 7), order: cs.map((_, i) => i).sort((p, q) => cs[p].z - cs[q].z) }] }))
// Saksının ön yüzündeki ince çizgi desen: dal, kemer, güneş. [x, çizim]
const MOTIFS = [
  [-31, 'M0 14V-8M0 9C-4 8-5 5-5 3M0 9C4 8 5 5 5 3M0 3C-4 2-5-1-5-3M0 3C4 2 5-1 5-3M0-3C-3-4-4-6-4-8M0-3C3-4 4-6 4-8'],
  [-15, 'M-7 14V4A7 7 0 0 1 7 4V14M-3.6 14V4.6A3.6 3.6 0 0 1 3.6 4.6V14'],
  [3, 'M0 14C1 4 2-3 6-10M1 9L-5 5M1.4 5L-4 0M2.4 1L-2-5M4-4L1-9M1 9L7 7M1.4 5L8 2M2.4 1L9-3M4-4L10-7'],
  [20, 'M-8-3A8 8 0 0 0 8-3M-5-3A5 5 0 0 0 5-3M-2-3A2 2 0 0 0 2-3M0 9V14M-5 8L-7 12M5 8L7 12'],
  [34, 'M0 14V-6M0 8C-3 7-4 5-3 2C0 3 0 6 0 8M0 4C3 3 4 1 3-2C0-1 0 2 0 4M0-1C-3-2-3-5-2-7C0-6 0-3 0-1'],
]
// plants: bitki kimlikleri. active: işaretli saksı. onPick(i): saksıya dokunma.
export default function KitchenArt({ plants, active = -1, onPick, className, title }) {
  const id = useSvgId(), n = plants.length, { cs, out, inn, order } = SHAPES[n]
  const Rx = POT_R, Ry = POT_R * K
  return (
    <svg viewBox="-138 -196 276 312" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{`${title}: ${plants.map((p) => kitchenPlant(p).name).join(', ')}`}</title>}
      <defs>
        <linearGradient id={`${id}p`}><stop offset="0" stopColor="#CBC4B7" /><stop offset=".24" stopColor="#F6F2EA" /><stop offset=".55" stopColor="#E9E4DA" /><stop offset="1" stopColor="#B9B1A3" /></linearGradient>
        <linearGradient id={`${id}b`} gradientUnits="userSpaceOnUse" x1="-125" x2="125"><stop offset="0" stopColor="#B7AFA1" /><stop offset=".3" stopColor="#DAD4C8" /><stop offset=".62" stopColor="#CCC5B8" /><stop offset="1" stopColor="#A29A8C" /></linearGradient>
        <linearGradient id={`${id}w`} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#A9CBD0" /><stop offset=".5" stopColor="#CFE3E3" /><stop offset="1" stopColor="#93BAC1" /></linearGradient>
        <radialGradient id={`${id}t`} cy=".35"><stop offset="0" stopColor="#5A4030" /><stop offset="1" stopColor="#2A1C13" /></radialGradient>
        <clipPath id={`${id}c`}><path d={inn} /></clipPath>
      </defs>
      <path d={out} transform={`translate(5 ${H + 4}) scale(1.03)`} fill="#2B211C" opacity=".1" /><path d={out} transform={`translate(2 ${H + 2})`} fill="#2B211C" opacity=".18" />
      {[1, 0.8, 0.6, 0.4, 0.2].map((t) => <path key={t} d={out} transform={`translate(0 ${f1(H * t)})`} fill={`url(#${id}b)`} stroke={`url(#${id}b)`} strokeWidth="1.5" />)}
      <path d={out} fill="#EFEAE0" />
      <path d={inn} fill="#A79F91" />
      <g clipPath={`url(#${id}c)`}><path d={inn} transform="translate(0 7)" fill={`url(#${id}w)`} /><path d={inn} transform="translate(0 7)" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.6" /></g>
      {order.map((i) => {
        const p = plants[i], c = cs[i]
        return (
          <g key={i} transform={`translate(${f1(c.x)} ${f1(c.z * K)})`} onClick={onPick && (() => onPick(i))} className={onPick ? 'cursor-pointer' : undefined}>
            <ellipse cy="1" rx={Rx + 1} ry={Ry + 0.6} fill="#000" opacity=".16" />
            <path d={`M${-Rx} ${-POT_H}V-1A${Rx} ${Ry} 0 0 0 ${Rx} -1V${-POT_H}Z`} fill={`url(#${id}p)`} />
            <g stroke="#3B4038" strokeOpacity=".62" strokeWidth="1" fill="none" strokeLinecap="round" strokeLinejoin="round">
              {MOTIFS.map(([x, d]) => { const q = Math.sqrt(1 - (x / Rx) ** 2); return <path key={x} d={d} transform={`translate(${x} ${f1(q * Ry - POT_H / 2 - 1)}) scale(${f1(q * 10) / 10} 1)`} /> })}
            </g>
            <ellipse cy={-POT_H} rx={Rx} ry={Ry} fill="#F7F4ED" /><ellipse cy={-POT_H + 0.6} rx={Rx - 6} ry={Ry - 4} fill="#B5AD9F" /><ellipse cy={-POT_H + 2.6} rx={Rx - 7} ry={Ry - 5.4} fill={`url(#${id}t)`} />
            <g key={p} transform={`translate(0 ${-POT_H + 6}) scale(.84)`} className="animate-[pagein_0.45s_ease]">{plantArt(p)}</g>
            {onPick && <rect x="-34" y="-128" width="68" height="100" fill="transparent" />}
          </g>
        )
      })}
      {active >= 0 && cs[active] && <g transform={`translate(${f1(cs[active].x)} ${f1(cs[active].z * K + Ry - 24)})`}><circle r="11.5" fill="#1F3529" stroke="#FBF8F2" strokeWidth="1.6" /><path d="M-4.8 .2l3.4 3.4L5-3.2" stroke="#FBF8F2" strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
    </svg>
  )
}

// Setin durduğu yer: mutfak tezgâhı, kapalı ya da açık balkon. Ölçek bağımsız, arkayı doldurur.
export function KitchenPlace({ place, className }) {
  const id = useSvgId()
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}w`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#F8F4EB" /><stop offset="1" stopColor="#EAE2D3" /></linearGradient>
        <linearGradient id={`${id}k`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#CFE2E4" /><stop offset="1" stopColor="#F3F0E2" /></linearGradient>
        <linearGradient id={`${id}c`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#D8BC95" /><stop offset="1" stopColor="#BD9A6E" /></linearGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#${id}${place === 'mutfak' ? 'w' : 'k'})`} />
      <g transform="translate(0 -72)">
      {place === 'mutfak' && <>
        {Array.from({ length: 9 }, (_, y) => Array.from({ length: 8 }, (_, x) => <rect key={`${x}-${y}`} x={x * 58 - (y % 2 ? 29 : 0) + 1.5} y={y * 27 + 153} width="55" height="24" rx="2.5" fill="#fff" fillOpacity={0.42 + ((x * 7 + y * 3) % 5) * 0.05} />))}
        <path d="M0 122H400V132H0Z" fill="#C9A87C" /><path d="M0 132H400V138H0Z" fill="#000" opacity=".07" />
        <g transform="translate(62 122)"><path d="M-20-46H20V-4A4 4 0 0 1 16 0H-16A4 4 0 0 1-20-4Z" fill="#E3E8DC" /><rect x="-22" y="-54" width="44" height="10" rx="3" fill="#B99068" /></g>
        <g transform="translate(112 122)"><path d="M-15-34H15V-4A4 4 0 0 1 11 0H-11A4 4 0 0 1-15-4Z" fill="#C98F6B" /><rect x="-17" y="-41" width="34" height="8" rx="3" fill="#B99068" /></g>
        <g transform="translate(330 122)">{[0, 9, 18].map((y) => <path key={y} d={`M-36 ${-y}A36 9 0 0 1-30 ${-y - 7}H30A36 9 0 0 1 36 ${-y}Z`} fill={y === 9 ? '#A9B7A2' : '#FBF8F2'} stroke="#000" strokeOpacity=".08" />)}</g>
        <path d="M250 138L400 210V396H130Z" fill="#FFF6D8" opacity=".38" />
      </>}
      {place === 'kapali' && <>
        <path d="M0 330C60 290 110 320 170 300C240 278 300 312 400 286V410H0Z" fill="#B9CDB0" /><path d="M0 362C90 330 180 360 260 340C320 326 360 340 400 332V420H0Z" fill="#9DB794" />
        <g fill="#FBF8F2" stroke="#000" strokeOpacity=".06"><rect x="-6" y="0" width="16" height="396" /><rect x="127" y="0" width="13" height="396" /><rect x="260" y="0" width="13" height="396" /><rect x="390" y="0" width="16" height="396" /><rect x="-6" y="0" width="412" height="16" /><rect x="-6" y="150" width="412" height="10" /></g>
        <path d="M30 20L90 20L20 120L10 100ZM170 20H196L146 100V60ZM300 20H352L280 130V52Z" fill="#fff" opacity=".35" />
      </>}
      {place === 'acik' && <>
        <circle cx="318" cy="88" r="34" fill="#FFF3CC" /><circle cx="318" cy="88" r="58" fill="#FFF3CC" opacity=".4" />
        <path d="M0 340C60 300 130 330 190 306C260 280 330 318 400 296V420H0Z" fill="#AFC6A4" /><path d="M0 372C90 346 190 372 270 352C330 340 370 350 400 346V420H0Z" fill="#8FAC85" />
        <path d="M0 250H400V262H0Z" fill="#2F4238" /><path d={Array.from({ length: 17 }, (_, i) => `M${i * 25 + 2} 262V400`).join('')} stroke="#2F4238" strokeWidth="4" />
      </>}
      </g>
      <rect y="320" width="400" height="10" fill={place === 'mutfak' ? '#FBF8F2' : '#E4CBA6'} /><rect y="330" width="400" height="170" fill={place === 'mutfak' ? '#E2DACB' : `url(#${id}c)`} />
      <rect y="330" width="400" height="6" fill="#000" opacity=".07" />
    </svg>
  )
}
