import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { img, SAME_DAY_CUTOFF, SALES_OPEN } from '../data/products.js'

const TURN = 8000 // bir slaytın ekranda kalma süresi (ms)
const photo = (key) => ({ wide: img(key, 2000, 1000), tall: img(key, 900, 1250) })

// İlk slayt mağazanın ne sattığını anlatır (en çok o görülür), ardından kampanyalar gelir. tab: alttaki kısa ad
const slides = [
  { tab: 'Salon bitkileri', pic: photo('shade-room'), alt: 'Güneşli bir salonda, gölgesi duvara düşen yucca', eyebrow: SALES_OPEN ? 'Kendi kendini sulayan saksılarda' : 'Çok yakında satışta', title: <>Evinize düşen<br />en güzel gölge</>, text: 'Özenle seçilmiş salon bitkileri, kapınıza saksısına dikilmiş ve sulanmış olarak gelir.', cta: [SALES_OPEN ? 'Alışverişe başlayın' : 'Bitkileri keşfedin', '/bitkiler'], more: ['Büyük bitkiler', '/bitkiler?boyut=Büyük'] },
  { tab: 'Mutfak Bahçesi', pic: { wide: '/static/mutfak/sahne-genis.webp', tall: '/static/mutfak/sahne-dik.webp' }, pos: 'object-top md:object-[78%_50%] lg:object-[50%_60%]', own: true, alt: 'Güneş alan mutfak tezgâhında fesleğen, biber ve nane dikili üçlü saksı seti', eyebrow: 'Yeni · Mutfak Bahçesi', title: <>Mutfağınıza<br />küçük bir bahçe</>, text: 'Bitkilerini siz seçin, biz dikip gönderelim. Suyunu kendi haznesinden içer.', cta: ['Setinizi kurun', '/mutfak-bahcesi'] },
  { tab: 'Aynı gün teslimat', pic: photo('size-buyuk'), alt: 'Salonda büyük bir salon bitkisi', eyebrow: 'Bursa içi', title: <>Bursa’ya<br />aynı gün teslimat</>, text: SALES_OPEN ? `Hafta içi ${SAME_DAY_CUTOFF}’e kadar verdiğiniz siparişi kendi ekibimizle aynı gün kapınıza getiriyoruz.` : `Satışa açıldığımızda, hafta içi ${SAME_DAY_CUTOFF}’e kadar verdiğiniz siparişi kendi ekibimiz aynı gün kapınıza getirecek.`, cta: [SALES_OPEN ? 'Hemen sipariş verin' : 'Bitkilere göz atın', '/bitkiler'] },
  { tab: 'Odanızda görün', pic: photo('home-hero'), alt: 'Odada duran bir bitki', eyebrow: 'Yeni · 3B', title: <>Almadan önce<br />odanızda görün</>, text: 'Her bitkiyi telefon kameranızla, gerçek boyuyla odanıza yerleştirin. Nereye yakışacağını görün, sonra karar verin.', cta: ['Odanızda deneyin', null], more: ['Bitkinizi seçin', '/bitkiler'] },
]
const LAST = slides.length - 1

