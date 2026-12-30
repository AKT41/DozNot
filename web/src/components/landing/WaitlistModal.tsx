"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  DozClose,
  DozDoneBadge,
  DozVaultLock,
} from "@/components/icons/DozNotIcons";
import { readUtmParams, trackSmokeEvent } from "@/lib/analytics";
import type { DrugOption, PlanOption, PlatformOption } from "@/lib/validation";

interface WaitlistModalProps {
  open: boolean;
  selectedPlan: PlanOption;
  onClose: () => void;
}

const PLAN_LABELS: Record<PlanOption, string> = {
  annual_founder: "Erken Erişim Yıllık · ₺1.499/yıl (ayda ₺125)",
  monthly_flex: "Aylık Esnek · ₺249/ay",
  waitlist_only: "Erken Erişim Bekleme Listesi",
};

const PLATFORM_OPTIONS: { value: PlatformOption; label: string }[] = [
  { value: "ios", label: "iOS (iPhone)" },
  { value: "android", label: "Android" },
];

const DRUG_OPTIONS: { value: DrugOption; label: string }[] = [
  { value: "mounjaro", label: "Mounjaro" },
  { value: "ozempic", label: "Ozempic" },
  { value: "wegovy", label: "Wegovy" },
  { value: "diger", label: "Diğer / Kararsız" },
];

