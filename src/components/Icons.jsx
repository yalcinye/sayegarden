const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }
export const Bag = (p) => (<svg {...base} {...p}><path d="M6 8h12l-1 12H7L6 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>)
export const Menu = (p) => (<svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>)
export const Close = (p) => (<svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>)
export const Leaf = (p) => (<svg {...base} {...p}><path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z" /><path d="M5 19l8-8" /></svg>)
export const Drop = (p) => (<svg {...base} {...p}><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" /></svg>)
export const Sun = (p) => (<svg {...base} {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>)
export const Truck = (p) => (<svg {...base} {...p}><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="1.6" /><circle cx="17" cy="18" r="1.6" /></svg>)
export const Shield = (p) => (<svg {...base} {...p}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" /><path d="M9 12l2 2 4-4" /></svg>)
export const Star = ({ filled = true, ...p }) => (<svg {...base} width={14} height={14} fill={filled ? 'currentColor' : 'none'} {...p}><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z" /></svg>)
export const Plus = (p) => (<svg {...base} width={16} height={16} {...p}><path d="M12 5v14M5 12h14" /></svg>)
export const Minus = (p) => (<svg {...base} width={16} height={16} {...p}><path d="M5 12h14" /></svg>)
export const Arrow = (p) => (<svg {...base} width={16} height={16} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>)
export const Search = (p) => (<svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>)
export const User = (p) => (<svg {...base} {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></svg>)
export const ChevronLeft = (p) => (<svg {...base} {...p}><path d="M15 5l-7 7 7 7" /></svg>)
export const ChevronRight = (p) => (<svg {...base} {...p}><path d="M9 5l7 7-7 7" /></svg>)
export const Return = (p) => (<svg {...base} {...p}><path d="M9 14L4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 0 10h-4" /></svg>)
export const ChevronDown = (p) => (<svg {...base} {...p}><path d="M6 9l6 6 6-6" /></svg>)
export const Chat = (p) => (<svg {...base} {...p}><path d="M4 5h16v11H9l-5 4V5z" /><path d="M8 10h8M8 13h5" /></svg>)
export const Ruler = (p) => (<svg {...base} {...p}><path d="M3 9h18v6H3z" /><path d="M7 9v3M11 9v2M15 9v3M19 9v2" /></svg>)
export const Box = (p) => (<svg {...base} {...p}><path d="M3 8l9-4 9 4v8l-9 4-9-4V8z" /><path d="M3 8l9 4 9-4M12 12v8" /></svg>)
export const Check = (p) => (<svg {...base} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>)

export const Thermo = (p) => (<svg {...base} {...p}><path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z" /><path d="M12 9v8" /></svg>)
export const Paw = (p) => (<svg {...base} {...p}><path d="M12 12c-3 0-5.5 3-5.5 5.2 0 1.6 1.2 2.3 2.5 2.3 1.2 0 2-.5 3-.5s1.8.5 3 .5c1.3 0 2.5-.7 2.5-2.3C17.5 15 15 12 12 12z" /><ellipse cx="5" cy="11.5" rx="1.5" ry="2" /><ellipse cx="9.3" cy="6.8" rx="1.6" ry="2.2" /><ellipse cx="14.7" cy="6.8" rx="1.6" ry="2.2" /><ellipse cx="19" cy="11.5" rx="1.5" ry="2" /></svg>)
export const PawMark = (p) => (<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" {...p}><path d="M12 11.6c-3.2 0-6 3.2-6 5.7 0 1.8 1.3 2.7 2.8 2.7 1.3 0 2-.6 3.2-.6s1.9.6 3.2.6c1.5 0 2.8-.9 2.8-2.7 0-2.5-2.8-5.7-6-5.7z" /><ellipse cx="4.6" cy="11.4" rx="2" ry="2.6" transform="rotate(-18 4.6 11.4)" /><ellipse cx="9.1" cy="6.4" rx="2.1" ry="2.9" /><ellipse cx="14.9" cy="6.4" rx="2.1" ry="2.9" /><ellipse cx="19.4" cy="11.4" rx="2" ry="2.6" transform="rotate(18 19.4 11.4)" /></svg>)
export const Help = (p) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 16.5v.01" /></svg>)

export const Instagram = (p) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="16.9" cy="7.1" r=".6" fill="currentColor" />
  </svg>
)
