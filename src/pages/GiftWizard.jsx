import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PlantArt from '../components/PlantArt.jsx'
import Logo from '../components/Logo.jsx'
import { spotsFor, bestSpots } from '../components/CareArt.jsx'
import { ICONS, ink } from '../components/FinderIcons.jsx'
import { Check } from '../components/Icons.jsx'
import { potColors, SALES_OPEN } from '../data/products.js'
import { SOON, NotifyLink } from '../components/Soon.jsx'
import { OCCASIONS, notesFor, readGiftNote, saveGiftNote } from '../data/giftNotes.js'
import { useProducts } from '../products.jsx'
import { useCart, tl } from '../cart.jsx'
import { guideFor, plantName } from '../lib/plants.js'
import useTitle, { useDescription } from '../lib/useTitle.js'

// Hediye sihirbazı: kime, hangi gün, evin ışığı ve evcil hayvan. Cevaplar adres satırında durur.
const I = {
  anne: <path d="M28 46C10 34 8 22 16 16c6-4 11 0 12 5 1-5 6-9 12-5 8 6 6 18-12 30z" />,
  sevgili: <><path d="M22 40C8 31 6 21 12 16c5-4 9 0 10 4 1-4 5-8 10-4 6 5 4 15-10 24z" /><path d="M38 46c-5-3-8-6-9-9M36 24c3-3 8-3 11 0 5 6 1 15-9 22" opacity=".5" /></>,
  arkadas: <><circle cx="19" cy="19" r="7" /><circle cx="38" cy="21" r="6" /><path d="M7 45c0-9 5-14 12-14s12 5 12 14M35 33c8-1 14 4 14 12" /></>,
  is: <><rect x="8" y="18" width="40" height="27" rx="3" /><path d="M21 18v-6h14v6M8 30h40M25 28h6v5h-6z" /></>,
  dogumgunu: <><path d="M10 46V30h36v16zM10 37c6 4 6-3 12 0s6 3 12 0 6 4 12 0M28 30V19" /><path d="M28 8c-4 5-4 8 0 9 4-1 4-4 0-9z" /></>,
  anneler: <><path d="M28 50V30M28 42c-6 0-9-3-10-7M28 38c6 0 9-3 10-7" /><path d="M28 30c-9 0-11-8-9-17l5 5 4-8 4 8 5-5c2 9 0 17-9 17z" /></>,
  yilbasi: <path d="M28 6v44M9 17l38 22M47 17L9 39M22 10l6 5 6-5M22 46l6-5 6 5" />,
  yeniev: <path d="M8 28L28 10l20 18M14 24v22h28V24M24 46V33h8v13" />,
  yeniis: <path d="M12 46V34h8v12M24 46V26h8v20M36 46V16h8v30M10 22L26 12M20 11l6 1-1 6" />,
  tesekkur: <path d="M8 14h40v28H8zM8 16l20 15 20-15" />,
  gecmisolsun: <path d="M28 8c9 6 17 6 17 6 0 18-5 27-17 34-12-7-17-16-17-34 0 0 8 0 17-6zM28 20v14M21 27h14" />,
  icimden: <path d="M28 6l5 15 15 5-15 5-5 17-5-17-15-5 15-5zM46 8v8M42 12h8" />,
  bilmiyorum: <><circle cx="28" cy="28" r="19" /><path d="M22 23a6 6 0 1 1 8 6c-2 1-2 2-2 4M28 39v.1" /></>,
}
const icon = (id) => (ICONS[id] && !I[id] ? ICONS[id] : <g {...ink}>{I[id]}</g>)
const QS = [
  { id: 'kime', title: 'Hediye kime?', hint: 'Size en yakışan öneriyi bulalım.', o: [['anne', 'Anneme, babama'], ['sevgili', 'Sevdiğime'], ['arkadas', 'Arkadaşıma'], ['is', 'İş arkadaşıma']] },
  { id: 'gun', title: 'Hangi gün için?', hint: 'Notunuzu buna göre hazırlayacağız.', o: OCCASIONS },
  { id: 'isik', title: 'Bitki nasıl bir yerde duracak?', hint: 'Bilmiyorsanız her ışığa uyum sağlayanları öneririz.', o: [['a', 'Güneşli pencere önü'], ['b', 'Aydınlık oda'], ['c', 'Loş oda'], ['bilmiyorum', 'Bilmiyorum']] },
  { id: 'evcil', title: 'Evinde kedi ya da köpek var mı?', hint: 'Varsa ya da emin değilseniz yalnızca hayvan dostu bitkileri öneririz.', o: [['evet', 'Evet, var'], ['hayir', 'Hayır, yok'], ['bilmiyorum', 'Emin değilim']] },
]
const POTS = { anne: ['adacayi', 'Yumuşak yeşil, her evle uyumlu.'], sevgili: ['kil', 'Sıcak ve samimi bir ton.'], arkadas: ['kum', 'Sade, her odaya yakışır.'], is: ['bazalt', 'Çalışma masasına yakışan sakin bir gri.'] }

