import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { JourneyTracker } from "@/components/analytics/JourneyTracker";
import { Glp1CostCalculator } from "@/components/calculator/Glp1CostCalculator";
import { formatPriceCheckDate, formatTRY, loadLivePrices } from "@/lib/prices";
import { getAllGuides } from "@/lib/guides";

export const dynamic = "force-dynamic";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

export const metadata: Metadata = {
  title: "Türkiye GLP-1 Maliyet Hesaplayıcı (Mounjaro, Ozempic, Wegovy)",
  description:
    "SGK = 0 TL gerçeğiyle Mounjaro 4 flakon, Ozempic ve Wegovy doz başı TL, 1 kg başı ve kaybedilen her %1 kilo başı maliyetinizi tarayıcınızda gizlice hesaplayın.",
  alternates: {
    canonical: "/hesaplayici",
  },
  openGraph: {
    title: "Türkiye GLP-1 Maliyet Hesaplayıcı | DozNot",
    description:
      "Doz başı, 1 kg başı ve kaybedilen %1 kilo başı gerçek TL maliyeti. Sağlık verisi sunucuya gönderilmez.",
    url: `${siteUrl}/hesaplayici`,
    images: [{ url: "/brand/og-banner.png", width: 1200, height: 630, alt: "DozNot Maliyet Hesaplayıcı" }],
  },
};

export default async function CalculatorPage({
  searchParams,
}: {
  searchParams: Promise<{ ilac?: string }>;
}) {
  const params = await searchParams;
  const prices = await loadLivePrices();
  const guides = getAllGuides();
  const initialDrugId = typeof params.ilac === "string" ? params.ilac : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "DozNot Türkiye GLP-1 Maliyet Hesaplayıcı",
        url: `${siteUrl}/hesaplayici`,
        applicationCategory: "FinanceApplication",
        operatingSystem: "All",
        inLanguage: "tr-TR",
        isAccessibleForFree: true,
        description:
          "Ozempic, Wegovy ve Mounjaro Türkiye referans eczane fiyatlarıyla doz başı, kg başı ve %1 kilo başı TL maliyet hesaplayıcı.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Maliyet Hesaplayıcı",
            item: `${siteUrl}/hesaplayici`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <JourneyTracker initialSection="hesaplayici" />
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-[1180px] px-4 sm:px-6 py-10 sm:py-16 space-y-14">
        <div className="space-y-4">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <Link href="/" className="hover:text-ink">
              Ana Sayfa
            </Link>
            <span className="mx-2">/</span>
            <span className="text-ink font-medium">Maliyet Hesaplayıcı</span>
          </nav>

          <div className="max-w-[740px] space-y-3">
            <h1 className="font-display text-[36px] sm:text-[48px] leading-[1.08] tracking-[-0.025em] text-ink">
              Türkiye GLP-1 maliyet hesaplayıcı
            </h1>
            <p className="text-[16.5px] leading-relaxed text-muted">
              Ozempic, Wegovy ve Mounjaro kutu fiyatlarını güncel referanslarla
              veya kendi ödediğiniz eczane tutarıyla karşılaştırın. Hesaplama
              yalnızca tarayıcınızda çalışır; girdiğiniz kilo ve fiyat sunucumuza
              iletilmez.
            </p>
          </div>
        </div>

        <Glp1CostCalculator
          prices={prices.items}
          updatedAt={prices.updatedAt}
          initialDrugId={initialDrugId}
          compactHeader
        />

        {/* Reference Price Comparison Table */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-display text-[28px] leading-tight text-ink">
                Güncel Türkiye referans eczane fiyatları
              </h2>
              <p className="text-[14.5px] text-muted">{prices.sourceNote}</p>
            </div>
            <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-accent-soft text-accent text-[12px] font-semibold whitespace-nowrap shrink-0 tabular-num">
              Son fiyat kontrolü: {formatPriceCheckDate(prices.updatedAt)} — Eczaneden teyit ediniz
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl bg-surface hairline-border">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-surface-tinted hairline-b text-[12.5px] font-semibold text-ink">
                  <th className="px-5 py-3.5">Ürün ve doz</th>
                  <th className="px-5 py-3.5">Kutu yapısı</th>
                  <th className="px-5 py-3.5">SGK katkısı</th>
                  <th className="px-5 py-3.5 text-right">Kutu fiyatı</th>
                  <th className="px-5 py-3.5 text-right">Doz başı (4 doz)</th>
                  <th className="px-5 py-3.5 text-right">12 aylık brüt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10 text-[14px]">
                {prices.items.map((item) => (
                  <tr key={item.id} className="hover:bg-bg/60">
                    <td className="px-5 py-3.5 font-semibold text-ink">
                      {item.label}
                    </td>
                    <td className="px-5 py-3.5 text-muted">{item.formLabel}</td>
                    <td className="px-5 py-3.5 font-mono text-warn font-medium tabular-num">
                      {formatTRY(item.sgkCoverageTry)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold text-ink tabular-num">
                      {formatTRY(item.priceTry)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-ink tabular-num">
                      {formatTRY(item.priceTry / item.dosesPerBox)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-muted tabular-num">
                      {formatTRY(item.priceTry * 12)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Shareable Presets & Guides */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-surface hairline-border p-6 space-y-3">
            <h2 className="font-display text-[24px] text-ink">
              Hızlı ilaç bağlantıları
            </h2>
            <p className="text-[14px] text-muted">
              Paylaşılabilir bağlantılar yalnızca ürün seçimini taşır; kişisel
              kilo bilgisi URL&apos;ye eklenmez.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {prices.items.map((item) => (
                <Link
                  key={item.id}
                  href={`/hesaplayici?ilac=${item.id}`}
                  className="px-3.5 py-2 rounded-full bg-bg hairline-border text-[13px] font-medium text-ink hover:bg-accent hover:text-[#F7F5F0] hover:border-accent transition-colors whitespace-nowrap"
                >
                  {item.shortLabel}
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-surface hairline-border p-6 space-y-3">
            <h2 className="font-display text-[24px] text-ink">İlgili rehberler</h2>
            <ul className="space-y-2.5 text-[14.5px]">
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/rehber/${g.slug}`}
                    className="text-accent font-medium hover:underline"
                  >
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
