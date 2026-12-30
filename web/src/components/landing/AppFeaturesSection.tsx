"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  DozNotBellIcon,
  DozNotCheckIcon,
  DozNotCloudLockIcon,
  DozNotMailIcon,
  DozNotNoServerIcon,
  DozNotPhoneIcon,
  DozNotPlusIcon,
  DozNotShareChatIcon,
  DozNotSyncIcon,
} from "@/components/icons/DozNotIcons";

type BentoZoneId =
  | "abdomen_left"
  | "abdomen_right"
  | "thigh_left"
  | "thigh_right"
  | "arm_left"
  | "arm_right";

const BENTO_ZONES: {
  id: BentoZoneId;
  label: string;
  status: string;
  tone: "next" | "last" | "idle";
  cx: number;
  cy: number;
}[] = [
  { id: "arm_left", label: "Üst Kol Sol", status: "Hazır", tone: "idle", cx: 31, cy: 62 },
  { id: "arm_right", label: "Üst Kol Sağ", status: "Hazır", tone: "idle", cx: 79, cy: 62 },
  {
    id: "abdomen_left",
    label: "Karın Sol",
    status: "Sıradaki",
    tone: "next",
    cx: 46,
    cy: 86,
  },
  {
    id: "abdomen_right",
    label: "Karın Sağ",
    status: "Geçen hafta",
    tone: "last",
    cx: 64,
    cy: 86,
  },
  { id: "thigh_left", label: "Uyluk Sol", status: "2 hafta önce", tone: "idle", cx: 45, cy: 128 },
  { id: "thigh_right", label: "Uyluk Sağ", status: "3 hafta önce", tone: "idle", cx: 65, cy: 128 },
];

const WEIGHT_POINTS = [
  { week: "H1", kg: 94.2, x: 34, y: 26 },
  { week: "H2", kg: 91.8, x: 112, y: 56 },
  { week: "H3", kg: 89.6, x: 190, y: 84 },
  { week: "H4", kg: 89.5, x: 268, y: 85.5 },
  { week: "H5", kg: 89.4, x: 346, y: 87 },
  { week: "H6", kg: 87.9, x: 424, y: 108 },
];

const NAUSEA_LEVELS = [
  { value: 0, label: "Yok" },
  { value: 1, label: "Hafif" },
  { value: 2, label: "Orta" },
  { value: 3, label: "Yoğun" },
];

const CARD_COUNT = 6;

