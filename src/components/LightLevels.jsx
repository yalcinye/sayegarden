import { Sun } from './Icons.jsx'
import { lightLevels } from '../lib/plants.js'

// Bitkinin uyum sağladığı ışık seviyelerini gösteren üçlü kutu.
export default function LightLevels({ light }) {
  const levels = lightLevels(light)
  if (!levels.some(Boolean)) return null
  return (
    <div className="mt-4 grid grid-cols-3 gap-2 text-center font-ui text-xs" role="group" aria-label="Uygun ışık seviyeleri">
      {['Az ışık', 'Orta ışık', 'Parlak ışık'].map((t, i) => (
        <div key={t} className={`rounded-md border px-2 py-3 ${levels[i] ? 'border-moss bg-mint text-moss-dark' : 'border-ink/10 text-ink/40'}`}>
          <Sun width={14 + i * 4} height={14 + i * 4} className="mx-auto mb-1.5" />{t}{levels[i] && <span className="sr-only"> (uygun)</span>}
        </div>
      ))}
    </div>
  )
}
