import type { Metadata } from "next";
import Link from "next/link";
import {
  DozSamdNotice,
  DozVaultLock,
  DozZeroServer,
} from "@/components/icons/DozNotIcons";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { JourneyTracker } from "@/components/analytics/JourneyTracker";
import { SAMD_DISCLAIMER_TEXT } from "@/components/layout/LegalDisclaimerBar";

export const metadata: Metadata = {
  title: "Gizlilik ve Sıfır Sunucu Sağlık Verisi Taahhüdü",
  description:
    "DozNot KVKK ve sıfır sunucu gizlilik yaklaşımı. Kilo, doz ve yan etki verilerinizin neden hiçbir zaman sunucularımıza gönderilmediğini inceleyin.",
  alternates: {
    canonical: "/gizlilik",
  },
};

export default function PrivacyPage() {
  return (
    <>
      <JourneyTracker initialSection="gizlilik" />
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-[820px] px-4 sm:px-6 py-12 sm:py-16 space-y-10">
        <header className="space-y-3 pb-6 hairline-b">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <Link href="/" className="hover:text-ink">
              Ana Sayfa
            </Link>
            <span className="mx-2">/</span>
            <span className="text-ink font-medium">Gizlilik ve KVKK</span>
          </nav>
          <h1 className="font-display text-[36px] sm:text-[46px] leading-[1.08] tracking-[-0.02em] text-ink">
            Sağlık verisi sıfır sunucu kuralı
          </h1>
          <p className="text-[16.5px] leading-relaxed text-muted">
            Kilo, ilaç dozu ve yan etki kayıtları KVKK kapsamında özel nitelikli
            kişisel veridir. DozNot bu verileri toplamamak üzerine kurulmuştur.
          </p>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-surface hairline-border p-6 space-y-2.5">
            <DozZeroServer className="h-6 w-6 text-accent" strokeWidth={1.7} />
            <h2 className="font-display text-[22px] text-ink">
              Web Sitesi ve Hesaplayıcı
            </h2>
            <p className="text-[14.5px] leading-relaxed text-muted">
              Maliyet hesaplayıcıdaki kilo, özel fiyat ve doz seçimleri tamamen
              tarayıcınızda işlenir. Sunucularımıza yalnızca erken erişim
              listesine kendi isteğinizle yazdığınız e-posta (ve varsa tek
              dokunuşlu opsiyonel tercih) ile anonim ziyaret istatistikleri
              iletilir.
            </p>
          </div>
          <div className="rounded-2xl bg-surface hairline-border p-6 space-y-2.5">
            <DozVaultLock className="h-6 w-6 text-accent" strokeWidth={1.7} />
            <h2 className="font-display text-[22px] text-ink">
              iOS (iPhone) Uygulaması
            </h2>
            <p className="text-[14.5px] leading-relaxed text-muted">
              iOS (iPhone) uygulaması yakında kapalı betada. Zorunlu hesap veya
              şifre olmadan kullanılır; tüm sağlık kayıtlarınız yalnızca
              telefonunuzda ve kendi iCloud alanınızda tutulur. İsterseniz
              yalnızca fiyat ve yenilik duyuruları için isteğe bağlı e-posta
              bırakabilirsiniz — bu adres sağlık verisiyle hiç ilişkilendirilmez.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-[26px] text-ink">
            Web sitemizde hangi alanlar tutulur?
          </h2>
          <div className="overflow-x-auto rounded-2xl bg-surface hairline-border">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-tinted hairline-b text-[12.5px] font-semibold text-ink">
                  <th className="px-5 py-3">Tablo</th>
                  <th className="px-5 py-3">Tutulan veriler</th>
                  <th className="px-5 py-3">Sağlık verisi?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10 text-[14px]">
                <tr>
                  <td className="px-5 py-3 font-medium text-ink">
                    Erken Erişim Kayıtları
                  </td>
                  <td className="px-5 py-3 text-muted">
                    E-posta (zorunlu), platform ve ürün ilgisi (opsiyonel),
                    seçilen plan ve kaynak bilgisi
                  </td>
                  <td className="px-5 py-3 font-semibold text-accent">Hayır</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-medium text-ink">
                    Anonim Kullanım İstatistikleri
                  </td>
                  <td className="px-5 py-3 text-muted">
                    Kimliksiz sayfa ziyareti, bölüm görüntüleme, sekme/buton
                    etkileşimi ve genel kullanım yoğunluğu (kişisel veri veya
                    sağlık bilgisi içermez)
                  </td>
                  <td className="px-5 py-3 font-semibold text-accent">Hayır</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl bg-warn-soft border border-warn/25 p-6 flex items-start gap-3">
          <DozSamdNotice
            className="h-5 w-5 text-warn shrink-0 mt-0.5"
            strokeWidth={1.75}
          />
          <div className="space-y-1">
            <h2 className="text-[15px] font-semibold text-ink">
              Tıbbi cihaz sınırı (SaMD)
            </h2>
            <p className="text-[14.5px] leading-relaxed text-ink/90">
              {SAMD_DISCLAIMER_TEXT}
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
