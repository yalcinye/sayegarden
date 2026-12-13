import { createContext, useCallback, useContext, useEffect, useState } from 'react'

// Favoriler: ziyaretçinin beğendiği bitkiler bu cihazda saklanır (ürün kimliğiyle).
const KEY = 'saye-favs'
const FavContext = createContext(null)
const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : [] } catch { return [] } }

export function FavProvider({ children }) {
  const [ids, setIds] = useState(read)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(ids)) } catch { /* yoksay */ } }, [ids])
  // Başka sekmede değişirse burada da güncellensin
  useEffect(() => {
    const on = (e) => e.key === KEY && setIds(read())
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [])
  const toggle = useCallback((id) => setIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [id, ...l])), [])
  const has = useCallback((id) => ids.includes(id), [ids])
  return <FavContext.Provider value={{ ids, toggle, has }}>{children}</FavContext.Provider>
}

export const useFavs = () => useContext(FavContext)
