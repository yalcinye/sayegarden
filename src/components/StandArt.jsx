// Stand seçeneğinin küçük çizimi. stand: ahşap rengi (yoksa saksı yerde durur), pot: saksı rengi.
export default function StandArt({ stand, pot, className = 'mx-auto h-16 w-auto' }) {
  return (
    <svg viewBox="0 0 80 84" className={className} aria-hidden="true">
      <ellipse cx="40" cy="79" rx="27" ry="2.5" fill="#41342D" opacity=".12" />
      <g transform={stand ? undefined : 'translate(0 22)'}>
        <path d="M40 22C31 15 31 6 40 1 49 6 49 15 40 22ZM38 23C27 22 21 16 21 8 31 8 37 14 38 23ZM42 23C53 22 59 16 59 8 49 8 43 14 42 23Z" fill="#456645" />
        <path d="M21 22H59L56 53Q55.7 56 52.5 56H27.5Q24.3 56 24 53Z" fill={pot} stroke="#41342D" strokeOpacity=".15" />
      </g>
      {stand && <path d="M17 38V79M63 38V79M17 59H63" stroke={stand} strokeWidth="5" strokeLinecap="round" fill="none" />}
    </svg>
  )
}
