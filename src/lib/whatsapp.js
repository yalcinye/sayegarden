const PHONE = '905399892929'
export const wa = (text = 'Merhaba, Saye Plant hakkında bilgi almak istiyorum.') => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`
export const ext = { target: '_blank', rel: 'noopener noreferrer' }
