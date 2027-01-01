// Oyunun bütün verisi: harita noktaları, araçlar, duraklar, yolcular, olaylar, hedefler.
window.G = {};
// Izgara: kuzey-güney caddeler X, doğu-batı sokaklar Z (güneyden kuzeye). Ada sırası j: 0 Karataş, eksi güney, artı kuzey; adanın ortası x = 64i+32, z = 88-64j
G.X = [0, 64, 128, 192, 256, 320, 384, 448, 512];
G.GK = 15;                                                // Karataş'ın güneyindeki ada sırası sayısı
G.Z = Array.from({ length: 33 }, (_, k) => 1080 - k * 64);
// Her sırada kaç ada var (güneyden kuzeye). Çizilen haritadaki gibi: Alsancak geniş, Karataş dar, Göztepe ile Güzelyalı arası en dar, stadın orası yine geniş
G.N = [3, 4, 5, 5, 3, 2, 2, 2, 2, 3, 3, 3, 2, 2, 3, 4, 6, 8, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 5];
// Liman: kuzeydeki sıralarda yalnız bu adalar kara, araları su. Sıra: güneydeki sokağın G.Z sırası
G.LIMAN = { 27: [0, 2, 3, 4, 5, 6], 28: [0, 3, 4, 5, 6], 29: [0, 3, 4, 5], 30: [3, 4, 5], 31: [3, 4] }; G.LZ = -648; // limanın başladığı sokak
const kac = G.kac = s => G.N[s] || 0;                      // s: sıranın güneydeki sokağının G.Z sırası
const satir = z => Math.floor((G.Z[0] - z) / 64);
const var_ = G.varMi = (i, s) => i >= 0 && i < kac(s) && (!G.LIMAN[s] || G.LIMAN[s].includes(i)); // i. sütun, s. sırada kara (ada) var mı
G.dugumVar = (i, j) => i >= 0 && j >= 0 && j < G.Z.length && (var_(i, j) || var_(i - 1, j) || var_(i, j - 1) || var_(i - 1, j - 1));
// (i,j) kavşağından di ya da dj yönüne sokak var mı
G.kenarVar = (i, j, di, dj) => { if (di) { const a = Math.min(i, i + di); return var_(a, j - 1) || var_(a, j); } const s = dj > 0 ? j : j - 1; return i >= 0 && (var_(i - 1, s) || var_(i, s)); };
// o sırada istenen sütuna en yakın ada
G.yakinAda = (i, s) => { for (let k = 0; k < 9; k++) for (const q of [i - k, i + k]) if (var_(q, s)) return q; return 0; };
G.yoldaMi = (x, z, w = 7.1) => { const i = Math.round(x / 64), j = Math.round((G.Z[0] - z) / 64), dx = x - i * 64, dz = z - (G.Z[0] - j * 64); if (Math.abs(dx) < w) { if (Math.abs(dz) < w ? G.dugumVar(i, j) : G.kenarVar(i, j, 0, dz < 0 ? 1 : -1)) return true; } return Math.abs(dz) < w && G.kenarVar(i, j, dx > 0 ? 1 : -1, 0); };
G.adaVar = (x, z) => { const i = Math.floor(x / 64); return var_(i, satir(z)); };
// şehrin dışı: son caddenin kaldırımından sonrası evler ve yamaç
G.disiMi = (x, z) => { if (G.adaVar(x, z) || x < 0 && z < G.Z[0] + 11 && z > G.LZ) return false; for (const [a, b] of [[0, 0], [-11.5, 0], [11.5, 0], [0, 11.5], [0, -11.5], [-11.5, 11.5], [-11.5, -11.5], [11.5, 11.5], [11.5, -11.5]]) if ((a || b) && (G.adaVar(x + a, z + b) || x + a < 0 && !b && z > G.LZ)) return false; return !G.yoldaMi(x, z); };
G.DIP = { halka: 2048, b: 512 };                          // zemin haritası: oyuncunun çevresinde dolaşan 512 birimlik kare
G.SEHIR = 2;                                              // kayıttaki şehir düzeni
// Beta 5.0 ve öncesinde kaydedilen yer yeni düzende nereye düşer
G.eskiYer = (x, z) => { const j = Math.floor((120 - z) / 64), k = { [-7]: 512, [-6]: 512, [-5]: 448, [-4]: 384, [-3]: 320, [-2]: 256, [-1]: 192, 5: -256, 6: -256, 7: -256 }[j] || 0; return [x, z + k]; };
// gerçek yükseklik (metre), sıra sıra: kıyıdan içeriye her 64 birimde bir. Açık arazi verisinden (Terrain Tiles)
G.YUK = [[5,5,6,10,14,19,25,31,40,55,83,175,256],[5,5,6,10,14,19,25,31,40,55,83,175,256],[5,5,6,10,14,19,25,31,40,55,83,175,256],[4,5,6,12,17,24,27,34,41,62,116,213,272],[1,7,9,16,34,44,70,46,64,76,120,201,256],[5,9,14,24,38,65,86,131,157,178,134,172,247],[3,12,23,36,28,29,36,71,112,133,180,195,215],[4,30,45,65,81,61,72,134,134,124,112,98,98],[10,50,94,99,93,128,161,167,152,141,134,138,121],[10,52,91,109,124,126,161,141,130,114,103,94,85],[13,42,78,106,120,106,161,169,156,158,157,151,143],[7,48,73,90,131,153,160,139,138,126,129,142,130],[12,48,79,87,115,127,139,133,131,122,97,95,90],[20,72,80,88,115,150,152,172,163,150,145,132,117],[12,78,97,92,92,94,101,96,72,55,51,56,57],[7,32,89,112,134,142,134,72,42,61,75,101,97],[8,57,64,95,128,150,98,44,88,96,119,145,148],[3,12,36,83,124,159,98,44,90,95,115,141,146],[4,11,29,81,122,149,116,85,40,58,70,94,89],[7,10,12,40,87,158,161,100,36,52,128,160,146],[9,12,14,18,19,36,43,24,17,26,73,85,102],[11,14,13,10,11,12,16,16,16,23,66,65,78],[8,9,9,9,10,13,19,16,17,24,66,92,113],[5,12,11,10,13,12,11,15,16,23,70,67,86],[6,11,10,10,14,11,12,18,13,15,53,43,67],[2,12,11,11,7,6,6,6,9,11,15,28,72],[4,10,11,9,8,7,8,12,12,12,39,42,66],[6,10,12,11,12,14,12,17,32,51,73,54,32],[5,8,10,12,12,15,12,15,24,40,56,39,35],[5,8,10,12,12,15,12,15,24,40,56,39,35]];

