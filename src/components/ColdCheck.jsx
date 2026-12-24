import { useEffect, useState } from 'react'
import { CITIES, forecast, shipDays, advise, longDay, shortDay, deg } from '../lib/coldCheck.js'
import { wa, ext } from '../lib/whatsapp.js'
import { Thermo, Check } from './Icons.jsx'
import HeatPad from './HeatPad.jsx'

const KEY = 'saye-sehir'
const names = Object.keys(CITIES).sort((a, b) => a.localeCompare(b, 'tr'))
const saved = () => { try { const c = localStorage.getItem(KEY); return CITIES[c] ? c : '' } catch { return '' } }
const TONE = { iyi: 'bg-mint text-moss', serin: 'bg-[#F1E3C2] text-brass-dark', don: 'bg-[#DCE5E6] text-[#3F6473]' }

function message(days, city) {
  const { first, pick } = advise(days)
  if (!pick) return { level: 'don', title: 'Bu günlerde yol bitkiniz için çok soğuk', text: `${city} için önümüzdeki günlerde don bekleniyor (en düşük ${deg(first.min)}). Bitkinizin üşümemesi için gönderim gününü birlikte seçelim.`, ask: true }
  if (pick !== first) return { level: 'don', pick, title: `Önerimiz: ${longDay(pick.day)}`, text: `Hemen yola çıkarsa ${deg(first.min)} soğukla karşılaşabilir. Bitkinizin bu tarihte kargoya verilmesi daha güvenli.` }
  if (pick.level === 'serin') return { level: 'serin', pick, title: 'Yola çıkabilir, hava serin', text: `Yolda en düşük ${deg(pick.min)} bekleniyor. Teslimat günü evde olun ve kutuyu bekletmeden açın.` }
  return { level: 'iyi', pick, title: 'Bitkiniz güvenle yola çıkabilir', text: `${city} yolunda don beklenmiyor, en düşük ${deg(pick.min)}.` }
}

// Sepette, kargoyla gidecek canlı bitkiler için: şehri seçince en güvenli gönderim gününü önerir.
export default function ColdCheck() {
  const [city, setCity] = useState(saved)
  const [state, setState] = useState({})
  const [again, setAgain] = useState(0)
  useEffect(() => {
    if (!city) return setState({})
    let on = true
    setState({ loading: true })
    forecast(city).then((s) => {
      const days = shipDays(s)
      if (on) setState(days.length ? { days } : { failed: true })
    }).catch(() => on && setState({ failed: true }))
    return () => { on = false }
  }, [city, again])
  const pickCity = (c) => { setCity(c); try { localStorage.setItem(KEY, c) } catch { /* yoksay */ } }
  const m = state.days && message(state.days, city)

  return (
    <div className="mt-3 rounded-md border border-moss/20 bg-cream p-4 text-sm">
      <label htmlFor="sehir" className="flex items-center gap-2 font-medium"><Thermo width={18} height={18} strokeWidth={1.5} className="shrink-0 text-moss" /> Soğuk hava kontrolü</label>
      <p className="mt-1 text-xs leading-relaxed text-ink/60">Şehrinizi seçin; bitkinizin üşümeden yola çıkacağı günü bulalım.</p>
      <select id="sehir" value={city} onChange={(e) => pickCity(e.target.value)} className="mt-3 w-full rounded-md border border-moss/20 bg-white/70 p-3 text-base focus:border-moss focus:outline-none sm:text-sm">
        <option value="">Şehrinizi seçin</option>
        {names.map((c) => <option key={c}>{c}</option>)}
      </select>
      <div role="status">
        {state.loading && <p className="mt-3 text-xs text-ink/60">Hava tahminine bakılıyor…</p>}
        {state.failed && <p className="mt-3 text-xs text-ink/70">Hava tahminini şu an alamadık. <button type="button" onClick={() => setAgain((n) => n + 1)} className="py-1 font-medium text-moss underline underline-offset-4">Tekrar dene</button></p>}
        {m && (
          <div className="finder-in">
            <div className={`mt-3 rounded-md p-3 ${TONE[m.level]}`}>
              <p className="flex items-start gap-2 font-medium">{m.level === 'iyi' ? <Check width={18} height={18} className="mt-0.5 shrink-0" /> : <Thermo width={18} height={18} strokeWidth={1.6} className="mt-0.5 shrink-0" />}{m.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-ink/75">{m.text}</p>
              {m.ask && <a href={wa(`Merhaba, ${city} için bitki siparişi vermek istiyorum. Hava soğuk görünüyor, uygun gönderim gününü birlikte seçebilir miyiz?`)} {...ext} className="mt-2 inline-block py-1 text-xs font-medium text-moss underline underline-offset-4">WhatsApp’tan yazın</a>}
            </div>
            {m.pick?.level === 'serin' && <HeatPad />}
            <p className="mt-4 text-xs text-ink/60">Kargoya verilme günü ve yoldaki en düşük sıcaklık</p>
            <ul className="mt-2 flex gap-1.5">
              {state.days.map((d) => {
                const [w, n] = shortDay(d.day)
                return (
                  <li key={d.day} className={`min-w-0 flex-1 rounded-md py-2 text-center ${TONE[d.level]} ${d === m.pick ? 'ring-2 ring-moss' : ''}`}>
                    <span className="block text-[11px] text-ink/65">{w} {n}</span>
                    <span className="block font-medium">{deg(d.min).replace(' °C', '°')}</span>
                    {d === m.pick && <span className="sr-only">önerilen gün</span>}
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>
      {city && <p className="mt-3 text-[11px] text-ink/55">Tahmin değişebilir. Kaynak: <a href="https://www.met.no/en" {...ext} className="underline underline-offset-2">MET Norway</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.tr" {...ext} className="underline underline-offset-2">CC BY 4.0</a></p>}
    </div>
  )
}
