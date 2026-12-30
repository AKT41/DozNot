import { DozSamdNotice } from "@/components/icons/DozNotIcons";

export const SAMD_DISCLAIMER_TEXT =
  "DozNot bir tıbbi cihaz değildir; tanı, tedavi veya doz önerisi sunmaz. Yalnızca kişisel takip ve hekim görüşmesine hazırlık amaçlıdır.";

export function LegalDisclaimerBar() {
  return (
    <div
      role="note"
      aria-label="Yasal tıbbi cihaz uyarısı"
      className="w-full bg-surface-tinted hairline-b text-ink"
    >
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 py-2 flex items-center justify-center gap-2 text-center">
        <DozSamdNotice
          className="h-4 w-4 shrink-0 text-warn"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <p className="text-[12px] sm:text-[12.5px] font-medium leading-snug text-ink/90">
          {SAMD_DISCLAIMER_TEXT}
        </p>
      </div>
    </div>
  );
}