G.yerler = [
  { id: 'saat', ad: 'Saat Kulesi', x: 4, z: 24 }, { id: 'konakisk', ad: 'Konak İskelesi', x: -4, z: 38 },
  { id: 'kemer', ad: 'Kemeraltı', x: 68, z: 24 }, { id: 'asansor', ad: 'Asansör', x: 132, z: 88 },
  { id: 'basmane', ad: 'Basmane Garı', x: 132, z: -40 }, { id: 'pasaport', ad: 'Pasaport İskelesi', x: -4, z: -46 },
  { id: 'cumhur', ad: 'Cumhuriyet Meydanı', x: 4, z: -104 }, { id: 'kultur', ad: 'Kültürpark', x: 68, z: -104 },
  { id: 'luna', ad: 'Lunapark', x: 124, z: -168 }, { id: 'kibris', ad: 'Kıbrıs Şehitleri', x: 60, z: -488 },
  { id: 'alsisk', ad: 'Alsancak İskelesi', x: -4, z: -488 }, { id: 'gar', ad: 'Alsancak Garı', x: 132, z: -488 },
  { id: 'stad', ad: 'Stadyum', x: 68, z: -552 }, { id: 'otogar', ad: 'Otogar', x: 132, z: -552 },
  { id: 'liman', ad: 'Liman Kapısı', x: 160, z: -652 }, { id: 'hastane', ad: 'Hastane', x: 188, z: -104 },
  { id: 'yurt', ad: 'Öğrenci Yurdu', x: 188, z: 88 }, { id: 'lise', ad: 'Lise', x: 96, z: 60 },
  { id: 'kucukyali', ad: 'Küçükyalı', x: 60, z: 344 }, { id: 'goztepe', ad: 'Göztepe İskelesi', x: -4, z: 600 },
  { id: 'susuz', ad: 'Susuz Dede Parkı', x: 132, z: 632 }, { id: 'guzelpark', ad: 'Güzelyalı Parkı', x: 4, z: 728 },
  { id: 'sahilstad', ad: 'Güzelyalı Stadı', x: 68, z: 856 }, { id: 'uckuyular', ad: 'Üçkuyular Meydanı', x: 32, z: 956 },
  { id: 'uckisk', ad: 'Üçkuyular İskelesi', x: -4, z: 984 }, { id: 'pazar', ad: 'Üçkuyular Pazarı', x: 132, z: 984 },
  { id: 'cankaya', ad: 'Çankaya', x: 260, z: -40 }, { id: 'gundogdu', ad: 'Gündoğdu Meydanı', x: 4, z: -360 },
  { id: 'talatpasa', ad: 'Talatpaşa Bulvarı', x: 160, z: -324 }, { id: 'kahraman', ad: 'Kahramanlar', x: 324, z: -168 },
  { id: 'fuar', ad: 'Fuar Kapısı', x: 224, z: -260 }, { id: 'halkapinar', ad: 'Halkapınar', x: 380, z: -424 },
  { id: 'karantina', ad: 'Karantina', x: 4, z: 216 }, { id: 'kopru', ad: 'Köprü', x: 96, z: 252 },
  { id: 'mithatpasa', ad: 'Mithatpaşa Caddesi', x: 68, z: 472 }, { id: 'poligon', ad: 'Poligon', x: 224, z: 892 },
  { id: 'fahrettin', ad: 'Fahrettin Altay', x: 260, z: 920 },
  { id: 'agora', ad: 'Agora Ören Yeri', x: 288, z: -4 }, { id: 'ikicesme', ad: 'İkiçeşmelik', x: 324, z: 24 },
  { id: 'kapilar', ad: 'Kapılar', x: 452, z: -40 }, { id: 'umurbey', ad: 'Umurbey', x: 444, z: -552 },
  { id: 'yolculim', ad: 'Yolcu Limanı', x: 32, z: -836 }, { id: 'konteyner', ad: 'Konteyner Sahası', x: 352, z: -780 },
  { id: 'rihtim', ad: 'Liman Rıhtımı', x: 224, z: -964 }
];
G.istasyonlar = [
  { ad: 'Karataş Benzinlik', x: 36, z: 60, cx: 32, cz: 74, yz: 56 }, { ad: 'Alsancak Benzinlik', x: 160, z: -140, cx: 160, cz: -152, yz: -136 },
  { ad: 'Güzelyalı Benzinlik', x: 100, z: 700, cx: 96, cz: 714, yz: 696 }, { ad: 'Göztepe Benzinlik', x: 100, z: 380, cx: 96, cz: 394, yz: 376 },
  { ad: 'Kahramanlar Benzinlik', x: 292, z: -388, cx: 288, cz: -374, yz: -392 }];

