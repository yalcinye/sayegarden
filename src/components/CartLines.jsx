import { Link } from 'react-router-dom'
import QtyPicker from './QtyPicker.jsx'
import GiftCardArt from './GiftCardArt.jsx'
import { useCart, tl } from '../cart.jsx'
import { potColors, stands, stones, extras, repotFrom } from '../data/products.js'
import PlantArt from './PlantArt.jsx'
import AccessoryArt from './AccessoryArt.jsx'
import BambooArt from './BambooArt.jsx'
import KitchenSet from './KitchenSet.jsx'
import { KITCHEN, kitchenSize, kitchenUrl, plantList } from '../data/kitchen.js'
import { BAMBOO, stalkOf, vaseStone, bambooUrl, bambooExtras, isSet, SET_OFF } from '../data/bamboo.js'

const day = (d) => new Date(`${d}T00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })

function GiftLine({ item: { key, gift }, remove }) {
  return (
    <li className="flex gap-4 py-4">
      <span className="w-20 shrink-0"><GiftCardArt design={gift.design} small /></span>
      <div className="min-w-0 flex-1 text-xs text-ink/55">
        <div className="flex justify-between gap-2 text-ink">
          <span className="font-serif text-xl leading-tight">Hediye Kartı</span>
          <span className="text-sm font-medium">{tl(gift.value)}</span>
        </div>
        <p className="mt-0.5 break-words">{gift.to} için{gift.from && `, ${gift.from} tarafından`}</p>
        <p className="mt-0.5 break-words">{gift.email}</p>
        {gift.date && <p className="mt-0.5">Gönderim: {day(gift.date)}</p>}
        {gift.message && <p className="mt-0.5 whitespace-pre-line break-words italic">“{gift.message}”</p>}
        <button onClick={() => remove(key)} className="mt-2 block underline-offset-2 hover:text-clay hover:underline">Kaldır</button>
      </div>
    </li>
  )
}

function RepotLine({ item: { key, repot, plant, unitPrice, qty }, setQty, remove, onNavigate }) {
  const from = repotFrom.find((r) => r.id === repot.from)
  const pot = potColors.find((c) => c.id === repot.potColor)
  return (
    <li className="flex gap-4 py-4">
      <Link to="/saksi-degisimi" onClick={onNavigate} className="flex h-24 w-20 shrink-0 items-end justify-center rounded-md bg-sand">
        <PlantArt product={{ name: 'Deve Tabanı', slug: 'sepet', size: from?.target }} potColor={pot?.hex} className="h-20 w-auto" />
      </Link>
      <div className="flex flex-1 flex-col">
        <div className="flex justify-between gap-2">
          <Link to="/saksi-degisimi" onClick={onNavigate} className="font-serif text-xl leading-tight">Saksı Değişim Paketi</Link>
          <span className="text-sm font-medium">{tl(unitPrice * qty)}</span>
        </div>
        <span className="mt-0.5 text-xs text-ink/55">{from?.name}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink/55">
          <span className="h-3 w-3 rounded-full border border-ink/10" style={{ background: pot?.hex }} /> {pot?.name} saksı
        </span>
        {plant && <span className="mt-0.5 text-xs text-ink/55">+ Boşalan saksıya: {plant.name}</span>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <QtyPicker small value={qty} onChange={(q) => setQty(key, q)} />
          <button onClick={() => remove(key)} className="text-xs text-ink/50 underline-offset-2 hover:text-clay hover:underline">Kaldır</button>
        </div>
      </div>
    </li>
  )
}

function AccessoryLine({ item: { key, option, unitPrice, qty }, setQty, remove, onNavigate }) {
  return (
    <li className="flex gap-4 py-4">
      <Link to="/toprak-ve-bakim" onClick={onNavigate} tabIndex={-1} aria-hidden="true" className="flex h-24 w-20 shrink-0 items-end justify-center rounded-md bg-sand pb-1">
        <AccessoryArt item={option.item} option={option} className="h-[88px] w-auto" />
      </Link>
      <div className="flex flex-1 flex-col">
        <div className="flex justify-between gap-2">
          <Link to="/toprak-ve-bakim" onClick={onNavigate} className="font-serif text-xl leading-tight">{option.item.name}</Link>
          <span className="text-sm font-medium">{tl(unitPrice * qty)}</span>
        </div>
        {option.liters && <span className="mt-0.5 text-xs text-ink/55">{option.label}</span>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <QtyPicker small value={qty} onChange={(q) => setQty(key, q)} />
          <button onClick={() => remove(key)} className="text-xs text-ink/50 underline-offset-2 hover:text-clay hover:underline">Kaldır</button>
        </div>
      </div>
    </li>
  )
}

function BambooLine({ item: { key, bamboo, unitPrice, qty }, setQty, remove, onNavigate }) {
  const st = vaseStone(bamboo.stone)
  const to = bambooUrl(bamboo)
  return (
    <li className="flex gap-4 py-4">
      <Link to={to} onClick={onNavigate} tabIndex={-1} aria-hidden="true" className="flex h-24 w-20 shrink-0 items-end justify-center overflow-hidden rounded-md bg-sand">
        <BambooArt n={bamboo.n} vase={bamboo.vase} stone={st?.hex || ''} className="h-24 w-auto" />
      </Link>
      <div className="flex flex-1 flex-col">
        <div className="flex justify-between gap-2">
          <Link to={to} onClick={onNavigate} className="font-serif text-xl leading-tight">{BAMBOO.name}</Link>
          <span className="text-sm font-medium">{tl(unitPrice * qty)}</span>
        </div>
        <span className="mt-0.5 text-xs text-ink/55">{bamboo.n} dal, {stalkOf(bamboo.n).word.toLocaleLowerCase('tr-TR')}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink/55">{st && <span className="h-3 w-3 rounded-full border border-ink/10" style={{ background: st.hex }} />}<span className="first-letter:uppercase">{bambooExtras(bamboo.vase, bamboo.stone)}</span></span>
        {isSet(bamboo.vase, bamboo.stone) && <span className="mt-0.5 text-xs font-medium text-moss">Hazır set, {tl(SET_OFF * qty)} indirimli</span>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <QtyPicker small value={qty} onChange={(q) => setQty(key, q)} />
          <button onClick={() => remove(key)} className="text-xs text-ink/50 underline-offset-2 hover:text-clay hover:underline">Kaldır</button>
        </div>
      </div>
    </li>
  )
}

function KitchenLine({ item: { key, kitchen, unitPrice, qty }, setQty, remove, onNavigate }) {
  const to = kitchenUrl(kitchen)
  return (
    <li className="flex gap-4 py-4">
      <Link to={to} onClick={onNavigate} tabIndex={-1} aria-hidden="true" className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-[#E5DCCE]"><KitchenSet plants={kitchen} className="w-full" /></Link>
      <div className="flex flex-1 flex-col">
        <div className="flex justify-between gap-2">
          <Link to={to} onClick={onNavigate} className="font-serif text-xl leading-tight">{KITCHEN.name}, {kitchenSize(kitchen.length).name} set</Link>
          <span className="text-sm font-medium">{tl(unitPrice * qty)}</span>
        </div>
        <span className="mt-0.5 text-xs text-ink/55">{plantList(kitchen)}</span>
        <div className="mt-auto flex items-center justify-between pt-2">
          <QtyPicker small value={qty} onChange={(q) => setQty(key, q)} />
          <button onClick={() => remove(key)} className="text-xs text-ink/50 underline-offset-2 hover:text-clay hover:underline">Kaldır</button>
        </div>
      </div>
    </li>
  )
}

export default function CartLines({ onNavigate }) {
  const { items, setQty, remove } = useCart()
  return (
    <ul className="divide-y divide-moss/10">
      {items.map((i) => {
        if (i.gift) return <GiftLine key={i.key} item={i} remove={remove} />
        if (i.acc) return <AccessoryLine key={i.key} item={i} setQty={setQty} remove={remove} onNavigate={onNavigate} />
        if (i.bamboo) return <BambooLine key={i.key} item={i} setQty={setQty} remove={remove} onNavigate={onNavigate} />
        if (i.kitchen) return <KitchenLine key={i.key} item={i} setQty={setQty} remove={remove} onNavigate={onNavigate} />
        if (i.repot) return <RepotLine key={i.key} item={i} setQty={setQty} remove={remove} onNavigate={onNavigate} />
        const pot = potColors.find((c) => c.id === i.potColor)
        const stand = stands.find((s) => s.id === i.stand)
        const stone = stones.find((s) => s.id === i.stone)
        return (
          <li key={i.key} className="flex gap-4 py-4">
            <Link to={`/bitkiler/${i.product.slug}`} onClick={onNavigate} aria-label={i.product.name} className="shrink-0">
              <img src={i.product.image} alt="" className="h-24 w-20 rounded-md bg-sand object-cover" />
            </Link>
            <div className="flex flex-1 flex-col">
              <div className="flex justify-between gap-2">
                <Link to={`/bitkiler/${i.product.slug}`} onClick={onNavigate} className="font-serif text-xl leading-tight">{i.product.name}</Link>
                <span className="text-sm font-medium">{tl(i.unitPrice * i.qty)}</span>
              </div>
              <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink/55">
                <span className="h-3 w-3 rounded-full border border-ink/10" style={{ background: pot?.hex }} /> {pot?.name} saksı
              </span>
              {stand && (
                <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink/55">
                  <span className="h-3 w-3 rounded-full border border-ink/10" style={{ background: stand.hex }} /> {stand.name} stand
                </span>
              )}
              {stone && (
                <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink/55">
                  <span className="h-3 w-3 rounded-full border border-ink/10" style={{ background: stone.hex }} /> {stone.name}
                </span>
              )}
              {extras.filter((e) => i.extras?.includes(e.id)).map((e) => (
                <span key={e.id} className="mt-0.5 text-xs text-ink/55">+ {e.name}</span>
              ))}
              <div className="mt-auto flex items-center justify-between pt-2">
                <QtyPicker small value={i.qty} onChange={(q) => setQty(i.key, q)} />
                <button onClick={() => remove(i.key)} className="text-xs text-ink/50 underline-offset-2 hover:text-clay hover:underline">Kaldır</button>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
