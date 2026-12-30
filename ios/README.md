# DozNot iOS (Faz 2 — Planlandı)

Bu klasör, 48 saatlik Faz 1 Web Smoke Test doğrulaması tamamlandıktan sonra başlatılacak **native iOS uygulaması** için ayrılmıştır.

## Hedef Teknoloji Yığını

- **UI:** SwiftUI (iOS 17+)
- **Kalıcılık & Gizlilik:** `SwiftData` + kullanıcının kendi `CloudKit Private Database` alanı (geliştirici sunucusuna sıfır sağlık verisi)
- **Rapor Çıktısı:** Native `PDFKit` ile 1 sayfalık hekim randevusu özeti (doz takvimi, kilo trendi, su/protein özeti, yan etki notları + SaMD yasal uyarısı)
- **Abonelik / Paywall:** `StoreKit 2` / `RevenueCat` Türkçe kurucu yıllık (`₺1.499/yıl`) ve aylık (`₺249/ay`) planlar
- **Temel Ekranlar:**
  1. **Mounjaro 4 Flakon / Kalem Takibi:** Kutu bazlı 1/4–4/4 takip, steril hazırlık hatırlatması
  2. **Enjeksiyon Bölgesi Rotasyonu:** Karın/uyluk/üst kol sol-sağ dönüşüm kaydı
  3. **TL Maliyet & %1 Kilo Analizi:** Güncel Türkiye eczane fiyatlarıyla özel maliyet defteri
  4. **Doktor PDF Raporu:** Tek tıkla paylaşılabilir 1 sayfalık özet

> **SaMD ve KVKK Hatırlatması:** Uygulama hiçbir şekilde tanı, tedavi veya doz önerisi sunmaz. Tüm özel nitelikli kişisel veriler cihaz içi ve kullanıcının kendi iCloud hesabında tutulur.
