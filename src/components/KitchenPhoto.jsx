import { kitchenPhoto } from '../data/kitchen.js'
import { KitchenPlantArt } from './KitchenArt.jsx'

// Bitkinin fotoğrafı; fotoğrafı henüz yoksa çizimi.
export default function KitchenPhoto({ id, alt = '', className = '' }) {
  const src = kitchenPhoto(id)
  return src
    ? <img src={src} alt={alt} loading="lazy" width="640" height="640" className={`object-cover ${className}`} />
    : <span role={alt ? 'img' : undefined} aria-label={alt || undefined} className={`flex items-center justify-center overflow-hidden bg-[#EFE6E4] ${className}`}><KitchenPlantArt id={id} className="h-[88%] w-auto max-w-full" /></span>
}
