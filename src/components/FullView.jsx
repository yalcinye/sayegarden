import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Viewer3D, sprite } from './RoomView.jsx'
import MoodToggle, { EveningWall } from './Mood.jsx'
import ShareLook from './ShareLook.jsx'
import { potColors, stands } from '../data/products.js'
import { Close } from './Icons.jsx'

const noop = () => {}
const PAD = { top: 14, bottom: 14, solo: true }

// Ürünün 3B modeli tam ekranda: bitki, saksı ve standın tamamı görünür; renk ve stand buradan da değişir.
export default function FullView({ product, cfg, setPot, setStand, evening, setEvening, onClose }) {
  const [view, setView] = useState('front')
  useEffect(() => {
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = old; window.removeEventListener('keydown', onKey) }
  }, [onClose])
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${product.name}, tam ekran`} className="fixed inset-0 isolate z-[60] flex animate-[pagein_0.3s_ease] flex-col bg-[radial-gradient(ellipse_at_50%_38%,#FDFBF6_0%,#F1EBDF_55%,#E3DACB_100%)]">
      <EveningWall on={evening} />
      <div className="flex items-center gap-3 px-5 pt-4 sm:px-8">
        <p className={`min-w-0 flex-1 truncate font-serif text-2xl transition-colors duration-700 sm:text-3xl ${evening ? 'text-cream' : 'text-ink'}`}>{product.name}</p>
        <MoodToggle evening={evening} setEvening={setEvening} compact="phone" />
        <button autoFocus onClick={onClose} aria-label="Tam ekranı kapat" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/85 text-moss shadow-sm hover:bg-white"><Close /></button>
      </div>
      <div className="relative min-h-0 flex-1"><Viewer3D id="saye-3d-full" product={product} cfg={cfg} view={view} setView={setView} dims={false} tour={false} evening={evening} pad={PAD} free onStatus={noop} /><ShareLook product={product} cfg={cfg} evening={evening} className="absolute bottom-2 right-5 sm:right-8" /></div>
      <div className="flex flex-col items-center gap-4 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 md:flex-row md:justify-center md:gap-10">
        <div className="flex gap-3" role="group" aria-label="Saksı rengi">
          {potColors.map((c) => <button key={c.id} onClick={() => setPot(c.id)} aria-label={c.name} aria-pressed={cfg.pot === c.id} className={`h-9 w-9 rounded-full border border-ink/10 ring-2 ring-offset-2 transition ${evening ? 'ring-offset-[#33261C]' : 'ring-offset-[#E9E1D3]'} ${cfg.pot === c.id ? (evening ? 'ring-cream' : 'ring-moss') : 'ring-transparent hover:ring-moss/30'}`} style={{ background: c.hex }} />)}
        </div>
        <div className="flex gap-1 rounded-full bg-white/85 p-1 font-ui text-sm shadow-sm" role="group" aria-label="Stand">
          {[{ id: '', name: 'Standsız' }, ...stands].map((s) => <button key={s.id} onClick={() => setStand(s.id)} aria-pressed={cfg.stand === s.id} className={`rounded-full px-3.5 py-2 transition-colors sm:px-5 ${cfg.stand === s.id ? 'bg-moss text-cream' : 'text-moss hover:bg-moss/10'}`}>{s.name}</button>)}
        </div>
      </div>
    </div>,
    document.body,
  )
}

// Telefonda seçenekler görselin altında kalır. Seçim yapılınca ürünün son hali köşede belirir, dokununca tam ekran açılır.
export function MiniPreview({ product, cfg, gallery, onOpen }) {
  const [sp, setSp] = useState(null)
  const [show, setShow] = useState(false)
  const [first] = useState(cfg)
  useEffect(() => {
    if (cfg === first || window.innerWidth >= 768) return
    const hidden = () => (gallery.current?.getBoundingClientRect().bottom ?? 0) < 320
    if (!hidden()) return
    let live = true
    sprite(product, cfg.pot, 28, cfg.stand, cfg.stone).then((s) => { if (live) { setSp(s); setShow(true) } }).catch(() => {})
    const t = setTimeout(() => setShow(false), 5000)
    const onScroll = () => { if (!hidden()) setShow(false) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { live = false; clearTimeout(t); window.removeEventListener('scroll', onScroll) }
  }, [cfg, first, product, gallery])
  if (!sp) return null
  return (
    <button onClick={onOpen} tabIndex={show ? 0 : -1} aria-label="Seçiminizi tam ekranda görün" className={`fixed bottom-24 left-4 z-20 h-36 w-[6.5rem] overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_50%_38%,#FDFBF6,#E9E1D3)] shadow-xl shadow-ink/25 ring-1 ring-ink/10 transition duration-300 md:hidden ${show ? 'visible' : 'invisible translate-y-4 opacity-0'}`}>
      <img src={sp.url} alt="" className="mx-auto mt-1 h-28 w-full object-contain" />
      <span className="absolute inset-x-0 bottom-1.5 text-center font-ui text-[11px] font-medium text-moss">Büyütün</span>
    </button>
  )
}
