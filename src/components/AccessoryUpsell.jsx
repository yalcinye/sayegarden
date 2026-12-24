import AccessoryArt from './AccessoryArt.jsx'
import { accessories } from '../data/accessories.js'
import { useCart, tl } from '../cart.jsx'

// Sepette toprak, taş ya da bakım ürünü varsa: "Yanına yakışır". Sepette olmayan tamamlayıcı ürünleri önerir.
// Hiçbiri seçili gelmez; eklenen ürün listeden düşer, sepette ayrı satır olur.
const WHY = {
  toprak: 'Saksı değiştirirken ya da eksilen toprağı tamamlarken.',
  tas: 'Saksının dibinde drenaj, toprağın üstünde örtü.',
  besin: 'Mart ile eylül arasında iki ayda bir, suyla karıştırarak.',
  'bakim-seti': 'Bez, püskürtme şişesi, fırça ve kontrol kartı bir arada.',
}
// Taşlardan yalnız pomza önerilir: hem drenaj hem örtü olur.
const SUGGEST = { tas: 'pomza-5', besin: 'besin', 'bakim-seti': 'bakim-seti', toprak: 'toprak-5' }
const kindOf = ({ item, id }) => (item.group === 'bakim' ? id : item.group)

export default function AccessoryUpsell({ className = '' }) {
  const { items, addAccessory } = useCart()
  if (!items.some((i) => i.option)) return null
  const have = new Set(items.flatMap((i) => [i.option && kindOf(i.option), i.stone && 'tas', ...(i.extras || [])]))
  const list = Object.keys(SUGGEST).filter((k) => !have.has(k)).map((k) => {
    const item = accessories.find((a) => a.options.some((o) => o.id === SUGGEST[k]))
    return { k, item, option: item.options.find((o) => o.id === SUGGEST[k]) }
  })
  if (!list.length) return null

  return (
    <section aria-label="Yanına yakışan ürünler" className={`rounded-2xl bg-[#E7ECE3] p-4 sm:p-5 ${className}`}>
      <h2 className="font-serif text-2xl leading-tight">Yanına yakışır</h2>
      <p className="mt-0.5 text-xs text-ink/65">Sepetinizdekileri tamamlayan bakım ürünleri</p>
      <ul className="mt-3 divide-y divide-moss/10 rounded-xl bg-cream">
        {list.map(({ k, item, option }) => (
          <li key={k} className="flex items-center gap-3 p-3">
            <span className="flex h-16 w-14 shrink-0 items-end justify-center rounded-lg bg-sand pb-1"><AccessoryArt item={item} option={option} className="h-14 w-auto" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium leading-snug">{item.name}</p>
              <p className="mt-0.5 text-xs leading-snug text-ink/65">{WHY[k]}</p>
              <p className="mt-1 text-xs font-medium">{option.liters ? `${option.label} · ` : ''}{tl(option.price)}</p>
            </div>
            <button type="button" onClick={() => addAccessory(option.id, 1, false)} aria-label={`${item.name} ekle`} className="min-h-[44px] shrink-0 rounded-full border border-moss/40 px-4 text-sm font-medium text-moss transition-colors hover:bg-moss hover:text-cream">+ Ekle</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