export function AppFeaturesSection() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  // Interactive preview states
  const [prepRoomTemp, setPrepRoomTemp] = useState(true);
  const [prepSyringe, setPrepSyringe] = useState(true);
  const [activeZoneId, setActiveZoneId] = useState<BentoZoneId>("abdomen_left");
  const [nauseaLevel, setNauseaLevel] = useState<number>(1);
  const [waterL, setWaterL] = useState<number>(2.1);
  const [proteinG, setProteinG] = useState<number>(85);

  const activeZone =
    BENTO_ZONES.find((z) => z.id === activeZoneId) ?? BENTO_ZONES[2];

  const waterPct = Math.min(100, (waterL / 2.5) * 100);
  const proteinPct = Math.min(100, (proteinG / 110) * 100);

  function handleCarouselScroll() {
    const el = scrollRef.current;
    if (!el || el.children.length === 0) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let closest = 0;
    let minDist = Number.POSITIVE_INFINITY;
    for (let i = 0; i < el.children.length; i += 1) {
      const child = el.children[i] as HTMLElement;
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(childCenter - center);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    }
    setActiveSlide(closest);
  }

  function scrollToSlide(index: number) {
    const el = scrollRef.current;
    if (!el) return;
    const child = el.children[index] as HTMLElement | undefined;
    if (!child) return;
    child.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
    setActiveSlide(index);
  }

  return (
    <section
      id="ozellikler"
      data-track-section="uygulama-ozellikleri"
      className="mx-auto max-w-[1180px] px-4 sm:px-6 pb-16 sm:pb-24 scroll-mt-20"
    >
      {/* Calm Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-9">
        <div className="max-w-[620px] space-y-2.5">
          <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-accent">
            <Image
              src="/brand/icon-d-emerald.png"
              alt=""
              width={225}
              height={256}
              aria-hidden="true"
              className="h-3.5 w-auto shrink-0"
            />
            <span>iPhone uygulaması · Yakında kapalı betada</span>
          </span>
          <h2 className="font-display text-[32px] sm:text-[42px] leading-[1.08] tracking-[-0.02em] text-ink">
            DozNot uygulamasında seni neler bekliyor?
          </h2>
        </div>

        <a
          href="#fiyat"
          className="inline-flex items-center justify-center self-start lg:self-end min-h-[42px] px-5 rounded-full bg-transparent text-ink border border-ink/18 text-[14px] font-semibold hover:bg-ink hover:text-[#F7F5F0] transition-colors whitespace-nowrap"
        >
          Planları gör
        </a>
      </div>

      {/* Mobile: Horizontal Snap Carousel | Desktop: Asymmetric 2+1 / 2+1 / 2+1 Bento Grid */}
      <div
        ref={scrollRef}
        onScroll={handleCarouselScroll}
        className="flex overflow-x-auto snap-x snap-mandatory gap-4 -mx-4 px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-3 lg:gap-5 lg:mx-0 lg:px-0 lg:pb-0 lg:overflow-visible"
      >
        {/* 1. Haftalık Doz & Flakon Rutini — Wide (2 cols) */}
        <article className="shrink-0 w-[84vw] sm:w-[360px] snap-center lg:w-auto lg:shrink lg:col-span-2 rounded-[24px] bg-surface hairline-border p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="rounded-2xl bg-bg p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-3">
              <span className="h-9 w-9 rounded-xl bg-accent text-[#F7F5F0] inline-flex items-center justify-center shrink-0">
                <DozNotBellIcon className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-ink truncate">
                  Salı · Flakon 3 / 4 zamanı
                </p>
                <p className="text-[12px] text-muted truncate">
                  Mounjaro 5 mg
                </p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((n) => {
                const done = n <= 2;
                const current = n === 3;
                return (
                  <div
                    key={n}
                    className={`rounded-xl py-2.5 text-center ${
                      done
                        ? "bg-accent text-[#F7F5F0]"
                        : current
                          ? "bg-surface text-ink border border-dashed border-accent"
                          : "bg-surface-tinted/80 text-muted"
                    }`}
                  >
                    <span className="block font-mono text-[11px] font-semibold tabular-num">
                      #{n}
                    </span>
                    <span className="block text-[10px] opacity-85 mt-0.5">
                      {done ? "Yapıldı" : current ? "Sırada" : "Bekliyor"}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPrepRoomTemp((v) => !v)}
                aria-pressed={prepRoomTemp}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors ${
                  prepRoomTemp
                    ? "bg-surface text-ink shadow-sm"
                    : "bg-surface-tinted/60 text-muted"
                }`}
              >
                <span
                  className={`h-4 w-4 rounded-full flex items-center justify-center ${
                    prepRoomTemp
                      ? "bg-accent text-[#F7F5F0]"
                      : "bg-surface border border-ink/20"
                  }`}
                >
                  {prepRoomTemp ? <DozNotCheckIcon /> : null}
                </span>
                Oda sıcaklığı
              </button>

              <button
                type="button"
                onClick={() => setPrepSyringe((v) => !v)}
                aria-pressed={prepSyringe}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors ${
                  prepSyringe
                    ? "bg-surface text-ink shadow-sm"
                    : "bg-surface-tinted/60 text-muted"
                }`}
              >
                <span
                  className={`h-4 w-4 rounded-full flex items-center justify-center ${
                    prepSyringe
                      ? "bg-accent text-[#F7F5F0]"
                      : "bg-surface border border-ink/20"
                  }`}
                >
                  {prepSyringe ? <DozNotCheckIcon /> : null}
                </span>
                Yeni enjektör
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="font-display text-[24px] leading-tight text-ink">
              Haftalık Doz & Flakon Rutini
            </h3>
            <p className="text-[14.5px] text-muted">
              Kalem ve 4 flakon düzenini tek ekranda hatırlatmalarla takip et.
            </p>
          </div>
        </article>

        {/* 2. Enjeksiyon Bölgesi Rotasyonu — Tall (1 col) */}
        <article className="shrink-0 w-[84vw] sm:w-[360px] snap-center lg:w-auto lg:shrink lg:col-span-1 rounded-[24px] bg-surface hairline-border p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="rounded-2xl bg-bg p-4 flex flex-col items-center gap-2">
            <div className="w-full flex items-center justify-between text-[12px]">
              <span className="font-semibold text-ink">{activeZone.label}</span>
              <span
                className={`font-medium ${
                  activeZone.tone === "next"
                    ? "text-accent"
                    : activeZone.tone === "last"
                      ? "text-warn"
                      : "text-muted"
                }`}
              >
                {activeZone.status}
              </span>
            </div>

            <svg
              viewBox="0 0 110 168"
              className="w-[116px] h-auto select-none"
              aria-label="Enjeksiyon bölgesi rotasyon şeması"
            >
              <circle cx="55" cy="18" r="11" fill="#E6E2D8" />
              <path
                d="M32 38 C32 32, 78 32, 78 38 L84 92 L72 92 L68 56 L68 102 L73 162 L59 162 L55 112 L51 162 L37 162 L42 102 L42 56 L38 92 L26 92 Z"
                fill="#E6E2D8"
                strokeLinejoin="round"
              />
              {BENTO_ZONES.map((z) => {
                const isSelected = z.id === activeZoneId;
                const fill =
                  z.tone === "next"
                    ? isSelected
                      ? "#1B5E4B"
                      : "#CDE5DB"
                    : z.tone === "last"
                      ? "#F1D4A7"
                      : isSelected
                        ? "#1B5E4B"
                        : "#FFFFFF";
                const stroke =
                  z.tone === "last"
                    ? "#B45309"
                    : z.tone === "next" || isSelected
                      ? "#1B5E4B"
                      : "#4E5D57";
                return (
                  <g
                    key={z.id}
                    className="cursor-pointer"
                    onMouseEnter={() => setActiveZoneId(z.id)}
                    onClick={() => setActiveZoneId(z.id)}
                  >
                    {z.tone === "next" ? (
                      <circle
                        cx={z.cx}
                        cy={z.cy}
                        r="11"
                        fill="none"
                        stroke="#1B5E4B"
                        strokeOpacity="0.3"
                        strokeWidth="1.5"
                      />
                    ) : null}
                    <circle
                      cx={z.cx}
                      cy={z.cy}
                      r={isSelected ? 7.5 : 6}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth="1.7"
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="space-y-1">
            <h3 className="font-display text-[23px] leading-tight text-ink">
              Bölge Rotasyonu
            </h3>
            <p className="text-[14px] text-muted">
              Geçen haftaki noktayı otomatik gösterir; sıradakini unutturmaz.
            </p>
          </div>
        </article>

        {/* 3. Kilo Eğrisi & Plato Takibi — Wide (2 cols) */}
        <article className="shrink-0 w-[84vw] sm:w-[360px] snap-center lg:w-auto lg:shrink lg:col-span-2 rounded-[24px] bg-surface hairline-border p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="rounded-2xl bg-bg p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="font-mono font-semibold text-accent tabular-num">
                94,2 → 87,9 kg
              </span>
              <span className="text-warn font-semibold">
                Plato (3 hafta)
              </span>
            </div>

            <svg
              viewBox="0 0 460 136"
              className="w-full h-auto"
              aria-label="Haftalık kilo eğrisi ve 3 haftalık plato bölgesi grafiği"
            >
              <rect
                x="172"
                y="14"
                width="192"
                height="98"
                rx="10"
                fill="#B45309"
                fillOpacity="0.09"
              />
              <path
                d="M 34 26 L 112 56 L 190 84 L 268 85.5 L 346 87 L 424 108 L 424 116 L 34 116 Z"
                fill="#1B5E4B"
                fillOpacity="0.07"
              />
              <path
                d="M 34 26 L 112 56 L 190 84 L 268 85.5 L 346 87 L 424 108"
                fill="none"
                stroke="#1B5E4B"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {WEIGHT_POINTS.map((p, idx) => {
                const inPlateau = idx >= 2 && idx <= 4;
                return (
                  <g key={p.week}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={4.2}
                      fill={inPlateau ? "#B45309" : "#1B5E4B"}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <text
                      x={p.x}
                      y={p.y - 10}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="#14211D"
                      className="tabular-num"
                    >
                      {p.kg.toFixed(1).replace(".", ",")}
                    </text>
                    <text
                      x={p.x}
                      y={130}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#4E5D57"
                    >
                      {p.week}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="space-y-1">
            <h3 className="font-display text-[24px] leading-tight text-ink">
              Kilo Eğrisi & Plato Takibi
            </h3>
            <p className="text-[14.5px] text-muted">
              Haftalık eğilimi ve sabit seyreden haftaları tek bakışta gör.
            </p>
          </div>
        </article>

        {/* 4. Yan Etki, Su & Protein — Square (1 col) */}
        <article className="shrink-0 w-[84vw] sm:w-[360px] snap-center lg:w-auto lg:shrink lg:col-span-1 rounded-[24px] bg-surface hairline-border p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="rounded-2xl bg-bg p-4 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-semibold text-ink">Bulantı / his</span>
                <span className="font-mono text-muted tabular-num">
                  {nauseaLevel}/3
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {NAUSEA_LEVELS.map((lvl) => {
                  const active = nauseaLevel === lvl.value;
                  return (
                    <button
                      key={lvl.value}
                      type="button"
                      onClick={() => setNauseaLevel(lvl.value)}
                      aria-pressed={active}
                      className={`py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                        active
                          ? "bg-accent text-[#F7F5F0]"
                          : "bg-surface text-muted"
                      }`}
                    >
                      {lvl.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-semibold text-ink">Su</span>
                <div className="inline-flex items-center gap-2">
                  <span className="font-mono text-ink font-semibold tabular-num">
                    {waterL.toFixed(1).replace(".", ",")} / 2,5 L
                  </span>
                  <button
                    type="button"
                    aria-label="Su miktarını artır"
                    onClick={() =>
                      setWaterL((v) =>
                        v >= 3.5 ? 1.5 : Math.round((v + 0.2) * 10) / 10
                      )
                    }
                    className="h-6 w-6 rounded-full bg-accent text-[#F7F5F0] inline-flex items-center justify-center active:scale-90 transition-transform"
                  >
                    <DozNotPlusIcon className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-tinted overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-200"
                  style={{ width: `${waterPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-semibold text-ink">Protein</span>
                <div className="inline-flex items-center gap-2">
                  <span className="font-mono text-ink font-semibold tabular-num">
                    {proteinG} / 110 g
                  </span>
                  <button
                    type="button"
                    aria-label="Protein miktarını artır"
                    onClick={() =>
                      setProteinG((v) => (v >= 140 ? 60 : v + 10))
                    }
                    className="h-6 w-6 rounded-full bg-ink text-[#F7F5F0] inline-flex items-center justify-center active:scale-90 transition-transform"
                  >
                    <DozNotPlusIcon className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-tinted overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D19A44] transition-all duration-200"
                  style={{ width: `${proteinPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="font-display text-[23px] leading-tight text-ink">
              Yan Etki, Su & Protein
            </h3>
            <p className="text-[14px] text-muted">
              Kalori saymadan su, protein ve hislerini tek dokunuşla kaydet.
            </p>
          </div>
        </article>

        {/* 5. Doktor Randevusu İçin 1 Sayfalık PDF — Wide (2 cols) */}
        <article className="shrink-0 w-[84vw] sm:w-[360px] snap-center lg:w-auto lg:shrink lg:col-span-2 rounded-[24px] bg-surface-tinted/70 hairline-border p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-8">
              <div className="rounded-xl bg-surface p-4 shadow-[0_14px_30px_-14px_rgba(16,29,25,0.2)] sm:rotate-[-1deg] hover:rotate-0 transition-transform duration-300 space-y-3">
                <div className="flex items-center justify-between pb-2 hairline-b">
                  <div className="inline-flex items-center gap-2">
                    <Image
                      src="/brand/icon-d-emerald.png"
                      alt=""
                      width={225}
                      height={256}
                      aria-hidden="true"
                      className="h-[18px] w-auto shrink-0"
                    />
                    <span className="text-[12px] font-semibold text-ink">
                      Hekim Özeti · A4 PDF
                    </span>
                  </div>
                  <span className="font-mono text-[10.5px] font-semibold text-accent tabular-num">
                    4/4 uyum
                  </span>
                </div>

                <svg viewBox="0 0 260 40" className="w-full h-9" aria-hidden="true">
                  <path
                    d="M 6 8 L 70 16 L 134 23 L 198 23 L 254 33"
                    fill="none"
                    stroke="#1B5E4B"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <circle cx="6" cy="8" r="3" fill="#1B5E4B" />
                  <circle cx="134" cy="23" r="3" fill="#B45309" />
                  <circle cx="254" cy="33" r="3.5" fill="#1B5E4B" />
                </svg>

                <div className="flex items-center justify-between text-[11px] text-muted pt-1.5 hairline-t">
                  <span className="font-mono font-semibold text-ink tabular-num">
                    -3,6 kg
                  </span>
                  <span>Su ort. 2,3 L</span>
                  <span>Tıbbi cihaz değildir</span>
                </div>
              </div>
            </div>

            <div className="sm:col-span-4 flex sm:flex-col gap-2">
              <span className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-surface text-[12.5px] font-semibold text-ink shadow-sm whitespace-nowrap">
                <DozNotShareChatIcon className="h-3.5 w-3.5 text-accent" />
                WhatsApp
              </span>
              <span className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-surface text-[12.5px] font-semibold text-ink shadow-sm whitespace-nowrap">
                <DozNotMailIcon className="h-3.5 w-3.5 text-accent" />
                E-posta
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="font-display text-[24px] leading-tight text-ink">
              1 Sayfalık Doktor PDF Raporu
            </h3>
            <p className="text-[14.5px] text-muted">
              Son 30–90 günün özetini tek tıkla oluşturup hekiminle paylaş.
            </p>
          </div>
        </article>

        {/* 6. %100 Cihaz İçi & iCloud Gizliliği — Dark High-Contrast Card (1 col) */}
        <article className="shrink-0 w-[84vw] sm:w-[360px] snap-center lg:w-auto lg:shrink lg:col-span-1 rounded-[24px] bg-dark-canvas text-[#F7F5F0] p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-device">
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.08] px-3.5 py-2.5">
              <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold">
                <DozNotPhoneIcon className="h-4 w-4 text-[#98D6BF]" />
                Kendi iPhone&apos;un
              </span>
              <DozNotSyncIcon className="h-3.5 w-3.5 text-[#E3B363] shrink-0" />
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-accent/40 px-3.5 py-2.5">
              <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold">
                <DozNotCloudLockIcon className="h-4 w-4 text-[#98D6BF]" />
                Kişisel Şifreli iCloud&apos;un
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-red-500/12 px-3.5 py-2">
              <span className="inline-flex items-center gap-2 text-[11.5px] text-[#F7F5F0]/70 line-through">
                <DozNotNoServerIcon className="h-3.5 w-3.5 text-red-300 shrink-0" />
                Bizim Sunucularımız: Veri Yok
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="font-display text-[23px] leading-tight text-[#F7F5F0]">
              %100 Gizlilik
            </h3>
            <p className="text-[14px] text-[#F7F5F0]/75">
              Hesap zorunluluğu yok; istersen sadece duyuru e-postası
              bırakırsın.
            </p>
          </div>
        </article>
      </div>

      {/* Mobile 6-dot Pagination Indicator */}
      <div
        className="flex lg:hidden items-center justify-center gap-2 mt-3"
        aria-label="Özellik kartları göstergesi"
      >
        {Array.from({ length: CARD_COUNT }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => scrollToSlide(i)}
            aria-label={`${i + 1}. özelliği göster`}
            aria-current={activeSlide === i ? "true" : undefined}
            className={`h-2 rounded-full transition-all ${
              activeSlide === i ? "w-5 bg-accent" : "w-2 bg-[#14211D]/20"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
