"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  DozCheck,
  DozDoctorReport,
  DozHydration,
  DozLogClock,
  DozPdfExport,
  DozReminder,
  DozSiteTarget,
  DozVial,
  DozWarnBadge,
} from "@/components/icons/DozNotIcons";
import { trackSmokeEvent } from "@/lib/analytics";

type PreviewTab = "vials" | "rotation" | "pdf";

type InjectionZoneId =
  | "abdomen_left"
  | "abdomen_right"
  | "thigh_left"
  | "thigh_right"
  | "arm_left"
  | "arm_right";

const ZONES: {
  id: InjectionZoneId;
  label: string;
  lastUsed: string;
  suggested?: boolean;
}[] = [
  { id: "abdomen_left", label: "Karın Sol", lastUsed: "7 gün önce" },
  {
    id: "abdomen_right",
    label: "Karın Sağ",
    lastUsed: "14 gün önce",
    suggested: true,
  },
  { id: "thigh_left", label: "Uyluk Sol", lastUsed: "21 gün önce" },
  { id: "thigh_right", label: "Uyluk Sağ", lastUsed: "28 gün önce" },
  { id: "arm_left", label: "Üst Kol Sol", lastUsed: "Kayıt yok" },
  { id: "arm_right", label: "Üst Kol Sağ", lastUsed: "Kayıt yok" },
];

const INITIAL_CHECKLIST = [
  { id: "syringe", label: "Steril enjektör hazır (kutudan çıkmaz)", done: true },
  { id: "alcohol", label: "Alkollü mendil ve pamuk kontrolü", done: true },
  { id: "sharps", label: "Atık kutusu ve soğuk zincir kontrolü", done: false },
];

