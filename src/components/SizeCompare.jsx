import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import PlantArt, { plantHeightCm } from './PlantArt.jsx'
import { sprite } from './RoomView.jsx'
import { STAND_LIFT_CM } from '../data/products.js'

// Boy karşılaştırma: bitki, 170 cm'lik bir insanla aynı odada, gerçek oranlarıyla.
// Bitki görseli 3B modelden çizilir (seçilen saksı rengi, stand ve taşla); hazırlanırken çizim gösterilir.
const MAX = 200 // cm, cetvelin üst sınırı
const PERSON = 170

// İnsan silüeti: 50 × 170 birimlik kutuda, ayaklar y=170'te. Sade, cinsiyetsiz, rahat duruş.
function Person() {
  return (
    <g>
      <ellipse cx="25" cy="11.5" rx="9" ry="11" />
      <path d="M21.5 21h7l.8 6h-8.6z" />
      <path d="M10 30c1-3.5 5-5 9-5.5h12c4 .5 8 2 9 5.5l1.2 28c.2 6-1 13-2.4 19.5L39 92H11l-.8-14.5C8.8 71 7.6 64 7.8 58z" />
      <path d="M9.6 30.5c-2.8 1-3.6 3.6-3.8 7l-1.7 27c-.4 6 .2 13 1.4 19.6l1.6 9.4c.4 2 2.8 2 3 0l.3-9.5c.1-6.5-.2-13 .3-19.6l1.5-22z" />
      <path d="M40.4 30.5c2.8 1 3.6 3.6 3.8 7l1.7 27c.4 6-.2 13-1.4 19.6l-1.6 9.4c-.4 2-2.8 2-3 0l-.3-9.5c-.1-6.5.2-13-.3-19.6l-1.5-22z" />
      <path d="M11 90h13.3l-1 38.5-.9 36H14.6l-1.6-36z" />
      <path d="M25.7 90H39l-2 38.5-1.6 36h-7.8l-.9-36z" />
      <path d="M13.8 164h9c.6 0 1 .6 1 1.4V170H12.2v-2.6c0-1.9.7-3.4 1.6-3.4zM27.2 164h9c.9 0 1.6 1.5 1.6 3.4v2.6H26.2v-4.6c0-.8.4-1.4 1-1.4z" />
    </g>
  )
}

