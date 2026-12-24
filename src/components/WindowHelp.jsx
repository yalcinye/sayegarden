import { useState } from 'react'

// Bitki Bulucu, 1. soru yardımı: pencerenin yönü ve uzaklıktan ışığı bulur (a güneşli … d yalnız lamba).
// Kaynak: Missouri Extension G6515 ve Clemson HGIC. Güney ve batı en parlak; kuzey yalnız az ışığa dayananlara yeter;
// pencereden 3 metreden sonra ışık onlara bile az gelir. Yönünü bilmeyen, güneşin saatinden bulur.
const SIDES = [
  ['dogu', 'Doğu', 'Güneş sabah vurur'],
  ['guney', 'Güney', 'Güneş öğlen vurur'],
  ['bati', 'Batı', 'Güneş akşamüstü vurur'],
  ['kuzey', 'Kuzey', 'Güneş hiç vurmaz ya da çok az'],
]
const FAR = ['Hemen önünde', '1–2 metre içeride', '2–3 metre içeride', '3 metreden uzakta']
const RESULT = { a: 'Burası güneşli', b: 'Burası aydınlık', c: 'Burası loş', d: 'Burada lamba desteği gerekir' }
const NOTE = {
  dogu: 'Doğu penceresinin sabah güneşi yumuşaktır.',
  guney: 'Güney penceresi en uzun ışığı alır; yazın öğlen tül perde çekin.',
  bati: 'Batı güneşi yazın serttir; akşamüstü tül perde çekin.',
  kuzey: 'Kuzey penceresi güneş almaz; bitkiyi cama ne kadar yakın koyarsanız o kadar iyi.',
}

export function lightFrom(side, far, blocked) {
  const level = (side === 'kuzey' ? [1, 1, 0, 0] : [3, 2, 1, 0])[far] - (blocked ? 1 : 0)
  // Camın hemen önü, güneş almasa bile loş köşeden karanlık sayılmaz
  return 'dcba'[Math.max(far === 0 ? 1 : 0, level)]
}

