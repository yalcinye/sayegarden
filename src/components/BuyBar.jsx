import { useEffect, useState } from 'react'
import { SALES_OPEN } from '../data/products.js'
import { priceText, NotifyLink } from './Soon.jsx'

// Telefonda, asıl "Sepete ekle" düğmesi ekranda değilken altta duran satın alma çubuğu.
export default function BuyBar({ target, name, price, onAdd, what = name }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting))
    io.observe(target.current)
    return () => io.disconnect()
  }, [target])
  return (
    <div className={`fixed inset-x-0 bottom-0 z-20 flex items-center gap-4 border-t border-ink/10 bg-cream px-5 py-3 transition duration-300 md:hidden ${show ? 'visible' : 'invisible translate-y-full'}`}>
      <p className="min-w-0 flex-1"><span className="block truncate font-serif text-lg leading-tight">{name}</span><span className="font-ui text-sm text-ink/70">{priceText(price)}</span></p>
      {SALES_OPEN ? <button className="btn-primary shrink-0 !px-5" onClick={onAdd}>Sepete ekle</button> : <NotifyLink what={what} className="btn-primary shrink-0 !px-5" />}
    </div>
  )
}
