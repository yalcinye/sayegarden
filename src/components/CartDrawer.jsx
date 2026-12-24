import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Close } from './Icons.jsx'
import CartLines from './CartLines.jsx'
import CartUpsell from './CartUpsell.jsx'
import AccessoryUpsell from './AccessoryUpsell.jsx'
import { useCart, tl, FREE_SHIPPING } from '../cart.jsx'

export default function CartDrawer() {
  const { open, setOpen, items, subtotal, plantTotal, setLast } = useCart()
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && !e.defaultPrevented && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) }
  }, [open, setOpen])
  // Çekmece kapanınca öneri kutusu da kapanır; sepet ikonuyla açılınca çıkmaz.
  useEffect(() => { if (!open) setLast(null) }, [open, setLast])
  const left = Math.max(0, FREE_SHIPPING - plantTotal)
  const pct = Math.min(100, (plantTotal / FREE_SHIPPING) * 100)
  return (
    <div className={`fixed inset-0 z-50 transition-[visibility] duration-300 ${open ? 'visible' : 'invisible'}`} aria-hidden={!open}>
      <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-ink/40 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`} />
      <aside className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream transition-transform duration-300 ${open ? 'translate-x-0 shadow-2xl' : 'translate-x-full'}`} role="dialog" aria-label="Sepet">
        <div className="flex items-center justify-between border-b border-moss/10 px-6 py-5">
          <h2 className="font-serif text-2xl">Sepetiniz</h2>
          <button onClick={() => setOpen(false)} aria-label="Sepeti kapat"><Close /></button>
        </div>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="font-serif text-xl">Sepetiniz şimdilik boş.</p>
            <Link to="/bitkiler" onClick={() => setOpen(false)} className="btn-primary">Bitkilere göz at</Link>
          </div>
        ) : (
          <>
            <div className={`px-6 pt-4 ${plantTotal > 0 ? '' : 'hidden'}`}>
              <p className="text-xs text-ink/70">{left > 0 ? <>Ücretsiz kargo için <b>{tl(left)}</b> kaldı</> : 'Kargonuz ücretsiz'}</p>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-sand"><div className="h-full bg-brass transition-all" style={{ width: `${pct}%` }} /></div>
            </div>
            <div className="flex-1 overflow-y-auto"><CartUpsell /><div className="px-6"><CartLines onNavigate={() => setOpen(false)} /></div><AccessoryUpsell className="mx-6 mb-6 mt-2" /></div>
            <div className="border-t border-moss/10 px-6 py-5">
              <div className="flex justify-between text-sm"><span>Ara toplam</span><span className="font-medium">{tl(subtotal)}</span></div>
              <Link to="/sepet" onClick={() => setOpen(false)} className="btn-primary mt-4 w-full">Sepete git</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
