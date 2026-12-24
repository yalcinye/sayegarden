import { useSyncExternalStore } from 'react'

// Bitkilerim: müşterinin evindeki bitkiler yalnızca bu tarayıcıda saklanır, üyelik gerekmez.
// Kayıt: { id, slug, name, nick, weeks, since: geldiği gün, last: haznenin son dolduğu gün, snooze: ertelenen gün, fed: son besin günü, photo: ilk gün fotoğrafı (küçültülmüş), sent: fotoğraf bize gönderildi }
const KEY = 'saye-bitkilerim'
const EMPTY = []
const read = () => {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v.filter((x) => x?.id && x.slug && x.since && x.last) : EMPTY } catch { return EMPTY }
}
let list = typeof window === 'undefined' ? EMPTY : read()
const subs = new Set()
const emit = () => subs.forEach((f) => f())
const save = (next) => {
  list = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* yoksay */ }
  emit()
}
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KEY) { list = read(); emit() } })
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }

export const useMyPlants = () => useSyncExternalStore(subscribe, () => list)
export const addPlant = (p) => save([{ id: `${Date.now()}${Math.random().toString(36).slice(2, 6)}`, nick: '', ...p }, ...list])
export const patchPlant = (id, patch) => save(list.map((x) => (x.id === id ? { ...x, ...patch } : x)))
// Fotoğraf kayıt alanına sığmazsa liste eski hâline döner ve false verir.
export const setPlantPhoto = (id, photo) => {
  const old = list
  patchPlant(id, { photo })
  if (read().find((x) => x.id === id)?.photo === photo) return true
  save(old)
  return false
}
export const removePlant = (id) => save(list.filter((x) => x.id !== id))
export const restorePlants = (old) => save(old)

// Günler "2026-12-15" biçiminde, yerel saatle tutulur.
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const toDate = (s) => new Date(`${s}T00:00`)
export const today = () => toDate(iso(new Date()))
export const plusDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const plusMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, d.getDate())
export const daysBetween = (a, b) => Math.round((b - a) / 864e5)

export function waterDue(x, now = today()) {
  const due = x.snooze ? toDate(x.snooze) : plusDays(toDate(x.last), x.weeks * 7)
  const span = Math.max(1, daysBetween(toDate(x.last), due))
  const left = daysBetween(now, due)
  return { due, left, part: Math.min(1, Math.max(0, left / span)) }
}

// Besin planı sitenin kuralıdır: ilk 3 ay yok; sonra yalnızca mart–eylül, iki ayda bir; ilk yıl dörtte bir, sonra yarım doz.
export function nextFeed(x, now = today()) {
  const since = toDate(x.since)
  let d = plusMonths(since, 3)
  if (x.fed && plusMonths(toDate(x.fed), 2) > d) d = plusMonths(toDate(x.fed), 2)
  if (d < now) d = now
  const m = d.getMonth() + 1
  if (m > 9) d = new Date(d.getFullYear() + 1, 2, 1)
  else if (m < 3) d = new Date(d.getFullYear(), 2, 1)
  return { date: d, left: daysBetween(now, d), dose: d < plusMonths(since, 12) ? 'dörtte biri' : 'yarısı' }
}