// hiz: en yüksek hız, yak: yakıt tüketimi, kat: şoförün getirdiği gelir çarpanı
G.araclar = {
  emektar: { ad: 'Emektar', tur: 'taksi', tip: 'eski', hiz: 17, yak: 1.15, kat: .9, fiyat: 0, not: 'Dedenin ilk arabası. Yavaş ama sadık.' },
  meltem: { ad: 'Meltem', tur: 'taksi', tip: 'sedan', hiz: 21, yak: 1, kat: 1, fiyat: 1500, not: 'Şehrin en yaygın sedan taksisi.' },
  lodos: { ad: 'Lodos', tur: 'taksi', tip: 'hesapli', hiz: 20, yak: .75, kat: 1.12, fiyat: 2600, not: 'Az yakar, çok gezer.' },
  poyraz: { ad: 'Poyraz', tur: 'taksi', tip: 'genis', hiz: 24, yak: 1.05, kat: 1.35, fiyat: 5200, not: 'Geniş ve hızlı sedan.' },
  imbat: { ad: 'İmbat E', tur: 'taksi', tip: 'suv', hiz: 26, yak: .4, kat: 1.7, fiyat: 11000, not: 'Elektrikli, sessiz, havalı.' },
  kumru: { ad: 'Kumru 14', tur: 'dolmus', tip: 'eskiminibus', hiz: 17, yak: 1.3, kat: 1, fiyat: 4500, not: 'Mahallenin eski tip minibüsü.' },
  turna: { ad: 'Turna 17', tur: 'dolmus', tip: 'minibus', hiz: 19, yak: 1.2, kat: 1.45, fiyat: 8500, not: 'Yüksek tavanlı, uzun minibüs.' },
  pelikan: { ad: 'Pelikan', tur: 'kargo', tip: 'panelvan', hiz: 20, yak: 1.2, kat: 1, fiyat: 7500, not: 'Kasası geniş kargo aracı.' },
  safir: { ad: 'Safir', tur: 'vip', tip: 'vip', hiz: 27, yak: 1.1, kat: 1, fiyat: 13000, not: 'Siyah, uzun, fiyakalı.' },
  flamingo: { ad: 'Flamingo 46', tur: 'otobus', tip: 'otobus', hiz: 18, yak: 1.7, kat: 1, fiyat: 26000, not: 'Yolcu otobüsü, 46 koltuk.' }
};

