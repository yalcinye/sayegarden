import { useState } from 'react'
import { Link } from 'react-router-dom'
import PlantArt from '../components/PlantArt.jsx'
import Reveal from '../components/Reveal.jsx'
import { Check, Chat } from '../components/Icons.jsx'
import { potColors, repotFrom, repotContents, REPOT_PRICE, SALES_OPEN } from '../data/products.js'
import { useProducts } from '../products.jsx'
import { useCart, tl } from '../cart.jsx'
import { SOON, NotifyLink } from '../components/Soon.jsx'
import { wa, ext } from '../lib/whatsapp.js'
import useTitle, { useDescription } from '../lib/useTitle.js'

const SIGNS = [
  ['Kökler dışarı taşıyor', 'İç saksının tabanından ya da haznenin içinden kökler görünüyor.'],
  ['Hazne çabuk boşalıyor', 'Eskiden ayda bir dolan hazne artık iki üç haftada bitiyor.'],
  ['Bitki dengesini kaybediyor', 'Boyu saksısına göre uzadı, en ufak dokunuşta yana yatıyor.'],
  ['Yeni yapraklar küçülüyor', 'Işığı ve besini yerinde olduğu hâlde büyümesi yavaşladı.'],
]
const STEPS = [
  ['Hazırlayın', 'Bir gün önce toprağı hafifçe nemlendirin: kök topu dağılmadan çıkar, kökler daha az zorlanır.'],
  ['Çıkarın', 'Saksıyı yan yatırın, gövdeden tutup bitkiyi kök topuyla birlikte nazikçe çekin.'],
  ['Yerleştirin', 'İç saksının en altına drenaj için bir kat pomza serin; pamuk fitilin ucu pomzanın üstünde, toprağın içinde kalsın. Besini taze toprağa karıştırın; biraz toprak koyup bitkiyi ortalayın, kenarlarını doldurun.'],
  ['Sulayın ve örtün', 'Üstten bir kez sulayın. En son, kalan pomzayı toprağın üstüne serin: toprağı örter, nemini korur. Hazneyi doldurun, gerisini saksı halleder.'],
]

