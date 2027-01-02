import { useState } from 'react'
import { Link } from 'react-router-dom'
import CartLines from '../components/CartLines.jsx'
import AccessoryUpsell from '../components/AccessoryUpsell.jsx'
import ColdCheck from '../components/ColdCheck.jsx'
import { useCart, tl } from '../cart.jsx'
import { SAME_DAY_CUTOFF } from '../data/products.js'
import { coldSeason } from '../lib/coldCheck.js'
import { wa, ext } from '../lib/whatsapp.js'
import { readGiftNote, saveGiftNote } from '../data/giftNotes.js'
import useTitle, { useNoIndex } from '../lib/useTitle.js'

export default function Cart() {
  const { items, subtotal, plantTotal, shipping } = useCart()
  useTitle('Sepet')
  useNoIndex()
  const [note, setNoteState] = useState(readGiftNote)
  const setNote = (v) => { setNoteState(v); saveGiftNote(v) }
  const [code, setCode] = useState('')
  const [codeInfo, setCodeInfo] = useState(false)
  const [placed, setPlaced] = useState(false)
  const [delivery, setDelivery] = useState('kargo')
  // Soğuk yalnızca canlı bitkiyi etkiler; toprak, taş ve hediye kartında sorulmaz.
  const living = items.some((i) => i.product || i.bamboo || i.kitchen || i.repot?.plantId)

  if (placed) {
    return (
      <section className="container-x py-24 text-center">
        <h1 className="h-display text-5xl">Çok yakında satıştayız</h1>
        <p className="mx-auto mt-4 max-w-md text-ink/70">Online siparişlerimiz henüz açılmadı. Sipariş oluşturulmadı ve ödeme alınmadı. Seçtikleriniz sepetinizde duruyor.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={() => setPlaced(false)} className="btn-primary">Sepete dön</button>
          <a href={wa()} {...ext} className="btn-ghost">WhatsApp’tan sorun</a>
        </div>
      </section>
    )
  }

  return (
    <section className="container-x py-12">
      <h1 className="h-display text-5xl">Sepet</h1>
      {items.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-serif text-2xl text-ink/60">Sepetiniz boş.</p>
          <Link to="/bitkiler" className="btn-primary mt-6">Bitkilere göz at</Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div className="min-w-0"><CartLines /><AccessoryUpsell className="mt-8" /></div>
          <aside className="h-fit rounded-lg bg-sand/60 p-6">
            <h2 className="font-serif text-xl">Sipariş özeti</h2>
            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between"><dt>Ara toplam</dt><dd>{tl(subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Kargo</dt><dd>{plantTotal === 0 ? 'E-postayla gönderilir' : shipping === 0 ? 'Ücretsiz' : tl(shipping)}</dd></div>
              <div className="flex justify-between border-t border-moss/15 pt-3 text-base font-medium"><dt>Toplam</dt><dd>{tl(subtotal + shipping)}</dd></div>
            </dl>
            {plantTotal > 0 && (
              <fieldset className="mt-6 text-sm">
                <legend className="text-ink/70">Teslimat</legend>
                <div className="mt-2 space-y-2">
                  {[['kargo', 'Kargo', 'Türkiye’nin her yerine, 1–3 iş günü'], ['bursa', 'Bursa içi aynı gün', `Hafta içi ${SAME_DAY_CUTOFF}’e kadar verilen siparişler aynı gün, kendi ekibimizle`]].map(([id, t, d]) => (
                    <label key={id} className={`flex cursor-pointer gap-3 rounded-md border p-3 transition-colors ${delivery === id ? 'border-moss bg-cream ring-1 ring-moss' : 'border-moss/20 hover:border-moss/50'}`}>
                      <input type="radio" name="teslimat" value={id} checked={delivery === id} onChange={() => setDelivery(id)} className="mt-1 accent-moss" />
                      <span><span className="block font-medium">{t}</span><span className="block text-xs text-ink/60">{d}</span></span>
                    </label>
                  ))}
                </div>
                {living && delivery === 'kargo' && coldSeason() && <ColdCheck />}
              </fieldset>
            )}
            <form className="mt-6 text-sm" onSubmit={(e) => { e.preventDefault(); setCodeInfo(true) }}>
              <label htmlFor="hediye-kodu" className="text-ink/70">Hediye kodu</label>
              <div className="mt-2 flex gap-2">
                <input id="hediye-kodu" required value={code} onChange={(e) => { setCode(e.target.value); setCodeInfo(false) }} maxLength={30} autoComplete="off" className="w-full min-w-0 rounded-md border border-moss/20 bg-cream p-3 focus:border-moss focus:outline-none" />
                <button className="btn-ghost shrink-0 !px-4">Uygula</button>
              </div>
              <p role="status" className="mt-2 text-xs text-ink/70">{codeInfo && 'Hediye kodları, online siparişlerimiz açıldığında kullanılabilecek. Kod uygulanmadı.'}</p>
            </form>
            <label className={`mt-4 text-sm ${plantTotal > 0 ? 'block' : 'hidden'}`}>
              <span className="text-ink/70">Hediye notu (isteğe bağlı)</span>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={200} className="mt-2 w-full rounded-md border border-moss/20 bg-cream p-3 focus:border-moss focus:outline-none" placeholder="İyi ki varsın..." />
            </label>
            {living && <p className="mt-5 text-xs leading-relaxed text-ink/70">30 günlük bitki garantisi için, bitkiniz geldikten sonraki 48 saat içinde fotoğrafını siteden göndermeniz gerekir. <Link to="/sss#ilk-gun-fotografi-zorunlu-mu" className="underline underline-offset-2 hover:text-moss">Ayrıntılar</Link></p>}
            <button className="btn-accent mt-5 w-full" onClick={() => { setPlaced(true); window.scrollTo(0, 0) }}>Siparişi tamamla</button>
            <p className="mt-3 text-center text-xs text-ink/50">Online siparişlerimiz çok yakında açılıyor.</p>
          </aside>
        </div>
      )}
    </section>
  )
}
