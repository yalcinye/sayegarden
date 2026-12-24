import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SickPlant } from '../components/DoctorArt.jsx'
import FirstDayPhoto from '../components/FirstDayPhoto.jsx'
import { Drop, Leaf } from '../components/Icons.jsx'
import { useProducts, PLACEHOLDER } from '../products.jsx'
import { toPlants } from '../lib/plants.js'
import { useMyPlants, addPlant, patchPlant, removePlant, restorePlants, waterDue, nextFeed, iso, today, toDate, plusDays } from '../lib/myPlants.js'
import { downloadCareCalendar } from '../lib/calendar.js'
import useTitle, { useDescription } from '../lib/useTitle.js'

const fmt = (d) => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', ...(d.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) })
const LAST = [[0, 'Bugün'], [4, 'Birkaç gün önce'], [10, 'On gün kadar önce'], [-1, 'Hatırlamıyorum']]
const field = 'mt-2 w-full rounded-xl border border-ink/20 bg-white/70 px-4 py-3 font-ui text-base focus:border-moss focus:outline-none'

function AddForm({ plants, slug, setSlug, onDone, onCancel }) {
  const plant = plants.find((p) => p.slug === slug)
  const [nick, setNick] = useState('')
  const [since, setSince] = useState(iso(new Date()))
  const [last, setLast] = useState(0)
  const weeks = plant?.guide?.weeks ?? 4
  const submit = (e) => {
    e.preventDefault()
    const day = plusDays(today(), -(last < 0 ? weeks * 7 : last))
    addPlant({ slug, name: plant.name, nick: nick.trim(), weeks, since, last: iso(day) })
    onDone()
  }
  if (!plant) return (
    <div className="finder-in">
      <h2 className="section-title">Hangi bitki?</h2>
      <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-6">
        {plants.map((p) => (
          <button key={p.slug} onClick={() => setSlug(p.slug)} className="overflow-hidden rounded-2xl bg-white/70 text-left ring-1 ring-ink/10 transition hover:ring-2 hover:ring-moss">
            <img src={p.first.image} alt="" loading="lazy" className="aspect-square w-full bg-sand object-cover" />
            <span className="block px-3 py-2.5 font-serif text-base leading-tight sm:text-lg">{p.name}</span>
          </button>
        ))}
      </div>
      {onCancel && <button onClick={onCancel} className="mt-6 font-ui text-sm text-ink/70 hover:text-moss">← Vazgeç</button>}
    </div>
  )
  return (
    <form onSubmit={submit} className="finder-in mx-auto grid max-w-4xl gap-8 rounded-3xl bg-white/70 p-5 ring-1 ring-ink/10 sm:grid-cols-[1fr_1.4fr] sm:p-8">
      <div>
        <img src={plant.first.image} alt="" className="aspect-[4/3] w-full rounded-2xl bg-sand object-cover sm:aspect-square" />
        <button type="button" onClick={() => setSlug('')} className="mt-3 font-ui text-sm text-ink/70 hover:text-moss">← Başka bitki seçin</button>
      </div>
      <div>
        <h2 className="font-serif text-4xl leading-tight">{plant.name}</h2>
        <label className="mt-5 block font-ui text-sm font-medium">Ona bir ad verin <span className="font-normal text-ink/60">(isteğe bağlı)</span><input value={nick} onChange={(e) => setNick(e.target.value)} maxLength={24} placeholder="ör. Yeşim" className={field} /></label>
        <label className="mt-5 block font-ui text-sm font-medium">Evinize ne zaman geldi?<input type="date" required value={since} max={iso(new Date())} min="2000-01-01" onChange={(e) => setSince(e.target.value)} className={field} /></label>
        <fieldset className="mt-5 font-ui text-sm">
          <legend className="font-medium">Hazneyi en son ne zaman doldurdunuz?</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {LAST.map(([v, t]) => <button type="button" key={v} onClick={() => setLast(v)} aria-pressed={last === v} className={`rounded-xl border px-3 py-3 transition-colors ${last === v ? 'border-moss bg-mint/60 ring-1 ring-moss' : 'border-ink/15 hover:border-moss/50'}`}>{t}</button>)}
          </div>
        </fieldset>
        <button className="btn-primary mt-7 w-full">Bitkilerime ekle</button>
      </div>
    </form>
  )
}