export function WaitlistModal({
  open,
  selectedPlan,
  onClose,
}: WaitlistModalProps) {
  const [email, setEmail] = useState("");
  const [platform, setPlatform] = useState<PlatformOption | null>(null);
  const [drug, setDrug] = useState<DrugOption | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const submittedRef = useRef(false);
  const abandonSentRef = useRef(false);

  const handleClose = useCallback(() => {
    if (!submittedRef.current && !abandonSentRef.current) {
      abandonSentRef.current = true;
      trackSmokeEvent("modal_abandoned", { target: selectedPlan });
    }
    onClose();
  }, [onClose, selectedPlan]);

  useEffect(() => {
    if (!open) return;
    submittedRef.current = false;
    abandonSentRef.current = false;
    setError(null);
    setSuccessMessage(null);
    const timer = window.setTimeout(() => {
      emailInputRef.current?.focus();
    }, 50);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    const onPageHide = () => {
      if (!submittedRef.current && !abandonSentRef.current) {
        abandonSentRef.current = true;
        trackSmokeEvent("modal_abandoned", {
          target: selectedPlan,
          useBeacon: true,
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [open, handleClose, selectedPlan]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setError("Lütfen geçerli bir e-posta adresi girin.");
      emailInputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const { utm_source, utm_campaign } = readUtmParams();
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          platform: platform ?? undefined,
          drug: drug ?? undefined,
          selected_plan: selectedPlan,
          utm_source,
          utm_campaign,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || "Kayıt tamamlanamadı. Lütfen tekrar deneyin.");
        return;
      }

      submittedRef.current = true;
      trackSmokeEvent("waitlist_submitted", { target: selectedPlan });
      setSuccessMessage(
        data.message || "Kaydınız alındı. Erken erişim açıldığında ilk size haber vereceğiz."
      );
      setEmail("");
    } catch {
      setError("Bağlantı hatası oluştu. Lütfen birkaç saniye sonra tekrar deneyin.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-dark-canvas/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="waitlist-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="modal-enter w-full sm:max-w-[460px] bg-surface text-ink rounded-t-2xl sm:rounded-2xl shadow-device p-6 sm:p-7 relative">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Pencereyi kapat"
          className="absolute right-4 top-4 h-10 w-10 rounded-full inline-flex items-center justify-center text-muted hover:text-ink hover:bg-surface-tinted transition-colors"
        >
          <DozClose className="h-5 w-5" strokeWidth={1.8} />
        </button>

        {successMessage ? (
          <div className="py-4 space-y-4">
            <div className="h-12 w-12 rounded-full bg-accent-soft text-accent flex items-center justify-center">
              <DozDoneBadge className="h-6 w-6" strokeWidth={1.8} />
            </div>
            <h2
              id="waitlist-modal-title"
              className="font-display text-[28px] leading-tight tracking-[-0.015em]"
            >
              Listedesiniz
            </h2>
            <p className="text-[15px] leading-relaxed text-muted">
              {successMessage}
            </p>
            {selectedPlan === "annual_founder" ? (
              <p className="text-[13px] text-ink bg-accent-soft rounded-xl px-3.5 py-2.5">
                Kurucu Yıllık (%50 indirim · ₺1.499/yıl) tercihiniz not edildi.
                Bugün sizden hiçbir ödeme alınmadı.
              </p>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[46px] rounded-full bg-accent text-[#F7F5F0] text-[14px] font-semibold hover:bg-accent-hover transition-colors whitespace-nowrap"
            >
              Sayfaya dön
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="pr-8 space-y-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-accent-soft text-accent text-[12px] font-semibold tabular-num">
                {PLAN_LABELS[selectedPlan]}
              </span>
              <h2
                id="waitlist-modal-title"
                className="font-display text-[28px] leading-[1.15] tracking-[-0.015em]"
              >
                Erken erişime katıl
              </h2>
              <p className="text-[14px] leading-relaxed text-muted">
                Yalnızca e-posta adresiniz yeterlidir. Uygulama açıldığında ilk
                davet ve kurucu fiyat bağlantısı gönderilir.
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="waitlist-email"
                className="block text-[13px] font-semibold text-ink"
              >
                E-posta adresiniz <span className="text-warn">*</span>
              </label>
              <input
                ref={emailInputRef}
                id="waitlist-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@alanadi.com"
                className="w-full min-h-[46px] px-3.5 rounded-[10px] bg-bg hairline-border text-[15px] text-ink placeholder:text-muted/65 focus:border-accent"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-ink">
                  Telefonunuz
                </span>
                <span className="text-[12px] text-muted">Opsiyonel</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {PLATFORM_OPTIONS.map((opt) => {
                  const active = platform === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setPlatform((prev) => (prev === opt.value ? null : opt.value))
                      }
                      aria-pressed={active}
                      className={`min-h-[40px] px-3.5 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap ${
                        active
                          ? "bg-ink text-[#F7F5F0]"
                          : "bg-bg text-ink hairline-border hover:bg-surface-tinted"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-ink">
                  İlgilendiğiniz ürün
                </span>
                <span className="text-[12px] text-muted">Opsiyonel</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {DRUG_OPTIONS.map((opt) => {
                  const active = drug === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setDrug((prev) => (prev === opt.value ? null : opt.value))
                      }
                      aria-pressed={active}
                      className={`min-h-[40px] px-3.5 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap ${
                        active
                          ? "bg-ink text-[#F7F5F0]"
                          : "bg-bg text-ink hairline-border hover:bg-surface-tinted"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {error ? (
              <p
                role="alert"
                className="text-[13px] font-medium text-warn bg-warn-soft rounded-[10px] px-3.5 py-2.5"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] rounded-full bg-accent text-[#F7F5F0] text-[15px] font-semibold hover:bg-accent-hover disabled:opacity-60 transition-colors whitespace-nowrap shadow-accent"
            >
              {submitting ? "Kaydediliyor..." : "Bekleme listesine katıl"}
            </button>

            <p className="flex items-start gap-2 text-[12px] leading-snug text-muted">
              <DozVaultLock className="h-4 w-4 shrink-0 mt-0.5 text-accent" strokeWidth={1.7} />
              <span>
                Kart bilgisi istenmez, bugün ücret alınmaz. Sağlık verisi
                toplanmaz; detaylar{" "}
                <Link
                  href="/gizlilik"
                  className="underline underline-offset-2 hover:text-ink"
                  onClick={onClose}
                >
                  gizlilik taahhüdümüzde
                </Link>
                .
              </span>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
