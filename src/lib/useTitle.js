import { useEffect } from 'react'

// Tarayıcı sekmesinde görünen başlık.
export default function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Saye Plant` : 'Saye Plant | Kendi kendini sulayan saksılarda salon bitkileri'
  }, [title])
}

// Arama motorları ve paylaşımlar için sayfa açıklaması; sayfadan çıkınca eskisine döner.
export function useDescription(text) {
  useEffect(() => {
    if (!text) return
    const tags = [...document.querySelectorAll('meta[name="description"], meta[property="og:description"]')]
    const old = tags.map((t) => t.content)
    tags.forEach((t) => { t.content = text })
    return () => tags.forEach((t, i) => { t.content = old[i] })
  }, [text])
}
