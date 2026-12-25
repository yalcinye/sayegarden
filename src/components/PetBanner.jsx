import { PawMark } from './Icons.jsx'

// Areka yaprağı: saksıdan uca kıvrılan sap ve iki yanına dizilen ince yapraklar.
const FRONDS = [[96, 66, 150, 60], [126, 30, 160, 48], [180, 14, 180, 60], [234, 30, 200, 48], [264, 66, 210, 60], [150, 20, 168, 60], [212, 20, 192, 60]]
const frond = ([x, y, cx, cy]) => {
  const at = (t) => [(1 - t) ** 2 * 180 + 2 * t * (1 - t) * cx + t * t * x, (1 - t) ** 2 * 152 + 2 * t * (1 - t) * cy + t * t * y]
  let d = `M180 152Q${cx} ${cy} ${x} ${y}`
  for (let t = 0.34; t < 0.99; t += 0.09) {
    const [px, py] = at(t), [qx, qy] = at(t + 0.02)
    const a = Math.atan2(qy - py, qx - px), len = 25 * (1.15 - t * 0.6)
    for (const s of [-0.75, 0.75]) d += `M${px.toFixed(1)} ${py.toFixed(1)}l${(Math.cos(a + s) * len).toFixed(1)} ${(Math.sin(a + s) * len + 3).toFixed(1)}`
  }
  return d
}
// Kuyruk sallama SVG'nin kendi hareketiyle yapılır, telefonda da oynar.
const Wag = ({ at, by, dur }) => <animateTransform attributeName="transform" type="rotate" values={`0 ${at};${by} ${at};0 ${at}`} dur={dur} repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" />

export function PetScene({ className = '' }) {
  return (
    <svg viewBox="24 0 320 212" className={className} role="img" aria-label="Salon bitkisinin iki yanında oturan bir köpek ve bir kedi">
      <ellipse cx="180" cy="201" rx="150" ry="8" fill="#1F3529" opacity=".1" />
      {FRONDS.map((f, i) => <path key={i} d={frond(f)} fill="none" stroke={i % 2 ? '#5C8A5E' : '#3C6845'} strokeWidth="3.4" strokeLinecap="round" />)}
      <path d="M148 148h64l-7 53h-50z" fill="#FBF8F2" /><path d="M192 148h20l-7 53h-17z" fill="#1F3529" opacity=".07" /><path d="M145 143h70v10h-70z" fill="#FFFDF8" />
      <g>
        <path d="M62 193C44 192 36 178 40 163" fill="none" stroke="#7A5238" strokeWidth="9" strokeLinecap="round"><Wag at="62 193" by="-16" dur="0.9s" /></path>
        <path d="M58 202C49 160 64 118 88 118s39 42 30 84z" fill="#8A5E41" />
        <ellipse cx="88" cy="99" rx="23" ry="21" fill="#8A5E41" />
        <path d="M70 84c-13 0-17 18-12 33 9 0 15-14 17-28zM106 84c13 0 17 18 12 33-9 0-15-14-17-28z" fill="#6B4630" />
        <path d="M69 119c12 7 26 7 38 0" fill="none" stroke="#B5533C" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g>
        <path d="M294 195c26 5 38-12 29-31" fill="none" stroke="#C78A52" strokeWidth="8" strokeLinecap="round"><Wag at="294 195" by="9" dur="3.4s" /></path>
        <path d="M250 202c-7-34 6-66 25-66s32 32 25 66z" fill="#D9A066" />
        <path d="M257 126l-1-24 13 9h12l13-9-1 24z" fill="#D9A066" strokeLinejoin="round" stroke="#D9A066" strokeWidth="3" />
        <ellipse cx="275" cy="122" rx="19" ry="16" fill="#D9A066" />
        <path d="M275 108v9M268 110v6M282 110v6M263 160c8 4 16 4 24 0M259 174c10 5 22 5 32 0" fill="none" stroke="#B97B45" strokeWidth="3.4" strokeLinecap="round" />
      </g>
    </svg>
  )
}

// Evcil dostu kategorisinin girişi
export default function PetBanner() {
  return (
    <div className="relative mt-8 grid items-center gap-x-8 overflow-hidden rounded-2xl bg-mint px-6 pt-7 sm:grid-cols-[1fr_auto] sm:px-10 sm:pt-0">
      <div className="relative sm:py-9">
        <h2 className="font-serif text-3xl leading-tight sm:text-4xl">Patili evler için</h2>
        <p className="mt-3 max-w-lg font-ui text-[15px] leading-relaxed text-ink/75">Buradaki bitkiler ASPCA listesine göre kedi ve köpekler için zehirli değildir. Yine de çok yaprak yemek midelerini bozabilir, kemirmelerine izin vermeyin.</p>
        <div className="mt-5 hidden gap-5 text-moss/25 sm:flex" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((n) => <PawMark key={n} width={20} height={20} style={{ transform: `translateY(${n % 2 ? 7 : 0}px) rotate(82deg)` }} />)}
        </div>
      </div>
      <PetScene className="mx-auto mt-4 block w-full max-w-[300px] sm:mt-3 sm:w-[300px] sm:self-end lg:w-[340px] lg:max-w-none" />
    </div>
  )
}
