import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from './Icons.jsx'
import { wa, ext } from '../lib/whatsapp.js'

// Yumuşak açılıp kapanan içerik alanı.
export function Collapse({ open, children }) {
  return (
    <div className={`grid transition-all duration-300 ease-out motion-reduce:transition-none ${open ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'}`}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}

// Cevaplardaki [metin](/adres) yazımını bağlantıya çevirir; (wa) WhatsApp'a gider.
const LINK = /\[([^\]]+)\]\(([^)]+)\)/g
export const plainAnswer = (a) => a.replace(LINK, '$1')
export function RichText({ text }) {
  return text.split(LINK).map((part, i, all) => {
    if (i % 3 === 0) return part
    if (i % 3 === 2) return null
    const to = all[i + 1]
    const cls = 'text-moss underline decoration-moss/40 underline-offset-2 hover:decoration-moss'
    return to === 'wa'
      ? <a key={i} href={wa()} {...ext} className={cls}>{part}</a>
      : <Link key={i} to={to} className={cls}>{part}</Link>
  })
}

export default function Accordion({ items, open: controlled, onToggle }) {
  const [own, setOwn] = useState(-1)
  const open = controlled ?? own
  const toggle = (n) => (onToggle ? onToggle(n) : setOwn(own === n ? -1 : n))
  return (
    <div className="border-t border-ink/15">
      {items.map((f, n) => (
        <div key={f.q} id={f.id} className="scroll-mt-44 border-b border-ink/15">
          <h3 className="!font-ui">
            <button onClick={() => toggle(n)} className="flex w-full items-center justify-between gap-4 py-5 text-left" aria-expanded={open === n}>
              <span>{f.q}</span>
              <ChevronDown width={18} height={18} className={`shrink-0 transition-transform duration-300 ${open === n ? 'rotate-180' : ''}`} />
            </button>
          </h3>
          <Collapse open={open === n}><p className="pb-6 pr-8 font-ui text-[15px] leading-relaxed text-ink/75"><RichText text={f.a} /></p></Collapse>
        </div>
      ))}
    </div>
  )
}
