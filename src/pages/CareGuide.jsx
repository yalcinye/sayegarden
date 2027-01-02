import { Link, useParams } from 'react-router-dom'
import Accordion from '../components/Accordion.jsx'
import CalendarButton from '../components/CalendarButton.jsx'
import { LightRoom, WaterSteps, TempScale, spotsFor, bestSpots } from '../components/CareArt.jsx'
import PhotoCredit from '../components/PhotoCredit.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { Leaf, Drop, Sun, Check, Ruler, Thermo, Paw, Help, Chat } from '../components/Icons.jsx'
import { useProducts } from '../products.jsx'
import { toPlants, lightText } from '../lib/plants.js'
import { wa, ext } from '../lib/whatsapp.js'
import Breadcrumb from '../components/Breadcrumb.jsx'
import useTitle, { useDescription } from '../lib/useTitle.js'
import { SALES_OPEN } from '../data/products.js'
import NotFound from './NotFound.jsx'

// Rehberi henüz yazılmamış bitkilerde kullanılan, her salon bitkisi için geçerli bilgiler.
const general = {
  water: 'Parmağınızı toprağa batırın; üst birkaç santim kuruysa sulayın. Tabakta biriken suyu boşaltın. Kışın daha az su yeter.',
  care: ['Yaprakların tozunu ayda bir yumuşak, nemli bezle alın.', 'Dengeli büyümesi için saksıyı ayda bir çeyrek tur çevirin.', 'Sararan ya da kuruyan yaprakları temiz bir makasla kesin.'],
  temp: '18–25 °C',
  climate: 'Soğuk cereyandan, klima üflemesinden ve kalorifer üstünden uzak tutun.',
  problems: [
    ['Yapraklar sararıyor', 'Önce toprağa dokunun. Islaksa fazla su, kupkuruysa susuzluk, nemi yerindeyse az ışık ya da azalan besin düşünün.'],
    ['Yaprak uçları kahverengi', 'Kuru hava, kireçli su ya da düzensiz sulama yapar. Isıtıcıdan uzaklaştırın, yağmur suyu ya da arıtılmış su kullanın.'],
    ['Seyrek ve cılız büyüyor', 'Işık yetmiyordur. Pencereye biraz daha yaklaştırın.'],
  ],
}
const newHome = ['Yeni eve gelince ne olur?', 'Yol ve yer değişikliği yüzünden ilk haftalarda birkaç yaprağını dökebilir, olağandır. Yerini değiştirmeyin ve fazladan sulamayın.']

function Section({ id, icon: I, title, children }) {
  return (
    <section id={id} className="scroll-mt-44 border-t border-ink/15 py-10 lg:py-12">
      <h2 className="flex items-center gap-4 text-3xl sm:text-4xl"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mint text-moss"><I strokeWidth={1.4} /></span>{title}</h2>
      <div className="mt-5 space-y-4 font-ui leading-relaxed text-ink/80">{children}</div>
    </section>
  )
}

