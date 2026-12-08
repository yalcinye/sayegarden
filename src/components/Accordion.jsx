import { useState } from 'react'
import { ChevronDown } from './Icons.jsx'

// Yumuşak açılıp kapanan içerik alanı.
export function Collapse({ open, children }) {
  return (
    <div className={`grid transition-all duration-300 ease-out motion-reduce:transition-none ${open ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'}`}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}

export default function Accordion({ items }) {
  const [open, setOpen] = useState(-1)
  return (
    <div className="border-t border-ink/15">
      {items.map((f, n) => (
        <div key={f.q} className="border-b border-ink/15">
          <h3 className="!font-ui">
            <button onClick={() => setOpen(open === n ? -1 : n)} className="flex w-full items-center justify-between gap-4 py-5 text-left" aria-expanded={open === n}>
              <span>{f.q}</span>
              <ChevronDown width={18} height={18} className={`shrink-0 transition-transform duration-300 ${open === n ? 'rotate-180' : ''}`} />
            </button>
          </h3>
          <Collapse open={open === n}><p className="pb-6 pr-8 font-ui text-[15px] leading-relaxed text-ink/75">{f.a}</p></Collapse>
        </div>
      ))}
    </div>
  )
}
