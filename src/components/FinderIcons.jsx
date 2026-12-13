// Bitki Bulucu ve filtrelerde kullanılan çizgi simgeler (56×56).
export const ink = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }
export const ICONS = {
  a: <g {...ink}><rect x="8" y="8" width="26" height="32" rx="2" /><path d="M21 8v32M8 24h26" /><circle cx="46" cy="14" r="6" /><path d="M46 3v3M46 22v3M35 14h3M54 14h3M38 6l2 2M52 20l2 2M54 6l-2 2" /><path d="M20 46l8-6 8 6" opacity=".5" /></g>,
  b: <g {...ink}><rect x="6" y="8" width="20" height="26" rx="2" /><path d="M16 8v26M6 21h20" /><path d="M26 14l14 10M26 30l14 4" opacity=".45" /><path d="M44 44c-2-8 0-14 4-18 4 4 6 10 4 18z" /><path d="M42 44h12l-1 7H43z" /></g>,
  c: <g {...ink}><path d="M6 50V10l20 8v32" opacity=".45" /><path d="M26 50h26" /><path d="M38 44c-2-7 0-12 4-16 4 4 6 9 4 16z" /><path d="M36 44h12l-1 6H37z" /><circle cx="14" cy="26" r="1.2" fill="currentColor" opacity=".5" /></g>,
  d: <g {...ink}><path d="M16 6h12l4 12H12z" /><path d="M22 18v26M14 46h16" /><path d="M12 22l-4 8M32 22l4 8M22 22v8" opacity=".45" /><path d="M42 46c-2-7 0-12 4-16 4 4 6 9 4 16z" /><path d="M40 46h12l-1 6H41z" /></g>,
  az: <g {...ink}><circle cx="28" cy="28" r="18" /><path d="M28 16v12l8 5" /><path d="M10 10l36 36" opacity=".45" /></g>,
  orta: <g {...ink}><rect x="10" y="12" width="36" height="34" rx="3" /><path d="M10 22h36M20 8v8M36 8v8" /><path d="M28 30c-3 4-4 6-4 8a4 4 0 008 0c0-2-1-4-4-8z" /></g>,
  cok: <g {...ink}><path d="M12 32h22l-3 14H15z" /><path d="M34 34l12-6" /><path d="M12 32c0-6 5-10 11-10s11 4 11 10" /><path d="M48 32v3M44 38v3M50 40v3" /><path d="M23 22c-1-6 2-11 7-13" opacity=".5" /></g>,
  evet: <g {...ink}><path d="M28 30c-6 0-11 6-11 10 0 3 2 5 5 5 2 0 4-1 6-1s4 1 6 1c3 0 5-2 5-5 0-4-5-10-11-10z" /><ellipse cx="14" cy="27" rx="3" ry="4" /><ellipse cx="22" cy="18" rx="3" ry="4.5" /><ellipse cx="34" cy="18" rx="3" ry="4.5" /><ellipse cx="42" cy="27" rx="3" ry="4" /></g>,
  hayir: <g {...ink}><path d="M8 28l20-16 20 16" /><path d="M14 24v22h28V24" /><path d="M24 46V34h8v12" /></g>,
  Orta: <g {...ink}><path d="M20 36h16l-2 12H22z" /><path d="M28 36c-1-8-6-12-10-13M28 36c0-9 3-14 8-16M28 36V20" /></g>,
  Büyük: <g {...ink}><path d="M18 40h20l-2 10H20z" /><path d="M28 40V6M28 14c-6-2-10 0-12 4M28 20c6-3 10-1 12 3M28 28c-6-2-9 0-11 3M28 10c5-3 8-2 10 1" /></g>,
  farketmez: <g {...ink}><path d="M8 42h12l-1 8H9z" /><path d="M14 42c0-6 1-10 4-12M14 42c-1-5-3-8-6-9" /><path d="M32 38h16l-2 12H34z" /><path d="M40 38V14M40 22c-5-2-8 0-9 3M40 28c5-2 8 0 9 3" /></g>,
}
