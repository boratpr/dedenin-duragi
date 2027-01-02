# Dedenin Durağı

İzmir Konak, Alsancak ve Pınarbaşı'nda geçen, telefonda yatay oynanan 3D taksi ve taşımacılık oyunu. Tarayıcıda çalışır, kurulum istemez. Şu an beta (7.2).

## Oynamak

https://boratpr.github.io/dedenin-duragi/ adresini telefonda açın ve telefonu yan çevirin.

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

Oyunun kendi kodu MIT lisanslıdır, metni `LICENSE` dosyasındadır.

MIT yalnız bu oyun için yazılan kodu ve yapılan içeriği kapsar. Başkalarına ait olanlar kendi lisanslarıyla kalır, tam liste `lisans.txt` içindedir:

- `js/pinarveri.js`: © OpenStreetMap katkıcıları ve Overture Maps Foundation verisinden türetildi, Open Database License 1.0
- Modeller ve dokular: CC0 ve MIT
- Yazı tipleri: SIL Open Font License 1.1
- `uc/` (three.js): MIT, © three.js authors