export function PhonePreviewCard() {
  const [activeTab, setActiveTab] = useState<PreviewTab>("vials");
  const [checklist, setChecklist] = useState(INITIAL_CHECKLIST);
  const [activeZone, setActiveZone] = useState<InjectionZoneId>("abdomen_right");
  const [isInteracting, setIsInteracting] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const tabs: { id: PreviewTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "vials",
      label: "4 Flakon",
      icon: <DozVial className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />,
    },
    {
      id: "rotation",
      label: "Rotasyon",
      icon: <DozSiteTarget className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />,
    },
    {
      id: "pdf",
      label: "Doktor PDF",
      icon: <DozDoctorReport className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />,
    },
  ];

  const selectedZoneMeta = ZONES.find((z) => z.id === activeZone) ?? ZONES[1];
  const completedCount = checklist.filter((c) => c.done).length;

  function toggleChecklist(id: string) {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (typeof window === "undefined") return;
    if (window.innerWidth < 1024) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const stage = stageRef.current;
    const body = bodyRef.current;
    if (!stage || !body) return;

    const rect = stage.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));

    // Ultra-subtle micro-tilt centered on resting angle
    const ry = -4.5 + nx * 2.0;
    const rx = 1.8 - ny * 1.3;
    const glareX = 24 + nx * 12;
    const glareY = 14 + ny * 10;

    if (!isInteracting) setIsInteracting(true);
    body.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    body.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    body.style.setProperty("--glare-x", `${glareX.toFixed(1)}%`);
    body.style.setProperty("--glare-y", `${glareY.toFixed(1)}%`);
  }

  function handleMouseLeave() {
    const body = bodyRef.current;
    setIsInteracting(false);
    if (!body) return;
    body.style.setProperty("--ry", "-4.5deg");
    body.style.setProperty("--rx", "1.8deg");
    body.style.setProperty("--glare-x", "24%");
    body.style.setProperty("--glare-y", "14%");
  }

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="iphone-stage select-none w-full max-w-[344px] mx-auto lg:ml-auto lg:mr-2 px-2 py-2 sm:py-3"
    >
      {/* Grounded emerald-tinted studio shadow */}
      <div className="iphone-floor-shadow" aria-hidden="true" />

      {/* 3D tilting chassis wrapper */}
      <div
        ref={bodyRef}
        data-interactive={isInteracting ? "true" : "false"}
        className="iphone-3d-body"
      >
        {/* Extruded 3D side wall depth */}
        <div className="iphone-depth-edge" aria-hidden="true" />

        {/* Physical titanium hardware buttons aligned to tall iPhone chassis */}
        <span className="iphone-btn-left top-[116px] h-[26px]" aria-hidden="true" />
        <span className="iphone-btn-left top-[168px] h-[48px]" aria-hidden="true" />
        <span className="iphone-btn-left top-[228px] h-[48px]" aria-hidden="true" />
        <span className="iphone-btn-right top-[192px] h-[72px]" aria-hidden="true" />

        {/* Outer sculpted titanium frame */}
        <div className="iphone-chassis-rim">
          {/* Subtle top/bottom antenna band notches */}
          <span
            className="pointer-events-none absolute left-[24%] top-0 h-[3.5px] w-[5px] bg-[#0B1210]/70"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute right-[24%] bottom-0 h-[3.5px] w-[5px] bg-[#0B1210]/70"
            aria-hidden="true"
          />

          {/* Inner black OLED glass bezel */}
          <div className="relative rounded-[46px] bg-[#0C1210] p-[10px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
            {/* Running iOS app screen (~1 : 2.05 authentic iPhone proportions) */}
            <div className="relative rounded-[36px] bg-[#F7F5F0] text-ink overflow-hidden flex flex-col justify-between min-h-[640px] shadow-[inset_0_0_0_1px_rgba(20,33,29,0.06)]">
              {/* Non-interactive glass specular reflection */}
              <div className="iphone-glass-sheen" aria-hidden="true" />

              {/* Top screen area: Status bar + Dynamic Island + Segmented Control */}
              <div className="px-3.5 pt-2.5 pb-2">
                {/* Authentic iOS Status Bar with Dynamic Island */}
                <div className="relative flex items-center justify-between h-[30px] px-1.5 mb-3">
                  <span className="font-sans text-[12px] font-semibold tracking-[-0.01em] text-ink tabular-num">
                    09:41
                  </span>

                  {/* Dynamic Island pill with sapphire lens ring */}
                  <div
                    aria-hidden="true"
                    className="absolute left-1/2 -translate-x-1/2 top-0.5 h-[26px] w-[92px] rounded-full bg-[#070B0A] flex items-center justify-end pr-2.5 shadow-[0_2px_6px_rgba(0,0,0,0.22),inset_0_0_0_0.5px_rgba(255,255,255,0.09)]"
                  >
                    <span className="h-[10px] w-[10px] rounded-full bg-[#101826] ring-1 ring-white/10 flex items-center justify-center">
                      <span className="h-[4px] w-[4px] rounded-full bg-[#244E6B]/80" />
                    </span>
                  </div>

                  {/* Crisp SVG signal, Wi-Fi and battery indicators */}
                  <div
                    className="flex items-center gap-1.5 text-ink"
                    aria-hidden="true"
                  >
                    <svg width="14" height="9" viewBox="0 0 15 10" fill="currentColor">
                      <rect x="0" y="6.5" width="2.4" height="3.5" rx="0.7" />
                      <rect x="4" y="4.5" width="2.4" height="5.5" rx="0.7" />
                      <rect x="8" y="2.2" width="2.4" height="7.8" rx="0.7" />
                      <rect x="12" y="0" width="2.4" height="10" rx="0.7" />
                    </svg>
                    <svg width="12" height="9" viewBox="0 0 13 10" fill="none">
                      <path
                        d="M1 3.2C4.2 0.3 8.8 0.3 12 3.2M3.2 5.7C5.1 4 7.9 4 9.8 5.7"
                        stroke="currentColor"
                        strokeWidth="1.35"
                        strokeLinecap="round"
                      />
                      <circle cx="6.5" cy="8.3" r="1.15" fill="currentColor" />
                    </svg>
                    <svg width="19" height="9" viewBox="0 0 20 10" fill="none">
                      <rect
                        x="0.6"
                        y="0.6"
                        width="16"
                        height="8.8"
                        rx="2.3"
                        stroke="currentColor"
                        strokeOpacity="0.45"
                        strokeWidth="1"
                      />
                      <rect
                        x="2"
                        y="2"
                        width="11.5"
                        height="6"
                        rx="1.2"
                        fill="#1B5E4B"
                      />
                      <path
                        d="M18.2 3.2V6.8C19 6.5 19.4 5.8 19.4 5C19.4 4.2 19 3.5 18.2 3.2Z"
                        fill="currentColor"
                        fillOpacity="0.45"
                      />
                    </svg>
                  </div>
                </div>

                {/* Native iOS Segmented Control */}
                <div
                  role="tablist"
                  aria-label="DozNot uygulama önizleme sekmeleri"
                  className="grid grid-cols-3 gap-0.5 p-1 rounded-[13px] bg-[#E8E4DA] shadow-[inset_0_1px_2px_rgba(20,33,29,0.08)]"
                >
                  {tabs.map((tab) => {
                    const isSelected = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        type="button"
                        id={`tab-${tab.id}`}
                        aria-selected={isSelected}
                        aria-controls={`panel-${tab.id}`}
                        onClick={() => {
                          setActiveTab(tab.id);
                          trackSmokeEvent("preview_tab_click", { target: tab.label });
                        }}
                        className={`min-h-[34px] px-1 rounded-[9px] text-[10.5px] font-semibold inline-flex items-center justify-center gap-1 transition-all whitespace-nowrap ${
                          isSelected
                            ? "bg-surface text-ink shadow-[0_2px_6px_rgba(20,33,29,0.12),0_0_0_0.5px_rgba(20,33,29,0.05)]"
                            : "text-muted hover:text-ink"
                        }`}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Tab Panel */}
              <div className="flex-1 px-3.5 pt-2.5 pb-2.5 flex flex-col justify-between">
                {activeTab === "vials" ? (
                  <div
                    role="tabpanel"
                    id="panel-vials"
                    aria-labelledby="tab-vials"
                    className="flex-1 flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2 px-0.5">
                        <div>
                          <p className="text-[11px] font-medium text-muted">
                            Mevcut kutu · Örnek görünüm
                          </p>
                          <h3 className="font-display text-[22px] leading-tight text-ink">
                            Mounjaro 5 mg
                          </h3>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-accent-soft text-accent font-mono text-[11px] font-semibold tabular-num whitespace-nowrap">
                          2 / 4
                        </span>
                      </div>

                      {/* 4 Tactile Vial Cards */}
                      <div className="grid grid-cols-4 gap-1.5">
                        {[1, 2, 3, 4].map((num) => {
                          const used = num <= 2;
                          const next = num === 3;
                          return (
                            <div
                              key={num}
                              className={`rounded-2xl py-2.5 px-1 text-center border transition-colors ${
                                used
                                  ? "bg-gradient-to-b from-[#216E58] to-[#174F3F] text-[#F7F5F0] border-[#174F3F] shadow-[0_6px_14px_-6px_rgba(27,94,75,0.55),inset_0_1px_0_rgba(255,255,255,0.2)]"
                                  : next
                                    ? "bg-surface text-ink border-accent border-dashed shadow-[0_2px_8px_-2px_rgba(20,33,29,0.08)]"
                                    : "bg-[#EAE6DC] text-muted border-transparent"
                              }`}
                            >
                              <svg
                                width="20"
                                height="28"
                                viewBox="0 0 22 30"
                                fill="none"
                                className="mx-auto mb-1"
                                aria-hidden="true"
                              >
                                <rect
                                  x="6"
                                  y="1.5"
                                  width="10"
                                  height="3.5"
                                  rx="1"
                                  fill={used ? "#E3B363" : "currentColor"}
                                  opacity={used ? 1 : 0.35}
                                />
                                <rect
                                  x="3.5"
                                  y="6.5"
                                  width="15"
                                  height="21.5"
                                  rx="3.5"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  fill={used ? "rgba(255,255,255,0.16)" : "none"}
                                />
                                <line
                                  x1="6.5"
                                  y1="17"
                                  x2="15.5"
                                  y2="17"
                                  stroke="currentColor"
                                  strokeWidth="1.2"
                                  opacity={0.45}
                                />
                              </svg>
                              <span className="block font-mono text-[10.5px] font-semibold tabular-num">
                                #{num}
                              </span>
                              <span className="block text-[9px] opacity-85">
                                {used ? "Yapıldı" : next ? "Sırada" : "Bekliyor"}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex items-start gap-2 rounded-2xl bg-[#F4E6D6] border border-warn/15 px-3 py-2.5 text-[11px] leading-snug text-ink">
                        <DozWarnBadge
                          className="h-4 w-4 text-warn shrink-0 mt-0.5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span>
                          Türkiye kutusu <strong>KwikPen değil</strong>; 4 tek
                          kullanımlık flakon içerir ve kutudan enjektör çıkmaz.
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between px-0.5">
                          <p className="text-[11px] font-semibold text-muted">
                            Hazırlık kontrol listesi
                          </p>
                          <span className="font-mono text-[10.5px] font-medium text-accent tabular-num">
                            {completedCount}/3
                          </span>
                        </div>
                        {checklist.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleChecklist(item.id)}
                            aria-pressed={item.done}
                            className="w-full text-left flex items-center gap-2 rounded-xl bg-surface px-2.5 py-2.5 shadow-[0_1px_2px_rgba(20,33,29,0.05),0_0_0_1px_rgba(20,33,29,0.07)] hover:bg-[#FCFBF8] transition-colors"
                          >
                            <span
                              className={`h-[17px] w-[17px] rounded-[5px] inline-flex items-center justify-center shrink-0 border transition-colors ${
                                item.done
                                  ? "bg-accent border-accent text-[#F7F5F0]"
                                  : "border-ink/25 bg-bg"
                              }`}
                            >
                              {item.done ? (
                                <DozCheck className="h-3 w-3" strokeWidth={2.7} />
                              ) : null}
                            </span>
                            <span
                              className={`text-[11.5px] leading-snug ${
                                item.done ? "text-muted line-through" : "text-ink"
                              }`}
                            >
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Compact reminder card filling tall iPhone viewport naturally */}
                    <div className="flex items-center gap-2.5 rounded-2xl bg-surface px-3 py-2.5 shadow-[0_1px_3px_rgba(20,33,29,0.05),0_0_0_1px_rgba(20,33,29,0.06)]">
                      <span className="h-8 w-8 rounded-xl bg-accent-soft text-accent inline-flex items-center justify-center shrink-0">
                        <DozReminder className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold text-ink truncate">
                          Sonraki hatırlatma
                        </p>
                        <p className="text-[10.5px] text-muted font-mono tabular-num">
                          Pazar 20:00 · Flakon #3
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}

                {activeTab === "rotation" ? (
                  <div
                    role="tabpanel"
                    id="panel-rotation"
                    aria-labelledby="tab-rotation"
                    className="flex-1 flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2 px-0.5">
                        <div>
                          <p className="text-[11px] font-medium text-muted">
                            Enjeksiyon bölgesi rotasyonu
                          </p>
                          <h3 className="font-display text-[22px] leading-tight text-ink">
                            Son: Karın Sol
                          </h3>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-surface text-ink hairline-border text-[10.5px] font-medium whitespace-nowrap shadow-sm">
                          7 gün önce
                        </span>
                      </div>

                      <div className="grid grid-cols-12 gap-2 items-center bg-surface rounded-2xl p-2.5 shadow-[0_1px_3px_rgba(20,33,29,0.05),0_0_0_1px_rgba(20,33,29,0.07)]">
                        <div className="col-span-5 flex justify-center">
                          <svg
                            viewBox="0 0 110 190"
                            className="w-full max-w-[96px] h-auto"
                            aria-label="Enjeksiyon bölgesi şeması"
                          >
                            <circle
                              cx="55"
                              cy="18"
                              r="12"
                              fill="#EFECE4"
                              stroke="#14211D"
                              strokeOpacity="0.22"
                              strokeWidth="1.5"
                            />
                            <path
                              d="M32 40 C32 34, 78 34, 78 40 L84 96 L72 96 L68 58 L68 106 L74 176 L59 176 L55 118 L51 176 L36 176 L42 106 L42 58 L38 96 L26 96 Z"
                              fill="#EFECE4"
                              stroke="#14211D"
                              strokeOpacity="0.2"
                              strokeWidth="1.5"
                              strokeLinejoin="round"
                            />
                            <circle
                              cx="32"
                              cy="64"
                              r="6"
                              className="cursor-pointer transition-colors"
                              fill={activeZone === "arm_left" ? "#1B5E4B" : "#FFFFFF"}
                              stroke={activeZone === "arm_left" ? "#1B5E4B" : "#4E5D57"}
                              strokeWidth="1.6"
                              onClick={() => setActiveZone("arm_left")}
                            />
                            <circle
                              cx="78"
                              cy="64"
                              r="6"
                              className="cursor-pointer transition-colors"
                              fill={activeZone === "arm_right" ? "#1B5E4B" : "#FFFFFF"}
                              stroke={activeZone === "arm_right" ? "#1B5E4B" : "#4E5D57"}
                              strokeWidth="1.6"
                              onClick={() => setActiveZone("arm_right")}
                            />
                            <circle
                              cx="47"
                              cy="88"
                              r="7"
                              className="cursor-pointer transition-colors"
                              fill={activeZone === "abdomen_left" ? "#B45309" : "#F3DEC0"}
                              stroke="#B45309"
                              strokeWidth="1.6"
                              onClick={() => setActiveZone("abdomen_left")}
                            />
                            <circle
                              cx="63"
                              cy="88"
                              r="7.5"
                              className="cursor-pointer transition-colors"
                              fill={activeZone === "abdomen_right" ? "#1B5E4B" : "#D4EAE1"}
                              stroke="#1B5E4B"
                              strokeWidth="1.8"
                              onClick={() => setActiveZone("abdomen_right")}
                            />
                            <circle
                              cx="46"
                              cy="132"
                              r="6.5"
                              className="cursor-pointer transition-colors"
                              fill={activeZone === "thigh_left" ? "#1B5E4B" : "#FFFFFF"}
                              stroke={activeZone === "thigh_left" ? "#1B5E4B" : "#4E5D57"}
                              strokeWidth="1.6"
                              onClick={() => setActiveZone("thigh_left")}
                            />
                            <circle
                              cx="64"
                              cy="132"
                              r="6.5"
                              className="cursor-pointer transition-colors"
                              fill={activeZone === "thigh_right" ? "#1B5E4B" : "#FFFFFF"}
                              stroke={activeZone === "thigh_right" ? "#1B5E4B" : "#4E5D57"}
                              strokeWidth="1.6"
                              onClick={() => setActiveZone("thigh_right")}
                            />
                          </svg>
                        </div>

                        <div className="col-span-7 space-y-1.5">
                          {ZONES.map((zone) => {
                            const selected = zone.id === activeZone;
                            return (
                              <button
                                key={zone.id}
                                type="button"
                                onClick={() => setActiveZone(zone.id)}
                                className={`w-full text-left px-2 py-1.5 rounded-lg text-[11px] flex items-center justify-between transition-colors ${
                                  selected
                                    ? "bg-accent text-[#F7F5F0] shadow-sm"
                                    : "bg-bg text-ink hover:bg-surface-tinted"
                                }`}
                              >
                                <span className="font-medium truncate">
                                  {zone.label}
                                </span>
                                <span
                                  className={`font-mono text-[9.5px] shrink-0 ml-1 tabular-num ${
                                    selected ? "text-[#F7F5F0]/85" : "text-muted"
                                  }`}
                                >
                                  {zone.suggested
                                    ? "Sıradaki"
                                    : zone.lastUsed.replace(" gün önce", "g")}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="rounded-2xl bg-accent-soft px-3 py-2.5 text-[11px] leading-snug text-ink">
                        Seçili bölge: <strong>{selectedZoneMeta.label}</strong> (
                        {selectedZoneMeta.lastUsed}). Şema yalnızca kişisel
                        rotasyon kaydı tutmanız içindir.
                      </div>
                    </div>

                    {/* Recent 2 logs mini card */}
                    <div className="rounded-2xl bg-surface p-3 shadow-[0_1px_3px_rgba(20,33,29,0.05),0_0_0_1px_rgba(20,33,29,0.06)] space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                        <DozLogClock className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
                        <span>Son 2 kayıt</span>
                      </div>
                      <div className="space-y-1.5 text-[11px]">
                        <div className="flex items-center justify-between pb-1.5 hairline-b">
                          <span className="font-medium text-ink">Karın Sol · Flakon #2</span>
                          <span className="font-mono text-[10px] text-muted tabular-num">22 Ara</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-ink">Karın Sağ · Flakon #1</span>
                          <span className="font-mono text-[10px] text-muted tabular-num">15 Ara</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}

                {activeTab === "pdf" ? (
                  <div
                    role="tabpanel"
                    id="panel-pdf"
                    aria-labelledby="tab-pdf"
                    className="flex-1 flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2 px-0.5">
                        <div>
                          <p className="text-[11px] font-medium text-muted">
                            1 sayfalık hekim özeti
                          </p>
                          <h3 className="font-display text-[22px] leading-tight text-ink">
                            Aralık 2026 Raporu
                          </h3>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-ink text-[#F7F5F0] font-mono text-[10px] font-medium whitespace-nowrap shrink-0">
                          PDF · A4
                        </span>
                      </div>

                      <div className="rounded-2xl bg-surface p-3.5 shadow-[0_6px_18px_-8px_rgba(20,33,29,0.16),0_0_0_1px_rgba(20,33,29,0.08)] space-y-3.5">
                        <div className="flex items-center justify-between pb-2 hairline-b text-[10.5px] font-mono text-muted tabular-num">
                          <span className="inline-flex items-center gap-1.5 text-ink font-sans font-semibold">
                            <Image
                              src="/brand/icon-d-emerald.png"
                              alt=""
                              width={225}
                              height={256}
                              aria-hidden="true"
                              className="h-[15px] w-auto shrink-0"
                            />
                            <span>Örnek hasta notu</span>
                          </span>
                          <span>Son 4 hafta</span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-ink">
                              Kilo eğilimi
                            </span>
                            <span className="font-mono text-accent font-semibold tabular-num">
                              96,0 → 92,4 (-3,6 kg)
                            </span>
                          </div>
                          <svg
                            viewBox="0 0 240 62"
                            className="w-full h-14"
                            aria-hidden="true"
                          >
                            <line
                              x1="0"
                              y1="16"
                              x2="240"
                              y2="16"
                              stroke="#14211D"
                              strokeOpacity="0.08"
                              strokeDasharray="3 3"
                            />
                            <line
                              x1="0"
                              y1="44"
                              x2="240"
                              y2="44"
                              stroke="#14211D"
                              strokeOpacity="0.08"
                              strokeDasharray="3 3"
                            />
                            <path
                              d="M 8 14 L 82 25 L 158 36 L 232 48 L 232 60 L 8 60 Z"
                              fill="rgba(27, 94, 75, 0.08)"
                            />
                            <path
                              d="M 8 14 L 82 25 L 158 36 L 232 48"
                              fill="none"
                              stroke="#1B5E4B"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <circle cx="8" cy="14" r="3.5" fill="#1B5E4B" />
                            <circle cx="82" cy="25" r="3.5" fill="#1B5E4B" />
                            <circle cx="158" cy="36" r="3.5" fill="#1B5E4B" />
                            <circle cx="232" cy="48" r="4" fill="#B45309" />
                          </svg>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-0.5">
                          <div className="rounded-xl bg-bg p-2.5">
                            <div className="flex items-center gap-1 text-[10px] text-muted">
                              <DozHydration
                                className="h-3.5 w-3.5 text-accent"
                                strokeWidth={1.8}
                              />
                              <span>Su ortalaması</span>
                            </div>
                            <p className="font-mono text-[13px] font-semibold text-ink tabular-num mt-0.5">
                              2,3 L / gün
                            </p>
                          </div>
                          <div className="rounded-xl bg-bg p-2.5">
                            <p className="text-[10px] text-muted">
                              Yan etki kaydı
                            </p>
                            <p className="font-mono text-[13px] font-semibold text-ink tabular-num mt-0.5">
                              1 hafif not
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 hairline-t text-[11px]">
                          <span className="text-muted">Aylık harcama kaydı</span>
                          <span className="font-mono font-semibold text-ink tabular-num">
                            ₺16.031,91
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] leading-snug text-muted px-0.5">
                        PDF doğrudan cihazınızda üretilir; DozNot sunucusuna hiç
                        yüklenmez. Tıbbi cihaz çıktısı değildir.
                      </p>
                    </div>

                    {/* Non-clickable subtle iOS preview action bar */}
                    <div
                      aria-hidden="true"
                      className="flex items-center justify-center gap-2 rounded-2xl bg-accent/10 border border-accent/20 px-3 py-2.5 text-[11px] font-semibold text-accent"
                    >
                      <DozPdfExport className="h-4 w-4" strokeWidth={1.8} />
                      <span>1 sayfa hazır · Cihazda PDF oluştur</span>
                    </div>
                  </div>
                ) : null}

                {/* Footer metadata + authentic iOS Home Indicator */}
                <div className="pt-3 mt-2 space-y-2.5">
                  <div className="pt-2.5 hairline-t flex items-center justify-between text-[10px] text-muted">
                    <span>Cihaz içi önizleme</span>
                    <span className="font-mono tabular-num">
                      iOS 17+ · iCloud
                    </span>
                  </div>
                  <div
                    className="mx-auto h-[4px] w-[104px] rounded-full bg-ink/25"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
