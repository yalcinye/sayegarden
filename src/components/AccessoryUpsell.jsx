import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import AccessoryArt from './AccessoryArt.jsx'
import { Check, Close } from './Icons.jsx'
import { accessories } from '../data/accessories.js'
import { useCart, tl } from '../cart.jsx'

// Sepette toprak, taş ya da bakım ürünü varsa: "Yanına yakışır". Sepette olmayan tamamlayıcı ürünleri kare kartlarla önerir.
// Hiçbiri seçili gelmez. İki yerde görünür: sepete girince ekranın ortasında (AccessoryPopup) ve sepetin altında.
const WHY = {
  toprak: 'Saksı değiştirirken ya da eksileni tamamlarken',
  tas: 'Dipte drenaj, üstte örtü',
  besin: 'Mart–eylül arası, iki ayda bir',
  'bakim-seti': 'Bez, sprey, fırça ve kontrol kartı',
}
// Taşlardan yalnız pomza önerilir: hem drenaj hem örtü olur.
const SUGGEST = { tas: 'pomza-5', besin: 'besin', 'bakim-seti': 'bakim-seti', toprak: 'toprak-5' }
const kindOf = ({ item, id }) => (item.group === 'bakim' ? id : item.group)

function suggestions(items) {
  if (!items.some((i) => i.option)) return []
  const have = new Set(items.flatMap((i) => [i.option && kindOf(i.option), i.stone && 'tas', ...(i.extras || [])]))
  return Object.keys(SUGGEST).filter((k) => !have.has(k)).map((k) => {
    const item = accessories.find((a) => a.options.some((o) => o.id === SUGGEST[k]))
    return { k, item, option: item.options.find((o) => o.id === SUGGEST[k]) }
  })
}

