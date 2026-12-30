import { loadLivePrices } from "@/lib/prices";
import { getAllGuides } from "@/lib/guides";
import { LandingClient } from "@/components/landing/LandingClient";
import { LANDING_FAQS } from "@/components/landing/FaqSection";

export const dynamic = "force-dynamic";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

export default async function HomePage() {
  const prices = await loadLivePrices();
  const guides = getAllGuides();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "DozNot",
        applicationCategory: "HealthApplication",
        operatingSystem: "iOS 17+",
        inLanguage: "tr-TR",
        url: siteUrl,
        description:
          "Türkiye pazarına özel, %100 cihaz içi/iCloud gizlilik odaklı GLP-1 (Ozempic, Wegovy, Mounjaro) takip, TL maliyet ve doktor PDF raporu günlüğü.",
        offers: [
          {
            "@type": "Offer",
            name: "Erken Erişim Yıllık",
            price: "1499",
            priceCurrency: "TRY",
            availability: "https://schema.org/PreOrder",
          },
          {
            "@type": "Offer",
            name: "Aylık Esnek",
            price: "249",
            priceCurrency: "TRY",
            availability: "https://schema.org/PreOrder",
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: LANDING_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingClient
        prices={prices.items}
        pricesUpdatedAt={prices.updatedAt}
        guides={guides}
      />
    </>
  );
}
