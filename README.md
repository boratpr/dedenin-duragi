# Dedenin Durağı

İzmir Konak, Alsancak ve Pınarbaşı'nda geçen, telefonda yatay oynanan 3D taksi ve taşımacılık oyunu. Tarayıcıda çalışır, kurulum istemez. Şu an beta (5.9).

## Oynamak

GitHub Pages açıkken oyun, deponun Pages adresinde doğrudan açılır. Telefonu yan çevirin.

Bilgisayarda denemek için bu klasörde küçük bir sunucu açın, `index.html` dosyasına çift tıklamak yetmez:

```
python -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresine gidin.

## Kayıt

Oyun kaydı oynayan kişinin kendi tarayıcısında durur. Tarayıcı verisi silinirse kayıt da silinir, başka cihaza geçmez.

## Klasörler

- `index.html`: oyunun sayfası
- `js/`: oyunun kodu
- `uc/`: three.js
- `v/`: modeller, dokular, resimler, yazı tipleri
- `lisans.txt`: kullanılan açık kaynaklar ve lisansları

## Lisans

Başkalarına ait modeller, dokular, yazı tipleri ve three.js kendi lisanslarıyla kullanılır, tam liste `lisans.txt` içindedir. `js/pinarveri.js` © OpenStreetMap katkıcıları ve Overture Maps Foundation verisinden türetilmiştir, Open Database License 1.0 ile paylaşılır.

Oyunun kendi kodu için henüz bir açık kaynak lisansı seçilmedi.