function Countdown({ left, part }) {
  const r = 44, c = 2 * Math.PI * r, now = left <= 0
  return (
    <div className={`relative grid h-28 w-28 shrink-0 place-items-center ${now ? 'text-[#B5533C]' : 'text-moss'}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeOpacity=".13" strokeWidth="6" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (now ? 0 : 1 - part)} className="transition-all duration-700" />
      </svg>
      {now ? <Drop width={34} height={34} strokeWidth={1.5} /> : <span className="text-center font-ui leading-none"><b className="block font-serif text-4xl font-semibold">{left}</b><span className="text-xs text-ink/60">gün</span></span>}
    </div>
  )
}

function PlantCard({ x, plant, say, i }) {
  const [edit, setEdit] = useState(false)
  const [sure, setSure] = useState(false)
  const [nick, setNick] = useState(x.nick)
  const w = waterDue(x)
  const f = nextFeed(x)
  const dry = plant?.guide?.dry
  const due = w.left <= 0
  const now = iso(new Date())
  const save = (e) => { e.preventDefault(); patchPlant(x.id, { nick: nick.trim() }); setEdit(false) }
  const title = x.nick || x.name
  return (
    <li className={`finder-in flex flex-col overflow-hidden rounded-3xl bg-white/75 ring-1 ${due ? 'ring-2 ring-[#B5533C]/60' : 'ring-ink/10'}`} style={{ animationDelay: `${i * 0.07}s` }}>
      <div className="relative">
        <img src={x.photo || plant?.first.image || PLACEHOLDER} alt={x.photo ? `${title}, ilk gün` : ''} className={`w-full bg-sand object-cover ${x.photo ? 'aspect-square' : 'aspect-[16/9]'}`} />
        {x.photo && <span className="absolute left-4 top-4 rounded-full bg-cream/95 px-3 py-1.5 font-ui text-xs font-medium text-moss">İlk gün</span>}
        <span className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
        <div className="absolute inset-x-5 bottom-4 text-cream">
          <h2 className="font-serif text-3xl leading-tight">{title}</h2>
          <p className="font-ui text-xs text-cream/85">{x.nick && `${x.name} · `}{fmt(toDate(x.since))} gününden beri sizinle</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-5">
          <Countdown left={w.left} part={w.part} />
          <div className="font-ui text-sm text-ink/70">
            <p className="font-serif text-2xl leading-tight text-ink">{due ? 'Haznesine bakın' : w.left === 1 ? 'Yarın haznesine bakın' : `${fmt(w.due)} günü bakın`}</p>
            <p className="mt-1">{due ? (dry ? 'Boşaldıysa toprağın kurumasını bekleyip doldurun.' : 'Boşsa ve toprak kuruduysa doldurun.') : `Son dolum: ${fmt(toDate(x.last))}`}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 font-ui text-sm font-medium">
          <button onClick={() => { patchPlant(x.id, { last: now, snooze: '' }); say(`${title}: hazne dolduruldu.`) }} className="rounded-full bg-moss px-3 py-3 text-cream transition-colors hover:bg-moss-dark">Doldurdum</button>
          <button onClick={() => { patchPlant(x.id, { snooze: iso(plusDays(today(), 7)) }); say(`${title}: bir hafta sonra yine hatırlatırız.`) }} className="rounded-full border border-ink/20 px-3 py-3 transition-colors hover:border-moss hover:text-moss">Hâlâ su var</button>
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-mint/60 p-3.5 font-ui text-sm">
          <Leaf className="shrink-0 text-moss" strokeWidth={1.5} />
          <p className="flex-1 leading-snug text-ink/75">{f.left <= 0 ? <><b className="font-medium text-ink">Besin zamanı.</b> Etiketteki dozun {f.dose}, önce suyla karıştırın.</> : <><b className="font-medium text-ink">Sıradaki besin:</b> {fmt(f.date)}</>}</p>
          {f.left <= 0 && <button onClick={() => { patchPlant(x.id, { fed: now }); say(`${title}: besin verildi.`) }} className="shrink-0 rounded-full bg-moss px-4 py-2 text-xs font-medium text-cream">Verdim</button>}
        </div>
        <FirstDayPhoto x={x} title={title} say={say} day={fmt(toDate(x.since))} until={today() <= plusDays(toDate(x.since), 2) ? fmt(plusDays(toDate(x.since), 2)) : ''} />
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-ui text-sm text-moss">
          <Link to={plant ? `/bakim/${x.slug}` : '/bakim'} className="underline underline-offset-4">Bakım rehberi</Link>
          <Link to={`/bitki-doktoru?bitki=${x.slug}`} className="underline underline-offset-4">Bir sorunu var</Link>
          <button onClick={() => { downloadCareCalendar(title, x.weeks, x.slug, { next: w.left > 0 ? w.due : today(), since: toDate(x.since) }); say('Takvim dosyası indirildi. Açınca hatırlatmalar takviminize eklenir.') }} className="underline underline-offset-4">Takvimime ekle</button>
        </div>
        <div className="mt-auto pt-5 font-ui text-xs text-ink/55">
          {edit ? (
            <form onSubmit={save} className="flex gap-2"><input autoFocus aria-label="Bitkinizin adı" value={nick} onChange={(e) => setNick(e.target.value)} maxLength={24} placeholder={x.name} className="min-w-0 flex-1 rounded-full border border-ink/20 bg-white px-4 py-2 text-base focus:border-moss focus:outline-none" /><button className="rounded-full bg-moss px-4 text-sm text-cream">Kaydet</button></form>
          ) : sure ? (
            <p>Listeden çıkarılsın mı? <button onClick={() => { say(`${title} listeden çıkarıldı.`); removePlant(x.id) }} className="ml-2 py-1 font-medium text-[#B5533C] underline">Evet, çıkar</button><button onClick={() => setSure(false)} className="ml-3 py-1 underline">Vazgeç</button></p>
          ) : (
            <p className="flex gap-4"><button onClick={() => setEdit(true)} className="py-1 hover:text-moss">Adını değiştir</button><button onClick={() => setSure(true)} className="py-1 hover:text-[#B5533C]">Listeden çıkar</button></p>
          )}
        </div>
      </div>
    </li>
  )
}

export default function MyPlants() {
  useTitle('Bitkilerim')
  useDescription('Evinizdeki bitkileri ekleyin; hazneye ne zaman bakacağınızı ve besin zamanını Bitkilerim sizin için takip etsin.')
  const [params, setParams] = useSearchParams()
  const { products, loading } = useProducts()
  const plants = toPlants(products)
  const mine = useMyPlants()
  const want = params.get('ekle')
  const [adding, setAdding] = useState(params.has('ekle'))
  const [slug, setSlug] = useState(want || '')
  const [toast, setToast] = useState(null)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  // Her işlemin geri alınabilmesi için önceki liste saklanır.
  const say = (text) => {
    setToast({ text, old: mine })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 6000)
  }
  const close = () => { setAdding(false); setSlug(''); setParams({}, { replace: true }) }
  const sorted = [...mine].sort((a, b) => waterDue(a).left - waterDue(b).left)
  const dueCount = sorted.filter((x) => waterDue(x).left <= 0).length

  return (
    <section className="bg-[radial-gradient(ellipse_at_top,#EEF2EA,transparent_70%)]">
      <div className="container-x py-10 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Bakım takibi</p>
            <h1 className="h-display mt-2 text-5xl sm:text-6xl">Bitkilerim</h1>
            {mine.length > 0 && <p className="mt-3 font-ui text-ink/70" role="status">{dueCount ? `Bugün ${dueCount} bitkinin haznesine bakma zamanı.` : 'Bugün yapmanız gereken bir şey yok, keyfini çıkarın.'}</p>}
          </div>
          {mine.length > 0 && !adding && <button onClick={() => setAdding(true)} className="btn-primary">+ Bitki ekle</button>}
        </div>

        {adding ? (
          <div className="mt-10">{loading ? <p className="py-16 text-center font-ui text-ink/50">Bitkiler yükleniyor…</p> : <AddForm plants={plants} slug={slug} setSlug={setSlug} onDone={close} onCancel={close} />}</div>
        ) : mine.length === 0 ? (
          <div className="finder-in mt-10 grid items-center gap-6 overflow-hidden rounded-3xl bg-mint px-6 pt-10 sm:grid-cols-[1.5fr_1fr] sm:px-12 sm:pt-0">
            <div className="sm:py-14">
              <h2 className="font-serif text-4xl leading-tight sm:text-5xl">Haznesine ne zaman bakacağınızı biz hatırlayalım</h2>
              <ul className="mt-5 space-y-2 font-ui text-ink/75">
                <li>Evinizdeki Saye bitkilerini ekleyin.</li>
                <li>Su ve besin günlerini tek yerden görün.</li>
                <li>Geldiği günün fotoğrafını saklayın, büyümesini izleyin.</li>
                <li>Üyelik gerekmez, bilgiler yalnızca bu cihazda kalır.</li>
              </ul>
              <button onClick={() => setAdding(true)} className="btn-primary mt-7">İlk bitkinizi ekleyin</button>
            </div>
            <SickPlant kind="sarkik" heal className="-mb-2 mx-auto h-56 w-auto self-end sm:h-80" />
          </div>
        ) : (
          <>
            <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {sorted.map((x, i) => <PlantCard key={x.id} x={x} i={i} plant={plants.find((p) => p.slug === x.slug)} say={say} />)}
            </ul>
            <p className="mt-8 max-w-2xl font-ui text-xs leading-relaxed text-ink/55">Günler Saye saksısına göre hesaplanır; sıcakta ve güneşte hazne daha erken boşalabilir. Bilgiler yalnızca bu tarayıcıda saklanır, tarayıcı verilerini silerseniz kaybolur. Telefonunuzun uyarması için “Takvimime ekle”yi kullanın.</p>
          </>
        )}
      </div>
      {toast && (
        <div role="status" className="finder-in fixed inset-x-4 bottom-5 z-40 mx-auto flex max-w-md items-center justify-between gap-4 rounded-2xl bg-moss px-5 py-4 font-ui text-sm text-cream shadow-2xl">
          <span>{toast.text}</span>
          {!toast.text.startsWith('Takvim') && <button onClick={() => { restorePlants(toast.old); setToast(null) }} className="shrink-0 font-medium text-brass-light underline underline-offset-4">Geri al</button>}
        </div>
      )}
    </section>
  )
}
