// Bitki Doktoru çizimleri: saksıda bir bitki, her belirtide başka türlü hasta.
// "saglikli" sağlıklı hâlidir. heal: hasta ve sağlıklı hâl yavaşça birbirine geçer (telefonda da oynar).
const G = ['#4E6B54', '#7C9A6E', '#3F5C46', '#6B8C62', '#5B7A57']
const LEAF = 'M0 0C-13-12-15-36 0-58C15-36 13-12 0 0Z'
// [gövdede çıkış y, sap ucu x, y, açı, boy]
const FRESH = [[-40, -30, -64, -58, 0.85], [-48, 30, -72, 56, 0.85], [-66, -22, -92, -32, 0.9], [-72, 22, -98, 32, 0.9], [-88, 0, -112, 0, 1]]
const DROOP = [[-40, -32, -44, -138, 0.85], [-48, 33, -50, 136, 0.85], [-66, -28, -66, -126, 0.9], [-72, 29, -72, 124, 0.9], [-88, 10, -92, 84, 0.95]]
const LEGGY = [[-30, -20, -42, -62, 0.5], [-62, 26, -78, 60, 0.5], [-96, -8, -116, -40, 0.5], [-112, 34, -138, 40, 0.55]]

function Leaves({ kind }) {
  const set = kind === 'sarkik' ? DROOP : kind === 'ciliz' ? LEGGY : kind === 'dokuluyor' ? FRESH.slice(2) : kind === 'buyumuyor' ? FRESH.map(([a, x, y, r, s]) => [a * 0.6, x * 0.6, y * 0.62, r, s * 0.6]) : FRESH
  const fill = (i) => {
    if (kind === 'sari') return ['#E0B84C', '#D9A93B', '#C9C05A', '#A9B55E', G[4]][i]
    if (kind === 'ciliz') return ['#A9BF8C', '#B7C99A', '#9DB585', '#B7C99A'][i]
    if (kind === 'sarkik') return ['#7F8F5E', '#8D9A68', '#75875A', '#8D9A68', '#7F8F5E'][i]
    return G[i % 5]
  }
  return set.map(([a, x, y, r, s], i) => (
    <g key={i}>
      <path d={`M0 ${a}Q${x * 0.4} ${kind === 'sarkik' ? y - 12 : (a + y) / 2} ${x} ${y}`} stroke="#4E6B54" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
        <path d={LEAF} fill={fill(i)} />
        <path d="M0-3V-50" stroke="#FBF8F2" strokeOpacity=".45" strokeWidth="1.4" />
        {kind === 'uc' && <path d="M0-58C7-48 10-42 10.5-36C5-40-5-40-10.5-36C-10-42-7-48 0-58Z" fill="#8A5A35" />}
        {kind === 'leke' && <g fill="#7A4B2C"><ellipse cx="-5" cy="-22" rx="3.6" ry="5" /><ellipse cx="5" cy="-36" rx="3" ry="4" /><circle cx="4" cy="-14" r="2.2" /></g>}
      </g>
    </g>
  ))
}

function Plant({ kind }) {
  const lean = kind === 'ciliz' ? 'M0 0C2-40 4-80 14-124' : 'M0 0C1-30-1-60 0-90'
  return (
    <g>
      <path d={lean} stroke="#4E6B54" strokeWidth="3" fill="none" strokeLinecap="round" transform={kind === 'buyumuyor' ? 'scale(1 .62)' : undefined} />
      <Leaves kind={kind} />
      {kind === 'dokuluyor' && [[-36, 47, -100], [36, 50, -70], [46, 40, 100]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(.55)`}><path d={LEAF} fill={['#C9A24A', '#8D9A68', '#B08D57'][i]} /></g>)}
      {kind === 'bocek' && (
        <g>
          <g fill="none" stroke="#8FA0A0" strokeWidth="1"><path d="M0-112L-40-80M0-112L42-86M-40-80L42-86M-22-92L-30-64M22-98L30-72M-20-96Q0-84 21-92M-10-104Q0-98 11-101" /></g>
          <g fill="#A63F2C">{[[-14, -90], [10, -94], [26, -84], [-28, -82]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><ellipse rx="3.4" ry="2.8" /><path d="M-5-3L5 3M-5 3L5-3M-6 0H6" stroke="#A63F2C" strokeWidth=".9" /></g>)}</g>
        </g>
      )}
    </g>
  )
}

export function SickPlant({ kind, heal = false, className = '' }) {
  return (
    <svg viewBox="-80 -190 160 250" className={className} aria-hidden="true">
      <ellipse cx="0" cy="53" rx="46" ry="5" fill="#262B26" opacity=".12" />
      <g className={heal ? 'doctor-sick' : undefined}><Plant kind={kind} /></g>
      {heal && <g className="doctor-well"><Plant kind="saglikli" /></g>}
      <path d="M-32 -4H32L27 52H-27Z" fill="#E3D5BC" />
      <path d="M10 -4H32L27 52H8Z" fill="#D2C2A5" />
      <rect x="-35" y="-10" width="70" height="10" rx="3" fill="#EBDFC9" />
    </svg>
  )
}

// Toprağa batırılan parmak: kuru, nemli, ıslak.
export function SoilArt({ kind, className = '' }) {
  const soil = { kuru: '#B99470', nemli: '#80583B', islak: '#4D3323', emin: '#A98C70' }[kind]
  return (
    <svg viewBox="0 0 160 130" className={className} aria-hidden="true">
      <path d="M14 56H146L134 124H26Z" fill="#E3D5BC" />
      <path d="M20 62H140L130 118H30Z" fill={soil} />
      {kind === 'kuru' && <path d="M40 62L48 78L42 92M112 62L104 76L112 90M128 70L120 84" stroke="#8A6746" strokeWidth="2" fill="none" strokeLinecap="round" />}
      {kind === 'nemli' && <g fill="#5E3E28">{[[42, 76], [56, 98], [108, 74], [122, 92], [98, 106], [38, 100]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.6" />)}</g>}
      {kind === 'islak' && <><path d="M20 62H140L139 68Q129 63 119 68T99 68T80 68T60 68T40 68T21 68Z" fill="#8FC0D0" /><g fill="#8FC0D0">{[[44, 88], [114, 84], [104, 106], [56, 108]].map(([x, y]) => <path key={x} d={`M${x} ${y - 7}q-5 7 0 10q5-3 0-10Z`} />)}</g></>}
      {kind === 'emin' && <text x="116" y="104" textAnchor="middle" fontSize="40" fontFamily="'Cormorant Garamond', Georgia, serif" fill="#FBF8F2">?</text>}
      <path d="M68 2V84Q68 96 78 96T88 84V2Z" fill="#E7BFA0" stroke="#B98F70" strokeWidth="1.6" />
      <path d="M72 84Q72 91 78 91T84 84V77H72Z" fill="#F4DAC6" />
      <path d="M69 40Q78 44 87 40" stroke="#B98F70" strokeWidth="1.4" fill="none" />
      <path d="M62 62H94" stroke={soil} strokeWidth="5" strokeLinecap="round" opacity=".55" />
    </svg>
  )
}
