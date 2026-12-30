import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DozArrowLeft, DozChevronDown } from "@/components/icons/DozNotIcons";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { JourneyTracker } from "@/components/analytics/JourneyTracker";
import { MarkdownRenderer } from "@/components/rehber/MarkdownRenderer";
import {
  formatTurkishDate,
  getAllGuides,
  getGuideBySlug,
} from "@/lib/guides";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

export async function generateStaticParams() {
  return getAllGuides().map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return { title: "Rehber bulunamadı" };
  }

  return {
    title: guide.title,
    description: guide.description,
    keywords: guide.keywords,
    alternates: {
      canonical: `/rehber/${guide.slug}`,
    },
    openGraph: {
      type: "article",
      locale: "tr_TR",
      url: `${siteUrl}/rehber/${guide.slug}`,
      title: guide.title,
      description: guide.description,
      publishedTime: guide.publishedAt,
      modifiedTime: guide.updatedAt,
      images: [
        {
          url: guide.coverImage || "/brand/og-banner.png",
          width: 1200,
          height: 675,
          alt: guide.title,
        },
      ],
    },
  };
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const otherGuides = getAllGuides().filter((g) => g.slug !== guide.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.description,
        inLanguage: "tr-TR",
        datePublished: guide.publishedAt,
        dateModified: guide.updatedAt,
        mainEntityOfPage: `${siteUrl}/rehber/${guide.slug}`,
        ...(guide.coverImage ? { image: `${siteUrl}${guide.coverImage}` } : {}),
        author: {
          "@type": "Organization",
          name: "DozNot",
          url: siteUrl,
        },
        publisher: {
          "@type": "Organization",
          name: "DozNot",
          url: siteUrl,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Rehber",
            item: `${siteUrl}/rehber`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: guide.title,
            item: `${siteUrl}/rehber/${guide.slug}`,
          },
        ],
      },
      ...(guide.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: guide.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <JourneyTracker initialSection="rehber-icerik" />
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-[900px] px-4 sm:px-6 py-10 sm:py-16">
        <div className="mb-8">
          <Link
            href="/rehber"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted hover:text-ink"
          >
            <DozArrowLeft className="h-4 w-4" strokeWidth={1.8} />
            Tüm rehberlere dön
          </Link>
        </div>

        <article>
          <header className="space-y-4 pb-8 hairline-b">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
              <span className="font-semibold text-accent">{guide.category}</span>
              <span>·</span>
              <span>Güncelleme: {formatTurkishDate(guide.updatedAt)}</span>
              <span>·</span>
              <span className="font-mono text-[12px] tabular-num">
                {guide.readingMinutes} dk okuma
              </span>
            </div>

            <h1 className="font-display text-[34px] sm:text-[46px] leading-[1.08] tracking-[-0.025em] text-ink">
              {guide.title}
            </h1>

            <p className="text-[17px] leading-relaxed text-muted max-w-[68ch]">
              {guide.description}
            </p>
          </header>

          {guide.coverImage ? (
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl hairline-border bg-surface-tinted mt-8">
              <Image
                src={guide.coverImage}
                alt={guide.coverAlt || guide.title}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 860px"
                className="object-cover"
              />
            </div>
          ) : null}

          <div className="py-8">
            <MarkdownRenderer content={guide.content} />
          </div>

          {guide.faqs.length > 0 ? (
            <section className="pt-8 mt-6 hairline-t space-y-4">
              <h2 className="font-display text-[28px] text-ink">
                Bu rehberle ilgili sık sorulanlar
              </h2>
              <div className="divide-y divide-ink/12 hairline-t hairline-b">
                {guide.faqs.map((faq) => (
                  <details key={faq.question} className="group py-4">
                    <summary className="flex items-center justify-between gap-4 cursor-pointer text-[16px] font-semibold text-ink hover:text-accent">
                      <span>{faq.question}</span>
                      <DozChevronDown
                        className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180"
                        strokeWidth={1.8}
                      />
                    </summary>
                    <p className="pt-2.5 pr-6 text-[15px] leading-relaxed text-muted">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}
        </article>

        {/* Internal CTA */}
        <div className="mt-12 rounded-2xl bg-accent text-[#F7F5F0] p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-[520px]">
            <h2 className="font-display text-[26px] leading-tight">
              Doz başı ve %1 kilo maliyetinizi hesaplayın
            </h2>
            <p className="text-[14.5px] text-[#F7F5F0]/85">
              Verileriniz sunucuya gönderilmez; tamamen tarayıcınızda hesaplanır.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/hesaplayici"
              className="min-h-[44px] px-5 rounded-full bg-[#F7F5F0] text-ink text-[14px] font-semibold hover:bg-white inline-flex items-center whitespace-nowrap"
            >
              Maliyet Hesaplayıcı
            </Link>
            <Link
              href="/#fiyat"
              className="min-h-[44px] px-5 rounded-full border border-white/35 text-[#F7F5F0] text-[14px] font-semibold hover:bg-white/10 inline-flex items-center whitespace-nowrap"
            >
              Erken Erişim
            </Link>
          </div>
        </div>

        {otherGuides.length > 0 ? (
          <section className="mt-12 pt-8 hairline-t space-y-4">
            <h2 className="font-display text-[24px] text-ink">Diğer rehberler</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {otherGuides.map((other) => (
                <Link
                  key={other.slug}
                  href={`/rehber/${other.slug}`}
                  className="rounded-xl bg-surface hairline-border p-5 hover:border-accent transition-colors space-y-1.5"
                >
                  <p className="text-[12px] font-semibold text-accent">
                    {other.category}
                  </p>
                  <h3 className="font-display text-[20px] leading-snug text-ink">
                    {other.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </main>
      <Footer />
    </>
  );
}
