import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { SALES_OPEN, SAME_DAY_CUTOFF } from '../data/products.js'
import { coldSeason, orderDates, longDay, dayRange } from '../lib/coldCheck.js'

const MOSS = '#1F3529', LEAF = '#4E7A54', LIGHT = '#7FA27C', LINE = '#C9D3C2'

// Küçük saksılı bitki; tabanı (0,0) noktasıdır.
function Plant({ pot, x = 0, y = 0, s = 1, tag }) {
  const L = 'M0 0C-11-9-12-27 0-38C12-27 11-9 0 0Z'
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g data-a={tag}>
        {[[-52, 0.8, LIGHT], [52, 0.8, LIGHT], [-26, 1, LEAF], [28, 0.98, LEAF], [0, 1.16, '#386343']].map(([r, k, c]) => (
          <g key={r} transform={`translate(0 -22) rotate(${r}) scale(${k})`}><path d={L} fill={c} /><path d="M0 0V-31" stroke="#fff" strokeOpacity=".35" strokeWidth="1" /></g>
        ))}
      </g>
      <path d="M-15-24H15L12 0H-12Z" fill={pot} /><path d="M4-24H15L12 0H3Z" fill="#000" opacity=".1" />
    </g>
  )
}

// Şans bambusu: üç dal. wrap: yola hazır, kökleri sarılı; vase: suda, cam vazoda. Tabanı (0,0) noktasıdır.
function Stalks({ x = 0, y = 0, s = 1, tag, wrap, vase, stone }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g data-a={tag}>
        {[[-6, 46, -4, LIGHT], [6, 42, 5, LIGHT], [0, 53, 0, LEAF]].map(([dx, h, r, c]) => (
          <g key={dx} transform={`translate(${dx} -3) rotate(${r})`}>
            <path d={`M0 0V${-h}`} stroke={c} strokeWidth="4.4" strokeLinecap="round" />
            {[12, 23, 34].map((n) => <path key={n} d={`M-2.6 ${-n}H2.6`} stroke="#E3E8DC" strokeWidth="1.1" />)}
            {[-62, 58, -22, 24].map((a) => <path key={a} transform={`translate(0 ${2 - h}) rotate(${a})`} d="M0 0C-4-6-3-15 0-22C3-15 4-6 0 0Z" fill={c === LEAF ? '#386343' : LEAF} />)}
          </g>
        ))}
      </g>
      {wrap && <><path d="M-12-18Q0-22 12-18L10 0H-10Z" fill="#E9DFCB" /><path d="M-11.6-12Q0-9 11.6-12" stroke="#B08D57" strokeWidth="1.8" fill="none" /></>}
      {vase && <>
        <path d="M-13-17H13V0H-13Z" fill="#8FBCCB" opacity=".4" />
        {stone && [-9, -3, 3, 9, -6, 0, 6].map((c, i) => <ellipse key={i} cx={c} cy={i < 4 ? -2.4 : -5.6} rx="3.4" ry="2.3" fill={stone} stroke="#000" strokeOpacity=".12" strokeWidth=".6" />)}
        <path d="M-13-27V0H13V-27" fill="none" stroke="#8FA9A6" strokeWidth="1.5" strokeLinejoin="round" />
      </>}
    </g>
  )
}

