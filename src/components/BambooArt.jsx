import { useMemo } from 'react'
import { useSvgId, shade } from './artKit.jsx'

// Şans bambusu çizimi: cam vazo, su, dipteki taşlar ve seçilen adette dal. Gerçek fotoğraf gelene kadar kullanılır.
// Ölçek: 3,5 birim = 1 cm. n: dal adedi, stone: taş rengi, live: yapraklar hafifçe salınır, dims: boy ölçüsü görünür. vase={false}: yalnızca dallar; stone='': taşsız.
const CX = 120, FLOOR = 400, RIM = 304, WATER = 334, BED = 376, R = 28, RY = 6
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const f = (v) => v.toFixed(1)

// Kıvrık mızrak yaprak: (0,0)'dan a açısıyla çıkar, ucu yer çekimiyle eğilir.
function leaf(a, len, w, droop) {
  const t = (a * Math.PI) / 180, dx = Math.sin(t), dy = -Math.cos(t)
  const mx = dx * len * 0.5, my = dy * len * 0.55, x = dx * len, y = dy * len + droop
  return {
    d: `M0 0Q${f(mx - dy * w)} ${f(my + dx * w)} ${f(x)} ${f(y)}Q${f(mx + dy * w)} ${f(my - dx * w)} 0 0Z`,
    rib: `M0 0Q${f(mx)} ${f(my)} ${f(x * 0.94)} ${f(y * 0.94)}`,
  }
}

// Dalların vazodaki yeri: azsa yan yana, çoksa arka arkaya üç sıra.
function layout(n) {
  const rnd = rng(n * 97 + 13)
  const rows = n > 9 ? 3 : 1, per = Math.ceil(n / rows), out = []
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / per), k = (i % per) - (per - 1) / 2
    const z = rows === 3 ? row - 1 : n < 3 ? 0 : (i % 2) * 2 - 1
    const gap = rows === 3 ? 5.3 : Math.min(8.5, 37 / n)
    const x = k * gap + (rows === 3 ? (row - 1) * 1.9 : 0)
    const edge = per > 1 ? Math.abs(k) / ((per - 1) / 2) : 0
    const h = 318 - edge * 26 - (rows === 3 ? row * 27 : z > 0 ? 14 : 0) - rnd() * 10
    out.push({ x, z, h, lean: k * (rows === 3 ? 1.15 : n < 4 ? 2.6 : 8 / n) + (rnd() - 0.5) * (rows === 3 ? 1.2 : 0.6), w: (rows === 3 ? 4.6 : 6) + rnd() * 0.7, tone: rows === 3 ? 2 - row : z < 0 ? 1 : 0, shoots: shoots(rnd, n, k), nodes: nodes(rnd, h) })
  }
  return out.sort((a, b) => a.z - b.z)
}
function nodes(rnd, h) {
  const out = []
  for (let y = 12 + rnd() * 8; y < h - 8; y += 15 + rnd() * 7) out.push(y)
  return out
}
function shoots(rnd, n, k) {
  const count = n > 9 ? 1 : n > 5 ? 2 : 3
  const first = k < 0 ? -1 : k > 0 ? 1 : rnd() > 0.5 ? 1 : -1
  return Array.from({ length: count }, (_, i) => {
    const side = i % 2 ? -first : first, len = 24 + rnd() * 12 - i * 3, size = n > 9 ? 0.9 : 1
    const bladeCount = n > 9 ? 6 : 8
    return {
      side, len, down: 5 + i * 17 + rnd() * 4, dur: 5 + rnd() * 3,
      blades: Array.from({ length: bladeCount }, (_, j) => {
        const t = j / (bladeCount - 1), s = j % 2 ? 1 : -1
        return { at: 0.3 + t * 0.7, tone: Math.floor(rnd() * 3), ...leaf(s * (74 - t * 62) + (rnd() - 0.5) * 12, (30 + rnd() * 11) * size * (1 - t * 0.12), 4.2 + rnd() * 1.1, (1 - t) * 13 + rnd() * 5) }
      }),
    }
  })
}

