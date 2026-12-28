import { SALES_OPEN } from '../data/products.js'
import { tl } from '../cart.jsx'
import { wa, ext } from '../lib/whatsapp.js'

// Satışa açılana kadar (data/products.js → SALES_OPEN = false) fiyatların yerine bu yazı,
// "Sepete ekle" düğmelerinin yerine NotifyLink görünür. SALES_OPEN true olunca hepsi eski hâline döner.
export const SOON = 'Çok yakında satışta'
export const priceText = (n, soon = SOON) => (SALES_OPEN ? tl(n) : soon)

// WhatsApp'ı hazır mesajla açar. what: ürünün adı; note: mesajın sonuna eklenecek satır.
export function NotifyLink({ what, note = '', className = 'btn-primary', onClick, children = 'Gelince haber ver' }) {
  return (
    <a href={wa(`Merhaba, ${what} satışa çıkınca bana haber verir misiniz?${note ? `\n${note}` : ''}`)} {...ext} onClick={onClick} aria-label={`Gelince haber ver: ${what} (WhatsApp açılır)`} className={className}>{children}</a>
  )
}
