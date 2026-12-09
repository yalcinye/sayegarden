import { useEffect, useId, useRef } from 'react'

// Saye Plant gönderim kutusu: beyaz, dik, uzun; yazılar koyu yeşil.
// Ön yüz buzdolabı kapağı gibi menteşesinden açılır; kapağı üstteki yeşil koparma şeridi kapalı tutar.
// İçeride bitki, saksısıyla tabandaki karton yuvaya oturur.
// BoxArt: kutunun kapalı hâli. PackScene: 5 saniyelik döngü.
//   Bitki kutuya girer, kapak kapanır, şerit takılır; şerit çekilir, kapak açılır, bitki çıkar.

const MOSS = '#1F3529'
const CLAY = { base: '#C2683F', light: '#D37E55', dark: '#A3532F' }
const HEART = 'M0-2C-3-8-16-12-16-22C-16-29-11-32-7-32C-3-32 0-30 0-26C0-30 3-32 7-32C11-32 16-29 16-22C16-12 3-8 0-2Z'
const serif = '"Cormorant Garamond", Georgia, serif'
const sans = '"DM Sans", system-ui, sans-serif'

function Clover({ x, y, s = 1, color = MOSS }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0C-9 18-12 40 3 60" stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" />
      {[18, 108, 198, 288].map((a) => <path key={a} d={HEART} fill={color} transform={`rotate(${a})`} />)}
    </g>
  )
}

// Deve tabanı yaprağı: kalp biçimli, kenarından yarıklı. Yarıklar maskeyle açılır.
const LEAF = 'M0-6C-14 4-50 0-58-40C-66-82-40-120 6-136C40-116 64-84 58-42C52-2 16 4 0-6Z'
const SLITS = [
  [-1, 26, -2], [-1, 48, 0], [-1, 70, 2], [-1, 92, 6],
  [1, 32, -1], [1, 56, 1], [1, 80, 4], [1, 102, 8],
]
function LeafMask({ id }) {
  return (
    <mask id={id} maskUnits="userSpaceOnUse" x="-90" y="-140" width="180" height="170">
      <rect x="-90" y="-140" width="180" height="170" fill="#fff" />
      {SLITS.map(([s, y, k]) => (
        <path key={`${s}${y}`} d={`M${s * 7 + 2} ${-y}L${s * 90 + 2} ${-y - 8 - k}L${s * 90 + 2} ${-y - 2 - k}Z`} fill="#000" />
      ))}
      <ellipse cx="-16" cy="-64" rx="3.5" ry="7" fill="#000" />
      <ellipse cx="17" cy="-74" rx="3.5" ry="7" fill="#000" />
    </mask>
  )
}
// [yaprak tabanı x, y, açı, ölçek, arkada mı]
const MONSTERA = [
  [-8, -252, -6, 0.9, 1], [52, -226, 26, 0.86, 1], [-62, -214, -30, 0.84, 1],
  [86, -170, 44, 0.72, 0], [-86, -166, -46, 0.72, 0], [22, -190, 12, 0.68, 0], [-34, -184, -14, 0.64, 0],
]
function Monstera({ mask }) {
  return (
    <g>
      {MONSTERA.map(([x, y], i) => (
        <path key={`p${i}`} d={`M0 -70Q${(x * 0.25).toFixed(0)} ${((y - 70) / 2).toFixed(0)} ${x} ${y}`} stroke="#4E7A3E" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      ))}
      {MONSTERA.map(([x, y, r, k, back], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
          <path d={LEAF} fill={back ? '#24562F' : '#2F6B3A'} mask={`url(#${mask})`} />
          <path d="M0-4C2-44 4-90 6-132" stroke="#7FB06F" strokeOpacity={back ? 0.45 : 0.7} strokeWidth="2" fill="none" />
          {!back && <path d="M-30-30C-44-50-46-74-34-92" stroke="#fff" strokeOpacity=".16" strokeWidth="5" fill="none" strokeLinecap="round" />}
        </g>
      ))}
    </g>
  )
}

