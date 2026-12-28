import { Clover } from './Logo.jsx'
import { giftDesigns, SALES_OPEN } from '../data/products.js'
import { tl } from '../cart.jsx'

// Hediye kartının görseli. Küçük boyda yalnızca yonca görünür.
export default function GiftCardArt({ design, value, to, small = false }) {
  const d = giftDesigns.find((x) => x.id === design) ?? giftDesigns[0]
  return (
    <span className={`relative block aspect-[8/5] w-full overflow-hidden rounded-md ${small ? '' : 'shadow-xl'}`} style={{ background: d.bg, color: d.fg }}>
      {small ? (
        <Clover className="absolute inset-0 m-auto h-3/4" />
      ) : (
        <>
          <Clover detailed className="absolute -right-[4%] top-[8%] h-[115%]" />
          <span className="absolute inset-y-0 left-0 flex w-3/5 flex-col justify-between p-[9%] font-serif leading-none">
            <span className="text-xl font-bold tracking-[0.06em] sm:text-2xl">SAYE PLANT</span>
            <span>
              <span className="block text-4xl lining-nums lg:text-5xl">{SALES_OPEN ? tl(value) : 'Hediye kartı'}</span>
              <span className="mt-2 block truncate pb-1 text-xl italic">{to.trim() ? `${to.trim()} için` : SALES_OPEN ? 'Hediye kartı' : 'Bitkisini o seçsin'}</span>
            </span>
          </span>
        </>
      )}
    </span>
  )
}
