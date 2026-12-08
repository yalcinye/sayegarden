// Kendi kendini sulayan saksının çizimi. fill: hazneye su doldurma; değilse kökün suyu çekmesi.
const Blade = ({ r, s = 1, c }) => <path d="M0 0C-34-40-30-100 0-132 30-100 34-40 0 0Z" transform={`translate(200 222) rotate(${r}) scale(${s})`} fill={c} />

export default function PotArt({ fill = false }) {
  return (
    <svg viewBox="0 0 400 440" className="h-full w-full" role="img" aria-label={fill ? 'Saksının su haznesine su doldurulması' : 'Bitkinin hazneden ihtiyacı kadar su çekmesi'} preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="440" fill="#DFE9D8" />
      <rect y="372" width="400" height="68" fill="#CBD9C2" />
      <ellipse cx="200" cy="384" rx="112" ry="10" fill="#41342D" opacity=".12" />
      <Blade r={-62} s={0.85} c="#5E7D5E" /><Blade r={58} s={0.8} c="#5E7D5E" />
      <Blade r={-28} s={1.05} c="#456645" /><Blade r={30} c="#456645" /><Blade r={0} s={1.2} c="#375437" />
      <path d="M98 222H302L284 366Q282 382 266 382H134Q118 382 116 366Z" fill="#FFFCF9" />
      {fill ? (
        <>
          <ellipse cx="200" cy="222" rx="102" ry="13" fill="#6B4E3D" />
          <ellipse cx="280" cy="222" rx="18" ry="6" fill="#8FBBD0" />
          <path d="M304 96Q282 130 281 218" stroke="#8FBBD0" strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M300 88 324 60 388 92 366 152 322 124Z" fill="#fff" stroke="#8FBBD0" strokeWidth="4" strokeLinejoin="round" />
          <path d="M312 98 382 110 366 148 324 122Z" fill="#8FBBD0" opacity=".65" />
        </>
      ) : (
        <>
          <path d="M111 290H289L279 362Q277 373 265 373H135Q123 373 121 362Z" fill="#8FBBD0" />
          <path d="M126 222H274L260 336H140Z" fill="#6B4E3D" />
          <path d="M200 226V322M200 250Q176 268 168 306M200 256Q226 274 232 310M200 280Q188 296 186 326M200 284Q214 300 216 326" stroke="#E9DCC7" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M172 364V346M165 353l7-7 7 7M200 364V346M193 353l7-7 7 7M228 364V346M221 353l7-7 7 7" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  )
}