const ROOTS = (() => {
  const rnd = rng(41)
  return Array.from({ length: 26 }, () => {
    const x = (rnd() * 2 - 1) * 19, a = (rnd() - 0.5) * 20, y = BED - 13 - rnd() * 6
    return `M${f(CX + x)} ${f(y)}q${f(a * 0.2)} ${f(6 + rnd() * 5)} ${f(a * 0.6)} ${f(13 + rnd() * 6)}`
  })
})()

const PEBBLES = (() => {
  const rnd = rng(23), out = []
  for (let k = 0; k < 4000 && out.length < 92; k++) {
    const x = (rnd() * 2 - 1) * (R - 4), top = BED - 3.5 * Math.sqrt(Math.max(0, 1 - (x / R) ** 2)) + rnd() * 1.5
    const y = top + rnd() * (FLOOR - 6 + 4 * Math.sqrt(Math.max(0, 1 - (x / R) ** 2)) - top), r = 2.3 + rnd() * 1.6
    if (out.some((p) => Math.hypot(p.x - x, (p.y - y) * 1.3) < (p.r + r) * 0.72)) continue
    out.push({ x, y, r, rot: rnd() * 60 - 30, t: Math.floor(rnd() * 3) })
  }
  return out.sort((a, b) => a.y - b.y)
})()

const Stalk = ({ s, id }) => (
  <g transform={`translate(${f(CX + s.x)} ${FLOOR - 12}) rotate(${f(s.lean)})`}>
    <rect x={-s.w / 2} y={-s.h} width={s.w} height={s.h} fill={`url(#${id}s${s.tone})`} />
    {s.nodes.map((y) => (
      <g key={y}>
        <rect x={-s.w / 2 - 0.5} y={-y - 1.1} width={s.w + 1} height="2.2" rx="1" fill={`url(#${id}n${s.tone})`} />
        <path d={`M${-s.w / 2 - 0.3} ${-y + 1.1}Q0 ${-y + 2.1} ${s.w / 2 + 0.3} ${-y + 1.1}`} stroke="#2F4A22" strokeOpacity=".55" strokeWidth=".6" fill="none" />
      </g>
    ))}
    <ellipse cy={-s.h} rx={s.w / 2} ry="1.2" fill="#D5DFA8" stroke="#6E8B45" strokeWidth=".4" />
  </g>
)