// Beyaz, dik Saye kutusu; tabanı (0,0) noktasıdır.
const Parcel = ({ x, y, s = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M22-74L34-80V-6L22 0Z" fill="#CDD7C7" /><path d="M-22-74L-10-80H34L22-74Z" fill="#E4EADF" />
    <rect x="-22" y="-74" width="44" height="74" fill="#FDFDFB" />
    <rect x="-22" y="-64" width="44" height="5" fill={MOSS} />
    {children}
  </g>
)

const scenes = {
  sec: ({ pot, bamboo, kitchen }) => (
    <>
      <rect x="66" y="14" width="68" height="122" rx="11" fill={MOSS} />
      <rect x="71" y="21" width="58" height="108" rx="6" fill="#FBF8F2" />
      {bamboo
        ? <><Stalks x={100} y={84} s={0.74} tag="sway" vase={bamboo.vase} stone={bamboo.stone} /><text x="100" y="100" textAnchor="middle" fontSize="11" fontWeight="600" fill={MOSS}>{bamboo.n} dal</text></>
        : <><Plant pot={pot} x={100} y={82} s={0.86} tag="sway" />{kitchen ? <text x="100" y="99" textAnchor="middle" fontSize="11" fontWeight="600" fill={MOSS}>{kitchen} saksı</text> : ['#E3D5BC', '#C2683F', '#2B2D2A', '#9DAE94'].map((c, i) => <circle key={c} cx={82 + i * 12} cy="96" r="3.8" fill={c} />)}</>}
      <g data-a="tap" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><rect x="79" y="107" width="42" height="13" rx="6.5" fill={MOSS} /><path d="M95 113.5l3 3 6-6" stroke="#FBF8F2" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
    </>
  ),
  hazirla: ({ pot, warm, bamboo }) => (
    <>
      <rect x="18" y="122" width="164" height="6" rx="3" fill="#B99068" />
      {bamboo ? <Stalks x={64} y={122} s={1.3} tag="sway" wrap /> : <Plant pot={pot} x={74} y={122} s={1.12} tag="sway" />}
      {!bamboo && <g data-a="can"><path d="M22 46h22v20H22z" fill={LIGHT} /><path d="M22 50c-9 0-9 13 0 13" fill="none" stroke={LIGHT} strokeWidth="3" /><path d="M44 58l14-12" stroke={LIGHT} strokeWidth="4" strokeLinecap="round" /></g>}
      {!bamboo && [0, 1, 2].map((i) => <circle key={i} data-a={`drop${i}`} cx={62 + i * 3} cy="54" r="1.8" fill="#6FA0B4" />)}
      <Parcel x={138} y={122}>
        {warm && <g><rect x="-13" y="-42" width="26" height="22" rx="4" fill="#C2683F" /><path data-a="heat" d="M-6-26c-3-3 3-6 0-10M0-26c-3-3 3-6 0-10M6-26c-3-3 3-6 0-10" stroke="#FBEFD9" strokeWidth="1.7" fill="none" strokeLinecap="round" /></g>}
      </Parcel>
    </>
  ),
  yol: () => (
    <>
      <path d="M0 108C40 78 70 88 104 100C140 70 170 82 200 96V128H0Z" fill="#D3DECB" />
      <rect x="0" y="120" width="200" height="30" fill="#8C978A" />
      <path data-a="road" d="M-60 135H260" stroke="#F3EFE4" strokeWidth="2.5" strokeDasharray="16 14" />
      <g data-a="van">
        <path d="M44 72h70v50H44z" fill="#FDFDFB" /><path d="M114 84h22l18 20v18h-40z" fill="#FDFDFB" /><path d="M120 89h14l12 14h-26z" fill="#BBD0D6" />
        <rect x="44" y="110" width="110" height="5" fill={MOSS} />
        <g transform="translate(79 90) scale(.42)">{[18, 108, 198, 288].map((a) => <path key={a} d="M0-2C-3-8-16-12-16-22C-16-29-11-32-7-32C-3-32 0-30 0-26C0-30 3-32 7-32C11-32 16-29 16-22C16-12 3-8 0-2Z" fill={MOSS} transform={`rotate(${a})`} />)}</g>
      </g>
      {[68, 134].map((x) => <g key={x}><circle cx={x} cy="123" r="10" fill="#262B26" /><circle cx={x} cy="123" r="4" fill="#C9D3C2" /></g>)}
    </>
  ),
  kapi: ({ pot, bamboo }) => (
    <>
      <rect x="22" y="16" width="62" height="112" rx="3" fill={MOSS} /><rect x="30" y="25" width="46" height="38" rx="2" fill="#31503E" /><rect x="30" y="70" width="46" height="48" rx="2" fill="#31503E" /><circle cx="78" cy="78" r="2.6" fill="#CDB083" />
      <rect x="10" y="128" width="180" height="4" rx="2" fill="#B99068" />
      {bamboo ? <Stalks x={122} y={128} s={1.12} tag="sway" vase stone={bamboo.stone} /> : <Plant pot={pot} x={122} y={128} s={1.2} tag="sway" />}
      <g stroke="#B08D57" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M92 66V56h10M142 56h10v10M152 124v7M92 124v7" /></g>
      <g transform="translate(172 92)"><rect x="-11" y="-20" width="22" height="40" rx="4" fill="#262B26" /><rect x="-8.5" y="-16" width="17" height="30" rx="2" fill="#E3E8DC" /><circle cx="0" cy="-1" r="4.5" fill={LEAF} /></g>
      <rect data-a="flash" x="0" y="0" width="200" height="150" fill="#fff" opacity="0" />
    </>
  ),
}

const STEP = 2600 // her adımın süresi (ms)

// bamboo: { n, vase, stone } verilirse adımlar şans bambusuna göre yazılır (saksı yok, suda yaşar).
// Ürün sayfası: siparişin eve gelişi dört adımda. Tarihler bugüne göre hesaplanır.
// Hareket, telefon ayarlarından etkilenmemesi için kare kare yazılır.
export default function OrderJourney({ pot, bamboo, kitchen }) {
  const [bursa, setBursa] = useState(false)
  const [on, setOn] = useState(0)
  const root = useRef(null)
  useEffect(() => {
    let raf = 0, start = 0, last = -1, looked = -1e9, near = true
    const el = (k) => root.current.querySelectorAll(`[data-a="${k}"]`)
    const set = (k, name, v) => el(k).forEach((x) => x.setAttribute(name, v))
    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      if (!root.current) return
      // Bölüm ekranda değilken hareket durur: 3B görünümün hızını yemesin.
      if (now - looked > 250) { looked = now; const b = root.current.getBoundingClientRect(); near = b.bottom > -150 && b.top < window.innerHeight + 150 }
      if (!near) return
      if (!start) start = now
      const t = now - start, i = Math.floor(t / STEP) % 4, u = (t % STEP) / STEP
      if (i !== last) { last = i; setOn(i) }
      const p = ((i + u) / 4) * 100
      root.current.style.setProperty('--yol', `${p.toFixed(2)}%`)
      set('sway', 'transform', `rotate(${(Math.sin(t / 700) * 2).toFixed(2)} 0 -22)`)
      set('road', 'stroke-dashoffset', ((t / 14) % 30).toFixed(1))
      set('van', 'transform', `translate(0 ${(Math.sin(t / 90) * 0.7).toFixed(2)})`)
      set('can', 'transform', `rotate(${(16 + Math.sin(t / 500) * 4).toFixed(2)} 34 56)`)
      for (const n of [0, 1, 2]) { const d = (t / 750 + n / 3) % 1; set(`drop${n}`, 'transform', `translate(${(d * 3).toFixed(1)} ${(d * 34).toFixed(1)})`); set(`drop${n}`, 'opacity', (1 - d).toFixed(2)) }
      set('heat', 'opacity', (0.65 + Math.sin(t / 420) * 0.35).toFixed(2))
      set('tap', 'transform', `translate(0 ${i === 0 && u > 0.45 && u < 0.6 ? 1.5 : 0})`)
      set('flash', 'opacity', i === 3 && u > 0.4 && u < 0.62 ? (0.75 * (1 - (u - 0.4) / 0.22)).toFixed(2) : '0')
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const d = orderDates()
  const warm = coldSeason() && !bursa
  const extras = bamboo && [bamboo.vase && 'Cam vazo', bamboo.stone && (bamboo.vase ? 'taş' : 'Taş')].filter(Boolean).join(' ve ')
  const steps = [
    { art: 'sec', when: longDay(d.now), title: 'Siz seçersiniz', text: kitchen ? 'Setin boyunu ve her saksının bitkisini seçersiniz.' : bamboo ? 'Dal adedini, isterseniz cam vazoyu ve taşı seçersiniz.' : 'Bitkinizi, saksı rengini ve isterseniz stand ile taşı seçersiniz.' },
    { art: 'hazirla', when: longDay(d.ship), title: 'Biz hazırlarız', text: `${bamboo ? `Dallarınızın kökleri nemli kalacak şekilde sarılır ve kutuya girer.${extras ? ` ${extras} da özenle paketlenir.` : ''}` : kitchen ? 'Bitkileriniz saksılarına yerleşir, sulanır ve kutusuna girer.' : 'Bitkiniz saksısına yerleşir, sulanır ve kutusuna girer.'}${warm ? ' Yolda hava çok serinse yanına ısıtıcı ped koyarız.' : ''}` },
    bursa
      ? { art: 'yol', when: longDay(d.ship), title: 'Ekibimiz getirir', text: `Hafta içi ${SAME_DAY_CUTOFF}’e kadar verilen Bursa siparişini aynı gün kendi ekibimiz teslim eder.` }
      : { art: 'yol', when: '1–3 iş günü', title: 'Yola çıkar', text: `Hafta içi ${SAME_DAY_CUTOFF}’e kadar verilen sipariş aynı gün kargoya verilir.` },
    { art: 'kapi', when: bursa ? longDay(d.ship) : dayRange(d.from, d.to), title: 'Evinize yerleşir', text: `${bamboo ? 'Dalları kutudan çıkarıp suya yerleştirirsiniz.' : kitchen ? 'Setinizi kutudan çıkarıp güneşli bir yere koyarsınız.' : 'Şeridi çekip bitkinizi çıkarırsınız.'} 30 günlük garanti için ilk 48 saatte fotoğrafını bize gönderirsiniz.`, link: true },
  ]
  return (
    <section className="container-x pt-8 lg:pt-14" aria-labelledby="yolculuk">
      <div ref={root} className="rounded-3xl bg-moss px-5 py-9 text-cream sm:px-10 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 id="yolculuk" className="h-display text-4xl sm:text-5xl">Siparişinizin yolculuğu</h2>
            <p className="mt-3 font-ui text-sm text-cream/75">{SALES_OPEN ? 'Bugün sipariş verirseniz' : 'Örnek takvim: bugün verilmiş bir sipariş'}</p>
          </div>
          <div className="flex rounded-full bg-cream/10 p-1 font-ui text-sm" role="group" aria-label="Teslimat yolu">
            {[[false, 'Kargo'], [true, 'Bursa içi']].map(([v, t]) => <button key={t} onClick={() => setBursa(v)} aria-pressed={bursa === v} className={`rounded-full px-5 py-2.5 font-medium transition-colors ${bursa === v ? 'bg-cream text-moss' : 'text-cream/80 hover:text-cream'}`}>{t}</button>)}
          </div>
        </div>
        <div className="mt-9 hidden h-0.5 rounded-full bg-cream/15 lg:block" aria-hidden="true"><div className="h-full rounded-full bg-brass-light" style={{ width: 'var(--yol, 0%)' }} /></div>
        <div className="relative mt-8 pl-5 lg:mt-7 lg:pl-0">
          <div className="absolute bottom-2 left-0 top-2 w-0.5 rounded-full bg-cream/15 lg:hidden" aria-hidden="true"><div className="w-full rounded-full bg-brass-light" style={{ height: 'var(--yol, 0%)' }} /></div>
          <ol className="grid gap-7 lg:grid-cols-4 lg:gap-6">
            {steps.map((s, i) => {
              const Scene = scenes[s.art]
              return (
                <li key={s.art} className="grid grid-cols-[7.5rem_1fr] items-center gap-4 lg:block">
                  <svg viewBox="0 0 200 150" aria-hidden="true" className={`w-full overflow-hidden rounded-2xl bg-mint transition-shadow duration-500 ${on === i ? 'ring-2 ring-brass-light' : 'ring-2 ring-transparent'}`}><Scene pot={pot} warm={warm} bamboo={bamboo} kitchen={kitchen} /></svg>
                  <div className="lg:mt-5">
                    <p className="font-ui text-xs font-medium text-brass-light">{s.when}</p>
                    <h3 className="mt-1 text-2xl leading-tight">{s.title}</h3>
                    <p className="mt-1.5 font-ui text-sm leading-relaxed text-cream/80">{s.text}</p>
                    {s.link && <Link to="/ilk-gun" className="mt-1 inline-block py-1.5 font-ui text-sm underline underline-offset-4 hover:text-brass-light">İlk gün fotoğrafı sayfası</Link>}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
        <p className="mt-8 font-ui text-xs text-cream/60">Günler tahminidir; bayram ve resmî tatillerde değişebilir.</p>
      </div>
    </section>
  )
}