// x,z: kulübenin yeri, yon: baktığı taraf (0 güney, 1 doğu, 2 kuzey, 3 batı)
// galeri ve otoshop: cx, cz adanın ortası; dükkân adanın güneyinde, x, z kapının önündeki kaldırım kenarı (js/galeri.js)
G.dukkanlar = [
  { id: 'galeri', ad: 'Tozkapan Oto Galeri', kisa: 'Galeri', cx: 288, cz: -232, x: 288, z: -206, renk: '#3fa9f5', not: 'Kahramanlar\'da. Arabaları yakından gör, pazarlık et, satın al.' },
  { id: 'oto', ad: 'Cilalı Garaj', kisa: 'Otoshop', cx: 224, cz: -40, x: 224, z: -14, renk: '#ff7a1f', not: 'Çankaya ile Basmane arasında. Boya, jant, neon, spoyler, plaka ve motor.' }];
G.duraklar = [
  { id: 'konak', ad: 'Konak', x: 9.2, z: 6, yon: 3, fiyat: 2500, kat: 1 },
  { id: 'karatas', ad: 'Karataş', x: 73.2, z: 104, yon: 3, fiyat: 4500, kat: 1.1 },
  { id: 'kemeralti', ad: 'Kemeraltı', x: 54.8, z: 44, yon: 1, fiyat: 8000, kat: 1.25 },
  { id: 'basmane', ad: 'Basmane', x: 137.2, z: -58, yon: 3, fiyat: 13000, kat: 1.4 },
  { id: 'cumhuriyet', ad: 'Cumhuriyet', x: 9.2, z: -122, yon: 3, fiyat: 20000, kat: 1.6 },
  { id: 'kulturpark', ad: 'Kültürpark', x: 118.8, z: -88, yon: 1, fiyat: 30000, kat: 1.8 },
  { id: 'gar', ad: 'Alsancak Gar', x: 137.2, z: -506, yon: 3, fiyat: 45000, kat: 2.1 },
  { id: 'kibris', ad: 'Kıbrıs Şehitleri', x: 54.8, z: -472, yon: 1, fiyat: 65000, kat: 2.5 }
];