const Shoots = ({ s, id, live }) => (
  <g transform={`translate(${f(CX + s.x)} ${FLOOR - 12}) rotate(${f(s.lean)})`}>
    {s.shoots.map((b, i) => {
      const q = (t) => [b.side * (1 + 11 * t * (2 - t)), -b.len * t * t * 0.55 - b.len * t * 0.45]
      const [ex, ey] = q(1)
      return (
        <g key={i} transform={`translate(${b.side * s.w * 0.35} ${f(-s.h + b.down)})`}>
          <g>
            {live && <animateTransform attributeName="transform" type="rotate" values="-1.3;1.5;-1.3" dur={`${f(b.dur)}s`} calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite" />}
            <path d={`M0 0Q${f(ex * 0.9)} ${f(ey * 0.25)} ${f(ex)} ${f(ey)}`} stroke="#7FA352" strokeWidth="2.3" fill="none" strokeLinecap="round" />
            {b.blades.map((l, j) => {
              const [x, y] = q(l.at)
              return (
                <g key={j} transform={`translate(${f(x)} ${f(y)})`}>
                  <path d={l.d} fill={`url(#${id}l${(l.tone + s.tone) % 3})`} />
                  <path d={l.rib} stroke="#DCEBB8" strokeOpacity=".5" strokeWidth=".5" fill="none" />
                </g>
              )
            })}
          </g>
        </g>
      )
    })}
  </g>
)

const STALK = [['#5F8536', '#B9CF7A', '#7FA24B', '#476829'], ['#527631', '#A0BA64', '#6C8F40', '#3B5A24'], ['#446629', '#87A452', '#5B7D37', '#314C1F']]
const LEAF = [['#3F7030', '#86B55A'], ['#2F5B2A', '#6A9C4B'], ['#4A7E37', '#9CC56C']]

export default function BambooArt({ n = 3, vase = true, stone: pick = '#EEEBE4', live = false, dims = false, className = '', title }) {
  const id = useSvgId()
  const list = useMemo(() => layout(n), [n])
  const stone = pick || '#EEEBE4'
  const side = `M${CX - R} ${RIM}V${FLOOR - 7}A${R} ${RY} 0 0 0 ${CX + R} ${FLOOR - 7}V${RIM}`
  return (
    <svg viewBox="0 0 240 420" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        {STALK.map((c, i) => (
          <g key={i}>
            <linearGradient id={`${id}s${i}`}><stop offset="0" stopColor={c[0]} /><stop offset=".3" stopColor={c[1]} /><stop offset=".6" stopColor={c[2]} /><stop offset="1" stopColor={c[3]} /></linearGradient>
            <linearGradient id={`${id}n${i}`}><stop offset="0" stopColor={shade(c[0], 0.1)} /><stop offset=".3" stopColor={shade(c[1], 0.35)} /><stop offset="1" stopColor={c[3]} /></linearGradient>
          </g>
        ))}
        {LEAF.map((c, i) => <linearGradient key={i} id={`${id}l${i}`} x1="0" x2="0" y1="1" y2="0"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient>)}
        {[0, 0.14, -0.12].map((t, i) => (
          <radialGradient key={i} id={`${id}p${i}`} cx=".36" cy=".3" r=".78">
            <stop offset="0" stopColor={shade(stone, 0.5 + t * 0.6)} /><stop offset=".5" stopColor={shade(stone, t)} /><stop offset="1" stopColor={shade(stone, -0.36)} />
          </radialGradient>
        ))}
        <linearGradient id={`${id}w`} x1="0" x2="1"><stop offset="0" stopColor="#8FB9B4" stopOpacity=".5" /><stop offset=".3" stopColor="#D9ECE8" stopOpacity=".28" /><stop offset=".7" stopColor="#CBE3DF" stopOpacity=".3" /><stop offset="1" stopColor="#7FACA7" stopOpacity=".55" /></linearGradient>
        <linearGradient id={`${id}g`} x1="0" x2="1"><stop offset="0" stopColor="#8DA8A2" stopOpacity=".5" /><stop offset=".1" stopColor="#fff" stopOpacity=".26" /><stop offset=".5" stopColor="#fff" stopOpacity=".06" /><stop offset=".9" stopColor="#fff" stopOpacity=".2" /><stop offset="1" stopColor="#7F9B95" stopOpacity=".55" /></linearGradient>
        <radialGradient id={`${id}f`}><stop offset="0" stopColor="#2B211C" stopOpacity=".34" /><stop offset="1" stopColor="#2B211C" stopOpacity="0" /></radialGradient>
        <clipPath id={`${id}up`}><path d={`M0 0H240V${WATER}H${CX + R}A${R} ${RY} 0 0 1 ${CX - R} ${WATER}H0Z`} /></clipPath>
        <clipPath id={`${id}in`}><path d={`M${CX - R + 2} ${WATER}V${FLOOR - 11}A${R - 2} ${RY} 0 0 0 ${CX + R - 2} ${FLOOR - 11}V${WATER}Z`} /></clipPath>
      </defs>

      <ellipse cx={CX + 5} cy={FLOOR} rx="52" ry="9" fill={`url(#${id}f)`} />

      {!vase && (
        <g transform="translate(0 8)">
          {list.map((s, i) => <Stalk key={i} s={s} id={id} />)}
          {ROOTS.slice(0, 12 + Math.min(14, n * 2)).map((d) => <path key={d} d={d} stroke="#C4693A" strokeOpacity=".8" strokeWidth="1" fill="none" strokeLinecap="round" />)}
          {pick && PEBBLES.filter((p) => p.y > FLOOR - 13).map((p, i) => <ellipse key={i} cx={CX + p.x * 1.25} cy={p.y + 1} rx={p.r} ry={p.r * 0.74} fill={`url(#${id}p${p.t})`} />)}
          {list.map((s, i) => <Shoots key={i} s={s} id={id} live={live} />)}
        </g>
      )}
      {vase && <>
      {/* vazonun arkası ve su */}
      <path d={`${side}Z`} fill={`url(#${id}g)`} />
      <ellipse cx={CX} cy={RIM} rx={R} ry={RY} fill="#fff" fillOpacity=".25" stroke="#8CA39D" strokeOpacity=".7" strokeWidth=".9" />
      <path d={`M${CX - R + 2} ${WATER}V${FLOOR - 11}A${R - 2} ${RY} 0 0 0 ${CX + R - 2} ${FLOOR - 11}V${WATER}Z`} fill={`url(#${id}w)`} />
      <ellipse cx={CX} cy={WATER} rx={R - 2} ry={RY - 0.6} fill="#E9F5F2" fillOpacity=".75" />

      {/* suyun içi: kırılma yüzünden dallar biraz kalın ve kaymış görünür */}
      <g clipPath={`url(#${id}in)`}>
        <g transform={`translate(${CX * -0.07 + 1.6} 0) scale(1.07 1)`} opacity=".9">{list.map((s, i) => <Stalk key={i} s={s} id={id} />)}</g>
        {ROOTS.slice(0, 12 + Math.min(14, n * 2)).map((d) => <path key={d} d={d} stroke="#C4693A" strokeOpacity=".75" strokeWidth=".9" fill="none" strokeLinecap="round" />)}
        {pick && <rect x={CX - R} y={BED + 2} width={R * 2} height="30" fill={shade(stone, -0.45)} />}
        {pick && PEBBLES.map((p, i) => <ellipse key={i} cx={CX + p.x} cy={p.y} rx={p.r} ry={p.r * 0.74} transform={`rotate(${f(p.rot)} ${f(CX + p.x)} ${f(p.y)})`} fill={`url(#${id}p${p.t})`} />)}
        <rect x={CX - R} y={WATER} width={R * 2} height="70" fill="#9CC8C2" opacity=".14" />
      </g>
      <path d={`M${CX - R + 2} ${WATER}A${R - 2} ${RY - 0.6} 0 0 0 ${CX + R - 2} ${WATER}`} fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth=".9" />

      {/* suyun üstü */}
      <g clipPath={`url(#${id}up)`}>
        {list.map((s, i) => <Stalk key={i} s={s} id={id} />)}
      </g>
      {list.map((s, i) => <Shoots key={i} s={s} id={id} live={live} />)}

      {/* vazonun önü: cam kenarı, kalın taban, ışık yansımaları */}
      <path d={side} fill="none" stroke="#7F9891" strokeOpacity=".75" strokeWidth="1" />
      <path d={`M${CX - R} ${FLOOR - 11}A${R} ${RY} 0 0 0 ${CX + R} ${FLOOR - 11}V${FLOOR - 7}A${R} ${RY} 0 0 1 ${CX - R} ${FLOOR - 7}Z`} fill="#CFE0DB" fillOpacity=".85" stroke="#fff" strokeOpacity=".6" strokeWidth=".5" />
      <path d={`M${CX - R} ${RIM}A${R} ${RY} 0 0 0 ${CX + R} ${RIM}`} fill="none" stroke="#fff" strokeWidth="1.7" />
      <path d={`M${CX - R} ${RIM + 0.9}A${R} ${RY} 0 0 0 ${CX + R} ${RIM + 0.9}`} fill="none" stroke="#7F9891" strokeOpacity=".6" strokeWidth=".6" />
      <path d={`M${CX - R + 5} ${RIM + 9}V${FLOOR - 18}`} stroke="#fff" strokeOpacity=".75" strokeWidth="3" strokeLinecap="round" />
      <path d={`M${CX - R + 10} ${RIM + 11}V${RIM + 48}`} stroke="#fff" strokeOpacity=".45" strokeWidth="1.2" strokeLinecap="round" />
      <path d={`M${CX + R - 4.5} ${RIM + 10}V${FLOOR - 24}`} stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" strokeLinecap="round" />
      </>}

      {dims && (
        <g fontFamily="'DM Sans', system-ui, sans-serif" fill="#1F3529">
          <path d={`M18 48V${FLOOR - 8}M13 48H23M13 ${FLOOR - 8}H23`} stroke="#1F3529" strokeWidth="1" fill="none" />
          <g transform="translate(18 222) rotate(-90)"><rect x="-40" y="-9" width="80" height="18" rx="9" fill="#1F3529" /><text textAnchor="middle" y="3.8" fontSize="10.5" fontWeight="600" fill="#FBF8F2">80–100 cm</text></g>
        </g>
      )}
    </svg>
  )
}
