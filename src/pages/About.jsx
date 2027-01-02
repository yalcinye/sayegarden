import { Link } from 'react-router-dom'
import { img } from '../data/products.js'
import useTitle, { useDescription } from '../lib/useTitle.js'

const parts = [
  ['Önce bitki', 'Her bitkiyi formuna ve yaprak sağlığına bakarak seçiyoruz. Durduğu yeri güzelleştirmeyecek bir bitkiyi koleksiyona almıyoruz.'],
  ['Sonra saksı', 'Bitkileriniz kendi kendini sulayan saksılarda gelir. Alttaki hazneyi doldurursunuz; bitki suyu ihtiyacı kadar, kendi hızında çeker.'],
  ['Ve duruşu', 'Beş saksı rengi ve ceviz, meşe ya da siyah ahşap stand seçeneğiyle bitkiniz bir mobilya gibi odaya yerleşir.'],
]

export default function About() {
  useTitle('Hakkımızda')
  useDescription('Saye, eski dilde gölge demek. Bursa’dan, kendi kendini sulayan saksılarda özenle seçilmiş salon bitkileri gönderen Saye Plant’in hikâyesi.')
  return (
    <>
      <section className="container-x grid items-center gap-10 py-12 md:grid-cols-2 lg:gap-20 lg:py-20">
        <div>
          <h1 className="h-display text-5xl sm:text-6xl lg:text-7xl">Saye, eski dilde gölge demek.</h1>
          <p className="mt-6 max-w-md font-ui leading-relaxed text-ink/75">Öğleden sonra duvara düşen bir yaprak gölgesi, bir odayı eve dönüştürür. Logomuzdaki dört yapraklı yonca da şansın simgesi: evinize biraz gölge, biraz da şans getirsin diye.</p>
          <p className="mt-4 max-w-md font-ui leading-relaxed text-ink/75">Bizce herkesin evinde bir bitki yaşayabilir. Çoğu zaman eksik olan ilgi değil, doğru bilgidir: ne kadar su, hangi köşe, ne zaman besin. Bu yüzden her bitkiyi suyu kendi kendine veren bir saksıyla ve sade bir bakım rehberiyle gönderiyor, evinizin ışığına uygun olanı seçmenize yardım ediyoruz.</p>
          <p className="mt-4 max-w-md font-ui leading-relaxed text-ink/75">Bursa’dayız. Yaprağı sararan bir bitki ya da boş kalmış bir köşe için bize yazmanız yeter; bitkiniz evinize yerleştikten sonra da yanınızdayız.</p>
        </div>
        <img src={img('shade', 1100, 1300)} alt="Duvara gölgesi düşen dracaena yaprakları" className="aspect-[4/5] w-full rounded-lg object-cover" />
      </section>
      <section className="bg-sand">
        <div className="container-x grid gap-10 py-16 md:grid-cols-3 lg:gap-16 lg:py-24">
          {parts.map(([t, x]) => (
            <div key={t} className="border-t border-ink/20 pt-6"><h2 className="text-3xl">{t}</h2><p className="mt-3 font-ui text-[15px] leading-relaxed text-ink/75">{x}</p></div>
          ))}
        </div>
      </section>
      <section className="container-x py-20 text-center lg:py-28">
        <h2 className="section-title">Sizin gölgeniz hangisi?</h2>
        <Link to="/bitkiler" className="btn-primary mt-8">Koleksiyonu keşfedin</Link>
      </section>
    </>
  )
}
