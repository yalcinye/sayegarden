import { kitchenPhoto, potPhoto } from '../data/kitchen.js'

// Bitkinin gerçek fotoğrafı. close: saksının içinde görünen yakın çekim. Fotoğrafı henüz yoksa kısa bir not görünür (mini: notsuz).
export default function KitchenPhoto({ id, alt = '', close, mini, className = '' }) {
  const src = close ? potPhoto(id) : kitchenPhoto(id)
  return src
    ? <img src={src} alt={alt} loading="lazy" width="480" height="480" className={`object-cover ${className}`} />
    : <span className={`grid place-items-center overflow-hidden bg-[#6B4562] text-center font-ui text-[9px] leading-tight text-white min-[400px]:text-[10px] sm:text-[11px] ${className}`}>{!mini && <span>Fotoğrafı<br />yakında</span>}</span>
}
