import { useSyncExternalStore } from 'react'

// Çerez tercihi: '' (henüz seçilmedi), 'kabul' ya da 'gerekli'. Bu cihazda saklanır.
// Gerekli olmayan her kayıt (son bakılan bitkiler; ileride ziyaretçi istatistiği) yalnızca izinVar() doğruysa yapılır.
const KEY = 'saye-cerez'
const read = () => { try { return localStorage.getItem(KEY) || '' } catch { return '' } }
let choice = typeof window === 'undefined' ? '' : read()
let open = !choice
const subs = new Set()
const tell = () => subs.forEach((f) => f())
const sub = (f) => { subs.add(f); return () => subs.delete(f) }

export const izinVar = () => choice === 'kabul'
export const openCookies = () => { open = true; tell() }
export function setCookies(v) {
  choice = v
  open = false
  try {
    localStorage.setItem(KEY, v)
    if (v !== 'kabul') localStorage.removeItem('saye-recent')
  } catch { /* yoksay */ }
  tell()
}
export const useCookiesOpen = () => useSyncExternalStore(sub, () => open)
