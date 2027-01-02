import { useState } from 'react'
import { Link } from 'react-router-dom'
import GiftCardArt from '../components/GiftCardArt.jsx'
import { giftDesigns, giftValues, SALES_OPEN } from '../data/products.js'
import { SOON, NotifyLink } from '../components/Soon.jsx'
import { useCart, tl } from '../cart.jsx'
import useTitle, { useDescription } from '../lib/useTitle.js'

const steps = [
  ['Kartı hazırlayın', 'Tasarımı ve tutarı seçin, isterseniz birkaç satır yazın.'],
  ['Biz gönderelim', 'Hediye kartı, kendine özel koduyla birlikte alıcının e-postasına ulaşır.'],
  ['Bitkisini o seçsin', 'Sevdiğiniz kişi bitkisini seçer ve hediye kodunu alışverişinde kullanır.'],
]
const field = 'mt-3 w-full rounded-md border border-ink/20 bg-white/60 px-4 py-3 font-ui text-base focus:border-moss focus:outline-none'
const today = () => new Date().toLocaleDateString('sv-SE')
const empty = { to: '', email: '', message: '', from: '', date: '' }

export default function GiftCard() {
  useTitle('Hediye Kartı')
  useDescription('Hangi bitkiyi seveceğinden emin değilseniz Saye Plant hediye kartı gönderin; bitkisini kendisi seçsin.')
  const { addGift } = useCart()
  const [design, setDesign] = useState(giftDesigns[0].id)
  const [value, setValue] = useState(giftValues[1])
  const [form, setForm] = useState(empty)
  const bind = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) })
  const submit = (e) => {
    e.preventDefault()
    const text = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]))
    addGift({ design, value, ...text })
    setForm(empty)
  }

  return (
    <>
      <section className="container-x grid gap-10 py-10 md:grid-cols-2 lg:gap-20 lg:py-16">
        <div className="md:sticky md:top-48 md:self-start">
          <GiftCardArt design={design} value={value} to={form.to} />
        </div>
        <form onSubmit={submit}>
          <h1 className="h-display text-5xl sm:text-6xl">Hediye Kartı</h1>
          <p className="mt-4 max-w-md font-ui leading-relaxed text-ink/75">Hangi bitkiyi seveceğinden emin değilseniz seçimi ona bırakın.</p>

          <fieldset className="mt-8">
            <legend className="font-ui text-sm font-medium">Tasarım: <span className="font-normal text-ink/60">{giftDesigns.find((d) => d.id === design).name}</span></legend>
            <div className="mt-3 grid grid-cols-4 gap-3">
              {giftDesigns.map((d) => (
                <button type="button" key={d.id} onClick={() => setDesign(d.id)} aria-label={d.name} aria-pressed={design === d.id} className={`rounded-md ring-2 ring-offset-2 ring-offset-cream transition ${design === d.id ? 'ring-moss' : 'ring-transparent hover:ring-moss/30'}`}>
                  <GiftCardArt design={d.id} small />
                </button>
              ))}
            </div>
          </fieldset>

          {!SALES_OPEN ? <>
            <p className="mt-8 font-serif text-2xl text-brass-dark">{SOON}</p>
            <p className="mt-2 max-w-md font-ui text-sm leading-relaxed text-ink/75">Satışa açıldığımızda tutarı seçip mesajınızı yazacaksınız; kart alıcının e-postasına gönderilecek.</p>
            <NotifyLink what="Hediye Kartı" className="btn-primary mt-6 w-full" />
          </> : <>
          <fieldset className="mt-8">
            <legend className="font-ui text-sm font-medium">Tutar</legend>
            <div className="mt-3 grid grid-cols-3 gap-3 font-ui text-sm">
              {giftValues.map((v) => (
                <button type="button" key={v} onClick={() => setValue(v)} aria-pressed={value === v} className={`rounded-md border py-3 transition-colors ${value === v ? 'border-moss bg-mint/50 ring-1 ring-moss' : 'border-ink/15 hover:border-moss/50'}`}>{tl(v)}</button>
              ))}
            </div>
          </fieldset>

          <div className="mt-8 grid gap-6 font-ui text-sm font-medium lg:grid-cols-2">
            <label>Kime?<input required pattern=".*\S.*" title="Alıcının adını yazın" maxLength={40} placeholder="Alıcının adı" className={field} {...bind('to')} /></label>
            <label>Alıcının e-postası<input required type="email" maxLength={120} placeholder="ornek@eposta.com" className={field} {...bind('email')} /></label>
            <label className="lg:col-span-2">Mesajınız <span className="font-normal text-ink/60">(isteğe bağlı)</span><textarea rows={3} maxLength={200} placeholder="Yeni evine bir gölge de bizden..." className={field} {...bind('message')} /></label>
            <label>Kimden? <span className="font-normal text-ink/60">(isteğe bağlı)</span><input maxLength={40} placeholder="Adınız" className={field} {...bind('from')} /></label>
            <label>Gönderim günü <span className="font-normal text-ink/60">(isteğe bağlı)</span><input type="date" min={today()} className={field} {...bind('date')} /></label>
          </div>
          <p className="mt-3 font-ui text-xs text-ink/60">Gün seçmezseniz kart, siparişiniz tamamlanınca gönderilir.</p>

          <button className="btn-primary mt-8 w-full">Sepete ekle · {tl(value)}</button>
          </>}
        </form>
      </section>

      <section className="bg-sand">
        <div className="container-x py-16 lg:py-24">
          <h2 className="section-title">Nasıl işliyor?</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3 lg:gap-16">
            {steps.map(([t, x], i) => (
              <li key={t} className="border-t border-ink/20 pt-6"><h3 className="text-3xl"><span className="mr-3 text-brass-dark">{i + 1}</span>{t}</h3><p className="mt-3 font-ui text-[15px] leading-relaxed text-ink/75">{x}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x py-20 text-center">
        <h2 className="section-title">Bitkiyi siz mi seçmek istersiniz?</h2>
        <p className="mt-4 font-ui text-ink/75">Kişisel notunuzu ücretsiz ekleriz.</p>
        <Link to="/hediye-sihirbazi" className="btn-ghost mt-8">Hediye sihirbazını açın</Link>
      </section>
    </>
  )
}