function rank(products, a) {
  const strict = a.evcil !== 'hayir'
  const seen = new Set()
  return products.filter((p) => p.size === 'Orta').map((p) => {
    const g = guideFor(p), spots = spotsFor(p, g), latin = (p.latin || '').toLowerCase()
    const safe = g ? g.toxic === '' : p.categories.includes('evcil-dostu')
    if (strict && !safe) return null
    let s = 0
    const why = []
    if (a.isik === 'bilmiyorum') { s += spots.length * 10; if (spots.length > 1) why.push('Farklı ışıklara uyum sağlar') }
    else if (bestSpots(p, g).includes(a.isik)) { s += 40; why.push('Duracağı yerin ışığını çok sever') }
    else if (spots.includes(a.isik)) { s += a.isik === 'c' ? 40 : 28; why.push('Duracağı yerin ışığına uyum sağlar') }
    else if (!strict) return null
    else why.push(a.isik === 'c' ? 'Biraz daha aydınlık bir yer ister' : 'Pencereden bir iki adım geride durmalı')
    if (p.categories.includes('kolay')) { s += 14; why.push('Bakımı kolay') }
    if (safe && strict) why.push('Kedi ve köpekler için zehirli değil')
    if (/pachira/.test(latin) && ['yeniev', 'yeniis', 'yilbasi'].includes(a.gun)) { s += 25; why.unshift('Şans ve bereketin simgesi') }
    if (/spathiphyllum/.test(latin)) { s += ['anne', 'sevgili'].includes(a.kime) ? 22 : 8; why.unshift('Beyaz çiçekleriyle zarif bir hediye') }
    if (/zamioculcas|trifasciata|compacta/.test(latin) && a.kime === 'is') s += 14
    return { p, s, why: why.slice(0, 3) }
  }).filter(Boolean).sort((x, y) => y.s - x.s || x.p.price - y.p.price)
    .filter((m) => !seen.has(plantName(m.p)) && seen.add(plantName(m.p))).slice(0, 3)
}

