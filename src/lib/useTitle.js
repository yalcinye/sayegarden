import { useEffect } from 'react'

// Tarayıcı sekmesinde görünen başlık.
export default function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Saye Plant` : 'Saye Plant | Kendi kendini sulayan saksılarda salon bitkileri'
  }, [title])
}