export default function Repot() {
  useTitle('Saksı Değişim Paketi')
  useDescription('Bitkiniz saksısına sığmıyor mu? Bir boy büyük, kendi kendini sulayan saksı, taze toprak, pomza taşı ve bitki besini tek pakette.')
  const { products } = useProducts()
  const { addRepot } = useCart()
  const [from, setFrom] = useState(repotFrom[0].id)
  const [pot, setPot] = useState(potColors[0].id)
  const [withPlant, setWithPlant] = useState(false)
  const choices = products.filter((p) => p.size === 'Orta')
  const [plantId, setPlantId] = useState('')
  const plant = withPlant && from === 'orta-buyuk' ? choices.find((p) => String(p.id) === plantId) : null
  const price = REPOT_PRICE + (plant?.price || 0)
  const potHex = potColors.find((c) => c.id === pot).hex
  const sample = products.find((p) => /monstera/i.test(p.latin || '')) || { name: 'Deve Tabanı', latin: 'Monstera deliciosa', slug: 'deve-tabani' }

  const add = () => addRepot({ from, potColor: pot, plantId: plant?.id || null })
  const chip = (on) => `rounded-md border px-4 py-3 text-left transition-colors ${on ? 'border-moss bg-mint/50 ring-1 ring-moss' : 'border-ink/15 hover:border-moss/50'}`

  return (
    <>
      <section className="bg-sand">
        <div className="container-x grid grid-cols-1 items-center gap-10 py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div className="min-w-0">
            <p className="font-ui text-xs uppercase tracking-[0.2em] text-clay">Saksı Değişim Paketi</p>
            <h1 className="h-display mt-4 text-5xl sm:text-6xl lg:text-7xl">Büyüyünce büyütelim.</h1>
            <p className="mt-5 max-w-lg font-ui leading-relaxed text-ink/75">Bitkiniz saksısına sığmaz olduysa bu iyi haber: iyi bakılmış demektir. Bir boy büyük Saye saksısını, taze toprağını ve besinini tek kutuda gönderiyoruz; saksı değiştirmek on dakikanızı alır.</p>
            <a href="#paket" className="btn-primary mt-8">{SALES_OPEN ? 'Paketi oluşturun' : 'Paketi inceleyin'}</a>
          </div>
          <div className="flex min-w-0 items-end justify-center gap-2 sm:gap-6" aria-hidden="true">
            <PlantArt product={{ ...sample, size: 'Orta' }} potColor={potHex} className="h-40 w-auto sm:h-64" />
            <svg width="44" height="20" viewBox="0 0 44 20" className="mb-16 shrink-0 text-moss/50"><path d="M2 10h38M32 3l8 7-8 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <PlantArt product={{ ...sample, size: 'Büyük' }} potColor={potHex} className="h-60 w-auto sm:h-96" />
          </div>
        </div>
      </section>

      <section className="container-x py-16 lg:py-24">
        <h2 className="section-title">Saksı değiştirme zamanı geldi mi?</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SIGNS.map(([t, d], i) => (
            <Reveal key={t} className="rounded-lg border border-moss/10 bg-white/40 p-6">
              <p className="font-serif text-4xl text-clay">{i + 1}</p>
              <h3 className="mt-3 font-serif text-2xl">{t}</h3>
              <p className="mt-2 font-ui text-sm leading-relaxed text-ink/70">{d}</p>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 font-ui text-sm text-ink/60">Bu işaretlerden ikisi varsa saksı değiştirme zamanı gelmiştir. Hızlı büyüyenler 1–2 yılda bir, Zamia ve Paşa Kılıcı gibi yavaş büyüyenler 2–3 yılda bir daha büyük saksı ister. En uygun dönem, bitkinin büyümeye başladığı mart–mayıs arasıdır; acil değilse kışın değiştirmeyin.</p>
      </section>

      <section id="paket" className="scroll-mt-44 bg-sand/60">
        <div className="container-x grid gap-12 py-16 lg:grid-cols-[1fr_1.1fr] lg:py-24">
          <div>
            <h2 className="section-title">Pakette neler var?</h2>
            <ul className="mt-8 space-y-4 font-ui text-ink/80">
              {repotContents.map((c) => <li key={c} className="flex gap-3"><Check width={20} height={20} className="mt-0.5 shrink-0 text-moss" /> {c}</li>)}
            </ul>
            <div className="mt-10 rounded-lg bg-moss p-6 text-cream">
              <p className="font-serif text-2xl">Boşalan saksıya yeni bir bitki</p>
              <p className="mt-2 font-ui text-sm leading-relaxed text-cream/75">Bitkinizi Orta saksıdan Büyük’e geçirince elinizde boş bir Saye saksısı kalır. Dilerseniz pakete yeni bir bitki ekleyelim; saksısız gönderdiğimiz bitkiyi eski saksınıza yerleştirirsiniz.</p>
            </div>
          </div>

          <div className="rounded-lg bg-cream p-6 shadow-sm sm:p-8">
            <fieldset>
              <legend className="font-ui text-sm font-medium">Bitkiniz şu an nerede?</legend>
              <div className="mt-3 grid gap-2 font-ui text-sm">
                {repotFrom.map((r) => (
                  <button key={r.id} type="button" onClick={() => setFrom(r.id)} aria-pressed={from === r.id} className={chip(from === r.id)}>
                    <span className="block font-medium">{r.name}</span>
                    <span className="block text-xs text-ink/55">Yeni saksı: {r.target} · {r.note}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-7">
              <p className="font-ui text-sm font-medium">Yeni saksının rengi: <span className="font-normal text-ink/60">{potColors.find((c) => c.id === pot).name}</span></p>
              <div className="mt-3 flex gap-3">
                {potColors.map((c) => (
                  <button key={c.id} type="button" onClick={() => setPot(c.id)} aria-label={c.name} aria-pressed={pot === c.id} className={`h-10 w-10 rounded-full border border-ink/10 ring-2 ring-offset-2 ring-offset-cream transition ${pot === c.id ? 'ring-moss' : 'ring-transparent hover:ring-moss/30'}`} style={{ background: c.hex }} />
                ))}
              </div>
            </div>

            {SALES_OPEN && from === 'orta-buyuk' && choices.length > 0 && (
              <div className="mt-7 font-ui text-sm">
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" checked={withPlant} onChange={(e) => setWithPlant(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-moss" />
                  <span><span className="font-medium">Boşalan saksıma yeni bitki ekle</span><span className="block text-xs text-ink/55">Bitki saksısız gelir, eski Orta saksınıza dikilir.</span></span>
                </label>
                {withPlant && (
                  <select value={plantId} onChange={(e) => setPlantId(e.target.value)} className="mt-3 w-full rounded-md border border-ink/15 bg-transparent px-3 py-3 focus:border-moss focus:outline-none" aria-label="Eklenecek bitki">
                    <option value="">Bitki seçin</option>
                    {choices.map((p) => <option key={p.id} value={p.id}>{p.name} · {tl(p.price)}</option>)}
                  </select>
                )}
              </div>
            )}

            {!SALES_OPEN ? <div className="mt-8 border-t border-moss/10 pt-6">
              <p className="font-serif text-2xl text-brass-dark">{SOON}</p>
              <NotifyLink what={`Saksı Değişim Paketi (${repotFrom.find((r) => r.id === from).name}, ${potColors.find((c) => c.id === pot).name} saksı)`} className="btn-primary mt-4 w-full" />
            </div> : <>
            <div className="mt-8 flex items-center justify-between border-t border-moss/10 pt-6">
              <span className="font-ui text-sm text-ink/60">Toplam</span>
              <span className="font-serif text-3xl">{tl(price)}</span>
            </div>
            <button onClick={add} disabled={withPlant && from === 'orta-buyuk' && !plant} className="btn-primary mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50">Sepete ekle</button>
            <p className="mt-3 text-center font-ui text-xs text-ink/50">Bursa içinde aynı gün teslimat seçebilirsiniz.</p>
            </>}
          </div>
        </div>
      </section>

      <section className="container-x py-16 lg:py-24">
        <h2 className="section-title">On dakikada yeni saksısında</h2>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <li key={t}>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-moss font-ui text-sm text-cream">{i + 1}</span>
              <h3 className="mt-4 font-serif text-2xl">{t}</h3>
              <p className="mt-2 font-ui text-sm leading-relaxed text-ink/70">{d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-14 flex flex-col items-start gap-4 rounded-lg border border-moss/15 p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-ui text-ink/75">Emin değil misiniz? Bitkinizin fotoğrafını gönderin, birlikte karar verelim.</p>
          <a href={wa('Merhaba, bitkimin saksısını değiştirmem gerekiyor mu? Fotoğrafını gönderiyorum.')} {...ext} className="btn-ghost shrink-0"><Chat width={18} height={18} /> WhatsApp’tan sorun</a>
        </div>
        <p className="mt-6 font-ui text-sm text-ink/60">Bakım ipuçları için <Link to="/bakim" className="link-line">Bakım Kütüphanesi</Link>.</p>
      </section>
    </>
  )
}