// Ana görsel. Telefonda kendiliğinden kaymaz, parmakla kaydırılır. Bilgisayarda yavaşça bir tur atıp başa döner;
// fare üstündeyken bekler, ziyaretçi bir kez dokununca bir daha kendiliğinden ilerlemez.
export default function Hero({ roomTo }) {
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(() => window.matchMedia('(min-width: 768px) and (hover: hover)').matches)
  const [hover, setHover] = useState(false)
  const [rest, setRest] = useState(false) // öteki slaytların fotoğrafları ilki yüklendikten sonra gelir
  const track = useRef(null), drag = useRef(null)
  const place = (px = 0, ms = 750) => { const t = track.current; if (!t) return; t.style.transition = ms ? `transform ${ms}ms cubic-bezier(.22,.8,.24,1)` : 'none'; t.style.transform = `translate3d(calc(${-i * 100}% + ${px}px),0,0)` }
  const go = (n) => { setAuto(false); setI(Math.max(0, Math.min(LAST, n))) }

  useEffect(() => { place() }, [i])
  useEffect(() => { const t = setTimeout(() => setRest(true), 900); return () => clearTimeout(t) }, [])
  useEffect(() => {
    if (!auto || hover) return
    const t = setTimeout(() => { if (i === LAST) setAuto(false); setI(i === LAST ? 0 : i + 1) }, TURN)
    return () => clearTimeout(t)
  }, [auto, hover, i])
  // Telefonda bir kez hafifçe kıpırdar: yanında başka slayt olduğu anlaşılsın
  useEffect(() => {
    if (auto || i) return
    const t = [setTimeout(() => { if (!drag.current) place(-46, 600) }, 2600), setTimeout(() => { if (!drag.current) place(0, 700) }, 3250)]
    return () => t.forEach(clearTimeout)
  }, [i])

  const start = (e) => { const p = e.touches[0]; drag.current = { x: p.clientX, y: p.clientY, dx: 0, on: null } }
  const move = (e) => {
    const d = drag.current; if (!d) return
    const p = e.touches[0], dx = p.clientX - d.x
    if (d.on === null && Math.hypot(dx, p.clientY - d.y) > 8) d.on = Math.abs(dx) > Math.abs(p.clientY - d.y)
    if (!d.on) return
    d.dx = (i === 0 && dx > 0) || (i === LAST && dx < 0) ? dx * 0.3 : dx
    place(d.dx, 0)
  }
  const end = () => {
    const d = drag.current; drag.current = null
    if (!d?.on) return
    const to = Math.max(0, Math.min(LAST, i + (d.dx < -50 ? 1 : d.dx > 50 ? -1 : 0)))
    if (to === i) place(0, 400); else go(to)
  }

  return (
    <section className="relative h-[80svh] max-h-[680px] min-h-[560px] touch-pan-y overflow-hidden bg-moss md:h-[72svh] md:max-h-[720px] md:min-h-[480px]" aria-roledescription="slayt gösterisi" aria-label="Öne çıkanlar"
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}
      onTouchStart={start} onTouchMove={move} onTouchEnd={end} onTouchCancel={end}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1) }}>
      <div ref={track} className="flex h-full will-change-transform">
        {slides.map((s, n) => {
          const on = n === i, rise = (ms) => ({ transition: `opacity .7s ease ${on ? ms : 0}ms, transform .8s cubic-bezier(.22,.8,.24,1) ${on ? ms : 0}ms`, opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(18px)' })
          return (
            <div key={s.tab} className="relative h-full w-full shrink-0 overflow-hidden" role="group" aria-roledescription="slayt" aria-label={`${n + 1} / ${slides.length}: ${s.tab}`} aria-hidden={!on} {...(on ? {} : { inert: '' })}>
              {(n === 0 || rest) && (
                <picture>
                  <source media="(max-width: 767px)" srcSet={s.pic.tall} />
                  <img src={s.pic.wide} alt={s.alt} draggable="false" fetchpriority={n ? 'low' : 'high'} className={`absolute inset-0 h-full w-full object-cover ${s.pos || ''}`} style={{ transform: on ? 'scale(1.045)' : 'scale(1)', transition: `transform ${TURN + 1000}ms ease-out` }} />
                </picture>
              )}
              <div className={`absolute inset-0 bg-gradient-to-t from-black/90 to-transparent md:bg-gradient-to-r md:to-transparent ${s.own ? 'from-15% via-black/60 via-45% to-[62%] md:from-0% md:from-black/70 md:via-black/35 md:via-35% md:to-55%' : 'via-black/40 md:from-black/70 md:via-black/30'}`} />
              <div className="container-x relative flex h-full flex-col justify-end pb-24 text-cream md:justify-center md:pb-14">
                <p style={rise(120)} className={`${s.own ? 'hidden md:block ' : ''}font-ui text-xs font-medium uppercase tracking-[0.2em] text-brass-light`}>{s.eyebrow}</p>
                <h2 style={rise(200)} className="h-display mt-3 max-w-2xl text-[2.75rem] sm:text-6xl lg:text-7xl">{s.title}</h2>
                <p style={rise(290)} className="mt-3 max-w-md font-ui text-[15px] leading-relaxed text-cream/90 md:mt-4 md:max-w-[25rem] md:text-base">{s.text}</p>
                <div style={rise(380)} className="mt-5 flex flex-wrap items-center gap-3 md:mt-7">
                  <Link to={s.cta[1] ?? roomTo} className="btn-light">{s.cta[0]}</Link>
                  {s.more && <Link to={s.more[1]} className="btn border border-cream/50 text-cream hover:bg-cream/10">{s.more[0]}</Link>}
                </div>
              </div>
              {s.own && <p className="absolute left-5 top-3 font-ui md:left-auto md:right-4 text-[11px] text-cream/75">Tasarım görseli</p>}
            </div>
          )
        })}
      </div>

      <div className="absolute inset-x-0 bottom-0 md:bg-gradient-to-t md:from-black/75 md:to-transparent md:pt-16">
        <div className="container-x flex items-end gap-3 pb-4 pr-20 sm:pr-24 md:pb-5 lg:pr-24">
          <div className="grid min-w-0 flex-1 grid-cols-4 gap-2 md:max-w-2xl md:gap-5">
            {slides.map((s, n) => (
              <button key={s.tab} onClick={() => go(n)} aria-current={n === i} className={`group flex min-h-11 flex-col justify-start gap-2 text-left font-ui text-[11px] leading-tight transition-colors md:text-sm ${n === i ? 'font-medium text-cream' : 'text-cream/75 hover:text-cream'}`}>
                <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-cream/35 group-hover:bg-cream/50">
                  {n === i && <span key={`${i}${auto}`} className="absolute inset-0 origin-left rounded-full bg-cream" style={auto ? { animation: `herobar ${TURN}ms linear both`, animationPlayState: hover ? 'paused' : 'running' } : undefined} />}
                </span>
                {s.tab}
              </button>
            ))}
          </div>
          <div className="ml-auto hidden gap-2 md:flex">
            {[[-1, 'Önceki', 'M15 18l-6-6 6-6'], [1, 'Sonraki', 'M9 18l6-6-6-6']].map(([d, t, p]) => (
              <button key={d} onClick={() => go((i + d + slides.length) % slides.length)} aria-label={t} className="grid h-11 w-11 place-items-center rounded-full bg-cream/15 text-cream backdrop-blur transition hover:bg-cream/30"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={p} /></svg></button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