function Result({ a, matches, onChange, reset }) {
  const { add } = useCart()
  const [id, setId] = useState(matches[0].p.id)
  const m = matches.find((x) => x.p.id === id) || matches[0]
  const [pot, setPot] = useState(POTS[a.kime][0])
  const [n, setN] = useState(0)
  const notes = notesFor(a.kime, a.gun)
  const [note, setNote] = useState(notes[0])
  const [done, setDone] = useState(false)
  const color = potColors.find((c) => c.id === pot)
  const other = () => { const k = (n + 1) % notes.length; setN(k); setNote(notes[k]) }
  const old = readGiftNote()
  const buy = () => { saveGiftNote(note.trim()); add(m.p.id, pot); setDone(true) }
  return (
    <div className="mx-auto max-w-6xl">
      <div className="finder-in text-center">
        <p className="eyebrow">Hediyeniz hazır</p>
        <h1 className="mx-auto mt-3 max-w-3xl font-serif text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">Bunu çok sevecek</h1>
        <div className="mt-5 flex flex-wrap justify-center gap-2 font-ui text-xs">
          {QS.map((q) => <button key={q.id} onClick={() => onChange(q.id)} title="Bu cevabı değiştirin" className="rounded-full bg-white/80 px-3 py-1.5 text-ink/75 ring-1 ring-ink/10 hover:text-moss hover:ring-moss/40">{q.id === 'isik' && a.isik === 'bilmiyorum' ? 'Işığı bilmiyorum' : q.id === 'evcil' ? { evet: 'Evcil hayvan var', hayir: 'Evcil hayvan yok', bilmiyorum: 'Evcil hayvan: emin değilim' }[a.evcil] : q.o.find(([x]) => x === a[q.id])[1]} <span aria-hidden="true">✎</span></button>)}
          <button onClick={reset} className="rounded-full bg-moss px-3 py-1.5 font-medium text-cream">Yeniden başla</button>
        </div>
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="finder-in relative min-h-[420px] overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_50%_35%,#FDFBF6,#E9E1D3)] sm:min-h-[560px] lg:sticky lg:top-48 lg:self-start">
          <PlantArt key={m.p.id} product={m.p} potColor={color.hex} className="absolute bottom-6 left-[4%] h-[88%] w-auto max-w-[70%] animate-[pagein_0.5s_ease]" />
          <div className="absolute bottom-8 right-5 w-[46%] max-w-[230px] rotate-3 rounded-lg bg-cream p-4 shadow-xl shadow-ink/15 sm:right-8 sm:p-5">
            <div className="origin-left scale-75" aria-hidden="true"><Logo /></div>
            <p className="mt-2 whitespace-pre-line break-words font-serif text-base italic leading-snug text-ink sm:text-lg">{note || '…'}</p>
          </div>
        </div>
        <div>
          <div role="radiogroup" aria-label="Önerilen bitkiler" className="space-y-3">
            {matches.map((x, i) => (
              <button key={x.p.id} role="radio" aria-checked={x.p.id === m.p.id} onClick={() => { setId(x.p.id); setDone(false) }} className={`flex w-full gap-4 rounded-2xl p-3 text-left ring-1 transition ${x.p.id === m.p.id ? 'bg-white ring-2 ring-moss' : 'bg-white/60 ring-ink/10 hover:ring-moss/40'}`}>
                <img src={x.p.image} alt="" className="h-24 w-20 shrink-0 rounded-xl bg-sand object-cover" />
                <span className="min-w-0 flex-1">
                  {i === 0 && <span className="font-ui text-xs font-medium text-brass-dark">İlk önerimiz</span>}
                  <span className="flex items-start justify-between gap-3"><span className="font-serif text-2xl leading-tight">{x.p.name}</span>{SALES_OPEN && <span className="pt-1 font-ui text-sm font-semibold">{tl(x.p.price)}</span>}</span>
                  <span className="mt-1.5 block space-y-0.5 font-ui text-xs text-ink/70">{x.why.map((w) => <span key={w} className="flex gap-1.5"><Check width={14} height={14} className="mt-0.5 shrink-0 text-moss" />{w}</span>)}</span>
                </span>
              </button>
            ))}
          </div>
          <Link to={`/bitkiler/${m.p.slug}`} className="mt-3 inline-block font-ui text-sm text-moss underline underline-offset-4">{m.p.name} sayfasını açın</Link>

          <p className="mt-7 font-ui text-sm font-medium">Saksı rengi: <span className="font-normal text-ink/60">{color.name}</span></p>
          <div className="mt-3 flex gap-3">{potColors.map((c) => <button key={c.id} onClick={() => setPot(c.id)} aria-label={c.name} aria-pressed={pot === c.id} className={`h-10 w-10 rounded-full border border-ink/10 ring-2 ring-offset-2 ring-offset-cream transition ${pot === c.id ? 'ring-moss' : 'ring-transparent hover:ring-moss/30'}`} style={{ background: c.hex }} />)}</div>
          {pot === POTS[a.kime][0] && <p className="mt-2 font-ui text-xs text-ink/60">Önerimiz: {POTS[a.kime][1]}</p>}

          <div className="mt-7 flex items-center justify-between font-ui text-sm"><label htmlFor="hediye-not" className="font-medium">Hediye notunuz <span className="font-normal text-ink/60">(ücretsiz)</span></label><button onClick={other} className="text-moss underline underline-offset-4">Başka bir not</button></div>
          <textarea id="hediye-not" rows={3} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} className="mt-2 w-full rounded-xl border border-ink/20 bg-white/70 px-4 py-3 font-ui text-base focus:border-moss focus:outline-none" />
          {!SALES_OPEN ? <NotifyLink what={`${m.p.name}, ${color.name} saksıyla,`} note={note.trim() && `Hediye notum: ${note.trim()}`} className="btn-primary mt-5 w-full" /> : <button onClick={buy} className="btn-primary mt-5 w-full">{done ? 'Bir tane daha ekle' : 'Hediyeyi sepete ekle'} · {tl(m.p.price)}</button>}
          <p className="mt-3 text-center font-ui text-xs text-ink/60">{!SALES_OPEN ? `${SOON}. Notunuz WhatsApp mesajına eklenir.` : done ? 'Notunuz sepet sayfasına yazıldı, orada değiştirebilirsiniz.' : old && old !== note ? 'Sepetinizdeki önceki hediye notunun yerine bu not geçer.' : 'Not, fiyat bilgisi içermeyen özel bir kartla gönderilir.'}</p>
        </div>
      </div>
      <p className="mt-14 text-center font-ui text-sm text-ink/70">Karar veremediniz mi? <Link to="/hediye-karti" className="text-moss underline underline-offset-4">Hediye kartı gönderin</Link>, bitkisini kendisi seçsin.</p>
    </div>
  )
}

