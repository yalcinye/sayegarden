// "Odanızda canlı görün": hangi telefonda hangi yol açılır?
//  iphone  : Apple'ın kendi kamerası (Quick Look). Safari, Chrome, Edge ve Firefox'ta çalışır; site izni istemez.
//  android : Google'ın kendi 3B görüntüleyicisi (Scene Viewer). Site izni istemez; model /3b/... adresinden gelir.
//  safari / chrome : Google, Instagram gibi uygulamaların içindeki tarayıcı kamerayı açamaz; sayfa asıl tarayıcıda açtırılır.
// Her yolda ölçek kilitlidir: bitki gerçek boyundadır, büyütülüp küçültülemez.
const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent
export const IOS = /iPad|iPhone|iPod/.test(ua) || (typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const ANDROID = /android/i.test(ua)
const APP = /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|BytedanceWebview|Snapchat|Pinterest|Twitter|LinkedInApp/i

export function arWay() {
  if (IOS) {
    if (/GSA\//.test(ua) || APP.test(ua) || !/Safari\//.test(ua)) return 'safari'
    if (/CriOS\/|EdgiOS\/|FxiOS\/|DuckDuckGo\//.test(ua)) return 'iphone'
    return document.createElement('a').relList?.supports?.('ar') ? 'iphone' : 'none'
  }
  if (ANDROID) return APP.test(ua) || /firefox|; wv\)/i.test(ua) ? 'chrome' : 'android'
  return 'none'
}

// Sayfayı aynı seçimle telefonun asıl tarayıcısında açan bağlantı
export const inBrowser = (url, way) => (way === 'safari' ? url.replace(/^https:/, 'x-safari-https:') : `intent://${url.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`)

export const modelUrl = (product, { pot, stand, stone }) => `${window.location.origin}/3b/${product.slug}.${product.bamboo ? 0 : pot}.${stand || 0}.${stone || 0}.glb`

// Görüntüleyici açılamazsa tarayıcı bu işaretle sayfada kalır.
export const AR_FAIL = '#3b-acilamadi'
export function openSceneViewer(url, title) {
  const back = new URL(window.location.href)
  back.hash = AR_FAIL
  const q = new URLSearchParams({ mode: 'ar_preferred', resizable: 'false', disable_occlusion: 'true', title })
  const a = document.createElement('a')
  a.href = `intent://arvr.google.com/scene-viewer/1.2?${q}&file=${encodeURIComponent(url)}#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(back)};end;`
  a.click()
}

// iPhone: dosya önceden hazırdır, dokununca beklemeden açılır.
export function openQuickLook(blobUrl) {
  const a = document.createElement('a')
  a.rel = 'ar'
  a.href = `${blobUrl}#allowsContentScaling=0`
  a.download = 'saye-plant.usdz'
  a.style.display = 'none'
  a.appendChild(document.createElement('img'))
  document.body.appendChild(a)
  a.click()
  setTimeout(() => a.remove(), 1000)
}