// Odanın üstten görünüşü: üstte pencere, içeri düşen ışık, seçilen uzaklıkta bitki
function Plan({ side, far, blocked }) {
  const y = [52, 92, 134, 182][far ?? 1]
  const sunX = { dogu: 60, guney: 130, bati: 200 }[side]
  const glow = !side ? 0.25 : (side === 'kuzey' ? 0.3 : 0.95) * (blocked ? 0.45 : 1)
  return (
    <svg viewBox="0 0 260 226" className="mx-auto w-full max-w-[320px]" aria-hidden="true">
      <defs><linearGradient id="wh-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F0CE7C" /><stop offset="1" stopColor="#F0CE7C" stopOpacity="0" /></linearGradient></defs>
      <rect x="20" y="30" width="220" height="186" rx="6" fill="#F1ECE1" />
      <path d="M92 32H168L214 200H46Z" fill="url(#wh-l)" style={{ opacity: glow, transition: 'opacity .5s' }} />
      <path d="M92 30H26a6 6 0 0 0-6 6V210a6 6 0 0 0 6 6H234a6 6 0 0 0 6-6V36a6 6 0 0 0-6-6H168" fill="none" stroke="#1F3529" strokeWidth="5" />
      <path d="M92 30H168" stroke="#9CC0CF" strokeWidth="5" />
      <g style={{ transform: `translateX(${sunX ?? 130}px)`, opacity: sunX && !blocked ? 1 : 0, transition: 'transform .6s cubic-bezier(.2,.8,.3,1), opacity .4s' }}>
        <circle cy="12" r="8" fill="#E2B04A" />
      </g>
      {blocked && <path d="M96 20V6H118V20M124 20V0H146V20M152 20V9H166V20" fill="#C9C2B2" />}
      <g style={{ transform: `translate(130px, ${y}px)`, opacity: far == null ? 0.35 : 1, transition: 'transform .6s cubic-bezier(.2,.8,.3,1), opacity .4s' }}>
        {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M0 0C-7-6-7-15 0-20C7-15 7-6 0 0Z" transform={`rotate(${a})`} fill={a % 120 ? '#3F7A55' : '#2F6B45'} />)}
        <circle r="4" fill="#1F3529" />
      </g>
    </svg>
  )
}

const chip = (on) => `min-h-[44px] rounded-2xl px-3 py-2.5 text-left font-ui text-sm ring-1 transition-colors ${on ? 'bg-moss text-cream ring-moss' : 'bg-white text-ink ring-ink/15 hover:ring-moss/50'}`

export default function WindowHelp({ onChoose }) {
  const [open, setOpen] = useState(false)
  const [side, setSide] = useState(null)
  const [far, setFar] = useState(null)
  const [blocked, setBlocked] = useState(false)
  const id = side && far != null ? lightFrom(side, far, blocked) : null

  return (
    <div className="mt-5 rounded-3xl bg-[#E7ECE3]">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="pencere-yardimi" className="flex w-full items-center gap-4 rounded-3xl px-5 py-4 text-left sm:px-7">
        <span className="flex-1">
          <span className="block font-serif text-xl leading-tight sm:text-2xl">Emin değil misiniz?</span>
          <span className="mt-0.5 block font-ui text-sm text-ink/70">Pencerenizin yönünü seçin, ışığınızı biz bulalım.</span>
        </span>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 text-moss transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <div id="pencere-yardimi" className="finder-in grid items-center gap-6 px-5 pb-6 sm:px-7 sm:pb-7 md:grid-cols-[minmax(0,1fr)_minmax(0,280px)] md:gap-10">
          <div>
            <fieldset>
              <legend className="font-ui text-sm font-medium">Güneş bu pencereye ne zaman vuruyor?</legend>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {SIDES.map(([k, t, d]) => (
                  <button key={k} type="button" aria-pressed={side === k} onClick={() => setSide(k)} className={chip(side === k)}>
                    <span className="block font-medium">{t}</span><span className={`block text-xs leading-snug ${side === k ? 'text-cream/80' : 'text-ink/65'}`}>{d}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="mt-5">
              <legend className="font-ui text-sm font-medium">Bitki pencereden ne kadar uzakta duracak?</legend>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {FAR.map((t, i) => <button key={t} type="button" aria-pressed={far === i} onClick={() => setFar(i)} className={chip(far === i)}>{t}</button>)}
              </div>
            </fieldset>
            <label className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-3 font-ui text-sm">
              <input type="checkbox" checked={blocked} onChange={(e) => setBlocked(e.target.checked)} className="h-5 w-5 shrink-0 accent-[#1F3529]" />
              Pencerenin önünü bina, ağaç ya da balkon kapatıyor
            </label>
          </div>
          <Plan side={side} far={far} blocked={blocked} />
          <div aria-live="polite" className="md:col-span-2">
            {id && (
              <div className="flex flex-col gap-4 rounded-2xl bg-cream p-5 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <p className="font-serif text-2xl leading-tight">{RESULT[id]}</p>
                  <p className="mt-1 font-ui text-sm leading-relaxed text-ink/75">{id === 'd' ? 'Buraya gün ışığı çok az ulaşır. Bitkiyi pencereye yaklaştırın ya da her gün 14–16 saat açık kalan bir lamba kullanın.' : blocked && side !== 'kuzey' ? 'Önü kapalı pencerede ışık bir kademe azalır; hesabı buna göre yaptık.' : far > 0 && side !== 'kuzey' ? 'Pencereden uzaklaştıkça ışık hızla azalır; daha çok ışık için bitkiyi yaklaştırabilirsiniz.' : NOTE[side]}</p>
                </div>
                <button type="button" onClick={() => onChoose(id)} className="btn-primary shrink-0">Bununla devam et</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