export default function GiftWizard() {
  useTitle('Hediye Sihirbazı')
  useDescription('Kime ve hangi gün için? Dört kısa soruda hediye bitkinizi, saksı rengini ve notunuzu birlikte hazırlayalım.')
  const [params, setParams] = useSearchParams()
  const { products, loading } = useProducts()
  const a = Object.fromEntries(QS.map((q) => [q.id, params.get(q.id)]).filter(([k, v]) => QS.find((q) => q.id === k).o.some(([x]) => x === v)))
  const step = QS.findIndex((q) => !a[q.id])
  const q = QS[step]
  const matches = useMemo(() => (step < 0 ? rank(products, a) : []), [step, products, params]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k, v) => { const next = new URLSearchParams(params); v ? next.set(k, v) : next.delete(k); setParams(next); window.scrollTo({ top: 0 }) }
  return (
    <section className="bg-[radial-gradient(ellipse_at_top,#F6EBDD,transparent_70%)]">
      <div className="container-x py-10 lg:py-16">
        {q ? (
          <div className="mx-auto max-w-5xl">
            <div className="flex items-center justify-between font-ui text-sm text-ink/60"><p className="eyebrow">Hediye Sihirbazı</p><p>Soru {step + 1} / {QS.length}</p></div>
            <div className="mt-3 flex gap-1.5" aria-hidden="true">{QS.map((x, i) => <span key={x.id} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-moss' : 'bg-moss/10'}`} />)}</div>
            <div key={q.id} className="finder-in">
              <h1 className="mt-8 max-w-3xl font-serif text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">{q.title}</h1>
              <p className="mt-3 font-ui text-ink/65">{q.hint}</p>
              <div className={`mt-8 grid grid-cols-2 gap-3 sm:gap-4 ${q.o.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4'}`}>
                {q.o.map(([id, t], i) => (
                  <button key={id} onClick={() => set(q.id, id)} className="finder-in group flex flex-col items-start rounded-3xl bg-white/70 p-4 text-left ring-1 ring-ink/10 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-moss/10 hover:ring-moss/40 sm:p-6" style={{ animationDelay: `${0.05 + i * 0.05}s` }}>
                    <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[#F3E4D3] text-moss"><svg viewBox="0 0 56 56" className="h-11 w-11" aria-hidden="true">{icon(id)}</svg></span>
                    <span className="mt-4 font-serif text-xl leading-tight sm:text-2xl">{t}</span>
                  </button>
                ))}
              </div>
            </div>
            {step > 0 && <button onClick={() => set(QS[step - 1].id, '')} className="mt-8 font-ui text-sm text-ink/70 hover:text-moss">← Önceki soru</button>}
          </div>
        ) : loading ? <p className="py-20 text-center font-ui text-ink/50">Hediyeniz hazırlanıyor…</p>
          : matches.length ? <Result key={params.toString()} a={a} matches={matches} onChange={(k) => set(k, '')} reset={() => setParams({})} />
          : <div className="py-20 text-center"><p className="font-serif text-3xl">Bu seçime uyan bitkimiz şu an yok.</p><Link to="/hediye-karti" className="btn-primary mt-6">Hediye kartı gönderin</Link></div>}
      </div>
    </section>
  )
}
