import { useId, useLayoutEffect, useRef, useState } from 'react'
import PlantArt, { plantHeightCm } from './PlantArt.jsx'

// Çizimin boş üst kısmını ölçüp kırpar, bitkiyi gerçek boyuyla zemine oturtur.
function Standing({ product, potColor, x, floor, unit, on, onPick }) {
  const ref = useRef(null)
  const [top, setTop] = useState(0)
  const h = plantHeightCm(product) * unit
  const w = h * (600 / (1000 - top))
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (!top) { try { const y = Math.min(el.getBBox().y, 760); if (y) { setTop(y); return } } catch { /* yoksay */ } }
    const set = { x: x - w / 2, y: floor - h, width: w, height: h, viewBox: `0 ${top} 600 ${1000 - top}`, overflow: 'visible' }
    Object.entries(set).forEach(([k, v]) => el.setAttribute(k, v))
  })
  return <g onClick={onPick} style={{ opacity: on ? 1 : 0.28, transition: 'opacity .4s', cursor: onPick && 'pointer' }}><ellipse cx={x} cy={floor + 1} rx={product.size === 'Büyük' ? 34 : 27} ry="4.5" fill="#262B26" opacity=".16" /><PlantArt ref={ref} product={product} potColor={potColor} /></g>
}

function Props({ kind }) {
  if (kind === 'pencere') return (
    <g><path d="M150 34L300 34L360 250H120Z" fill="#FFF6DC" opacity=".55" /><rect x="112" y="24" width="136" height="120" rx="4" fill="#FBF8F2" /><rect x="119" y="31" width="58" height="106" fill="#D5E8EC" /><rect x="183" y="31" width="58" height="106" fill="#D5E8EC" /><circle cx="216" cy="56" r="13" fill="#F2C75C" /></g>
  )
  if (kind === 'lamba') return (
    <g><path d="M288 66L338 66L360 250H258Z" fill="#FFF3CF" opacity=".4" /><path d="M312 70V248M294 250H330" stroke="#4A4438" strokeWidth="3" strokeLinecap="round" /><path d="M298 40H326L342 74H282Z" fill="#FBF3DE" /></g>
  )
  if (kind === 'tablo') return (
    <g><rect x="212" y="30" width="62" height="78" fill="#FBF8F2" stroke="#B08D57" strokeWidth="3" /><path d="M243 92C226 76 230 56 243 44C256 56 260 76 243 92ZM243 98V56" fill="#9DAE94" stroke="#5B7263" strokeWidth="1.4" /><rect x="286" y="46" width="44" height="54" fill="#FBF8F2" stroke="#B08D57" strokeWidth="3" /><circle cx="308" cy="73" r="12" fill="#D9A78C" /></g>
  )
  return null
}
// Oturan kedi: öne bakar, kuyruğu yana kıvrılır.
const Cat = ({ floor }) => (
  <g transform={`translate(316 ${floor + 7}) scale(.92)`} fill="#8B6B52">
    <path d="M17-5C34-3 38-16 31-25" stroke="#8B6B52" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M-18 0C-21-20-13-38 0-38S21-20 18 0Z" /><circle cy="-46" r="14" /><path d="M-13-50L-12-67L-2-58ZM13-50L12-67L2-58Z" />
    <path d="M-7 0C-9-12-6-24 0-24S9-12 7 0Z" fill="#E9D8C6" />
    <g fill="#262B26"><circle cx="-5" cy="-47" r="1.7" /><circle cx="5" cy="-47" r="1.7" /><path d="M-2-42H2L0-39.5Z" /></g>
  </g>
)

// Setin bitkilerini aynı odada, birbirine göre gerçek boylarıyla gösterir. active verilirse seçilmeyen bitkiler soluk çizilir.
export default function PlantScene({ items, active, onPick, potColor, scene, bg, label, className = '' }) {
  const id = useId().replace(/:/g, '')
  const floor = 250
  const unit = Math.min(2.2, 205 / Math.max(...items.map((i) => plantHeightCm(i.p))))
  return (
    <svg viewBox="0 0 360 290" preserveAspectRatio="xMidYMax slice" className={className} role="img" aria-label={label}>
      <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor={bg[0]} /><stop offset="1" stopColor={bg[1]} /></linearGradient></defs>
      <rect x="-200" y="-200" width="760" height="450" fill={`url(#${id})`} />
      <rect x="-200" y={floor - 10} width="760" height="50" fill="#C4A781" />
      <rect x="-200" y={floor - 18} width="760" height="8" fill="#FBF8F2" opacity=".9" />
      <Props kind={scene} />
      {items.map((i, n) => <Standing key={i.p.id} product={i.p} potColor={potColor} x={i.x * 360} floor={floor + 4 + n * 5} unit={unit} on={!active || active.includes(i.p.id)} onPick={onPick && (() => onPick(i.p.id))} />)}
      {scene === 'kedi' && <Cat floor={floor + 10} />}
    </svg>
  )
}
