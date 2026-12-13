import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useProducts } from '../products.jsx'
import { useCart, tl } from '../cart.jsx'
import { potColors } from '../data/products.js'
import { SPOTS, spotsFor } from '../components/CareArt.jsx'
import { plantHeightCm } from '../components/PlantArt.jsx'
import ProductCard from '../components/ProductCard.jsx'
import FavButton from '../components/FavButton.jsx'
import { guideFor, plantName } from '../lib/plants.js'

// Aynı bitkinin paketleri ("Yucca 2'li", "Yucca 3'lü") tek kartta birleşir; paket kartın içinden seçilir.
const PACK = /\s+(Tekli|\d+['’]?l[iıuü])(?=\s*\(|$)/i
const packLabel = (p) => p.name.match(PACK)?.[1] || 'Tekli'
const baseName = (p) => p.name.replace(PACK, '')
import { wa, ext } from '../lib/whatsapp.js'
import useTitle, { useDescription } from '../lib/useTitle.js'

// Bitki Bulucu: dört soruda evinize ve yaşamınıza uyan bitkiyi önerir.
// Cevaplar adres satırında durur (?isik=b&bakim=az&evcil=hayir&boy=Orta): sayfa paylaşılabilir, geri tuşu çalışır.
// Puan: ışık 40, bakım 30, evcil hayvan 15, boy 15.
// Kesin filtreler: evcil hayvan "evet" ise dost olmayan bitkiler, boy seçildiyse diğer boydaki bitkiler hiç gösterilmez.

const ink = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }
export const ICONS = {
  a: <g {...ink}><rect x="8" y="8" width="26" height="32" rx="2" /><path d="M21 8v32M8 24h26" /><circle cx="46" cy="14" r="6" /><path d="M46 3v3M46 22v3M35 14h3M54 14h3M38 6l2 2M52 20l2 2M54 6l-2 2" /><path d="M20 46l8-6 8 6" opacity=".5" /></g>,
  b: <g {...ink}><rect x="6" y="8" width="20" height="26" rx="2" /><path d="M16 8v26M6 21h20" /><path d="M26 14l14 10M26 30l14 4" opacity=".45" /><path d="M44 44c-2-8 0-14 4-18 4 4 6 10 4 18z" /><path d="M42 44h12l-1 7H43z" /></g>,
  c: <g {...ink}><path d="M6 50V10l20 8v32" opacity=".45" /><path d="M26 50h26" /><path d="M38 44c-2-7 0-12 4-16 4 4 6 9 4 16z" /><path d="M36 44h12l-1 6H37z" /><circle cx="14" cy="26" r="1.2" fill="currentColor" opacity=".5" /></g>,
  d: <g {...ink}><path d="M16 6h12l4 12H12z" /><path d="M22 18v26M14 46h16" /><path d="M12 22l-4 8M32 22l4 8M22 22v8" opacity=".45" /><path d="M42 46c-2-7 0-12 4-16 4 4 6 9 4 16z" /><path d="M40 46h12l-1 6H41z" /></g>,
  az: <g {...ink}><circle cx="28" cy="28" r="18" /><path d="M28 16v12l8 5" /><path d="M10 10l36 36" opacity=".45" /></g>,
  orta: <g {...ink}><rect x="10" y="12" width="36" height="34" rx="3" /><path d="M10 22h36M20 8v8M36 8v8" /><path d="M28 30c-3 4-4 6-4 8a4 4 0 008 0c0-2-1-4-4-8z" /></g>,
  cok: <g {...ink}><path d="M12 32h22l-3 14H15z" /><path d="M34 34l12-6" /><path d="M12 32c0-6 5-10 11-10s11 4 11 10" /><path d="M48 32v3M44 38v3M50 40v3" /><path d="M23 22c-1-6 2-11 7-13" opacity=".5" /></g>,
  evet: <g {...ink}><path d="M28 30c-6 0-11 6-11 10 0 3 2 5 5 5 2 0 4-1 6-1s4 1 6 1c3 0 5-2 5-5 0-4-5-10-11-10z" /><ellipse cx="14" cy="27" rx="3" ry="4" /><ellipse cx="22" cy="18" rx="3" ry="4.5" /><ellipse cx="34" cy="18" rx="3" ry="4.5" /><ellipse cx="42" cy="27" rx="3" ry="4" /></g>,
  hayir: <g {...ink}><path d="M8 28l20-16 20 16" /><path d="M14 24v22h28V24" /><path d="M24 46V34h8v12" /></g>,
  Orta: <g {...ink}><path d="M20 36h16l-2 12H22z" /><path d="M28 36c-1-8-6-12-10-13M28 36c0-9 3-14 8-16M28 36V20" /></g>,
  Büyük: <g {...ink}><path d="M18 40h20l-2 10H20z" /><path d="M28 40V6M28 14c-6-2-10 0-12 4M28 20c6-3 10-1 12 3M28 28c-6-2-9 0-11 3M28 10c5-3 8-2 10 1" /></g>,
  farketmez: <g {...ink}><path d="M8 42h12l-1 8H9z" /><path d="M14 42c0-6 1-10 4-12M14 42c-1-5-3-8-6-9" /><path d="M32 38h16l-2 12H34z" /><path d="M40 38V14M40 22c-5-2-8 0-9 3M40 28c5-2 8 0 9 3" /></g>,
}

const QUESTIONS = [
  { id: 'isik', title: 'Bitkiniz evin neresinde duracak?', hint: 'Doğru bitkiyi seçmenin en önemli şartı ışık.', options: SPOTS.map(([id, t, d]) => [id, t, d]) },
  { id: 'bakim', title: 'Bitkinize ne kadar zaman ayırabilirsiniz?', hint: 'Saksımız sulamayı büyük ölçüde üstlenir; yine de bazı bitkiler daha az ilgi ister.', options: [['az', 'Neredeyse hiç', 'Unutkanım ya da sık seyahat ederim.'], ['orta', 'Ara sıra', 'Ayda bir hazneye bakar, yapraklarını silerim.'], ['cok', 'Seve seve', 'Bitkilerle ilgilenmek beni dinlendirir.']] },
  { id: 'evcil', title: 'Evinizde kedi ya da köpek var mı?', hint: 'Varsa yalnızca evcil hayvan dostu bitkileri öneririz.', options: [['evet', 'Evet, var', 'Yalnızca evcil hayvan dostu bitkiler.'], ['hayir', 'Hayır, yok', 'Bütün bitkiler size uygun.']] },
  { id: 'boy', title: 'Nasıl bir bitki hayal ediyorsunuz?', hint: 'Saksısıyla birlikte, yerden ölçülen boy.', options: [['Orta', 'Orta boy', 'Sehpa yanı, konsol, köşe.'], ['Büyük', 'Göz alıcı büyük', 'Salonu dolduran, bir metrenin üstü.'], ['farketmez', 'Fark etmez', 'En uygun olanı siz seçin.']] },
]

const NEAR = { a: { b: 20 }, b: { a: 20, c: 20 }, c: { b: 12, d: 18 }, d: { c: 16 } }
const spotName = Object.fromEntries(SPOTS.map(([id, t]) => [id, t.toLocaleLowerCase('tr-TR')]))

export function scorePlant(p, ans, anySize = false) {
  if (!anySize && ans.boy !== 'farketmez' && p.size !== ans.boy) return null
  const guide = guideFor(p)
  const spots = spotsFor(p, guide)
  const safe = guide ? guide.toxic === '' : p.categories.includes('evcil-dostu')
  if (ans.evcil === 'evet' && !safe) return null
  const easy = p.categories.includes('kolay')
  const weeks = guide?.weeks
  const why = []
  let s = 0
  if (spots.includes(ans.isik)) { s += 40; why.push(`${SPOTS.find(([id]) => id === ans.isik)[1]} için uygun`) }
  else {
    const near = Math.max(0, ...[...spots].map((x) => NEAR[ans.isik]?.[x] || 0))
    s += near
    if (near) why.push(ans.isik === 'd' || ans.isik === 'c' ? 'Biraz daha ışıkla en iyi hâlini alır' : 'Işığı bir iki adım geride daha çok sever')
  }
  if (ans.bakim === 'az') { s += easy ? 30 : weeks >= 4 ? 20 : 8; if (easy) why.push('Bakımı çok kolay') }
  else if (ans.bakim === 'orta') { s += easy ? 30 : 24 }
  else { s += 30 }
  if (weeks) why.push(`Haznesine ${weeks} haftada bir bakmanız yeter`)
  s += 15
  if (ans.evcil === 'evet') why.push('Evcil hayvan dostu')
  s += 15
  why.push(`${p.size} boy · saksısıyla yaklaşık ${plantHeightCm(p)} cm`)
  return { p, score: Math.min(99, s), why: why.slice(0, 4) }
}

function Progress({ step }) {
  return (
    <div className="flex gap-1.5" aria-hidden="true">
      {QUESTIONS.map((q, i) => (
        <span key={q.id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-moss/10">
          <span className="block h-full rounded-full bg-moss transition-all duration-500" style={{ width: i < step ? '100%' : '0%' }} />
        </span>
      ))}
    </div>
  )
}

function Ring({ value }) {
  const r = 22, c = 2 * Math.PI * r
  return (
    <span className="relative grid h-16 w-16 shrink-0 place-items-center">
      <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="28" cy="28" r={r} fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="5" />
        <circle cx="28" cy="28" r={r} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c} className="finder-ring" style={{ '--to': c * (1 - value / 100) }} />
      </svg>
      <span className="font-ui text-sm font-semibold">%{value}</span>
    </span>
  )
}

function Match({ m, best, i }) {
  const { add } = useCart()
  const [done, setDone] = useState(false)
  const [sel, setSel] = useState(m.p.id)
  const v = m.variants.find((x) => x.id === sel) || m.p
  const to = `/bitkiler/${v.slug}`
  const why = m.why.map((w) => (w.includes(' cm') ? `${v.size} boy · saksısıyla yaklaşık ${plantHeightCm(v)} cm` : w))
  return (
    <article className={`finder-in relative flex flex-col overflow-hidden rounded-3xl bg-white/70 ring-1 ${best ? 'ring-2 ring-moss' : 'ring-ink/10'}`} style={{ animationDelay: `${0.12 + i * 0.12}s` }}>
      <Link to={to} className="relative block overflow-hidden bg-sand">
        <img key={v.id} src={v.image} alt={v.name} className="animate-[pagein_0.4s_ease] aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-105" />
        {best && <span className="absolute left-3 top-3 rounded-full bg-moss px-3 py-1 font-ui text-[11px] font-semibold tracking-wide text-cream">En uygun eşleşme</span>}
      </Link>
      <FavButton product={v} className="absolute right-3 top-3" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3 text-moss">
          <div>
            <h3 className="font-serif text-2xl leading-tight text-ink"><Link to={to} className="hover:text-moss">{m.variants.length > 1 ? baseName(v) : v.name}</Link></h3>
            <p className="mt-0.5 font-ui text-sm font-semibold text-ink">{tl(v.price)}</p>
          </div>
          <Ring value={m.score} />
        </div>
        {m.variants.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Paket">
            {m.variants.map((x) => (
              <button key={x.id} role="radio" aria-checked={x.id === v.id} onClick={() => { setSel(x.id); setDone(false) }} className={`rounded-full px-3 py-1.5 font-ui text-xs font-medium ring-1 transition-colors ${x.id === v.id ? 'bg-moss text-cream ring-moss' : 'bg-white text-ink/75 ring-ink/15 hover:ring-moss/50'}`}>
                {packLabel(x)} <span className={x.id === v.id ? 'text-cream/70' : 'text-ink/45'}>· {tl(x.price)}</span>
              </button>
            ))}
          </div>
        )}
        <ul className="mt-3 space-y-1.5 font-ui text-sm text-ink/75">
          {why.map((w) => (
            <li key={w} className="flex gap-2"><svg width="16" height="16" viewBox="0 0 24 24" className="mt-0.5 shrink-0 text-moss" {...ink} strokeWidth="2.2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{w}</li>
          ))}
        </ul>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <Link to={`${to}?oda=1`} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-ink/20 px-3 py-2.5 font-ui text-xs font-medium transition-colors hover:border-moss hover:text-moss sm:text-[13px]">
            <svg width="15" height="15" viewBox="0 0 24 24" {...ink} aria-hidden="true"><path d="M12 2l8 4.5v9L12 20l-8-4.5v-9zM12 11l8-4.5M12 11v9M12 11L4 6.5" /></svg> Odanızda görün
          </Link>
          <button onClick={() => { add(v.id, potColors[0].id); setDone(true) }} className={`inline-flex items-center justify-center rounded-full px-3 py-2.5 font-ui text-xs font-medium transition-colors sm:text-[13px] ${done ? 'bg-moss-light text-cream' : 'bg-moss text-cream hover:bg-moss-dark'}`}>{done ? 'Sepete eklendi' : 'Sepete ekle'}</button>
        </div>
      </div>
    </article>
  )
}