G.isler = {
  dolmus: { ad: 'Dolmuş hattı', fiyat: 9000, birim: 'dolmuş', gelir: 260, maas: 290, max: 6, sart: 1,
    not: 'Hat ruhsatını al, dolmuşları sırayla yola çıkar.', sur: 'Durak durak gez, yolcu indir bindir.' },
  kargo: { ad: 'Kargo ve nakliye', fiyat: 16000, birim: 'kargo aracı', gelir: 400, maas: 330, max: 6, sart: 2,
    not: 'Paketler, ev eşyası, biraz da koltuk takımı.', sur: 'Üç paketi süre bitmeden dağıt.' },
  vip: { ad: 'Özel şoförlük', fiyat: 26000, birim: 'VIP araç', gelir: 640, maas: 520, max: 5, sart: 2,
    not: 'Düğün, havaalanı, iş insanı. Sarsmadan götür.', sur: 'Yumuşak sür, çarpma, bol para al.' },
  otobus: { ad: 'Otobüs firması', fiyat: 50000, birim: 'otobüs', gelir: 0, maas: 1300, max: 6, sart: 3,
    not: 'Şehirler arası sefer koy, otobüsü yola gönder.', sur: 'Yolcuları topla, otogardan uğurla.' }
};
G.seferler = [
  { ad: 'Çeşme', dk: 1.5, para: 1700 }, { ad: 'Kuşadası', dk: 3, para: 3400 }, { ad: 'Bodrum', dk: 6, para: 6400 },
  { ad: 'Ankara', dk: 12, para: 12000 }, { ad: 'İstanbul', dk: 20, para: 19500 }
];

G.isimler = ['Hasan', 'Nurten', 'Cemal', 'Şükran', 'Rıza', 'Sevgi', 'Tahsin', 'Gülay', 'Orhan', 'Melek', 'Kadir', 'Perihan', 'Sinan', 'Hatice', 'Bülent', 'Aysel', 'Ferit', 'Nermin', 'Volkan', 'Songül', 'İlyas', 'Zehra', 'Temel', 'Dilek'];
G.huylar = {
  hizli: { ad: 'Hızlı', kat: 1.2, maas: 60, not: 'Çok iş yapar, ara sıra tampon sürtünür.' },
  tatli: { ad: 'Tatlı dilli', kat: 1.15, maas: 40, not: 'Yolcular bahşişi eksik etmez.' },
  tutumlu: { ad: 'Tutumlu', kat: 1.08, maas: 0, not: 'Yakıtı damla damla kullanır.' },
  uykucu: { ad: 'Uykucu', kat: .88, maas: -80, not: 'Maaşı az, uykusu çok.' },
  caykolik: { ad: 'Çay tiryakisi', kat: 1.05, maas: 0, not: 'Çaydan iki kat keyif alır.' },
  dakik: { ad: 'Dakik', kat: 1.12, maas: 20, not: 'Saat Kulesi onu görünce ayarlanır.' }
};

G.rakipler = [
  { id: 'biyik', ad: 'Bıyıklı Kardeşler', guc: 9000, buyu: 1.06, renk: '#d9574a', laf: 'Bizde tarife bıyığa göre!' },
  { id: 'sipsak', ad: 'Şipşak Ulaşım', guc: 32000, buyu: 1.05, renk: '#3f8fc0', laf: 'Bindin mi indin bile.' },
  { id: 'fiyaka', ad: 'Fiyakalı Turizm', guc: 120000, buyu: 1.04, renk: '#7a5cb0', laf: 'Patronu kuzenin Eymen. Dedenin bütün mirasını o aldı.' }
];

