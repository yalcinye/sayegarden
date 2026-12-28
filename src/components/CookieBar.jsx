import { useState } from 'react'
import { setCookies, useCookiesOpen } from '../lib/cookies.js'
import { Collapse } from './Accordion.jsx'

// Çerez tercihi penceresi: seçim yapılana kadar altta durur, alttaki "Çerez tercihleri" bağlantısıyla yeniden açılır.
export default function CookieBar() {
  const open = useCookiesOpen()
  const [more, setMore] = useState(false)
  if (!open) return null
  return (
    <section aria-label="Çerez tercihi" className="fixed inset-x-3 bottom-3 z-[35] max-h-[80svh] animate-[pagein_0.5s_ease] overflow-y-auto rounded-3xl bg-cream p-5 shadow-2xl shadow-ink/30 ring-1 ring-ink/10 sm:left-6 sm:right-auto sm:bottom-6 sm:w-[420px] sm:p-6">
      <h2 className="flex items-center gap-2.5 font-serif text-2xl leading-tight">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-brass-dark"><path d="M12 3a9 9 0 1 0 9 9 3.6 3.6 0 0 1-4.4-4.4A3.6 3.6 0 0 1 12 3z" /><path d="M8.5 9.5v.1M8 14.5v.1M12.5 13v.1M15 16.5v.1M12 17.5v.1" strokeWidth="2.2" /></svg>
        Çerez tercihiniz
      </h2>
      <p className="mt-2 font-ui text-sm leading-relaxed text-ink/75">Baktığınız bitkileri hatırlayıp yeniden göstermek için izninizi istiyoruz. Reklam ve takip çerezi kullanmıyoruz.</p>
      <button type="button" onClick={() => setMore(!more)} aria-expanded={more} className="-mx-1 mt-1 px-1 py-2 font-ui text-sm text-moss underline decoration-moss/30 underline-offset-4 hover:decoration-moss">{more ? 'Ayrıntıları kapat' : 'Neler saklanıyor?'}</button>
      <Collapse open={more}>
        <div className="space-y-2 pb-2 font-ui text-[13px] leading-relaxed text-ink/75">
          <p><b className="font-medium text-ink">Gerekli:</b> Favorileriniz, Bitkilerim sayfasına eklediğiniz bitkiler, site ayarları ve bu tercihiniz. Site bunlarla çalışır.</p>
          <p><b className="font-medium text-ink">İsteğe bağlı:</b> Son baktığınız bitkiler.</p>
          <p>Bu bilgiler tarayıcınızın hafızasında, kendi cihazınızda durur. Tercihinizi sayfanın altındaki “Çerez tercihleri” bağlantısından değiştirebilirsiniz.</p>
        </div>
      </Collapse>
      <div className="mt-2 grid grid-cols-2 gap-2.5">
        <button type="button" onClick={() => setCookies('gerekli')} className="btn-ghost whitespace-nowrap !px-2 !py-3 text-sm">Yalnızca gerekli</button>
        <button type="button" onClick={() => setCookies('kabul')} className="btn-primary whitespace-nowrap !px-2 !py-3 text-sm">Kabul et</button>
      </div>
    </section>
  )
}
