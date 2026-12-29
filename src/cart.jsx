import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useProducts } from './products.jsx'
import { accessoryOption } from './data/accessories.js'
import { stalkOf, bambooPrice } from './data/bamboo.js'
import { kitchenPlant, kitchenPrice } from './data/kitchen.js'
import { standPrice, stonePrice, extrasPrice, REPOT_PRICE } from './data/products.js'

const CartContext = createContext(null)
const KEY = 'saye-garden-cart'

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load)
  const [open, setOpen] = useState(false)
  const [last, setLast] = useState(null) // en son eklenen bitki satırı (sepette ek ürün önerisi için)
  const { products } = useProducts()

  // Yalnızca bu sekmede yapılan değişiklik kaydedilir; okunan sepet geri yazılmaz ki başka sekmenin yenisini ezmesin.
  const saved = useRef(items)
  useEffect(() => {
    if (saved.current === items) return
    saved.current = items
    try { localStorage.setItem(KEY, JSON.stringify(items)) } catch { /* yoksay */ }
  }, [items])
  // Başka sekmede değişirse burada da güncellensin: iki sekmede eklenen ürünler birbirini silmesin
  useEffect(() => {
    const on = (e) => {
      if (e.key !== KEY && e.key !== null) return
      saved.current = load()
      setItems(saved.current)
    }
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [])

  const add = (id, potColor, qty = 1, stand = '', extras = [], stone = '') => {
    const key = lineKey({ id, potColor, stand, stone, extras })
    setItems((prev) => {
      const found = prev.find((i) => i.key === key)
      if (found) return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i))
      return [...prev, { key, id, potColor, stand, stone, extras, qty }]
    })
    setLast(key)
    setOpen(true)
  }
  // Sepetteki bir bitkiye stand, taş ya da ek ürün ekler/çıkarır. Aynısı varsa satırlar birleşir.
  const update = (key, patch) => {
    const cur = items.find((i) => i.key === key)
    if (!cur) return
    const next = { ...cur, ...patch }
    next.extras = [...(next.extras || [])].sort()
    next.key = lineKey(next)
    setItems((prev) => {
      const rest = prev.filter((i) => i.key !== key)
      const same = rest.find((i) => i.key === next.key)
      return same ? rest.map((i) => (i.key === next.key ? { ...i, qty: i.qty + next.qty } : i)) : prev.map((i) => (i.key === key ? next : i))
    })
    if (last === key) setLast(next.key)
  }
  // Her hediye kartı kişiye özeldir; sepette ayrı satır olur.
  const addGift = (gift) => {
    setItems((prev) => [...prev, { key: `hediye:${Date.now()}`, gift, qty: 1 }])
    setOpen(true)
  }
  // Saksı değişim paketi; boşalan saksı için isteğe bağlı yeni bitkiyle.
  const addRepot = (repot) => {
    setItems((prev) => [...prev, { key: `saksi:${Date.now()}`, repot, qty: 1 }])
    setOpen(true)
  }
  // Aksesuar (toprak, taş, besin…): bitkiden bağımsız satır; aynısı eklenince adedi artar.
  // show = false: sepetin içinden eklenince çekmece açılmaz.
  const addAccessory = (acc, qty = 1, show = true) => {
    const key = `aks:${acc}`
    setItems((prev) => (prev.some((i) => i.key === key) ? prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i)) : [...prev, { key, acc, qty }]))
    setLast(null)
    if (show) setOpen(true)
  }
  // Şans bambusu: dal adedi, isteğe bağlı cam vazo ve taş; aynısı eklenince adedi artar.
  const addBamboo = (n, vase, stone, qty = 1) => {
    const key = `bambu:${n}:${vase ? 'vazo' : ''}:${stone || ''}`
    setItems((prev) => (prev.some((i) => i.key === key) ? prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i)) : [...prev, { key, bamboo: { n, vase: Boolean(vase), stone: stone || '' }, qty }]))
    setLast(null)
    setOpen(true)
  }
  // Mutfak Bahçesi: seçilen bitkiler sırasıyla; aynı set eklenince adedi artar.
  const addKitchen = (plants, qty = 1) => {
    const key = `mutfak:${plants.join('-')}`
    setItems((prev) => (prev.some((i) => i.key === key) ? prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i)) : [...prev, { key, kitchen: plants, qty }]))
    setLast(null)
    setOpen(true)
  }
  const setQty = (key, qty) =>
    setItems((prev) => (qty <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, qty } : i))))
  const remove = (key) => setItems((prev) => prev.filter((i) => i.key !== key))
  const clear = () => setItems([])

  const detailed = useMemo(
    () => items.map((i) => {
      if (i.gift) return { ...i, unitPrice: i.gift.value }
      if (i.acc) {
        const option = accessoryOption(i.acc)
        return option && { ...i, option, unitPrice: option.price }
      }
      if (i.bamboo) {
        const stalk = stalkOf(i.bamboo.n)
        return stalk && { ...i, unitPrice: bambooPrice(i.bamboo.n, i.bamboo.vase, i.bamboo.stone) }
      }
      if (i.kitchen) return i.kitchen.every(kitchenPlant) && kitchenPrice(i.kitchen) > 0 && { ...i, unitPrice: kitchenPrice(i.kitchen) }
      if (i.repot) {
        const plant = i.repot.plantId ? products.find((p) => p.id === i.repot.plantId) : null
        return { ...i, plant, unitPrice: REPOT_PRICE + (plant?.price || 0) }
      }
      const product = products.find((p) => p.id === i.id)
      return product && { ...i, product, unitPrice: product.price + standPrice(i.stand, product.size) + stonePrice(i.stone) + extrasPrice(i.extras) }
    }).filter(Boolean),
    [items, products]
  )
  const count = detailed.reduce((s, i) => s + i.qty, 0)
  const subtotal = detailed.reduce((s, i) => s + i.qty * i.unitPrice, 0)
  // Hediye kartı e-postayla gider; kargo hesabına girmez.
  const plantTotal = detailed.reduce((s, i) => s + (i.gift ? 0 : i.qty * i.unitPrice), 0)
  const shipping = plantTotal === 0 || plantTotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE

  return (
    <CartContext.Provider value={{ items: detailed, last, setLast, update, add, addGift, addRepot, addAccessory, addBamboo, addKitchen, setQty, remove, clear, count, subtotal, plantTotal, shipping, open, setOpen }}>
      {children}
    </CartContext.Provider>
  )
}

const lineKey = ({ id, potColor, stand = '', stone = '', extras = [] }) => `${id}:${potColor}${stand && `:${stand}`}${stone && `~${stone}`}${extras.map((e) => `+${e}`).join('')}`

export const FREE_SHIPPING = 1500
export const SHIPPING_FEE = 89
export const useCart = () => useContext(CartContext)
export const tl = (n) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n)