export default function SizeCompare({ product, potColor, pot, stand = '', stone = '', standHex = '#6B4429' }) {
  const art = useRef(null)
  const fig = useRef(null)
  const [top, setTop] = useState(0)
  const [sp, setSp] = useState(null)
  const [near, setNear] = useState(false)
  const lift = stand ? STAND_LIFT_CM : 0
  const plantCm = plantHeightCm(product)

  // 3B görseli hazırla (aynı seçim için bir kez çizilir, sonra önbellekten gelir)
  useEffect(() => setSp(null), [product])
  useEffect(() => {
    let live = true
    // Bölüm ekrana yaklaşınca çizilir; sayfa açılırken 3B görünümü bekletmesin.
    const t = setInterval(() => {
      const b = fig.current?.getBoundingClientRect()
      if (!b || b.top > window.innerHeight + 500 || b.bottom < -500) return
      clearInterval(t)
      setNear(true)
      sprite(product, pot, 28, stand, stone).then((s) => { if (live) setSp(s) }).catch(() => {})
    }, 400)
    return () => { live = false; clearInterval(t) }
  }, [product, pot, stand, stone])

  const total = sp ? Math.round(sp.heightCm) : plantCm + lift

  // Sahne: duvar, süpürgelik, ahşap zemin. 0..MAX cm → H birim.
  const W = 300, H = 300, U = H / MAX
  const floor = H + 30
  const VH = floor + 34
  const x0 = 186 // bitkinin ekseni
  const px = 92 // insanın sol kenarı

  // Yedek çizim: gerçek tepesini bulup kırpar, boyuna oturtur
  const artH = plantCm * U
  const artW = artH * (600 / (1000 - top))
  useLayoutEffect(() => {
    const el = art.current
    if (!el) return
    if (!top) { try { const y = Math.min(el.getBBox().y, 760); if (y) { setTop(y); return } } catch { /* yoksay */ } }
    el.setAttribute('x', x0 - artW / 2)
    el.setAttribute('y', floor - lift * U - artH)
    el.setAttribute('width', artW)
    el.setAttribute('height', artH)
    el.setAttribute('viewBox', `0 ${top} 600 ${1000 - top}`)
  })

  // 3B görsel ölçüleri: ayak noktası zemine, tepe noktası gerçek boya oturur
  let img = null
  if (sp) {
    const ih = (total * U) / (sp.footY - sp.topY)
    const iw = ih * (sp.w / sp.h)
    img = { x: x0 - sp.footX * iw, y: floor - sp.footY * ih, w: iw, h: ih }
  }
  const potW = (product.size === 'Büyük' ? 36 : 28) * U // saksı çapı (yaklaşık)
  const label = Math.min(x0 + Math.max(potW, 40) / 2 + 26, W - 50)

  return (
    <figure ref={fig} className="overflow-hidden rounded-2xl ring-1 ring-ink/5">
      <svg viewBox={`0 0 ${W} ${VH}`} className="block h-auto w-full" role="img" aria-label={`${product.name}, yerden yaklaşık ${total} cm; 170 cm boyunda bir insanla karşılaştırma`}>
        <defs>
          <linearGradient id="sc-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6F1E8" /><stop offset="1" stopColor="#ECE4D6" /></linearGradient>
          <linearGradient id="sc-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C9AE8A" /><stop offset="1" stopColor="#B89870" /></linearGradient>
          <radialGradient id="sc-light" cx=".18" cy=".1" r=".9"><stop offset="0" stopColor="#FFFDF7" stopOpacity=".9" /><stop offset="1" stopColor="#FFFDF7" stopOpacity="0" /></radialGradient>
          <radialGradient id="sc-shadow"><stop offset="0" stopColor="#3A2A18" stopOpacity=".45" /><stop offset="1" stopColor="#3A2A18" stopOpacity="0" /></radialGradient>
          <linearGradient id="sc-person" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5E6A62" /><stop offset="1" stopColor="#47524B" /></linearGradient>
        </defs>
        {/* duvar ve pencereden gelen ışık */}
        <rect width={W} height={floor} fill="url(#sc-wall)" />
        <rect width={W} height={floor} fill="url(#sc-light)" />
        {/* ahşap zemin */}
        <rect y={floor} width={W} height={VH - floor} fill="url(#sc-floor)" />
        {[0, 1, 2].map((i) => <line key={i} x1="0" x2={W} y1={floor + 9 + i * 9} y2={floor + 9 + i * 9} stroke="#8F7150" strokeOpacity=".25" strokeWidth=".6" />)}
        {[[34, 0], [150, 0], [262, 0], [80, 9], [205, 9], [120, 18], [245, 18], [20, 27], [175, 27]].map(([x, y]) => <line key={`${x}-${y}`} x1={x} x2={x} y1={floor + y} y2={floor + y + 9} stroke="#8F7150" strokeOpacity=".22" strokeWidth=".6" />)}
        {/* süpürgelik */}
        <rect y={floor - 8} width={W} height="8" fill="#FBF8F2" />
        <rect y={floor - 8} width={W} height=".8" fill="#000" opacity=".06" />
        <rect y={floor - 0.8} width={W} height=".8" fill="#000" opacity=".12" />

        {/* cetvel */}
        {[50, 100, 150, 200].map((c) => (
          <g key={c}>
            <line x1="34" x2={W - 8} y1={floor - c * U} y2={floor - c * U} stroke="#262B26" strokeOpacity=".07" strokeDasharray="2 4" />
            <text x="30" y={floor - c * U + 3} textAnchor="end" className="font-ui" fill="#262B26" fillOpacity=".42" fontSize="8">{c} cm</text>
          </g>
        ))}

        {/* insan ve gölgesi */}
        <ellipse cx={px + 25 * U} cy={floor + 1.5} rx={22 * U} ry="3.2" fill="url(#sc-shadow)" />
        <g transform={`translate(${px} ${floor - PERSON * U}) scale(${U})`} fill="url(#sc-person)" fillOpacity=".55"><Person /></g>
        <text x={px + 25 * U} y={floor + 24} textAnchor="middle" className="font-ui" fill="#262B26" fillOpacity=".6" fontSize="8.5">170 cm</text>

        {/* bitkinin gölgesi */}
        <ellipse cx={x0} cy={floor + 1.5} rx={potW * 0.75} ry="3.6" fill="url(#sc-shadow)" />

        {sp ? (
          <image href={sp.url} x={img.x} y={img.y} width={img.w} height={img.h} className="animate-[pagein_0.5s_ease]" />
        ) : (
          <g opacity=".9">
            {lift > 0 && (
              <g fill={standHex}>
                <rect x={x0 - artW * 0.2} y={floor - lift * U} width={artW * 0.4} height="3" rx="1" />
                <rect x={x0 - artW * 0.17} y={floor - lift * U} width="3" height={lift * U} rx="1" />
                <rect x={x0 + artW * 0.17 - 3} y={floor - lift * U} width="3" height={lift * U} rx="1" />
              </g>
            )}
            {near && <PlantArt ref={art} product={product} potColor={potColor} />}
          </g>
        )}

        {/* boy oku ve etiketi */}
        <g stroke="#1F3529" strokeWidth=".9" fill="none" strokeLinecap="round">
          <line x1={label - 8} x2={label - 8} y1={floor - total * U + 1} y2={floor - 1} />
          <line x1={label - 12} x2={label - 4} y1={floor - total * U} y2={floor - total * U} />
          <line x1={label - 12} x2={label - 4} y1={floor} y2={floor} />
          <line x1={x0} x2={label - 12} y1={floor - total * U} y2={floor - total * U} strokeDasharray="1.5 2.5" strokeOpacity=".5" />
        </g>
        {lift > 0 && (
          <g>
            <line x1={x0 - potW * 0.5 - 7} x2={x0 - potW * 0.5 - 7} y1={floor - lift * U} y2={floor - 1} stroke="#1F3529" strokeWidth=".9" />
            <line x1={x0 - potW * 0.5 - 10} x2={x0 - potW * 0.5 + 4} y1={floor - lift * U} y2={floor - lift * U} stroke="#1F3529" strokeWidth=".9" />
            <text x={x0} y={floor + 24} textAnchor="middle" className="font-ui" fill="#1F3529" fontSize="8.5" fontWeight="600">stand {lift} cm</text>
          </g>
        )}
        <g transform={`translate(${label - 2} ${floor - (total * U) / 2})`}>
          <rect x="0" y="-11" width="46" height="22" rx="11" fill="#1F3529" />
          <text x="23" y="3.6" textAnchor="middle" fill="#FBF8F2" className="font-ui" fontSize="10" fontWeight="600">{total} cm</text>
        </g>
      </svg>
      {lift > 0 && (
        <dl className="grid grid-cols-3 divide-x divide-ink/10 bg-sand/70 pt-4 text-center font-ui">
          {[['Bitki boyu', total - lift], ['Stand boyu', lift], ['Toplam boy', total]].map(([t, v]) => <div key={t}><dd className="font-serif text-2xl leading-none text-ink">{v} cm</dd><dt className="mt-1 text-xs text-ink/65">{t}</dt></div>)}
        </dl>
      )}
      <figcaption className="bg-sand/70 px-4 py-3 text-center font-ui text-xs leading-relaxed text-ink/65">
        {lift ? 'Bitki boyu saksısıyla birlikte ölçülür.' : `Bitki boyu saksısıyla birlikte yaklaşık ${total} cm.`} Yanındaki silüet 170 cm. Her bitki doğal olarak biraz farklı büyür; ölçüler yaklaşıktır.
      </figcaption>
    </figure>
  )
}