// Telefonla gelen olaylar. kos: çıkma şartı, sec: [yazı, sonuç(S)->mesaj]
G.olaylar = [
  { kos: s => G.soforler().length > 0, yaz: s => `${G.rastSofor().ad}: "Patron, kızımın doğum günü. Erken çıksam?"`, sec: [['İzin ver', s => { G.moral(18); return 'Bütün ekip duydu, keyifler yerinde.'; }], ['İş bitsin', s => { G.para(250, 'taksi'); G.moral(-8); return 'Kasaya ₺250 girdi ama yüzler asık.'; }]] },
  { kos: s => G.soforler().length > 1, yaz: s => `${G.rastSofor().ad}: "Patron, lastik patladı!"`, sec: [['Yeni lastik al, ₺300', s => { G.para(-300, 'gider'); G.moral(6); return 'Araba yola döndü.'; }], ['Stepneyle idare et', s => { if (Math.random() < .5) { G.para(-650, 'gider'); return 'Stepne de patladı. Çekici ₺650 aldı.'; } return 'Stepne iş gördü.'; }]] },
  { kos: s => s.rides > 3, yaz: s => 'Mahallenin düğünü var, konvoya taksi lazım.', sec: [['Gidelim, korna bizden', s => { G.para(600 + 60 * G.soforler().length, 'taksi'); G.yildiz(5); return 'Konvoy şehri inletti, kasa doldu.'; }], ['Bugün olmaz', s => 'Gelin biraz üzüldü.']] },
  { kos: s => G.benimDurak().length > 0, yaz: s => `${s.kedi.ad} ortadan kayboldu! Balıkçıda görmüşler.`, sec: [['Hamsiyle geri getir, ₺80', s => { G.para(-80, 'gider'); s.kedi.sevgi += 12; return 'Döndü. Biraz da kilo almış.'; }], ['Acıkınca gelir', s => { s.kedi.sevgi = Math.max(0, s.kedi.sevgi - 4); return 'Akşam sallana sallana geldi.'; }]] },
  { kos: s => s.gun > 1, yaz: s => 'Belediye denetimde. Araçlar temiz mi diye soruyorlar.', sec: [['Hepsini yıkat, ₺400', s => { G.para(-400, 'gider'); G.yildiz(5); G.yildiz(5); return 'Pırıl pırıl. Yıldızın arttı.'; }], ['Şansımıza', s => { if (Math.random() < .45) { G.para(-900, 'gider'); return 'Koltukta çiğdem kabuğu buldular. Ceza ₺900.'; } return 'Kapıdan bakıp geçtiler.'; }]] },
  { kos: s => G.soforler().length > 2, yaz: s => `Rakip firma ${G.rastSofor().ad} için yüksek maaş teklif etmiş.`, sec: [['Prim ver, ₺700', s => { G.para(-700, 'gider'); G.moral(14); return '"Ben buradan gitmem patron" dedi.'; }], ['Gönlü bilir', s => { G.moral(-12); return 'Kaldı ama kırıldı.'; }]] },
  { kos: s => s.gun > 1, yaz: s => 'Radyodan aradılar, seni yayına alacaklar.', sec: [['Reklam yap, ₺500', s => { G.para(-500, 'gider'); s.reklam = 300; return 'Beş dakika boyunca gelir artacak.'; }], ['Şarkı iste', s => { G.moral(8); return 'Bütün duraklarda aynı şarkı çaldı.'; }]] },
  { kos: s => s.rides > 5, yaz: s => 'Arka koltukta cüzdan bulundu, içi dolu.', sec: [['Sahibini bul', s => { G.yildiz(5); G.yildiz(5); G.para(350, 'taksi'); return 'Sahibi sarıldı, ₺350 ödül verdi.'; }], ['Karakola bırak', s => { G.yildiz(5); return 'Doğru iş yaptın.'; }]] },
  { kos: s => G.benimDurak().length > 1, yaz: s => 'Duraklar arası tavla turnuvası yapalım diyorlar.', sec: [['Kupayı al, ₺200', s => { G.para(-200, 'gider'); G.moral(20); return 'Şeş beş attılar, moral tavan.'; }], ['Tavla yok, iş var', s => { G.moral(-6); return 'Zarları çekmeceye kaldırdılar.'; }]] },
  { kos: s => s.durak.konak?.kim === 'ben' && s.bolum < 2, yaz: s => 'Kuzenin Eymen: "O eski durağı kapat, gel yanımda şoför ol."', sec: [['Dedemin durağı kapanmaz', s => { G.moral(8); return 'Dayın duydu, çayları o ısmarladı.'; }], ['Yoldayım, sonra ararım', s => 'Telefonu kapattın. Eymen biraz bozuldu.']] }
];

