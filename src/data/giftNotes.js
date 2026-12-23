// Hediye sihirbazının hazır notları (en çok 200 karakter; sepetteki hediye notu alanına gider).
export const OCCASIONS = [
  ['dogumgunu', 'Doğum günü'], ['anneler', 'Anneler Günü'], ['yilbasi', 'Yılbaşı'], ['yeniev', 'Yeni ev'],
  ['yeniis', 'Yeni iş'], ['tesekkur', 'Teşekkür'], ['gecmisolsun', 'Geçmiş olsun'], ['icimden', 'İçimden geldi'],
]
export const NOTES = {
  dogumgunu: ['İyi ki doğdun! Yeni yaşın bu bitki gibi güzelleşerek büyüsün.', 'Nice yaşlara! Her yeni yaprağında aklına ben geleyim.', 'Mum üflemek bir gün sürer, bu hediye yıllarca seninle. İyi ki varsın.'],
  anneler: ['Canım annem, bana baktığın gibi ona da bakacağını biliyorum. Anneler Günün kutlu olsun.', 'Gölgende büyüdüm. Şimdi evine küçük bir gölge de benden. Anneler Günün kutlu olsun.', 'Çiçekler solar, sevgim solmaz. Anneler Günün kutlu olsun.'],
  // Anneler Günü notu annesine değil de eşine, arkadaşına ya da iş arkadaşına gidiyorsa bunlar kullanılır.
  anneler_diger: ['Anneler Günün kutlu olsun. Sevgiyle büyüttüğün her şey gibi bu bitki de yanında güzelleşsin.', 'Emeğin, sabrın ve sevgin için küçük bir yeşil teşekkür. Anneler Günün kutlu olsun.', 'Bu özel günde evine biraz yeşil, gönlüne bolca huzur. Anneler Günün kutlu olsun.'],
  yilbasi: ['Yeni yılın yemyeşil, huzurlu ve bereketli geçsin.', 'Yeni yılda her şey gönlünce büyüsün. Mutlu yıllar!', 'Bu yıl sana bolca ışık ve taze yapraklar diliyorum. Mutlu yıllar!'],
  yeniev: ['Yeni evin hayırlı olsun. İlk ev arkadaşın benden.', 'Yeni evinde huzurla, sağlıkla otur. Köşelerin hep yeşil kalsın.', 'Bir evi yuva yapan küçük şeylerdir. Güle güle oturun.'],
  yeniis: ['Yeni işin hayırlı olsun. Birlikte büyüyün!', 'Masana biraz yeşil, yoluna bolca başarı. Tebrikler!', 'Yeni başlangıcın bereketli olsun. Seninle gurur duyuyorum.'],
  tesekkur: ['Emeğin ve güzel kalbin için teşekkür ederim.', 'Söylemek istediğim çok şey var ama hepsi tek kelimede: teşekkürler.', 'İyilik de bitki gibidir, bakıldıkça büyür. Her şey için teşekkürler.'],
  gecmisolsun: ['Geçmiş olsun. Bir an önce taze yapraklar gibi canlanman dileğiyle.', 'Yanında olamadığım günlerde sana biraz yeşil eşlik etsin. Geçmiş olsun.', 'Kendine iyi bak, o da sana iyi gelsin. Geçmiş olsun.'],
  icimden: ['Özel bir gün değil, aklıma geldin. İyi ki varsın.', 'Evine biraz gölge, biraz da benden bir hatıra.', 'Sebepsiz hediyeler en güzelidir. Keyfini çıkar.'],
}
// Kime ve hangi gün seçimine göre not listesi.
export const notesFor = (kime, gun) => (gun === 'anneler' && kime !== 'anne' ? NOTES.anneler_diger : NOTES[gun])
export const GIFT_NOTE_KEY = 'saye-hediye-notu'
export const readGiftNote = () => { try { return localStorage.getItem(GIFT_NOTE_KEY) || '' } catch { return '' } }
export const saveGiftNote = (v) => { try { v ? localStorage.setItem(GIFT_NOTE_KEY, v) : localStorage.removeItem(GIFT_NOTE_KEY) } catch { /* yoksay */ } }
