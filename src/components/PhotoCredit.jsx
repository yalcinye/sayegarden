// Lisansı gereği fotoğrafçının adı gösterilmek zorunda olan görseller için.
export default function PhotoCredit({ credit }) {
  if (!credit) return null
  return (
    <p className="mt-3 font-ui text-xs text-ink/50">
      Fotoğraf: <a href={credit.source} target="_blank" rel="noreferrer" className="underline">{credit.author}</a>, <a href={credit.licenseUrl} target="_blank" rel="noreferrer" className="underline">{credit.license}</a> (kırpıldı)
    </p>
  )
}
