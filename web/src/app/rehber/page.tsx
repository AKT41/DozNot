import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { JourneyTracker } from "@/components/analytics/JourneyTracker";
import { formatTurkishDate, getAllGuides } from "@/lib/guides";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

export const metadata: Metadata = {
  title: "Türkiye GLP-1 Rehberi | Fiyat, Flakon Rutini ve Hekim Hazırlığı",
  description:
    "Mounjaro 4 flakon kullanım rutini, Ozempic ve Wegovy Türkiye maliyet karşılaştırması, enjeksiyon rotasyonu, soğuk zincir ve doktor randevusu hazırlık rehberleri.",
  alternates: {
    canonical: "/rehber",
  },
  openGraph: {
    title: "Türkiye GLP-1 Rehberi | DozNot",
    description:
      "Türkiye eczane gerçeğine uygun GLP-1 maliyet tabloları, kullanım rutinleri ve doktor randevusu hazırlık rehberleri.",
    url: `${siteUrl}/rehber`,
    images: [{ url: "/brand/og-banner.png", width: 1200, height: 630, alt: "DozNot Türkiye GLP-1 Rehberi" }],
  },
};

export default function RehberListPage() {
  const guides = getAllGuides();
  const [featured, ...rest] = guides;

  return (
    <>
      <JourneyTracker initialSection="rehber-liste" />
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-[1140px] px-4 sm:px-6 py-10 sm:py-16 space-y-12">
        <div className="space-y-4">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <Link href="/" className="hover:text-ink">
              Ana Sayfa
            </Link>
            <span className="mx-2">/</span>
            <span className="text-ink font-medium">Rehber</span>
          </nav>

          <div className="max-w-[700px] space-y-3">
            <h1 className="font-display text-[36px] sm:text-[48px] leading-[1.08] tracking-[-0.025em] text-ink">
              Türkiye GLP-1 rehberleri
            </h1>
            <p className="text-[16.5px] leading-relaxed text-muted">
              ABD terimlerinden arındırılmış, Türkiye kutu yapısına ve TL nakit
              maliyet gerçeğine odaklanan pratik bilgilendirme yazıları ({guides.length} rehber).
            </p>
          </div>
        </div>

        {/* Featured Guide */}
        {featured ? (
          <article className="rounded-[22px] bg-surface hairline-border overflow-hidden shadow-paper">
            <Link
              href={`/rehber/${featured.slug}`}
              className="group grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              <div className="lg:col-span-7 relative aspect-[16/9] lg:aspect-auto lg:min-h-[340px] bg-surface-tinted overflow-hidden">
                {featured.coverImage ? (
                  <Image
                    src={featured.coverImage}
                    alt={featured.coverAlt || featured.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 660px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                ) : null}
              </div>
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-muted">
                    <span className="px-2.5 py-0.5 rounded-full bg-accent-soft text-accent font-semibold">
                      Öne çıkan · {featured.category}
                    </span>
                    <span className="font-mono tabular-num">
                      {featured.readingMinutes} dk
                    </span>
                  </div>
                  <h2 className="font-display text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.015em] text-ink group-hover:text-accent transition-colors">
                    {featured.title}
                  </h2>
                  <p className="text-[15px] leading-relaxed text-muted">
                    {featured.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-4 hairline-t text-[13.5px]">
                  <span className="text-muted">
                    {formatTurkishDate(featured.updatedAt)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-accent">
                    Rehberi oku
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={2}
                    />
                  </span>
                </div>
              </div>
            </Link>
          </article>
        ) : null}

        {/* Remaining Guides Visual Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rest.map((guide) => (
            <article
              key={guide.slug}
              className="rounded-2xl bg-surface hairline-border overflow-hidden shadow-sm hover:border-accent/40 transition-colors flex flex-col"
            >
              <Link
                href={`/rehber/${guide.slug}`}
                className="group flex flex-col flex-1"
              >
                {guide.coverImage ? (
                  <div className="relative aspect-[16/9] w-full bg-surface-tinted overflow-hidden">
                    <Image
                      src={guide.coverImage}
                      alt={guide.coverAlt || guide.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 360px"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                ) : null}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="font-semibold text-accent">
                        {guide.category}
                      </span>
                      <span className="font-mono text-muted tabular-num">
                        {guide.readingMinutes} dk okuma
                      </span>
                    </div>
                    <h2 className="font-display text-[22px] leading-snug text-ink group-hover:text-accent transition-colors">
                      {guide.title}
                    </h2>
                    <p className="text-[14px] leading-relaxed text-muted line-clamp-2">
                      {guide.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 hairline-t text-[12.5px]">
                    <span className="text-muted">
                      {formatTurkishDate(guide.updatedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-accent">
                      Oku
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        strokeWidth={2}
                      />
                    </span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>

        <div className="rounded-2xl bg-dark-canvas text-[#F7F5F0] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-[26px] leading-tight">
              Kendi aylık TL maliyetinizi hemen görün
            </h2>
            <p className="text-[14.5px] text-[#F7F5F0]/75">
              Doz başı, 1 kg başı ve kaybedilen her %1 değişim başı hesaplama.
            </p>
          </div>
          <Link
            href="/hesaplayici"
            className="min-h-[46px] px-6 rounded-full bg-[#F7F5F0] text-ink text-[14px] font-semibold hover:bg-white inline-flex items-center justify-center whitespace-nowrap"
          >
            Hesaplayıcıyı aç
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
