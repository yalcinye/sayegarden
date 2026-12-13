import { useLayoutEffect, useRef, useState } from 'react'
import PlantArt, { plantHeightCm } from './PlantArt.jsx'
import { STAND_LIFT_CM } from '../data/products.js'

// Boy karşılaştırma: bitki, 170 cm'lik bir insan silüetinin yanında gerçek oranıyla.
// Çizimin üst sınırı ölçülüp kırpılır; böylece bitki tam olarak yazılan boyda görünür.
const MAX = 200 // cm, cetvelin üst sınırı
const PERSON = 170

// Sade, cinsiyetsiz insan silüeti (0..170 birim yükseklik, ayaklar y=170'te)
const Person = () => (
  <g fill="#262B26" fillOpacity=".13">
    <circle cx="25" cy="11" r="10.5" />
    <path d="M25 23c-8 0-14.5 3-16.5 9.5L4 64c-.6 3.2 1.6 5 3.6 5 2 0 3.3-1.2 3.8-3.4L15 44v40l-1.4 81c0 3 2 5 4.5 5s4.3-1.6 4.6-4.4L25 98l2.3 67.6c.3 2.8 2.1 4.4 4.6 4.4s4.5-2 4.5-5L35 84V44l3.6 21.6c.5 2.2 1.8 3.4 3.8 3.4s4.2-1.8 3.6-5l-4.5-31.5C39.5 26 33 23 25 23z" />
  </g>
)

export default function SizeCompare({ product, potColor, stand = '', standHex = '#6B4429' }) {
  const art = useRef(null)
  const [top, setTop] = useState(0)
  const lift = stand ? STAND_LIFT_CM : 0
  const plantCm = plantHeightCm(product)
  const total = plantCm + lift

  // Çizimin gerçek tepesini bul (yapraklar viewBox'tan taşabilir ya da altta kalabilir)
  useLayoutEffect(() => {
    const el = art.current
    if (!el) return
    try {
      const b = el.getBBox()
      setTop(Math.min(b.y, 760))
    } catch { setTop(0) }
  }, [product])

  // Grafik alanı: 0..MAX cm → 0..H birim
  const H = 300, U = H / MAX
  const W = 260
  const floor = H + 24
  const artH = plantCm * U // saksının altından yaprak ucuna
  const artW = artH * (600 / (1000 - top))
  const x0 = 150
  // PlantArt kendi <svg>'sidir: konumunu ve kırpmasını doğrudan öğelerine yazıyoruz
  useLayoutEffect(() => {
    const el = art.current
    if (!el) return
    el.setAttribute('x', x0 - artW / 2)
    el.setAttribute('y', floor - lift * U - artH)
    el.setAttribute('width', artW)
    el.setAttribute('height', artH)
    el.setAttribute('viewBox', `0 ${top} 600 ${1000 - top}`)
  })

  return (
    <figure className="rounded-2xl bg-sand/70 p-4 sm:p-6">
      <svg viewBox={`-16 0 ${W + 16} ${floor + 16}`} className="mx-auto block h-auto w-full max-w-md" role="img" aria-label={`${product.name}, saksısıyla yaklaşık ${total} cm; 170 cm boyunda bir insanla karşılaştırma`}>
        {/* cetvel */}
        {[0, 50, 100, 150, 200].map((c) => (
          <g key={c}>
            <line x1="26" x2={W - 6} y1={floor - c * U} y2={floor - c * U} stroke="#262B26" strokeOpacity={c ? 0.08 : 0.35} strokeDasharray={c ? '2 4' : undefined} />
            <text x="22" y={floor - c * U + 3} textAnchor="end" className="fill-ink/45 font-ui" fontSize="8.5">{c} cm</text>
          </g>
        ))}
        {/* insan */}
        <g transform={`translate(46 ${floor - PERSON * U}) scale(${U})`}><Person /></g>
        <text x={46 + 25 * U} y={floor + 12} textAnchor="middle" className="fill-ink/50 font-ui" fontSize="8.5">170 cm</text>
        {/* stand */}
        {lift > 0 && (
          <g fill={standHex}>
            <rect x={x0 - artW * 0.2} y={floor - lift * U} width={artW * 0.4} height="3" rx="1" />
            <rect x={x0 - artW * 0.17} y={floor - lift * U} width="3" height={lift * U} rx="1" />
            <rect x={x0 + artW * 0.17 - 3} y={floor - lift * U} width="3" height={lift * U} rx="1" />
          </g>
        )}
        {/* bitki */}
        <PlantArt ref={art} product={product} potColor={potColor} />
        {/* boy oku */}
        <g stroke="#1F3529" strokeWidth="1" fill="none">
          <line x1={x0 + artW / 2 + 14} x2={x0 + artW / 2 + 14} y1={floor - total * U} y2={floor} />
          <line x1={x0 + artW / 2 + 10} x2={x0 + artW / 2 + 18} y1={floor - total * U} y2={floor - total * U} />
          <line x1={x0 + artW / 2 + 10} x2={x0 + artW / 2 + 18} y1={floor} y2={floor} />
        </g>
        <g transform={`translate(${Math.min(x0 + artW / 2 + 20, W - 44)} ${floor - (total * U) / 2})`}>
          <rect x="0" y="-10" width="42" height="20" rx="10" fill="#1F3529" />
          <text x="21" y="3.5" textAnchor="middle" fill="#FBF8F2" className="font-ui" fontSize="9.5" fontWeight="600">~{total} cm</text>
        </g>
      </svg>
      <figcaption className="mt-3 text-center font-ui text-xs text-ink/60">
        Saksısıyla birlikte yaklaşık {plantCm} cm{lift ? `; standla yerden ${total} cm` : ''}. Her bitki doğal olarak biraz farklı büyür.
      </figcaption>
    </figure>
  )
}
