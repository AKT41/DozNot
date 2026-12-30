"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Info, Lock, Minus, Plus, RotateCcw } from "lucide-react";
import { calculateGlp1Metrics } from "@/lib/calculator";
import { trackSmokeEvent } from "@/lib/analytics";
import {
  formatNumberTR,
  formatPercent,
  formatPriceCheckDate,
  formatTRY,
  formatTRYCompact,
  type DrugPriceItem,
} from "@/lib/format";

interface Glp1CostCalculatorProps {
  prices: DrugPriceItem[];
  updatedAt: string;
  initialDrugId?: string;
  compactHeader?: boolean;
  onOpenWaitlist?: () => void;
}

const WEIGHT_PRESETS = [70, 85, 95, 110, 130];
const LOSS_PRESETS = [1, 2, 3, 4, 5];
const BRAND_ORDER = ["Mounjaro", "Wegovy", "Ozempic"];

function getCompactDoseLabel(item: DrugPriceItem): string {
  return item.shortLabel
    .replace(/^Mounjaro\s+/i, "")
    .replace(/^Wegovy\s+/i, "")
    .replace(/^Ozempic\s+/i, "")
    .trim();
}

export function Glp1CostCalculator({
  prices,
  updatedAt,
  initialDrugId,
  compactHeader = false,
  onOpenWaitlist,
}: Glp1CostCalculatorProps) {
  const defaultDrug =
    prices.find((p) => p.id === initialDrugId) ??
    prices.find((p) => p.id === "mounjaro-5") ??
    prices[0];

  const [selectedBrand, setSelectedBrand] = useState<string>(
    defaultDrug?.brand ?? "Mounjaro"
  );
  const [selectedId, setSelectedId] = useState<string>(defaultDrug?.id ?? "");
  const [customPriceInput, setCustomPriceInput] = useState<string>(
    defaultDrug ? String(defaultDrug.priceTry) : "0"
  );
  const [startWeightKg, setStartWeightKg] = useState<number>(95);
  const [monthlyLossKg, setMonthlyLossKg] = useState<number>(3);
  const trackedRef = useRef(false);

  const brands = useMemo(() => {
    const present = Array.from(new Set(prices.map((p) => p.brand)));
    return present.sort((a, b) => {
      const ia = BRAND_ORDER.indexOf(a);
      const ib = BRAND_ORDER.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b, "tr");
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [prices]);

  const brandItems = useMemo(
    () => prices.filter((p) => p.brand === selectedBrand),
    [prices, selectedBrand]
  );

  const selectedDrug = useMemo(
    () => prices.find((p) => p.id === selectedId) ?? prices[0],
    [prices, selectedId]
  );

  useEffect(() => {
    if (!initialDrugId) return;
    const match = prices.find((p) => p.id === initialDrugId);
    if (match) {
      setSelectedBrand(match.brand);
      setSelectedId(match.id);
      setCustomPriceInput(String(match.priceTry));
    }
  }, [initialDrugId, prices]);

  function logInteractionOnce() {
    if (trackedRef.current) return;
    trackedRef.current = true;
    try {
      const storageKey = "doznot_calc_event_sent";
      if (window.sessionStorage.getItem(storageKey)) return;
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // sessionStorage kapalı olsa da devam et
    }
    trackSmokeEvent("calculator_used");
  }

  function handleSelectBrand(brand: string) {
    setSelectedBrand(brand);
    const items = prices.filter((p) => p.brand === brand);
    if (items.length > 0 && !items.some((i) => i.id === selectedId)) {
      const first = items[0];
      setSelectedId(first.id);
      setCustomPriceInput(String(first.priceTry));
    }
    logInteractionOnce();
  }

  function handleSelectDrug(item: DrugPriceItem) {
    setSelectedBrand(item.brand);
    setSelectedId(item.id);
    setCustomPriceInput(String(item.priceTry));
    logInteractionOnce();
  }

  function handlePriceChange(raw: string) {
    const cleaned = raw.replace(/[^0-9.,]/g, "");
    setCustomPriceInput(cleaned);
    logInteractionOnce();
  }

  function handleResetPrice() {
    if (!selectedDrug) return;
    setCustomPriceInput(String(selectedDrug.priceTry));
  }

  function adjustWeight(delta: number) {
    setStartWeightKg((prev) => Math.max(50, Math.min(180, prev + delta)));
    logInteractionOnce();
  }

  function adjustLoss(delta: number) {
    setMonthlyLossKg((prev) => {
      const next = Math.round((prev + delta) * 2) / 2;
      return Math.max(0.5, Math.min(10, next));
    });
    logInteractionOnce();
  }

  const parsedBoxPrice = useMemo(() => {
    const normalized = customPriceInput.includes(",")
      ? customPriceInput.replace(/\./g, "").replace(",", ".")
      : customPriceInput;
    const num = Number.parseFloat(normalized);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  }, [customPriceInput]);

  const metrics = useMemo(
    () =>
      calculateGlp1Metrics({
        boxPriceTry: parsedBoxPrice,
        dosesPerBox: selectedDrug?.dosesPerBox ?? 4,
        startWeightKg,
        monthlyLossKg,
      }),
    [parsedBoxPrice, selectedDrug, startWeightKg, monthlyLossKg]
  );

  // Genuinely helpful budget figures (daily / 3-month / 12-month)
  const dailyCostTry = parsedBoxPrice > 0 ? parsedBoxPrice / 28 : 0;
  const quarterlyCostTry = parsedBoxPrice * 3;

  const isCustomModified =
    selectedDrug && Math.abs(parsedBoxPrice - selectedDrug.priceTry) > 0.01;

  const weightPercent = ((startWeightKg - 50) / (180 - 50)) * 100;
  const lossPercent = ((monthlyLossKg - 0.5) / (10 - 0.5)) * 100;

  return (
    <div className="w-full">
      {!compactHeader ? (
        <div className="max-w-[780px] mb-6 sm:mb-9 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-ink text-[#F7F5F0] text-[11.5px] sm:text-[12px] font-semibold">
              Ücretsiz Web Aracı · Uygulamadaki Maliyet Panosunun Önizlemesi
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-accent-soft text-accent text-[11.5px] sm:text-[12px] font-semibold tabular-num">
              Son fiyat kontrolü: {formatPriceCheckDate(updatedAt)} — Eczaneden teyit ediniz
            </span>
          </div>
          <h2 className="font-display text-[30px] sm:text-[42px] leading-[1.08] tracking-[-0.02em] text-ink">
            Türkiye GLP-1 maliyet hesaplayıcı
          </h2>
          <p className="text-[14.5px] sm:text-[16px] leading-relaxed text-muted">
            SGK kapsamı 0 TL olduğu için kutu fiyatının ötesini görün: günlük,
            doz başı, 1 kg başı ve %1 değişim başı gerçek TL maliyeti.
          </p>
        </div>
      ) : (
        <div className="mb-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-accent-soft text-accent text-[11.5px] sm:text-[12px] font-semibold tabular-num">
            Son fiyat kontrolü: {formatPriceCheckDate(updatedAt)} — Eczaneden teyit ediniz
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Left: Compact Mobile-First Controls */}
        <div className="lg:col-span-7 bg-surface rounded-[20px] hairline-border p-4 sm:p-6 shadow-paper space-y-4 sm:space-y-5">
          {/* 1. Brand Switcher + Compact 2-Column Dose Grid */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-5 w-5 rounded-full bg-accent-soft text-accent font-mono text-[11px] font-semibold inline-flex items-center justify-center shrink-0">
                  1
                </span>
                <span className="text-[13px] sm:text-[13.5px] font-semibold text-ink">
                  Marka ve doz seçin
                </span>
              </div>
              <span className="text-[11.5px] text-muted">SGK = ₺0</span>
            </div>

            {/* Brand Tabs (3-column compact segmented control) */}
            <div
              role="tablist"
              aria-label="İlaç markası seçimi"
              className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EFECE4]"
            >
              {brands.map((brand) => {
                const active = brand === selectedBrand;
                return (
                  <button
                    key={brand}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => handleSelectBrand(brand)}
                    className={`min-h-[36px] rounded-[9px] text-[13px] font-semibold transition-all whitespace-nowrap ${
                      active
                        ? "bg-surface text-ink shadow-[0_1px_4px_rgba(20,33,29,0.1)]"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>

            {/* Compact Dose Grid (always 2 cols even on mobile!) */}
            <div
              className={`grid gap-2 ${
                brandItems.length === 1 ? "grid-cols-1" : "grid-cols-2"
              }`}
            >
              {brandItems.map((item) => {
                const active = item.id === selectedDrug?.id;
                const shortForm =
                  item.formType === "vial_4pack" ? "4 flakon" : "1 kalem · 4 doz";
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectDrug(item)}
                    aria-pressed={active}
                    className={`text-left rounded-xl px-3 py-2.5 transition-colors border ${
                      active
                        ? "bg-accent text-[#F7F5F0] border-accent shadow-sm"
                        : "bg-[#F4F1EA] text-ink border-[#14211D]/12 hover:bg-[#ECE8DE]"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2">
                      <span className="text-[13px] font-semibold leading-tight">
                        {getCompactDoseLabel(item)}
                      </span>
                      <span
                        className={`font-mono text-[12px] font-semibold tabular-num shrink-0 ${
                          active ? "text-[#F7F5F0]" : "text-accent"
                        }`}
                      >
                        {formatTRYCompact(item.priceTry)}
                      </span>
                    </div>
                    <span
                      className={`block text-[10.5px] mt-0.5 ${
                        active ? "text-[#F7F5F0]/80" : "text-muted"
                      }`}
                    >
                      {shortForm}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Custom Pharmacy Price Input */}
          <div className="space-y-2 pt-3.5 hairline-t">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="calc-box-price"
                className="flex items-center gap-2 text-[13px] sm:text-[13.5px] font-semibold text-ink"
              >
                <span className="h-5 w-5 rounded-full bg-accent-soft text-accent font-mono text-[11px] font-semibold inline-flex items-center justify-center shrink-0">
                  2
                </span>
                <span>Eczane kutu fiyatı</span>
              </label>
              {isCustomModified ? (
                <button
                  type="button"
                  onClick={handleResetPrice}
                  className="inline-flex items-center gap-1 text-[11.5px] font-medium text-accent hover:underline"
                >
                  <RotateCcw className="h-3 w-3" strokeWidth={1.8} />
                  Referansa dön
                </button>
              ) : (
                <span className="text-[11px] text-muted font-mono tabular-num">
                  Ref: {formatPriceCheckDate(updatedAt)}
                </span>
              )}
            </div>
            <div className="relative">
              <input
                id="calc-box-price"
                type="text"
                inputMode="decimal"
                value={customPriceInput}
                onChange={(e) => handlePriceChange(e.target.value)}
                className="w-full min-h-[42px] pl-9 pr-4 rounded-xl bg-[#F4F1EA] border border-[#14211D]/12 font-mono text-[15.5px] font-semibold text-ink tabular-num focus:border-accent focus:bg-surface"
                aria-describedby="calc-price-note"
              />
              <span
                className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-[14.5px] font-semibold text-muted"
                aria-hidden="true"
              >
                ₺
              </span>
            </div>
            {selectedDrug?.notes ? (
              <p
                id="calc-price-note"
                className="flex items-start gap-1.5 text-[11.5px] leading-snug text-muted"
              >
                <Info
                  className="h-3.5 w-3.5 shrink-0 mt-0.5 text-warn"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                <span>{selectedDrug.notes}</span>
              </p>
            ) : null}
          </div>

          {/* 3 & 4. Compact Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3.5 hairline-t">
            {/* Weight */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="calc-start-weight"
                  className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink"
                >
                  <span className="h-5 w-5 rounded-full bg-accent-soft text-accent font-mono text-[11px] font-semibold inline-flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span>Mevcut ağırlık</span>
                </label>
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => adjustWeight(-1)}
                    aria-label="1 kg azalt"
                    className="h-7 w-7 rounded-full bg-[#F4F1EA] border border-[#14211D]/12 inline-flex items-center justify-center text-ink active:scale-95 transition"
                  >
                    <Minus className="h-3 w-3" strokeWidth={2.2} />
                  </button>
                  <span className="min-w-[54px] text-center font-mono text-[14px] font-semibold text-ink tabular-num">
                    {formatNumberTR(startWeightKg, 0)} kg
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustWeight(1)}
                    aria-label="1 kg artır"
                    className="h-7 w-7 rounded-full bg-[#F4F1EA] border border-[#14211D]/12 inline-flex items-center justify-center text-ink active:scale-95 transition"
                  >
                    <Plus className="h-3 w-3" strokeWidth={2.2} />
                  </button>
                </div>
              </div>

              <input
                id="calc-start-weight"
                type="range"
                min={50}
                max={180}
                step={1}
                value={startWeightKg}
                onChange={(e) => {
                  setStartWeightKg(Number(e.target.value));
                  logInteractionOnce();
                }}
                style={{
                  background: `linear-gradient(to right, #1B5E4B 0%, #1B5E4B ${weightPercent}%, #E5E1D6 ${weightPercent}%, #E5E1D6 100%)`,
                }}
                className="doznot-range"
              />

              <div className="flex flex-wrap gap-1">
                {WEIGHT_PRESETS.map((w) => {
                  const active = startWeightKg === w;
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => {
                        setStartWeightKg(w);
                        logInteractionOnce();
                      }}
                      className={`px-2 py-0.5 rounded-full font-mono text-[11px] font-medium tabular-num transition-colors ${
                        active
                          ? "bg-ink text-[#F7F5F0]"
                          : "bg-[#F4F1EA] text-muted hover:text-ink"
                      }`}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Monthly Change */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="calc-monthly-loss"
                  className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink"
                >
                  <span className="h-5 w-5 rounded-full bg-accent-soft text-accent font-mono text-[11px] font-semibold inline-flex items-center justify-center shrink-0">
                    4
                  </span>
                  <span>Aylık değişim</span>
                </label>
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => adjustLoss(-0.5)}
                    aria-label="0,5 kg azalt"
                    className="h-7 w-7 rounded-full bg-[#F4F1EA] border border-[#14211D]/12 inline-flex items-center justify-center text-ink active:scale-95 transition"
                  >
                    <Minus className="h-3 w-3" strokeWidth={2.2} />
                  </button>
                  <span className="min-w-[58px] text-center font-mono text-[14px] font-semibold text-accent tabular-num">
                    {formatNumberTR(monthlyLossKg, 1)} kg
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustLoss(0.5)}
                    aria-label="0,5 kg artır"
                    className="h-7 w-7 rounded-full bg-[#F4F1EA] border border-[#14211D]/12 inline-flex items-center justify-center text-ink active:scale-95 transition"
                  >
                    <Plus className="h-3 w-3" strokeWidth={2.2} />
                  </button>
                </div>
              </div>

              <input
                id="calc-monthly-loss"
                type="range"
                min={0.5}
                max={10}
                step={0.5}
                value={monthlyLossKg}
                onChange={(e) => {
                  setMonthlyLossKg(Number(e.target.value));
                  logInteractionOnce();
                }}
                style={{
                  background: `linear-gradient(to right, #1B5E4B 0%, #1B5E4B ${lossPercent}%, #E5E1D6 ${lossPercent}%, #E5E1D6 100%)`,
                }}
                className="doznot-range"
              />

              <div className="flex flex-wrap gap-1">
                {LOSS_PRESETS.map((l) => {
                  const active = monthlyLossKg === l;
                  return (
                    <button
                      key={l}
                      type="button"
                      onClick={() => {
                        setMonthlyLossKg(l);
                        logInteractionOnce();
                      }}
                      className={`px-2 py-0.5 rounded-full font-mono text-[11px] font-medium tabular-num transition-colors ${
                        active
                          ? "bg-accent text-[#F7F5F0]"
                          : "bg-[#F4F1EA] text-muted hover:text-ink"
                      }`}
                    >
                      {l} kg
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-muted leading-snug pt-0.5">
            Aylık değişim alanı kendi gözleminizdir; tıbbi hedef veya sonuç
            vaadi değildir.
          </p>
        </div>

        {/* Right: Sleek, Useful Dark Summary Panel (no pushy upsell math!) */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-dark-canvas text-[#F7F5F0] rounded-[20px] p-5 sm:p-6 shadow-device space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-white/12">
            <div>
              <p className="text-[11.5px] text-[#F7F5F0]/65">
                Hesap özeti · SGK = ₺0
              </p>
              <h3 className="font-display text-[23px] leading-tight mt-0.5">
                {selectedDrug?.shortLabel ?? "Seçili ürün"}
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-white/10 font-mono text-[11px] text-[#D5E6DF] whitespace-nowrap tabular-num">
              4 doz / kutu
            </span>
          </div>

          {/* Primary Metric */}
          <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-3.5 sm:p-4">
            <p className="text-[12px] text-[#F7F5F0]/70">
              Her %1 ağırlık değişimi başı maliyet
            </p>
            <p className="font-mono text-[28px] sm:text-[31px] font-semibold tracking-[-0.02em] text-[#F2C97D] tabular-num leading-tight mt-0.5">
              {metrics.isValid
                ? formatTRY(metrics.costPerOnePercentWeightTry)
                : "—"}
            </p>
            <p className="text-[11.5px] text-[#F7F5F0]/60 tabular-num mt-0.5">
              Aylık {formatPercent(metrics.monthlyLossPercent)} değişim gözlemi
              üzerinden
            </p>
          </div>

          {/* Core Useful Metrics Grid */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
              <p className="text-[11px] text-[#F7F5F0]/65">Doz başı</p>
              <p className="font-mono text-[15px] sm:text-[16px] font-semibold text-[#F7F5F0] tabular-num mt-0.5">
                {formatTRYCompact(metrics.costPerDoseTry)}
              </p>
            </div>
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
              <p className="text-[11px] text-[#F7F5F0]/65">Günlük</p>
              <p className="font-mono text-[15px] sm:text-[16px] font-semibold text-[#F7F5F0] tabular-num mt-0.5">
                {formatTRYCompact(dailyCostTry)}
              </p>
            </div>
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
              <p className="text-[11px] text-[#F7F5F0]/65">1 kg başı</p>
              <p className="font-mono text-[15px] sm:text-[16px] font-semibold text-[#F7F5F0] tabular-num mt-0.5">
                {metrics.isValid ? formatTRYCompact(metrics.costPerKgTry) : "—"}
              </p>
            </div>
          </div>

          {/* Pure Useful Budget Projection (3-month & 12-month) */}
          <div className="space-y-2 pt-3 border-t border-white/12 text-[13px]">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[#F7F5F0]/70">
                3 aylık (3 kutu) ilaç bütçesi
              </span>
              <span className="font-mono font-semibold text-[#F7F5F0] tabular-num whitespace-nowrap">
                {formatTRYCompact(quarterlyCostTry)}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[#F7F5F0]/70">
                12 aylık tahmini ilaç bütçesi
              </span>
              <span className="font-mono font-semibold text-[#98D6BF] tabular-num whitespace-nowrap">
                {formatTRYCompact(metrics.annualDrugCost12MonthsTry)}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {onOpenWaitlist ? (
              <button
                type="button"
                onClick={onOpenWaitlist}
                className="w-full min-h-[44px] px-5 rounded-full bg-[#F7F5F0] text-ink text-[14px] font-semibold hover:bg-white transition-colors whitespace-nowrap"
              >
                Hesabımı cihazımda takip et
              </button>
            ) : null}
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#F7F5F0]/60">
              <Lock className="h-3 w-3 shrink-0 text-[#98D6BF]" strokeWidth={1.7} />
              <span>Girdiğiniz hiçbir değer sunucumuza gönderilmez.</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
