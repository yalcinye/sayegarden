import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SickPlant, SoilArt } from '../components/DoctorArt.jsx'
import { Check } from '../components/Icons.jsx'
import { SYMPTOMS, DETAILS, SOILS, PLACES, CAUSES, diagnose, notesFor } from '../data/diagnosis.js'
import { useProducts } from '../products.jsx'
import { toPlants } from '../lib/plants.js'
import { downloadRecheck, recheckDate } from '../lib/calendar.js'
import { wa, ext } from '../lib/whatsapp.js'
import useTitle, { useDescription } from '../lib/useTitle.js'

// Bitki Doktoru: belirti, belirtinin yeri ve dokusu, toprağın nemi, ortam ve bitkinin adı; sonunda olası nedenler ve yapılacaklar.
// Cevaplar adres satırında durur (?belirti=sari&ayrinti=yeni&toprak=nemli&ortam=petek.los&bitki=zamia): paylaşılabilir, geri tuşu çalışır.
// Bakım rehberinden gelen ?bitki=... ile bitki sorusu atlanır.
const OTHER = 'diger'
const NONE = 'yok'
const LAST = 5
const SURE = { guclu: 'Cevaplarınız büyük ölçüde bu nedeni gösteriyor', olasi: 'En olası neden bu görünüyor', yakin: 'İki neden birbirine yakın; aşağıdaki kontrol hangisi olduğunu gösterir' }
const card = 'finder-in group rounded-3xl bg-white/70 text-left ring-1 ring-ink/10 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-moss/10 hover:ring-moss/40'

function Cause({ id }) {
  const c = CAUSES[id]
  return (
    <details className="group rounded-2xl bg-white/70 ring-1 ring-ink/10 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-serif text-2xl leading-tight">{c.title}<span className="text-2xl leading-none text-moss transition-transform group-open:rotate-45" aria-hidden="true">+</span></summary>
      <div className="px-5 pb-5 font-ui text-sm leading-relaxed text-ink/75">
        <p>{c.why}</p>
        <p className="mt-3"><b className="font-medium text-ink">Nasıl anlarsınız?</b> {c.check}</p>
        <ul className="mt-3 space-y-2">{c.steps.map((s) => <li key={s} className="flex gap-2.5"><Check width={17} height={17} className="mt-0.5 shrink-0 text-moss" />{s}</li>)}</ul>
        {c.link && <Link to={c.link[1]} className="link-line mt-4 inline-block">{c.link[0]}</Link>}
      </div>
    </details>
  )
}

