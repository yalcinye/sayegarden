import { useEffect, useRef, useState } from 'react'

// Bölüm ekrana girince yumuşakça belirir. Hareket azaltma tercihi açıksa doğrudan görünür.
export default function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(
    () => !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  useEffect(() => {
    if (shown) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setShown(true) }, { rootMargin: '0px 0px -8% 0px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [shown])
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`transition duration-700 ease-out ${shown ? '' : 'translate-y-6 opacity-0'} ${className}`}>
      {children}
    </div>
  )
}
