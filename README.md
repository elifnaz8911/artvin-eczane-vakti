# EczaneVakti — Artvin Eczane Saatleri ve Ürün Stok Rehberi

Artvin ili ve ilçelerindeki (**Merkez, Hopa, Arhavi, Borçka, Şavşat, Kemalpaşa**) eczanelerin açık/kapalı/nöbetçi durumlarını ve ürün stok bilgilerini anlık olarak görüntüleyen web uygulaması.

## Özellikler

- **Canlı Açık / Kapalı / Nöbetçi Durumu:** Seçili gün ve saate göre eczanelerin mesai durumunu, kapanmaya kalan süreyi ve ertesi sabah `08:30`'a kadar süren nöbetçi devirlerini hesaplar.
- **Zaman Simülatörü:** Hafta içi, kapanışa yakın veya Pazar gece nöbeti saatlerini tek tıkla test etme imkânı.
- **İki Yönlü Arama:**
  - **Eczaneler & Çalışma Saatleri:** İlçe, mahalle, eczane veya ürün adına göre filtreleme ve etkileşimli Artvin bölge haritası.
  - **Ürün Stok Sorgula:** Kategori ve reçeteli/reçetesiz durumuna göre ürün arama ve eczane bazlı stok karşılaştırması.
- **Eczacı Paneli:** Tarayıcı üzerinde (`localStorage`) nöbet durumu ve stok adetlerini canlı güncelleme.

## Çalıştırma

Herhangi bir kurulum gerektirmez:
- `index.html` dosyasını doğrudan tarayıcıda açabilirsiniz, veya
- Windows üzerinde yerleşik sunucu için:
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\server.ps1 -Port 8080
  ```
  ardından tarayıcıda `http://localhost:8080/` adresine gidin.
