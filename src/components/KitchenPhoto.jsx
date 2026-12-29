import { kitchenPhoto, potPhoto } from '../data/kitchen.js'

// Bitkinin fotoğrafı. close: yakın çekim.
export default function KitchenPhoto({ id, alt = '', close, className = '' }) {
  return <img src={close ? potPhoto(id) : kitchenPhoto(id)} alt={alt} loading="lazy" width="480" height="480" className={`object-cover ${className}`} />
}