export default function PlantFinder() {
  useTitle('Bitki Bulucu')
  useDescription('Dört kısa soruyla evinizin ışığına, yaşam düzeninize ve evcil hayvanlarınıza uygun salon bitkisini bulun.')
  const [params, setParams] = useSearchParams()
  const { products, loading } = useProducts()
  const ans = Object.fromEntries(QUESTIONS.map((q) => [q.id, params.get(q.id)]).filter(([k, v]) => QUESTIONS.find((q) => q.id === k).options.some(([id]) => id === v)))
  const step = QUESTIONS.findIndex((q) => !ans[q.id])
  const done = step === -1
  const [picked, setPicked] = useState(null)

  const choose = (qid, id) => {
    setPicked(id)
    setTimeout(() => {
      const next = new URLSearchParams(params)
      next.set(qid, id)
      setParams(next)
      setPicked(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 260)
  }
  // Sonuç ekranında bir cevabı değiştirmek: yalnızca o soruya dönülür, diğer cevaplar kalır.
  const change = (qid) => {
    const next = new URLSearchParams(params)
    next.delete(qid)
    setParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const setAnswer = (qid, id) => {
    const next = new URLSearchParams(params)
    next.set(qid, id)
    setParams(next)
  }
  const back = () => {
    const next = new URLSearchParams(params)
    const last = [...QUESTIONS].reverse().find((q) => ans[q.id])
    if (last) next.delete(last.id)
    setParams(next)
  }

  const rank = (anySize) => {
    const all = products.map((p) => scorePlant(p, ans, anySize)).filter(Boolean).sort((a, b) => b.score - a.score || a.p.price - b.p.price)
    // Aynı bitki tek kart: boyları ve paketleri birleşir. Kart, en uygun olanın boyundaki paketleri seçenek olarak taşır.
    const seen = new Set()
    return all.filter((m) => !seen.has(plantName(m.p)) && seen.add(plantName(m.p))).map((m) => ({
      ...m,
      variants: all.filter((x) => plantName(x.p) === plantName(m.p) && x.p.size === m.p.size).map((x) => x.p).sort((a, b) => a.price - b.price),
    }))
  }
  const results = useMemo(() => (done ? rank(false) : []), [done, products, params]) // eslint-disable-line react-hooks/exhaustive-deps
  // Seçilen boyda hiç bitki yoksa diğer boydakiler ayrı başlıkla önerilir
  const otherSize = ans.boy === 'Büyük' ? 'Orta' : 'Büyük'
  const fallback = useMemo(() => (done && !results.length && ans.boy !== 'farketmez' ? rank(true) : []), [done, results, products, params]) // eslint-disable-line react-hooks/exhaustive-deps
  const sizeWord = ans.boy === 'farketmez' ? '' : ans.boy?.toLocaleLowerCase('tr-TR')

  const q = QUESTIONS[step]
  const cols = q?.options.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : q?.options.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'

  return (
    <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top,#EEF2EA,transparent_70%)]">
      <div className="container-x py-10 lg:py-16">
        {!done ? (
          <div className="mx-auto max-w-5xl">
            <div className="flex items-center justify-between gap-4 font-ui text-sm text-ink/60">
              <p className="eyebrow">Bitki Bulucu</p>
              <p>Soru {step + 1} / {QUESTIONS.length}</p>
            </div>
            <div className="mt-3"><Progress step={step} /></div>
            <div key={q.id} className="finder-in">
              <h1 className="mt-10 max-w-3xl font-serif text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">{q.title}</h1>
              <p className="mt-3 max-w-xl font-ui text-ink/65">{q.hint}</p>
              <div className={`mt-8 grid grid-cols-2 gap-3 sm:gap-4 ${cols}`} role="radiogroup" aria-label={q.title}>
                {q.options.map(([id, t, d], i) => {
                  const on = picked === id
                  return (
                    <button key={id} role="radio" aria-checked={on} onClick={() => choose(q.id, id)} className={`finder-in group flex flex-col items-start rounded-3xl p-4 text-left ring-1 transition duration-300 sm:p-6 ${on ? 'scale-[0.98] bg-moss text-cream ring-moss' : 'bg-white/70 ring-ink/10 hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-moss/10 hover:ring-moss/40'}`} style={{ animationDelay: `${0.08 + i * 0.07}s` }}>
                      <span className={`grid h-16 w-16 place-items-center rounded-2xl transition-colors sm:h-20 sm:w-20 ${on ? 'bg-cream/15 text-cream' : 'bg-mint/60 text-moss group-hover:bg-mint'}`}>
                        <svg viewBox="0 0 56 56" className="h-11 w-11 sm:h-14 sm:w-14" aria-hidden="true">{ICONS[id]}</svg>
                      </span>
                      <span className="mt-4 font-serif text-xl leading-tight sm:text-2xl">{t}</span>
                      <span className={`mt-1 font-ui text-xs leading-snug sm:text-sm ${on ? 'text-cream/75' : 'text-ink/60'}`}>{d}</span>
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="mt-8 flex items-center justify-between font-ui text-sm">
              {step > 0 ? <button onClick={back} className="inline-flex items-center gap-1.5 text-ink/70 hover:text-moss"><svg width="16" height="16" viewBox="0 0 24 24" {...ink} aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg> Önceki soru</button> : <span />}
              <Link to="/bitkiler" className="text-ink/55 underline-offset-4 hover:text-moss hover:underline">Tüm bitkilere göz atın</Link>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-6xl">
            <div className="finder-in text-center">
              <p className="eyebrow">Bitki Bulucu · sonuçlarınız</p>
              <h1 className="mx-auto mt-3 max-w-3xl font-serif text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">{loading || results.length ? (sizeWord ? `Size en uygun ${sizeWord} bitkiler` : 'Size en uygun bitkiler') : sizeWord ? `Bu seçime uyan ${sizeWord} bitkimiz şu an yok` : 'Bu seçime uyan bitkimiz şu an yok'}</h1>
              <p className="mt-3 font-ui text-sm text-ink/60">Bir cevabı değiştirmek için üstüne dokunun.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2 font-ui text-xs">
                {[['isik', spotName[ans.isik]], ['bakim', QUESTIONS[1].options.find(([id]) => id === ans.bakim)[1].toLocaleLowerCase('tr-TR') + ' bakım'], ['evcil', ans.evcil === 'evet' ? 'evcil hayvan var' : 'evcil hayvan yok'], ['boy', sizeWord ? `${sizeWord} boy` : 'her boy']].map(([qid, t]) => (
                  <button key={qid} onClick={() => change(qid)} title="Bu cevabı değiştirin" className="group inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-ink/75 ring-1 ring-ink/10 transition hover:bg-white hover:text-moss hover:ring-moss/40">
                    {t}
                    <svg width="12" height="12" viewBox="0 0 24 24" {...ink} strokeWidth="2" aria-hidden="true" className="opacity-50 group-hover:opacity-100"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" /></svg>
                  </button>
                ))}
                <button onClick={() => setParams({})} className="rounded-full bg-moss px-3 py-1.5 font-medium text-cream hover:bg-moss-dark">Yeniden başla</button>
              </div>
            </div>

            {loading ? (
              <p className="py-20 text-center font-ui text-ink/50">Bitkiler yükleniyor…</p>
            ) : results.length ? (
              <>
                {(
                  <div className="mt-8 flex justify-center">
                    <div className="inline-flex rounded-full bg-white/80 p-1 font-ui text-sm ring-1 ring-ink/10" role="group" aria-label="Boy">
                      {[['Orta', 'Orta boy'], ['Büyük', 'Büyük boy'], ['farketmez', 'Hepsi']].map(([id, t]) => (
                        <button key={id} onClick={() => setAnswer('boy', id)} aria-pressed={ans.boy === id} className={`rounded-full px-4 py-1.5 transition-colors ${ans.boy === id ? 'bg-moss text-cream' : 'text-ink/70 hover:text-moss'}`}>{t}</button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mt-8 grid gap-5 md:grid-cols-3 lg:gap-6">
                  {results.slice(0, 3).map((m, i) => <Match key={m.p.id} m={m} best={i === 0} i={i} />)}
                </div>
                {results.length > 3 && (
                  <div className="mt-16">
                    <h2 className="section-title">{sizeWord ? `Bu ${sizeWord} bitkiler de size uyar` : 'Bunlar da size uyar'}</h2>
                    <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-4 lg:grid-cols-4 lg:gap-x-6">
                      {results.slice(3, 7).map((m) => <ProductCard key={m.p.id} product={m.p} />)}
                    </div>
                  </div>
                )}
              </>
            ) : fallback.length ? (
              <div className="mt-10">
                <div className="mx-auto max-w-xl rounded-2xl bg-white/70 p-5 text-center font-ui text-sm text-ink/70 ring-1 ring-ink/10">
                  Şu an bu seçime uyan {sizeWord} boy bitkimiz yok. {otherSize} boydakiler size yine çok uyar; ya da WhatsApp’tan yazın, sizin için getirelim.
                  <div className="mt-4"><button onClick={() => setAnswer('boy', otherSize)} className="btn-primary">{otherSize} boyları gösterin</button></div>
                </div>
                <div className="mt-10 grid gap-5 md:grid-cols-3 lg:gap-6">
                  {fallback.slice(0, 3).map((m, i) => <Match key={m.p.id} m={m} best={false} i={i} />)}
                </div>
              </div>
            ) : null}

            <div className="mt-16 flex flex-col items-center gap-4 rounded-3xl bg-moss px-6 py-10 text-center text-cream sm:px-10">
              <p className="font-serif text-3xl leading-tight sm:text-4xl">Yine de emin olamadınız mı?</p>
              <p className="max-w-lg font-ui text-sm text-cream/75">Odanızın fotoğrafını WhatsApp’tan gönderin; ışığına ve boyutuna bakıp size bitki önerelim.</p>
              <a href={wa('Merhaba, Bitki Bulucu’yu denedim. Odama uygun bitki seçmek için yardım almak istiyorum.')} {...ext} className="mt-2 inline-flex items-center rounded-full bg-cream px-6 py-3 font-ui text-sm font-medium text-moss hover:bg-white">WhatsApp’tan fotoğraf gönderin</a>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