export default function CareGuide() {
  const { slug } = useParams()
  const { products, fresh, failed, reload } = useProducts()
  const plants = toPlants(products)
  const plant = plants.find((p) => p.slug === slug)
  useTitle(plant && `${plant.name} bakımı`)
  useDescription(plant && `${plant.name} bakımı: ne sıklıkla sulanır, nasıl bir ışık ister, yaprakları neden sararır? Su, ışık, sıcaklık ve sık görülen sorunlar tek sayfada.`)
  if (!plant && !fresh) return <section className="container-x py-24 text-center text-ink/50">Yükleniyor…</section>
  if (!plant && failed) return <section className="container-x py-24 text-center"><p className="font-serif text-2xl">Bu sayfayı şu an yükleyemedik.</p><button onClick={reload} className="btn-primary mt-6">Tekrar dene</button></section>
  if (!plant) return <NotFound />

  const { name, latin, first, guide } = plant
  const g = { ...general, ...guide }
  // Hayvanlarla ilgili bilgi yalnızca hayvan dostu bitkilerde gösterilir; diğerlerinde hiç söz edilmez.
  const safe = guide ? guide.toxic === '' : first.categories.includes('evcil-dostu')
  const others = [1, 2, 3, 4].map((n) => plants[(plants.indexOf(plant) + n) % plants.length]).filter((p, i, all) => p !== plant && all.indexOf(p) === i)
  const ask = wa(`Merhaba, ${name} bakımı hakkında bir sorum var.`)
  const facts = [
    [Sun, 'Işık', first.light],
    [Drop, 'Su haznesi', (g.weeks ?? 4) >= 4 ? 'Ayda bir kontrol' : `${g.weeks} haftada bir kontrol`],
    [Thermo, 'Sıcaklık', g.temp],
    safe && [Paw, 'Evcil hayvan', 'Hayvan dostu'],
  ].filter((f) => f && f[2])

  const sections = [
    { id: 'hakkinda', icon: Leaf, nav: 'Hakkında', title: `${name} hakkında`, show: g.bio || first.bio || g.about || first.blurb, body: (
      <>
        <p className="whitespace-pre-line">{g.bio || first.bio || first.blurb}</p>
        {g.about && <p>{g.about}</p>}
        {g.names && <p><b className="font-medium text-ink">Diğer adları:</b> {g.names.join(', ')}</p>}
      </>
    ) },
    { id: 'su', icon: Drop, nav: 'Su', title: 'Ne sıklıkla sulamalı?', body: (
      <>
        <p>Saye Plant saksısında sulamayı hazne yapar; size düşen, ara sıra su haznesini kontrol etmek. {g.dry ? 'Bu bitki kuru kalmayı sever, hazneyi doldurmak için acele etmeyin.' : 'Yazın ve sıcak odalarda hazne daha çabuk boşalabilir.'}</p>
        <div className="rounded-lg bg-sand/70 px-4 py-8 sm:px-8"><WaterSteps weeks={g.weeks ?? 4} dry={g.dry} /></div>
        <CalendarButton name={name} weeks={g.weeks ?? 4} slug={slug} />
        <p><b className="font-medium text-ink">Normal bir saksıda:</b> {g.water}</p>
      </>
    ) },
    { id: 'isik', icon: Sun, nav: 'Işık', title: 'Nasıl bir ışık ister?', show: g.light || first.light || first.lightInfo, body: <><p className="whitespace-pre-line">{g.light || lightText(first)}</p><LightRoom spots={spotsFor(first, guide)} best={bestSpots(first, guide)} name={name} /></> },
    { id: 'bakim', icon: Check, nav: 'Bakım', title: 'Düzenli bakımı', body: <ul className="space-y-3">{g.care.map((c) => <li key={c} className="flex items-start gap-3"><Check width={18} height={18} className="mt-1 shrink-0 text-brass-dark" />{c}</li>)}</ul> },
    { id: 'buyume', icon: Ruler, nav: 'Büyüme', title: 'Ne kadar büyür?', show: g.growth, body: <p>{g.growth}</p> },
    { id: 'nem', icon: Thermo, nav: 'Sıcaklık ve nem', title: 'Sıcaklık ve nem', body: <><p>En rahat ettiği aralık {g.temp}. {g.climate}</p><TempScale temp={g.temp} /></> },
    { id: 'guvenlik', icon: Paw, nav: 'Evcil hayvan', title: 'Hayvan dostu', show: safe, body:
      <p>{name}, ASPCA listesine göre kedi ve köpekler için zehirli değildir; evcil dostlarınızla aynı evde gönül rahatlığıyla büyütebilirsiniz. Yine de yenmek için yetiştirilmez, yapraklarını kemirmelerine izin vermeyin.</p> },
    { id: 'sorunlar', icon: Help, nav: 'Sorunlar', title: 'Bir şeyler ters giderse', body: (
      <>
        <dl className="divide-y divide-ink/10">
          {g.problems.map(([t, x]) => <div key={t} className="grid gap-1 py-4 first:pt-0 sm:grid-cols-[1fr_1.7fr] sm:gap-6"><dt className="font-medium text-ink">{t}</dt><dd>{x}</dd></div>)}
        </dl>
        <div className="flex flex-wrap gap-3"><Link to={`/bitki-doktoru?bitki=${slug}`} className="btn-primary">Bitki Doktoru’na sorun</Link><a href={ask} {...ext} className="btn-ghost">Fotoğraf gönderin, birlikte bakalım</a></div>
      </>
    ) },
    { id: 'sorular', icon: Chat, nav: 'Sorular', title: 'Sık sorulanlar', body: <Accordion items={[...(g.faq ?? []), newHome].map(([q, a]) => ({ q, a }))} /> },
  ].filter((s) => !('show' in s) || s.show)

  return (
    <>
      <section className="container-x py-8 lg:py-10">
        <Breadcrumb links={[['Bakım Kütüphanesi', '/bakim']]} current={name} />
        <div className="mt-6 grid items-center gap-8 md:grid-cols-2 lg:gap-16">
          <div>
            <img src={first.image} alt={name} className="aspect-[5/4] w-full rounded-lg bg-sand object-cover" />
            <PhotoCredit credit={first.photoCredit} />
          </div>
          <div>
            <h1 className="h-display text-5xl sm:text-6xl">{name} bakımı</h1>
            <p className="mt-2 font-serif text-xl italic text-ink/65">{latin}</p>
            <dl className="mt-7 grid grid-cols-2 gap-x-4 gap-y-5 font-ui text-sm">
              {facts.map(([I, t, v]) => <div key={t} className="flex items-start gap-3"><I className="shrink-0 text-brass-dark" strokeWidth={1.4} /><div><dt className="text-ink/60">{t}</dt><dd className="font-medium">{v}</dd></div></div>)}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3"><a href="#satin-al" className="btn-primary">{SALES_OPEN ? 'Bu bitkiyi satın alın' : 'Bitkiyi inceleyin'}</a><Link to={`/bitkilerim?ekle=${slug}`} className="btn-ghost">Bende var, takibe al</Link></div>
          </div>
        </div>
      </section>

      <div className="container-x grid gap-x-16 md:grid-cols-[200px_1fr] lg:gap-x-24">
        <nav aria-label="Rehber bölümleri" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-8 font-ui text-sm md:sticky md:top-48 md:mx-0 md:flex-col md:gap-0 md:self-start md:px-0 md:pt-8">
          {sections.map((s) => <a key={s.id} href={`#${s.id}`} className="shrink-0 rounded-full bg-sand px-4 py-1.5 text-ink/80 hover:text-moss md:bg-transparent md:px-0 md:py-2 md:hover:underline">{s.nav}</a>)}
        </nav>
        <div className="max-w-3xl">{sections.map((s) => <Section key={s.id} {...s}>{s.body}</Section>)}</div>
      </div>

      <section className="container-x pb-16">
        <Link to="/saksi-degisimi" className="group flex flex-col gap-2 rounded-lg border border-moss/15 p-6 transition-colors hover:border-moss/40 sm:flex-row sm:items-center sm:justify-between">
          <span><span className="block font-serif text-2xl">{name} saksısına sığmıyor mu?</span><span className="mt-1 block font-ui text-sm text-ink/65">Saksı Değişim Paketi ile bir boy büyük Saye saksısına geçirin.</span></span>
          <span className="link-line shrink-0 font-ui text-sm">Paketi inceleyin</span>
        </Link>
      </section>

      <section id="satin-al" className="scroll-mt-44 bg-sand">
        <div className="container-x py-16 lg:py-20">
          <h2 className="section-title">{name} seçenekleri</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">{plant.products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="container-x py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4"><h2 className="section-title">Diğer rehberler</h2><Link to="/bakim" className="link-line">Tüm kütüphane</Link></div>
          <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {others.map((p) => <li key={p.slug}><Link to={`/bakim/${p.slug}`} className="block border-t border-ink/20 pt-4 font-serif text-2xl leading-tight hover:text-moss-light">{p.name}<span className="mt-1 block text-base italic text-ink/65">{p.latin}</span></Link></li>)}
          </ul>
        </section>
      )}
    </>
  )
}