function PotPlant({ mask }) {
  return (
    <g>
      <g transform="translate(0 -70) scale(.7) translate(0 70)"><Monstera mask={mask} /></g>
      <path d="M-37-28L-35 0H35L37-28Z" fill={CLAY.base} />
      <path d="M13-28H37L35 0H12Z" fill={CLAY.dark} />
      <path d="M-42-70L-40-28H40L42-70Z" fill={CLAY.base} />
      <path d="M15-70H42L40-28H14Z" fill={CLAY.dark} />
      <ellipse cx="0" cy="-70" rx="42" ry="6" fill={CLAY.light} />
      <ellipse cx="0" cy="-69" rx="37" ry="4.2" fill="#6E4433" />
      {[-26, -14, -2, 10, 22, -20, 4, 16].map((x, i) => <ellipse key={i} cx={x} cy={i < 5 ? -69 : -67} rx="4.5" ry="2.4" fill={['#7B4A3A', '#94594A', '#5E382C'][i % 3]} />)}
    </g>
  )
}

function Defs({ g }) {
  return (
    <defs>
      <linearGradient id={`${g}front`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#F2F4EF" /></linearGradient>
      <filter id={`${g}blur`} x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="8" /></filter>
      <clipPath id={`${g}fc`}><rect x="340" y="260" width="200" height="380" /></clipPath>
      <LeafMask id={`${g}leaf`} />
    </defs>
  )
}

// Kutunun içi ve tabandaki karton yuva.
function Interior({ g }) {
  return (
    <g clipPath={`url(#${g}fc)`}>
      <rect x="340" y="225" width="270" height="420" fill="#DCE4D6" />
      <path d="M340 260L410 225V605L340 640Z" fill="#EDF2E9" />
      <path d="M540 260L610 225V605L540 640Z" fill="#C3CEBE" />
      <path d="M340 640L410 605H610L540 640Z" fill="#B9C5B3" />
      <path d="M340 260L410 225H610L540 260Z" fill="#AEBBA8" />
      <Clover x={520} y={340} s={0.3} color="#9DB197" />
    </g>
  )
}
function Cradle() {
  return (
    <g>
      <path d="M392 592L420 578H560L532 592Z" fill="#FFFFFF" />
      <path d="M392 592H532V628H392Z" fill="#F4F6F1" stroke="#D2D7CC" strokeWidth="1" />
      <path d="M532 592L560 578V614L532 628Z" fill="#DDE3D8" />
      <text x="462" y="615" textAnchor="middle" fill={MOSS} fontFamily={sans} fontWeight="600" fontSize="9" letterSpacing="2">SAYE PLANT</text>
    </g>
  )
}

// Ön kapak baskısı.
function Door({ g }) {
  return (
    <g>
      <path d="M340 260H540V640H340Z" fill={`url(#${g}front)`} stroke="#D2D7CC" strokeWidth="1.2" />
      <text x="352" y="312" fill={MOSS} fontFamily={sans} fontWeight="600" fontSize="7.5" letterSpacing="1.4">BU TARAF YUKARI</text>
      <g stroke={MOSS} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M510 314V300M506 304L510 300L514 304M520 314V300M516 304L520 300L524 304M504 317H526" />
      </g>
      <Clover x={440} y={352} s={0.5} />
      <text x="440" y="400" textAnchor="middle" fill={MOSS} fontFamily={serif} fontWeight="700" fontSize="20" letterSpacing="3">SAYE PLANT</text>
      <path d="M426 411H454" stroke={MOSS} strokeWidth="1" />
      <text x="440" y="448" textAnchor="middle" fill={MOSS} fontFamily={serif} fontWeight="600" fontSize="22">Yeni bitkinizle</text>
      <text x="440" y="472" textAnchor="middle" fill={MOSS} fontFamily={serif} fontWeight="600" fontSize="22">tanışın</text>
      <text x="440" y="492" textAnchor="middle" fill={MOSS} fontFamily={sans} fontSize="8.5" letterSpacing=".6">kendi kendini sulayan saksıda</text>
      <circle cx="496" cy="566" r="30" fill={MOSS} />
      <text x="496" y="561" textAnchor="middle" fill="#FFFFFF" fontFamily={serif} fontWeight="700" fontSize="13">Ayda bir</text>
      <text x="496" y="576" textAnchor="middle" fill="#FFFFFF" fontFamily={sans} fontSize="8" letterSpacing="1">SULAMA</text>
      <g clipPath={`url(#${g}fc)`} fill="none" stroke={MOSS} strokeLinecap="round">
        <path d="M372 646C380 612 366 586 384 556" strokeWidth="1.5" />
        {[[378, 622, -50], [374, 600, 48], [377, 578, -46], [383, 558, 30]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><path d="M0 0C7-9 8-26 0-40C-8-26-7-9 0 0Z" fill="#fff" strokeWidth="1.3" /><path d="M0-3V-35" strokeWidth=".8" /></g>
        ))}
      </g>
      <path d="M346 330V600" stroke="#E3E7DF" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

// Yan ve üst yüz.
function Shell() {
  return (
    <g>
      <path d="M340 260L410 225H610L540 260Z" fill="#FFFFFF" stroke="#D2D7CC" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M540 260L610 225V605L540 640Z" fill="#E6EAE2" stroke="#D2D7CC" strokeWidth="1.2" strokeLinejoin="round" />
      <g transform="matrix(1 -0.5 0 1 540 260)">
        <rect x="20" y="58" width="30" height="11" rx="5.5" fill="#B5BEAF" />
        <text transform="translate(44 330) rotate(-90)" fill={MOSS} fontFamily={serif} fontWeight="700" fontSize="24" letterSpacing="6">SAYE PLANT</text>
        <text transform="translate(58 352) rotate(-90)" fill={MOSS} fontFamily={sans} fontSize="8" letterSpacing="1">CANLI BİTKİ · DİK TAŞIYIN</text>
      </g>
    </g>
  )
}

// Üstteki yeşil koparma şeridi: kapağı kapalı tutar; "ÇEK" ucundan çekilince kapak açılır.
function Strip({ g, r1, r2 }) {
  return (
    <g>
      <g clipPath={`url(#${g}fc)`}>
        <g ref={r1}>
          <rect x="340" y="274" width="200" height="16" fill={MOSS} />
          <path d="M340 274H372V290H340Z" fill="#2E5A41" />
          <text x="356" y="285" textAnchor="middle" fill="#FFFFFF" fontFamily={sans} fontWeight="700" fontSize="7.5" letterSpacing="1">ÇEK</text>
          <text x="458" y="285" textAnchor="middle" fill="#FFFFFF" fontFamily={sans} fontWeight="600" fontSize="7" letterSpacing="2">BURADAN AÇIN  →</text>
        </g>
      </g>
      <path ref={r2} d="M540 274L610 239V255L540 290Z" fill="#2B4A38" />
    </g>
  )
}

// 5 saniyelik döngünün anahtar kareleri: [zaman (0–1), değer]. Aralar yumuşak geçişle doldurulur.
// Hareket CSS ile değil her karede SVG'nin transform özelliğine yazılarak yapılır: iPhone Safari dahil her tarayıcıda çalışır.
const LOOP = 5000
const DOOR_KF = [[0, 95], [0.2, 95], [0.28, 0], [0.56, 0], [0.64, 95], [1, 95]] // kapak açısı (derece)
const PLANT_KF = [[0, 1], [0.04, 1], [0.2, 0], [0.64, 0], [0.82, 1], [1, 1]] // 0: kutuda, 1: dışarıda
const STRIP_KF = [[0, -210], [0.28, -210], [0.37, 0], [0.44, 0], [0.56, 220], [1, 220]] // şeridin kayması
const SIDE_KF = [[0, 0], [0.35, 0], [0.37, 1], [0.47, 1], [0.49, 0], [1, 0]] // yan yüzdeki şeridin görünürlüğü
const STEP_AT = [0.28, 0.44, 0.64] // adım yazılarının geçiş anları
const ease = (u) => u * u * (3 - 2 * u)
function at(kf, t) {
  for (let i = 1; i < kf.length; i++) {
    const [t1, v1] = kf[i], [t0, v0] = kf[i - 1]
    if (t <= t1) return t1 === t0 ? v1 : v0 + (v1 - v0) * ease((t - t0) / (t1 - t0))
  }
  return kf[kf.length - 1][1]
}
// Kapak sağ kenarındaki menteşesinden (540, 260) izleyiciye doğru döner.
function doorMatrix(deg) {
  const r = (deg * Math.PI) / 180, k = Math.cos(r) + 0.35 * Math.sin(r), b = -0.175 * Math.sin(r)
  return `matrix(${k.toFixed(4)} ${b.toFixed(4)} 0 1 ${(540 - 540 * k).toFixed(2)} ${(-540 * b).toFixed(2)})`
}

export function BoxArt({ className = '' }) {
  const g = useId().replace(/:/g, '')
  return (
    <svg viewBox="290 170 360 500" className={className} role="img" aria-label="Saye Plant gönderim kutusu: beyaz, dik kutu; koyu yeşil yonca logosu, yazılar ve üstte yeşil koparma şeridi">
      <Defs g={g} />
      <ellipse cx="470" cy="644" rx="160" ry="14" fill="#2B3A2A" opacity=".2" filter={`url(#${g}blur)`} />
      <Shell />
      <Door g={g} />
      <Strip g={g} />
    </svg>
  )
}

const STEPS = [
  ['Kutusuna yerleşir', 'Bitkiniz saksısıyla, tabandaki karton yuvaya oturur.'],
  ['Kapanır, yola çıkar', 'Kapak kapanır, yeşil şeritle sıkıca kilitlenir.'],
  ['Şeridi çekin', '“Çek” ucundan tutup çekin; kapak buzdolabı gibi açılır.'],
  ['Bitkinizi alın', 'Saksısıyla birlikte dışarı alın, yerine koyun.'],
]

export function PackScene() {
  const g = useId().replace(/:/g, '')
  const door = useRef(null), plant = useRef(null), strip = useRef(null), side = useRef(null), steps = useRef(null)
  useEffect(() => {
    const draw = (t) => {
      door.current.setAttribute('transform', doorMatrix(at(DOOR_KF, t)))
      const o = at(PLANT_KF, t)
      plant.current.setAttribute('transform', `translate(${(-190 * o).toFixed(2)} ${(62 * o).toFixed(2)}) scale(${(1 + 0.12 * o).toFixed(4)})`)
      strip.current.setAttribute('transform', `translate(${at(STRIP_KF, t).toFixed(2)} 0)`)
      side.current.setAttribute('opacity', at(SIDE_KF, t).toFixed(3))
      const active = STEP_AT.filter((x) => t >= x).length
      ;[...steps.current.children].forEach((li, i) => { li.style.opacity = i === active ? '1' : '.38' })
    }
    // Hareket azaltma tercihi açıksa kutu kapalı ve şeritli durur.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(0.42); return }
    let raf = 0, start = 0, visible = false
    const tick = (now) => {
      if (!start) start = now
      draw(((now - start) % LOOP) / LOOP)
      raf = requestAnimationFrame(tick)
    }
    draw(0)
    // Ekranda değilken döngü durur, pil harcamaz.
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !visible) { visible = true; start = 0; raf = requestAnimationFrame(tick) }
      if (!e.isIntersecting && visible) { visible = false; cancelAnimationFrame(raf) }
    })
    io.observe(door.current.ownerSVGElement)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [])
  return (
    <div>
      <svg viewBox="0 0 800 700" className="block h-auto w-full rounded" role="img" aria-label="Deve tabanı saksısıyla kutuya giriyor, kapak kapanıp yeşil şeritle kilitleniyor; şerit çekilince kapak açılıyor ve bitki dışarı çıkıyor">
        <Defs g={g} />
        <rect width="800" height="700" fill="#E6ECDF" />
        <rect y="640" width="800" height="60" fill="#D8E0CF" />
        <ellipse cx="470" cy="642" rx="160" ry="12" fill="#2B3A2A" opacity=".2" filter={`url(#${g}blur)`} />
        <Interior g={g} />
        <Cradle />
        <g transform="translate(470 612)"><g ref={plant}><PotPlant mask={`${g}leaf`} /></g></g>
        <Shell />
        <g ref={door}><Door g={g} /></g>
        <Strip g={g} r1={strip} r2={side} />
      </svg>
      <ol ref={steps} className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        {STEPS.map(([t, d], k) => (
          <li key={t} className="transition-opacity duration-300" style={{ opacity: k ? 0.38 : 1 }}>
            <p className="font-serif text-lg font-semibold text-moss">{k + 1}. {t}</p>
            <p className="mt-0.5 text-sm text-moss-light">{d}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
