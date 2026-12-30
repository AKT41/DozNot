"use client";

import { DozCheck } from "@/components/icons/DozNotIcons";
import type { PlanOption } from "@/lib/validation";

interface PricingIntentSectionProps {
  onSelectPlan: (plan: PlanOption) => void;
}

const FEATURES = [
  "Mounjaro 4 flakon ve Ozempic/Wegovy kalem takibi",
  "Enjeksiyon bölgesi rotasyonu şeması",
  "TL maliyet ve kaybedilen %1 kilo analizi",
  "Yan etki, su ve protein özet günlüğü",
  "Tek tıkla 1 sayfalık doktor PDF raporu",
  "%100 cihaz içi + kişisel iCloud (verileriniz telefonunuzda kalır)",
];

export function PricingIntentSection({
  onSelectPlan,
}: PricingIntentSectionProps) {
  return (
    <section
      id="fiyat"
      className="mx-auto max-w-[1180px] px-4 sm:px-6 py-16 sm:py-24 scroll-mt-20"
    >
      <div className="max-w-[680px] mb-10 space-y-3">
        <h2 className="font-display text-[32px] sm:text-[42px] leading-[1.08] tracking-[-0.02em] text-ink">
          Haftalık ₺799 yerine, kurucu erken erişim fiyatı
        </h2>
        <p className="text-[16px] leading-relaxed text-muted">
          DozNot şu anda erken erişim aşamasındadır. Plan seçiminiz açılış
          önceliğinizi ve fiyat tercihinizi belirler; bugün kart bilgisi
          istenmez ve ücret alınmaz.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Featured Annual Founder Plan */}
        <article className="md:col-span-7 rounded-[20px] bg-surface border-2 border-accent p-6 sm:p-8 shadow-paper flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-[28px] leading-tight text-ink">
                  Erken Erişim Yıllık
                </h3>
                <p className="text-[14px] text-muted mt-1">
                  Uygulama açılışında %50 kurucu indirimi sabitlenir
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-accent text-[#F7F5F0] text-[12px] font-semibold whitespace-nowrap tabular-num">
                %50 kurucu indirimi
              </span>
            </div>

            <div className="flex items-baseline gap-2.5 pb-5 hairline-b">
              <span className="font-sans text-[42px] sm:text-[48px] font-bold tracking-[-0.03em] text-ink tabular-num leading-none">
                ₺1.499
              </span>
              <span className="text-[15px] text-muted font-medium">/ yıl</span>
              <span className="ml-auto font-mono text-[13px] font-semibold text-accent bg-accent-soft px-2.5 py-1 rounded-full tabular-num whitespace-nowrap">
                ayda ₺125
              </span>
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px] text-ink">
              {FEATURES.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <DozCheck
                    className="h-4 w-4 text-accent shrink-0 mt-0.5"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span className="leading-snug">{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onSelectPlan("annual_founder")}
              className="w-full min-h-[50px] px-6 rounded-full bg-accent text-[#F7F5F0] text-[15px] font-semibold hover:bg-accent-hover transition-colors whitespace-nowrap shadow-accent"
            >
              Yıllık kurucu fiyatını ayırt
            </button>
            <p className="text-[12px] text-muted text-center">
              Yabancı uygulamaların haftalık ₺799 fiyatına kıyasla yılda ₺40.000
              üzeri fark.
            </p>
          </div>
        </article>

        {/* Monthly Flex Plan */}
        <article className="md:col-span-5 rounded-[20px] bg-surface-tinted/70 hairline-border p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <h3 className="font-display text-[26px] leading-tight text-ink">
                Aylık Esnek
              </h3>
              <p className="text-[14px] text-muted mt-1">
                Taahhütsüz, ay ay takip etmek isteyenler için
              </p>
            </div>

            <div className="flex items-baseline gap-2 pb-5 hairline-b">
              <span className="font-sans text-[40px] font-bold tracking-[-0.03em] text-ink tabular-num leading-none">
                ₺249
              </span>
              <span className="text-[15px] text-muted font-medium">/ ay</span>
            </div>

            <p className="text-[14.5px] leading-relaxed text-muted">
              Tüm cihaz içi takip, 4 flakon hatırlatması, maliyet analizi ve
              doktor PDF raporu özelliklerinin tamamını içerir. Dilediğiniz an
              durdurabilirsiniz.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onSelectPlan("monthly_flex")}
              className="w-full min-h-[50px] px-6 rounded-full bg-transparent text-ink border border-ink/25 text-[15px] font-semibold hover:bg-ink hover:text-[#F7F5F0] transition-colors whitespace-nowrap"
            >
              Aylık plan için haber ver
            </button>
            <p className="text-[12px] text-muted text-center">
              Bugün ödeme alınmaz; yalnızca erken erişim daveti gönderilir.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
