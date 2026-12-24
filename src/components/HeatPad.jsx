import { useEffect, useRef } from 'react'

// Sepette, yolda hava serin olacaksa: kutuya konan ücretsiz ısıtıcı ped.
export default function HeatPad() {
  const heat = useRef(null)
  useEffect(() => {
    let raf = 0
    const tick = (t) => {
      raf = requestAnimationFrame(tick)
      ;[...(heat.current?.children || [])].forEach((el, i) => {
        const u = (t / 2200 + i / 3) % 1
        el.setAttribute('transform', `translate(0 ${(-7 * u).toFixed(2)})`)
        el.setAttribute('opacity', Math.sin(u * Math.PI).toFixed(2))
      })
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div className="mt-3 flex items-center gap-3 rounded-md bg-[#F6E6D8] p-3">
      <svg viewBox="0 0 64 80" className="h-20 w-16 shrink-0" aria-hidden="true">
        <rect x="8" y="4" width="48" height="72" rx="3" fill="#FDFDFB" stroke="#D9CDBD" />
        <rect x="8" y="10" width="48" height="4" fill="#1F3529" />
        {[-34, 34, 0].map((r) => <path key={r} transform={`translate(28 50) rotate(${r})`} d="M0 0C-7-6-8-18 0-25C8-18 7-6 0 0Z" fill={r ? '#7FA27C' : '#4E7A54'} />)}
        <path d="M18 49h20l-2 20H20z" fill="#C2683F" />
        <rect x="43" y="51" width="9" height="18" rx="2.5" fill="#D98A4E" />
        <g ref={heat} stroke="#C2683F" strokeWidth="1.5" fill="none" strokeLinecap="round">{[44.5, 47.5, 50.5].map((x) => <path key={x} d={`M${x} 48c-2-2 2-4 0-7`} />)}</g>
      </svg>
      <div>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium text-ink">Kutuya ısıtıcı ped koyarız <span className="whitespace-nowrap rounded-full bg-white/80 px-2 py-0.5 text-xs text-[#8F4A2E]">Ücretsiz</span></p>
        <p className="mt-1 text-xs leading-relaxed text-ink/75">Yolda hava 5 °C’nin altına inecek görünüyor. Ped, bitkinize değmeyecek yere yerleştirilir.</p>
      </div>
    </div>
  )
}
