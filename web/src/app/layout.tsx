import type { Metadata, Viewport } from "next";
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LegalDisclaimerBar } from "@/components/layout/LegalDisclaimerBar";

const displayFont = Newsreader({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const bodyFont = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const monoFont = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

export const viewport: Viewport = {
  themeColor: "#1B5E4B",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "DozNot | Türkiye'ye Özel Gizlilik Odaklı GLP-1 Takip Günlüğü",
    template: "%s | DozNot",
  },
  description:
    "Ozempic, Wegovy ve Mounjaro sürecini Türkiye flakon/eczane gerçeğine ve TL maliyetine göre takip et. %100 cihaz içi/iCloud gizlilik, 4 flakon düzeni ve 1 sayfalık doktor PDF raporu.",
  keywords: [
    "DozNot",
    "GLP-1 takip uygulaması",
    "Mounjaro 4 flakon",
    "Ozempic Türkiye fiyat",
    "Wegovy Türkiye fiyat",
    "GLP-1 maliyet hesaplayıcı",
    "enjeksiyon bölgesi rotasyonu",
    "doktor raporu PDF",
  ],
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: siteUrl,
    siteName: "DozNot",
    title: "DozNot — Yemek gürültüsü sussun, sürecin kaydı sende kalsın.",
    description:
      "Türkiye pazarına özel, %100 cihaz içi/iCloud gizlilik odaklı GLP-1 (Ozempic, Wegovy, Mounjaro) tedavi, TL maliyet ve doktor raporu günlüğü.",
    images: [
      {
        url: "/brand/og-banner.png",
        width: 1200,
        height: 630,
        alt: "DozNot — Yemek gürültüsü sussun, sürecin kaydı sende kalsın.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DozNot — Türkiye'ye Özel GLP-1 Takip ve Maliyet Günlüğü",
    description:
      "Mounjaro 4 flakon rutini, TL maliyet & kaybedilen %1 kilo analizi ve tek tıkla doktor PDF raporu.",
    images: ["/brand/og-banner.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "DozNot",
      url: siteUrl,
      description:
        "Türkiye pazarına özel, %100 cihaz içi ve iCloud gizlilik odaklı GLP-1 tedavi, maliyet ve doktor raporu günlüğü.",
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "DozNot",
      inLanguage: "tr-TR",
      publisher: { "@id": `${siteUrl}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
    >
      <body className="min-h-[100svh] bg-bg font-sans text-ink antialiased flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <LegalDisclaimerBar />
        <div className="flex-1 flex flex-col">{children}</div>
      </body>
    </html>
  );
}