G.sus = {
  serit: { ad: 'Yan şerit', sec: [['yok', 'Sade', 0], ['dama', 'Dama', 200], ['duz', 'Kırmızı şerit', 250], ['nazar', 'Nazar boncuklu', 500], ['alev', 'Alevli', 900]] },
  jant: { ad: 'Jant', sec: [['gri', 'Gri', 0], ['beyaz', 'Beyaz', 250], ['kirmizi', 'Kırmızı', 500], ['altin', 'Altın', 1500]] },
  tepe: { ad: 'Tavan süsü', sec: [['yok', 'Yok', 0], ['gevrek', 'Gevrek', 400], ['mar', 'Martı', 700], ['boncuk', 'Nazar boncuğu', 1000], ['tac', 'Taç', 4000]] },
  yazi: { ad: 'Arka yazı', sec: [['', 'Yok', 0], ['HATALIYSAM ARA', 'Hatalıysam ara', 150], ['RAHMETLİ DE HIZLIYDI', 'Rahmetli de hızlıydı', 300], ['ÇOK ÇALIŞ SENİN DE OLUR', 'Çok çalış senin de olur', 300], ['GEVREK DENİR', 'Gevrek denir', 350]] },
  korna: { ad: 'Korna', sec: [['dut', 'Klasik', 0], ['bib', 'Bip bip', 200], ['vapur', 'Vapur', 600], ['ordek', 'Ördek', 900], ['melodi', 'Düğün melodisi', 1500]] }
};
G.kediSus = [['yok', 'Yok', 0], ['tasma', 'Kırmızı tasma', 150], ['kasket', 'Şoför kasketi', 600], ['boncuk', 'Nazar boncuğu', 400], ['tac', 'Taç', 2500]];

G.hedefler = [
  ['İlk yolcunu taşı', s => s.rides, 1, 50], ['5 yolcu taşı', s => s.rides, 5, 125],
  ['Dedenin durağını yeniden aç', s => G.benimDurak().length, 1, 200], ['Durağa taksi al, şoför tut', s => G.soforler().length, 1, 150],
  ['Kediyi 3 kere besle', s => s.kedi.mama, 3, 100], ['Arabanı süsle', s => s.susSay, 1, 100],
  ['3 şoförün olsun', s => G.soforler().length, 3, 300], ['Dolmuş hattını aç', s => s.is.dolmus.var ? 1 : 0, 1, 600],
  ['İkinci durağını al', s => G.benimDurak().length, 2, 500], ['Bıyıklı Kardeşler\'i geç', s => G.deger() > s.rakip.biyik ? 1 : 0, 1, 1000],
  ['Kargo işine gir', s => s.is.kargo.var ? 1 : 0, 1, 1250], ['25 yolcu taşı', s => s.rides, 25, 1000],
  ['Özel şoförlüğe başla', s => s.is.vip.var ? 1 : 0, 1, 2000], ['Şipşak Ulaşım\'ı geç', s => G.deger() > s.rakip.sipsak ? 1 : 0, 1, 3000],
  ['Otobüs firmasını kur', s => s.is.otobus.var ? 1 : 0, 1, 4000], ['İlk seferi tamamla', s => s.seferSay, 1, 2500],
  ['5 durağın olsun', s => G.benimDurak().length, 5, 5000], ['15 sefer tamamla', s => s.seferSay, 15, 10000],
  ['Bütün durakları al', s => G.benimDurak().length, 9, 20000], ['Kuzenin Eymen\'i geç, bir numara ol', s => G.deger() > s.rakip.fiyaka ? 1 : 0, 1, 25000],
  ['10 farklı müşteriyle tanış', s => Object.keys(s.musteri).length, 10, 600], ['Bir müşterini sadık yap, 5 kez taşı', s => Math.max(0, ...Object.values(s.musteri).map(m => m.n)), 5, 800], ['Bütün müşterilerle tanış', s => Object.keys(s.musteri).length, 25, 4000],
  ['Galeriden bir araba al', s => s.garaj.length - 1, 1, 400], ['Otoshopta arabanı boya', s => Object.values(s.tas).filter(t => t.boyandi).length, 1, 200], ['Bir arabanı sonuna kadar güçlendir', s => Math.max(0, ...Object.values(s.guc).map(g => (g.motor | 0) + (g.turbo | 0) + (g.fren | 0))), 9, 2500]
];

G.kadinlar = ['Nurten', 'Şükran', 'Sevgi', 'Gülay', 'Melek', 'Perihan', 'Hatice', 'Aysel', 'Nermin', 'Songül', 'Zehra', 'Dilek'];
G.sofYuz = s => { if (s.yuz === undefined) { const L = G.kadinlar.includes(s.ad) ? [7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 5, 6]; let t = 0; for (const c of s.ad) t += c.charCodeAt(0); s.yuz = L[t % L.length]; } return s.yuz; };