function Cards({ list }) {
  const { items, addAccessory, remove } = useCart()
  const cols = { 1: 'mx-auto max-w-[190px] grid-cols-1', 2: 'grid-cols-2' }[list.length] || 'grid-cols-3'
  return (
    <ul className={`grid gap-2.5 sm:gap-4 ${cols}`}>
      {list.map(({ k, item, option }) => {
        const line = items.find((i) => i.acc === option.id)
        return (
          <li key={k} className={`flex min-w-0 flex-col rounded-2xl bg-white p-2 ring-1 transition-shadow sm:p-3 ${line ? 'ring-2 ring-moss' : 'ring-ink/10'}`}>
            <span className="relative block aspect-square overflow-hidden rounded-xl bg-gradient-to-b from-sand to-[#E6DECF]">
              <AccessoryArt item={item} option={option} className="absolute inset-x-0 bottom-[6%] mx-auto h-[88%] w-auto" />
              {line && <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-moss text-cream"><Check width={14} height={14} strokeWidth={2.6} /></span>}
            </span>
            <span className="mt-2.5 block font-ui text-[13px] font-medium leading-tight sm:text-[15px]">{item.name}</span>
            <span className="mt-1 hidden font-ui text-xs leading-snug text-ink/65 sm:block">{WHY[k]}</span>
            <span className="mb-2.5 mt-1 block font-ui text-[13px] text-ink/75">{option.liters ? `${option.label} · ` : ''}{tl(option.price)}</span>
            <button
              type="button"
              onClick={() => (line ? remove(line.key) : addAccessory(option.id, 1, false))}
              aria-pressed={Boolean(line)}
              aria-label={`${item.name} ${line ? 'sepetten çıkar' : 'sepete ekle'}`}
              className={`mt-auto min-h-[44px] w-full rounded-full font-ui text-[13px] font-medium transition-colors sm:text-sm ${line ? 'bg-mint text-moss' : 'bg-moss text-cream hover:bg-moss-dark'}`}
            >{line ? 'Eklendi' : '+ Ekle'}</button>
          </li>
        )
      })}
    </ul>
  )
}

// Sepetin altındaki sakin hâli: pencere kapatılsa da öneriler burada durur.
export default function AccessoryUpsell({ className = '' }) {
  const { items } = useCart()
  const list = suggestions(items)
  if (!list.length) return null
  return (
    <section aria-label="Yanına yakışan ürünler" className={`rounded-2xl bg-[#E7ECE3] p-4 sm:p-5 ${className}`}>
      <h2 className="mb-3 font-serif text-2xl leading-tight">Yanına yakışır</h2>
      <Cards list={list} />
    </section>
  )
}

// Sepet açılınca (çekmece ya da /sepet) ekranın ortasında bir kez çıkar. Müşteri kapatınca aynı sepet için tekrar çıkmaz;
// sepete yeni bir toprak, taş ya da bakım ürünü eklenirse yeniden önerir. Canlandırma JS iledir: her telefonda oynar.
const SEEN = 'saye-yanina-yakisir'
const signature = (items) => items.filter((i) => i.acc).map((i) => i.acc).sort().join(',')
const seen = () => { try { return sessionStorage.getItem(SEEN) } catch { return null } }
const markSeen = (v) => { try { sessionStorage.setItem(SEEN, v) } catch { /* yoksay */ } }

export function AccessoryPopup() {
  const { items, open, subtotal } = useCart()
  const { pathname } = useLocation()
  const inCart = open || pathname === '/sepet'
  const sig = signature(items)
  const [list, setList] = useState(null) // açıldığı andaki öneriler; eklenen kart pencerede kalır, "Eklendi" olur
  const box = useRef(null), back = useRef(null), latest = useRef(items)
  latest.current = items
  const drawer = useRef(open)
  drawer.current = open

  useEffect(() => {
    if (!inCart) { setList(null); return }
    if (list || !sig) return
    // Eklenenler çıkarılınca yeniden açılmasın: yalnızca daha önce görülmemiş bir ürün varsa öner
    const old = (seen() || '').split(',')
    if (sig.split(',').every((id) => old.includes(id))) return
    const t = setTimeout(() => {
      const next = suggestions(latest.current)
      markSeen([...new Set([...old, ...signature(latest.current).split(',')])].filter(Boolean).join(','))
      if (next.length) setList(next)
    }, 650)
    return () => clearTimeout(t)
  }, [inCart, sig, list])

  const close = () => {
    markSeen([...new Set([...(seen() || '').split(','), ...signature(latest.current).split(',')])].filter(Boolean).join(','))
    setList(null)
  }

  const shown = Boolean(list)
  useEffect(() => {
    if (!shown) return
    const from = document.activeElement
    back.current?.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' })
    box.current?.animate?.([{ opacity: 0, transform: 'translateY(28px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1.12)' })
    box.current?.focus({ preventScroll: true })
    document.body.style.overflow = 'hidden'
    // Escape yalnızca bu pencereyi kapatsın, arkadaki sepet açık kalsın; Tab pencerenin içinde dolaşsın
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close() }
      if (e.key !== 'Tab' || !box.current) return
      const f = [...box.current.querySelectorAll('button')], first = f[0], last = f[f.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', onKey, true)
    return () => { document.body.style.overflow = drawer.current ? 'hidden' : ''; window.removeEventListener('keydown', onKey, true); from?.focus?.({ preventScroll: true }) }
  }, [shown]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!list) return null
  const added = list.filter(({ option }) => items.some((i) => i.acc === option.id)).length
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto p-4">
      <div ref={back} onClick={close} className="fixed inset-0 bg-ink/55" />
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="yanina-yakisir" tabIndex={-1} className="relative w-full max-w-2xl rounded-3xl bg-cream p-4 shadow-2xl shadow-ink/30 outline-none sm:p-8">
        <button type="button" onClick={close} aria-label="Kapat" className="absolute right-2.5 top-2.5 grid h-11 w-11 place-items-center rounded-full hover:bg-mint sm:right-4 sm:top-4"><Close /></button>
        <div className="px-9 text-center">
          <h2 id="yanina-yakisir" className="font-serif text-3xl leading-tight sm:text-4xl">Yanına yakışır</h2>
          <p className="mt-1 font-ui text-sm text-ink/70">Sepetinizdekileri tamamlayan ürünler</p>
        </div>
        <div className="mt-5 sm:mt-7"><Cards list={list} /></div>
        <button type="button" onClick={close} className={`${added ? 'btn-primary' : 'btn-ghost'} mt-5 w-full sm:mt-7`}>{added ? `Sepete dön · ${tl(subtotal)}` : 'Hayır, teşekkürler'}</button>
      </div>
    </div>
  )
}