export default function PlantDoctor() {
  useTitle('Bitki Doktoru')
  useDescription('Yaprakları mı sarardı, uçları mı kurudu? Belirtiyi seçin, toprağa dokunun; bitkinizin sorununu ve bugün yapmanız gerekenleri öğrenin.')
  const [params, setParams] = useSearchParams()
  const { products, loading } = useProducts()
  const plants = toPlants(products)
  const pick = (list, v) => (list.some(([id]) => id === v) ? v : '')
  const symptom = pick(SYMPTOMS, params.get('belirti'))
  const [detailTitle, detailHint, details] = DETAILS[symptom] ?? ['', '', []]
  const detail = pick(details, params.get('ayrinti'))
  const soil = pick(SOILS, params.get('toprak'))
  const placed = params.get('ortam') || ''
  const places = placed.split('.').filter((v) => PLACES.some(([id]) => id === v))
  const [marked, setMarked] = useState(places)
  const asked = params.get('bitki') || ''
  const plant = plants.find((p) => p.slug === asked)
  const known = asked === OTHER || Boolean(plant) || (asked && loading)
  const step = !symptom ? 0 : !detail ? 1 : !soil ? 2 : !placed ? 3 : !known ? 4 : LAST
  const [copied, setCopied] = useState(false)
  const [reminded, setReminded] = useState(false)
  const top = useRef(null)
  const first = useRef(true)
  useEffect(() => {
    setCopied(false)
    setReminded(false)
    if (first.current) { first.current = false; return }
    window.scrollTo({ top: 0 })
    top.current?.focus({ preventScroll: true })
  }, [step])

  const set = (patch) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setParams(next)
  }
  const back = () => set({ [['', 'belirti', 'ayrinti', 'toprak', 'ortam'][step]]: '' })
  const mark = (id) => setMarked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))
  const heading = 'mt-8 max-w-3xl font-serif text-4xl leading-[1.05] outline-none sm:text-5xl lg:text-6xl'

  const symptomText = SYMPTOMS.find(([id]) => id === symptom)?.[1]
  const soilText = SOILS.find(([id]) => id === soil)?.[1]
  const detailText = details.find(([id]) => id === detail)?.[1]
  const placeText = PLACES.filter(([id]) => places.includes(id)).map(([, t]) => t)
  const result = step === LAST ? diagnose({ symptom, detail, soil, places, guide: plant?.guide }) : { list: [] }
  const causes = result.list
  const main = CAUSES[causes[0]?.id]
  const notes = step === LAST ? notesFor(plant?.guide, symptom, causes[0].id) : []
  const ask = wa(`Merhaba, Bitki Doktoru’nu kullandım.\nBitkim: ${plant?.name || 'Listede yok'}\nBelirti: ${symptomText} (${detailText})\nToprak: ${soilText}${placeText.length ? `\nOrtam: ${placeText.join(', ')}` : ''}\nOlası neden: ${main?.title}\nFotoğrafını da gönderiyorum, birlikte bakabilir miyiz?`)
  const remind = () => {
    const name = plant?.name || 'Bitkiniz'
    downloadRecheck(plant?.slug || 'bitki', {
      name, cause: main.title, time: main.time,
      link: `https://sayegarden.vercel.app/bitki-doktoru${window.location.search}`,
      help: wa(`Merhaba, bir hafta önce Bitki Doktoru’nu kullandım.\nBitkim: ${plant?.name || 'Listede yok'}\nBelirti: ${symptomText}\nÇıkan sonuç: ${main.title}\nSorun ilerliyor. Fotoğrafını gönderiyorum, birlikte bakabilir miyiz?`),
    })
    setReminded(true)
  }
  const share = async () => {
    const data = { title: 'Saye Bitki Doktoru', url: window.location.href }
    try {
      if (navigator.share) return await navigator.share(data)
      await navigator.clipboard.writeText(data.url)
      setCopied(true)
    } catch { /* vazgeçildi */ }
  }

  return (
    <section className="bg-[radial-gradient(ellipse_at_top,#EEF2EA,transparent_70%)]">
      <div className="container-x py-10 lg:py-16">
        {step < LAST ? (
          <div className="mx-auto max-w-5xl">
            <div className="flex items-center justify-between gap-4 font-ui text-sm text-ink/60"><p className="eyebrow">Bitki Doktoru</p><p>Soru {step + 1} / {LAST}</p></div>
            <div className="mt-3 flex gap-1.5" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-moss' : 'bg-moss/10'}`} />)}</div>

            {step === 0 && (
              <div key="0" className="finder-in">
                <h1 ref={top} tabIndex={-1} className={heading}>Bitkinizin nesi var?</h1>
                <p className="mt-3 max-w-xl font-ui text-ink/65">En çok dikkatinizi çeken belirtiyi seçin.</p>
                <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                  {SYMPTOMS.map(([id, t, d], i) => (
                    <button key={id} onClick={() => set({ belirti: id, ayrinti: '' })} className={`${card} flex flex-col p-4 sm:p-5`} style={{ animationDelay: `${0.05 + i * 0.05}s` }}>
                      <span className="block w-full rounded-2xl bg-mint/60 pt-2 transition-colors group-hover:bg-mint"><SickPlant kind={id} className="mx-auto h-32 w-auto sm:h-40" /></span>
                      <span className="mt-4 font-serif text-xl leading-tight sm:text-2xl">{t}</span>
                      <span className="mt-1 font-ui text-xs leading-snug text-ink/60 sm:text-sm">{d}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 1 && (
              <div key="1" className="finder-in">
                <h1 ref={top} tabIndex={-1} className={heading}>{detailTitle}</h1>
                <p className="mt-3 max-w-xl font-ui text-ink/65">{detailHint}</p>
                <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,17rem)_1fr] md:items-center lg:gap-10">
                  <span className="hidden rounded-3xl bg-mint/60 pt-6 md:block"><SickPlant kind={symptom} className="mx-auto h-72 w-auto" /></span>
                  <div className="grid gap-3">
                    {details.map(([id, t, d], i) => (
                      <button key={id} onClick={() => set({ ayrinti: id })} className={`${card} flex items-center justify-between gap-4 px-5 py-4 sm:px-6`} style={{ animationDelay: `${0.05 + i * 0.05}s` }}>
                        <span><span className="block font-serif text-xl leading-tight sm:text-2xl">{t}</span><span className="mt-1 block font-ui text-sm text-ink/60">{d}</span></span>
                        <span aria-hidden="true" className="text-xl text-moss transition-transform group-hover:translate-x-1">→</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div key="2" className="finder-in">
                <h1 ref={top} tabIndex={-1} className={heading}>Toprağı nasıl?</h1>
                <p className="mt-3 max-w-xl font-ui text-ink/65">Parmağınızı ya da tahta bir çubuğu toprağa 5 santim kadar batırın; üstünde taş varsa önce kenara çekin. Aynı belirtinin nedeni, kuru ve ıslak toprakta bambaşkadır.</p>
                <div className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  {SOILS.map(([id, t, d], i) => (
                    <button key={id} onClick={() => set({ toprak: id })} className={`${card} flex items-center gap-4 p-4 sm:flex-col sm:items-start sm:p-6`} style={{ animationDelay: `${0.05 + i * 0.07}s` }}>
                      <span className="block w-28 shrink-0 rounded-2xl bg-mint/60 p-3 group-hover:bg-mint sm:w-full"><SoilArt kind={id} className="mx-auto w-full max-w-[190px]" /></span>
                      <span><span className="block font-serif text-2xl leading-tight">{t}</span><span className="mt-1 block font-ui text-sm text-ink/60">{d}</span></span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div key="3" className="finder-in">
                <h1 ref={top} tabIndex={-1} className={heading}>Bitkinizin yeri nasıl?</h1>
                <p className="mt-3 max-w-xl font-ui text-ink/65">Size uyanların hepsini işaretleyin. Hiçbiri uymuyorsa boş bırakıp devam edin.</p>
                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  {PLACES.map(([id, t, d], i) => {
                    const on = marked.includes(id)
                    return (
                      <button key={id} onClick={() => mark(id)} aria-pressed={on} className={`finder-in flex items-center gap-4 rounded-3xl px-5 py-4 text-left ring-1 transition duration-300 ${on ? 'bg-mint ring-moss' : 'bg-white/70 ring-ink/10 hover:bg-white hover:ring-moss/40'}`} style={{ animationDelay: `${0.05 + i * 0.04}s` }}>
                        <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ring-1 transition-colors ${on ? 'bg-moss text-cream ring-moss' : 'text-transparent ring-ink/25'}`}><Check width={16} height={16} /></span>
                        <span><span className="block font-serif text-xl leading-tight sm:text-2xl">{t}</span><span className="mt-0.5 block font-ui text-sm text-ink/60">{d}</span></span>
                      </button>
                    )
                  })}
                </div>
                <button onClick={() => set({ ortam: marked.join('.') || NONE })} className="btn-primary mt-8">{marked.length ? 'Devam edin' : 'Hiçbiri, devam edin'}</button>
              </div>
            )}

            {step === 4 && (
              <div key="4" className="finder-in">
                <h1 ref={top} tabIndex={-1} className={heading}>Hangi bitki?</h1>
                <p className="mt-3 max-w-xl font-ui text-ink/65">Her türün hassas olduğu şey farklıdır; sonucu buna göre ayarlarız.</p>
                {loading ? <p className="py-16 text-center font-ui text-ink/50">Bitkiler yükleniyor…</p> : (
                  <div className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-5">
                    {plants.map((p, i) => (
                      <button key={p.slug} onClick={() => set({ bitki: p.slug })} className={`${card} overflow-hidden`} style={{ animationDelay: `${0.03 + i * 0.03}s` }}>
                        <img src={p.first.image} alt="" loading="lazy" className="aspect-square w-full bg-sand object-cover" />
                        <span className="block px-3 py-3 font-serif text-base leading-tight sm:text-xl">{p.name}</span>
                      </button>
                    ))}
                    <button onClick={() => set({ bitki: OTHER })} className={`${card} grid place-items-center p-4 !text-center`}><span className="font-serif text-lg leading-tight text-moss sm:text-xl">Bitkim listede yok</span></button>
                  </div>
                )}
              </div>
            )}
            {step > 0 && <button onClick={back} className="mt-8 font-ui text-sm text-ink/70 hover:text-moss">← Önceki soru</button>}
          </div>
        ) : (
          <div className="mx-auto max-w-5xl">
            <div className="finder-in grid items-center gap-6 overflow-hidden rounded-3xl bg-mint px-6 pt-8 sm:grid-cols-[1.5fr_1fr] sm:px-10 sm:pt-0">
              <div className="sm:py-12">
                <p className="eyebrow">{plant ? plant.name : 'Bitki Doktoru'} · {result.sure === 'yakin' ? 'ilk bakılacak neden' : 'en olası neden'}</p>
                <h1 ref={top} tabIndex={-1} className="mt-2 font-serif text-4xl leading-[1.05] outline-none sm:text-5xl lg:text-6xl">{main.title}</h1>
                <p className="mt-4 max-w-lg font-ui leading-relaxed text-ink/75">{main.why}</p>
                <p className="mt-4 flex max-w-lg items-center gap-2.5 font-ui text-sm font-medium text-moss"><span aria-hidden="true" className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className={`h-2 w-2 rounded-full ${i < { guclu: 3, olasi: 2, yakin: 1 }[result.sure] ? 'bg-moss' : 'bg-moss/20'}`} />)}</span>{SURE[result.sure]}</p>
                <div className="mt-5 flex flex-wrap gap-2 font-ui text-xs">
                  {[['belirti', symptomText], ['ayrinti', detailText], ['toprak', `Toprak: ${soilText.toLocaleLowerCase('tr-TR')}`], ['ortam', placeText.length ? placeText.join(', ') : 'Ortam: özel bir durum yok'], ['bitki', plant?.name || 'Bitki seçin']].map(([k, t]) => (
                    <button key={k} onClick={() => set({ [k]: '' })} title="Bu cevabı değiştirin" className="rounded-full bg-cream/85 px-3 py-1.5 text-ink/75 ring-1 ring-ink/10 hover:text-moss hover:ring-moss/40">{t} <span aria-hidden="true">✎</span></button>
                  ))}
                </div>
              </div>
              <SickPlant kind={symptom} heal className="-mb-2 mx-auto h-60 w-auto self-end sm:h-80" />
            </div>

            <div className="mt-12 grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
              <div>
                <div className="mb-10 rounded-3xl bg-white/70 p-5 ring-1 ring-ink/10 sm:p-7">
                  <h2 className="font-serif text-2xl leading-tight sm:text-3xl">Önce emin olun</h2>
                  <p className="mt-2 font-ui leading-relaxed text-ink/80">{main.check}</p>
                  {causes[0].reasons.length > 0 && (
                    <>
                      <p className="mt-5 font-ui text-sm font-medium text-ink">Bunu neden düşündük?</p>
                      <ul className="mt-2 space-y-1.5 font-ui text-sm text-ink/75">{causes[0].reasons.map((r) => <li key={r} className="flex gap-2.5"><Check width={17} height={17} className="mt-0.5 shrink-0 text-moss" />{r}</li>)}</ul>
                    </>
                  )}
                </div>
                <h2 className="section-title">Şimdi ne yapmalı?</h2>
                {soil === 'islak' && !['fazlasu', 'odem', 'sinek'].includes(causes[0].id) && <p className="mt-4 rounded-2xl bg-sand p-4 font-ui text-sm text-ink/80">Toprağınız çok ıslak. Asıl neden bu görünmese de toprak kuruyana kadar hazneyi doldurmayın.</p>}
                {soil === 'kuru' && causes[0].id !== 'susuzluk' && <p className="mt-4 rounded-2xl bg-sand p-4 font-ui text-sm text-ink/80">Toprağınız kupkuru. Önce hazneyi doldurun, sonra aşağıdaki adımlara geçin.</p>}
                <ol className="mt-6 space-y-5">
                  {main.steps.map((s, i) => (
                    <li key={s} className="finder-in flex gap-4 font-ui leading-relaxed text-ink/80" style={{ animationDelay: `${0.2 + i * 0.1}s` }}>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-moss text-sm font-semibold text-cream">{i + 1}</span><span className="pt-1.5">{s}</span>
                    </li>
                  ))}
                </ol>
                {main.link && <Link to={main.link[1]} className="btn-ghost mt-6">{main.link[0]}</Link>}
                <p className="mt-7 rounded-2xl bg-sand p-5 font-ui text-sm leading-relaxed text-ink/80"><b className="font-medium text-ink">Ne zaman düzelir?</b> {main.time}</p>
                {causes[0].id !== 'dogal' && (
                  <div className="mt-4 flex flex-col gap-4 rounded-2xl bg-mint p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="font-ui text-sm leading-relaxed text-ink/75">
                      <p className="font-serif text-2xl leading-tight text-ink">Bir hafta sonra yeniden bakın</p>
                      <p className="mt-1" aria-live="polite">{reminded ? 'Takvim dosyası hazır. Açıp “Ekle”ye dokunun; o gün telefonunuz haber verir.' : `${recheckDate().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })} günü telefonunuz hatırlatsın. Sorun ilerliyorsa oradan tek dokunuşla bize yazarsınız.`}</p>
                    </div>
                    <button onClick={remind} className="btn-primary shrink-0">{reminded ? 'Yeniden indirin' : 'Takvimime ekle'}</button>
                  </div>
                )}
              </div>
              <div className="space-y-8">
                {causes.length > 1 && (
                  <div>
                    <h2 className="font-serif text-3xl leading-tight">Bu da olabilir</h2>
                    <div className="mt-4 space-y-3">{causes.slice(1).map((c) => <Cause key={c.id} id={c.id} />)}</div>
                  </div>
                )}
                {notes.length > 0 && (
                  <div>
                    <h2 className="font-serif text-3xl leading-tight">{plant.name} için</h2>
                    <dl className="mt-4 space-y-4 font-ui text-sm leading-relaxed">{notes.map(([t, x]) => <div key={t} className="border-l-2 border-brass pl-4"><dt className="font-medium text-ink">{t}</dt><dd className="mt-0.5 text-ink/75">{x}</dd></div>)}</dl>
                  </div>
                )}
                {plant && <Link to={`/bakim/${plant.slug}`} className="link-line inline-block">{plant.name} bakım rehberi</Link>}
              </div>
            </div>

            <div className="mt-14 flex flex-col items-center gap-4 rounded-3xl bg-moss px-6 py-10 text-center text-cream sm:px-10">
              <p className="font-serif text-3xl leading-tight sm:text-4xl">Bir de biz bakalım</p>
              <p className="max-w-lg font-ui text-sm text-cream/80">Bu, cevaplarınıza göre bir ön değerlendirmedir; kesin sonuç için bitkiyi görmek gerekir. Cevaplarınız mesaja hazır yazılır; siz yalnızca bitkinizin fotoğrafını ekleyin.</p>
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                <a href={ask} {...ext} className="btn-light">WhatsApp’tan gönderin</a>
                <button onClick={share} className="btn border border-cream/50 text-cream hover:bg-cream/10">{copied ? 'Bağlantı kopyalandı' : 'Sonucu paylaşın'}</button>
              </div>
              <button onClick={() => { setMarked([]); setParams({}) }} className="font-ui text-sm text-cream/70 underline underline-offset-4 hover:text-cream">Yeni muayene</button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
