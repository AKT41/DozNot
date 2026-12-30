# DozNot

> **"Yemek gürültüsü sussun, sürecin kaydı sende kalsın."**

Türkiye pazarına özel, **%100 cihaz içi / iCloud gizlilik odaklı** GLP-1 (`Ozempic`, `Wegovy`, `Mounjaro`) tedavi, maliyet ve doktor raporu günlüğü.

---

## Neden DozNot?

- **Türkiye gerçeğine tam uyum:** Ozempic, Wegovy ve Mounjaro Türkiye'de SGK tarafından karşılanmıyor (**SGK = 0 TL**). Yabancı uygulamaların ABD terimleri (`Zepbound`, `KwikPen`, `lbs/stones`) ve haftalık yüksek ücretleri yerine yerel TL maliyet ve metrik düzeni sunar.
- **Mounjaro 4 flakon farkı:** Türkiye'de Mounjaro kalem (KwikPen) olarak değil, içinde enjektör bulunmayan **4 tek kullanımlık flakonluk kutu** olarak satılır.
- **Kapsam sınırı:** Klasik diyet listesi veya AI kalori sayacı içermez. Odak: doz/flakon takibi, enjeksiyon bölgesi rotasyonu, TL maliyet analizi, yan etki/su/protein özeti ve tek tıkla doktor randevusu PDF raporu.

## KVKK ve Hukuki Sınırlar

1. **Sağlık verisi sıfır sunucu kuralı:** İlaç dozu, kilo, yan etki gibi özel nitelikli kişisel veriler hiçbir zaman backend sunucularımıza veya üçüncü parti analitik araçlarına gönderilmez.
   - **Faz 1 (Web):** Hesaplayıcı %100 tarayıcı içinde çalışır. Backend yalnızca bekleme listesi (`email` + opsiyonel tercihler) ve anonim tıklama olaylarını tutar.
   - **Faz 2 (iOS):** Tüm sağlık verileri yalnızca cihaz içi `SwiftData` ve kullanıcının kendi `CloudKit Private Database` alanında saklanır.
2. **Tıbbi cihaz sınırı (SaMD):** DozNot bir tıbbi cihaz değildir; tanı, tedavi veya doz önerisi sunmaz. Yalnızca kişisel takip ve hekim görüşmesine hazırlık amaçlıdır.

---

## Monorepo Yapısı

```text
DozNot/
├── web/          # Faz 1: Next.js (App Router) + TypeScript + Tailwind CSS + Smoke Test API
├── supabase/     # SQL migration şeması ve RLS politikaları
└── ios/          # Faz 2: SwiftUI (iOS 17+) + SwiftData + CloudKit Private DB (planlandı)
```

---

## Faz 1 Hızlı Başlangıç (`/web`)

```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```

Varsayılan yerel adresler:
- Ana Sayfa (Smoke Test): `http://localhost:3000`
- Bağımsız Maliyet Hesaplayıcı: `http://localhost:3000/hesaplayici`
- SEO Rehberler: `http://localhost:3000/rehber`
- Gizlilik & KVKK: `http://localhost:3000/gizlilik`
- Kurucu Smoke Test Paneli: `http://localhost:3000/admin`

### Ortam Değişkenleri (`web/.env.local`)

| Değişken | Açıklama |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Kanonik site URL'si (ör. `https://doznot.com` veya `http://localhost:3000`) |
| `SUPABASE_URL` | *(Opsiyonel)* Supabase proje URL'si. Boşsa yerel `web/data/local-store.json` fallback çalışır. |
| `SUPABASE_SERVICE_ROLE_KEY` | *(Opsiyonel, sadece sunucu)* Supabase service role anahtarı. Asla `NEXT_PUBLIC_` öneki vermeyin. |
| `ADMIN_PASSWORD` | `/admin` paneli giriş şifresi. Tanımlı değilse `/admin` erişime kapalıdır. |

---

## Doğrulama

```bash
cd web
npm run test:calc   # Hesaplayıcı matematik testleri
npm run lint        # ESLint kontrolü
npm run build       # Production Next.js derlemesi
```
