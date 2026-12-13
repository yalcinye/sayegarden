// Son bakılan bitkiler: bu cihazda, en yeni başta, en fazla 12 ürün.
const KEY = 'saye-recent'
export const recentIds = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : [] } catch { return [] } }
export const rememberView = (id) => { try { localStorage.setItem(KEY, JSON.stringify([id, ...recentIds().filter((x) => x !== id)].slice(0, 12))) } catch { /* yoksay */ } }
