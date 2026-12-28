import { useEffect } from 'react'

// Sayfa iki adresten de açılabildiği için arama motorlarına asıl adresi (sayeplant.com) bildirir.
export default function useCanonical(pathname) {
  useEffect(() => {
    let el = document.querySelector('link[rel="canonical"]')
    if (!el) { el = document.createElement('link'); el.rel = 'canonical'; document.head.appendChild(el) }
    el.href = `https://www.sayeplant.com${pathname}`
  }, [pathname])
}