// ---- haritalar. Aynı anda yalnız biri yüklenir: hangisinin yükleneceğini kayıt söyler, geçiş metroyla olur (js/pinar.js)
G.KAYIT = 'taksi-oyunu-1'; G.harita = 'izmir'; try { if (JSON.parse(localStorage.getItem(G.KAYIT))?.harita === 'pinar') G.harita = 'pinar'; } catch (e) { }
G.pinar = G.harita === 'pinar';
G.metrolar = { izmir: { ad: 'Konak Metro', x: 60, z: 16.5, var: [60.6, 16.5, 0], kapi: [52.8, 21.6] }, pinar: { ad: 'Pınarbaşı Metro', x: -73.7, z: 78, var: [-73.7, 78, -2.873], kapi: [-52.5, 86.5], agiz: [-52.5, 81.5] } };
G.metro = G.metrolar[G.harita]; G.metroUcret = 30;
G.duraklar.push({ id: 'pinarbasi', ad: 'Pınarbaşı', x: -64.1, z: 93.4, yon: 3.171, fiyat: 9000, kat: 1.3, harita: 'pinar' });
// öbür haritadaki durak kazanmaya devam eder, yalnız burada görünmez
for (const d of G.duraklar) if ((d.harita || 'izmir') !== G.harita) { d.uzak = 1; d.x = d.z = 1e5; }
G.dolmusDuragi = { ad: 'Fabrika Durağı', x: -82.9, z: 69.2, fiyat: 7500, gelir: 90 };
if (G.pinar) {
  G.N = [3, 3, 3]; G.LIMAN = {}; G.LZ = -1e9; G.darMi = () => false; G.X = [0, 64, 128, 192]; G.dugumVar = () => false; G.yoldaMi = (x, z) => G.yolAg.ne(x, z) === 1; // yollar ızgara değil: js/pinar.js
  G.GK = 0; G.Z = [120, 56, -8, -72]; G.DIP = { x0: -487, w: 1000, nx: 2560, z0: -294, b: 628, y: 1608 }; G.GUNEY = 330;
  G.istasyonlar = [{ ad: 'Pınar Petrol', tb: 'PINAR PETROL', x: -255, z: -82.4, cx: -255, cz: -94.6, yz: -79 }, { ad: 'Kavşak Petrol', tb: 'KAVŞAK PETROL', x: -186, z: -81, cx: -186, cz: -93.2, yz: -77.6 }];
  G.yerler = [ // gerçek yerler; şirket ve okul adları uydurma
    { id: 'bozyel', ad: 'Bozyel Araç Fabrikası', x: -262, z: -65.9 }, { id: 'jant', ad: 'Fırdöndü Jant Fabrikası', x: 208.6, z: -72 },
    { id: 'okul', ad: 'Çınargölge Koleji', x: 212.25, z: -32 }, { id: 'metro', ad: 'Pınarbaşı Metro', x: -73.7, z: 78 },
    { id: 'evler', ad: 'Ümit Mahallesi', x: 26.3, z: -219.4 }, { id: 'carsi', ad: 'Züccaciyeciler Çarşısı', x: 93.5, z: 147.5 },
    { id: 'banka', ad: 'Pınarbaşı Bankaları', x: -46, z: -56.4 }, { id: 'depo', ad: 'Kuzey Depoları', x: -260.3, z: -226.6 },
    { id: 'kargo', ad: 'Kargo Aktarma Merkezi', x: 140, z: -92 }, { id: 'dogu', ad: 'Doğu Sanayi', x: 449.2, z: -90 }
  ];
}
// yükleme ekranı metro yolculuğunu söyler
G.varis = ''; try { G.varis = localStorage.getItem('taksi-gec') || ''; localStorage.removeItem('taksi-gec'); } catch (e) { }
if (G.varis === 'metro') { const p = document.querySelector('#giris p'); if (p) p.textContent = G.pinar ? 'Metro Pınarbaşı\'na gidiyor' : 'Metro Konak\'a gidiyor'; }
