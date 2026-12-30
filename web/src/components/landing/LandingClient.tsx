"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { DozArrowRight, DozVaultLock } from "@/components/icons/DozNotIcons";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PhonePreviewCard } from "./PhonePreviewCard";
import { ProofStrip } from "./ProofStrip";
import { ValuePillars } from "./ValuePillars";
import { AppFeaturesSection } from "./AppFeaturesSection";
import { Glp1CostCalculator } from "@/components/calculator/Glp1CostCalculator";
import { PricingIntentSection } from "./PricingIntentSection";
import { FaqSection } from "./FaqSection";
import { WaitlistModal } from "./WaitlistModal";
import { JourneyTracker } from "@/components/analytics/JourneyTracker";
import { trackSmokeEvent } from "@/lib/analytics";
import type { DrugPriceItem } from "@/lib/format";
import type { GuideMeta } from "@/lib/guides";
import type { PlanOption } from "@/lib/validation";

interface LandingClientProps {
  prices: DrugPriceItem[];
  pricesUpdatedAt: string;
  guides: GuideMeta[];
}

export function LandingClient({
  prices,
  pricesUpdatedAt,
  guides,
}: LandingClientProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanOption>("waitlist_only");

  function openGeneralWaitlist(target = "hero_cta") {
    trackSmokeEvent("cta_click", { target });
    setSelectedPlan("waitlist_only");
    setModalOpen(true);
  }

  function handleSelectPlan(plan: PlanOption) {
    if (plan === "annual_founder") {
      trackSmokeEvent("plan_click_annual", { target: "annual_founder" });
    } else if (plan === "monthly_flex") {
      trackSmokeEvent("plan_click_monthly", { target: "monthly_flex" });
    } else {
      trackSmokeEvent("cta_click", { target: "calculator_cta" });
    }
    setSelectedPlan(plan);
    setModalOpen(true);
  }

  return (
    <>
      <JourneyTracker initialSection="hero" />
      <Navbar onOpenWaitlist={() => openGeneralWaitlist("navbar_cta")} />

      <main className="flex-1">
        {/* 1. Asymmetric 2-Column Hero */}
        <section
          data-track-section="hero"
          className="mx-auto max-w-[1180px] px-4 sm:px-6 pt-10 pb-14 sm:pt-16 sm:pb-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="eyebrow-dash text-[13.5px] sm:text-[14px] font-medium text-accent">
                Yemek gürültüsü sussun, sürecin kaydı sende kalsın.
              </p>

              <h1 className="font-display text-[38px] sm:text-[52px] lg:text-[56px] font-normal leading-[1.06] tracking-[-0.025em] text-ink max-w-[660px]">
                Tedavini ABD uygulamalarıyla değil,{" "}
                <em className="italic text-accent">Türkiye gerçeğine</em> göre
                takip et.
              </h1>

              <p className="text-[16px] sm:text-[17.5px] leading-[1.6] text-muted max-w-[560px]">
                SGK geri ödemesinin 0 TL olduğu, Mounjaro&apos;nun kalem yerine 4
                flakonluk kutu olarak satıldığı Türkiye için tasarlandı. Ozempic,
                Wegovy ve Mounjaro sürecini TL maliyeti ve tek tıkla doktor PDF
                raporuyla yalnızca cihazında tut.
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => openGeneralWaitlist("hero_cta")}
                  className="min-h-[50px] px-7 rounded-full bg-accent text-[#F7F5F0] text-[15px] font-semibold hover:bg-accent-hover transition-colors whitespace-nowrap shadow-accent inline-flex items-center justify-center gap-2"
                >
                  <span>Erken erişime katıl</span>
                  <DozArrowRight className="h-4 w-4" strokeWidth={2} />
                </button>
                <a
                  href="#hesaplayici"
                  className="min-h-[50px] px-6 rounded-full bg-transparent text-ink border border-ink/20 text-[15px] font-semibold hover:bg-ink hover:text-[#F7F5F0] transition-colors whitespace-nowrap inline-flex items-center justify-center"
                >
                  Maliyetini hesapla
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-[13px] text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <DozVaultLock className="h-4 w-4 text-accent" strokeWidth={1.7} />
                  Sağlık verisi sıfır sunucu
                </span>
                <span>Kart gerekmez</span>
                <span className="tabular-num">Kurucu yıllık ₺1.499 (ayda ₺125)</span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <PhonePreviewCard />
            </div>
          </div>
        </section>

        {/* 2. 1px Hairline Proof Strip */}
        <div data-track-section="kanit-seridi">
          <ProofStrip />
        </div>

        {/* 3. Asymmetric 3 Value Pillars */}
        <div data-track-section="deger-bloklari">
          <ValuePillars />
        </div>

        {/* 3b. Full iOS App Features Showcase */}
        <AppFeaturesSection />

        {/* 4. Full-Width Live Turkey GLP-1 Cost Calculator */}
        <section
          id="hesaplayici"
          data-track-section="hesaplayici"
          className="w-full bg-surface-tinted/55 hairline-t hairline-b py-16 sm:py-24 scroll-mt-16"
        >
          <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
            <Glp1CostCalculator
              prices={prices}
              updatedAt={pricesUpdatedAt}
              onOpenWaitlist={() => handleSelectPlan("annual_founder")}
            />
          </div>
        </section>

        {/* 5. Pricing Plans */}
        <div data-track-section="fiyat">
          <PricingIntentSection onSelectPlan={handleSelectPlan} />
        </div>

        {/* 6. Internal SEO Guide Preview Row */}
        {guides.length > 0 ? (
          <section
            data-track-section="rehberler"
            className="mx-auto max-w-[1180px] px-4 sm:px-6 pb-8"
          >
            <div className="rounded-[20px] bg-surface hairline-border p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 hairline-b">
                <div className="space-y-1.5">
                  <h2 className="font-display text-[28px] sm:text-[32px] leading-tight text-ink">
                    Türkiye GLP-1 rehberleri
                  </h2>
                  <p className="text-[14.5px] text-muted">
                    Güncel fiyat tabloları, 4 flakon rutini ve doktor randevusuna
                    hazırlık notları.
                  </p>
                </div>
                <Link
                  href="/rehber"
                  className="text-[14px] font-semibold text-accent hover:underline whitespace-nowrap"
                >
                  Tüm rehberleri gör →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                {guides.slice(0, 3).map((guide) => (
                  <Link
                    key={guide.slug}
                    href={`/rehber/${guide.slug}`}
                    className="group space-y-3 block"
                  >
                    {guide.coverImage ? (
                      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl hairline-border bg-surface-tinted">
                        <Image
                          src={guide.coverImage}
                          alt={guide.coverAlt || guide.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 360px"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                    ) : null}
                    <div className="space-y-1.5">
                      <p className="text-[12px] font-medium text-accent">
                        {guide.category} · {guide.readingMinutes} dk okuma
                      </p>
                      <h3 className="font-display text-[20px] leading-snug text-ink group-hover:text-accent transition-colors">
                        {guide.title}
                      </h3>
                      <p className="text-[13.5px] leading-relaxed text-muted line-clamp-2">
                        {guide.description}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* 7. FAQ */}
        <div data-track-section="sss">
          <FaqSection />
        </div>

        {/* 8. High-contrast Closing CTA Band */}
        <section
          data-track-section="kapanis"
          className="mx-auto max-w-[1180px] px-4 sm:px-6 pb-16 sm:pb-24"
        >
          <div className="rounded-[22px] bg-dark-canvas text-[#F7F5F0] px-6 py-12 sm:px-12 sm:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-2.5 max-w-[600px]">
              <h2 className="font-display text-[30px] sm:text-[38px] leading-[1.1] tracking-[-0.02em]">
                DozNot iOS uygulaması yakında kapalı betada
              </h2>
              <p className="text-[15px] text-[#F7F5F0]/75">
                Erken erişim listesine katılın; iPhone uygulaması açıldığında
                ilk daveti ve %50 kurucu indirimini e-postanıza gönderelim.
              </p>
            </div>
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => openGeneralWaitlist("closing_cta")}
                className="min-h-[50px] px-8 rounded-full bg-[#F7F5F0] text-ink text-[15px] font-semibold hover:bg-white transition-colors whitespace-nowrap"
              >
                Erken Erişim Listesine Katıl
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <WaitlistModal
        open={modalOpen}
        selectedPlan={selectedPlan}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
