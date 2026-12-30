"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DozClose,
  DozExportCsv,
  DozLogout,
  DozRefresh,
} from "@/components/icons/DozNotIcons";
import type { AdminStatsSummary, SmokeEventRecord } from "@/lib/storage";
import { formatPercent } from "@/lib/format";
import { AdminPriceManager } from "./AdminPriceManager";
import type { SmokeEventName } from "@/lib/validation";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  adminConfigured: boolean;
}

type AdminTab = "overview" | "prices";
type LogFilter = "all" | "abandoned" | "plans" | "navigation" | "interaction";

const PLAN_BADGE: Record<string, string> = {
  annual_founder: "Yıllık Kurucu (₺1.499)",
  monthly_flex: "Aylık Esnek (₺249)",
  waitlist_only: "Genel Liste",
};

const DRUG_LABEL: Record<string, string> = {
  mounjaro: "Mounjaro",
  ozempic: "Ozempic",
  wegovy: "Wegovy",
  diger: "Diğer",
};

const SECTION_LABEL: Record<string, string> = {
  hero: "Üst bölüm (Hero)",
  "kanit-seridi": "Türkiye gerçeği şeridi",
  "deger-bloklari": "3 Değer bloğu",
  "uygulama-ozellikleri": "Uygulama Özellikleri",
  hesaplayici: "Maliyet hesaplayıcı",
  fiyat: "Fiyatlar",
  rehberler: "Rehber önizleme",
  sss: "SSS",
  kapanis: "Kapanış CTA",
  "rehber-liste": "Rehber listesi",
  "rehber-icerik": "Rehber yazısı",
  gizlilik: "Gizlilik sayfası",
  ust: "Sayfa üstü",
};

const TARGET_LABEL: Record<string, string> = {
  annual_founder: "Yıllık Kurucu (₺1.499)",
  monthly_flex: "Aylık Esnek (₺249)",
  waitlist_only: "Genel Bekleme Listesi",
  hero_cta: "Hero 'Erken erişime katıl'",
  navbar_cta: "Üst menü 'Erken erişime katıl'",
  closing_cta: "Kapanış 'Erken erişime katıl'",
  calculator_cta: "Hesaplayıcı CTA",
};

const EVENT_META: Record<
  SmokeEventName,
  { label: string; className: string; group: LogFilter }
> = {
  page_view: {
    label: "Sayfa ziyareti",
    className: "bg-surface-tinted text-ink",
    group: "navigation",
  },
  section_view: {
    label: "Bölüm gördü",
    className: "bg-bg text-muted hairline-border",
    group: "navigation",
  },
  page_exit: {
    label: "Sayfadan çıktı",
    className: "bg-ink/10 text-ink",
    group: "navigation",
  },
  preview_tab_click: {
    label: "Telefon sekmesi",
    className: "bg-accent-soft text-accent",
    group: "interaction",
  },
  cta_click: {
    label: "CTA tıkladı",
    className: "bg-accent-soft text-accent",
    group: "interaction",
  },
  calculator_used: {
    label: "Hesaplayıcı kullandı",
    className: "bg-accent-soft text-accent",
    group: "interaction",
  },
  plan_click_annual: {
    label: "Yıllık butona bastı",
    className: "bg-accent/15 text-accent",
    group: "plans",
  },
  plan_click_monthly: {
    label: "Aylık butona bastı",
    className: "bg-warn-soft text-warn",
    group: "plans",
  },
  modal_abandoned: {
    label: "Yarıda kaldı",
    className: "bg-warn text-[#F7F5F0]",
    group: "abandoned",
  },
  waitlist_submitted: {
    label: "Kayıt tamamlandı",
    className: "bg-accent text-[#F7F5F0]",
    group: "plans",
  },
};

function formatDuration(seconds: number | null | undefined): string {
  if (typeof seconds !== "number" || !Number.isFinite(seconds)) return "";
  if (seconds < 60) return `${seconds} sn`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem > 0 ? `${mins} dk ${rem} sn` : `${mins} dk`;
}

function describeEventDetail(ev: SmokeEventRecord): string {
  const target = ev.target ?? null;

  switch (ev.event_name) {
    case "section_view":
      return target ? `Bölüm: ${SECTION_LABEL[target] ?? target}` : "—";
    case "page_exit": {
      const section = target ? (SECTION_LABEL[target] ?? target) : "Bilinmiyor";
      const dur = formatDuration(ev.duration_sec);
      return dur ? `Çıkış: ${section} · ${dur}` : `Çıkış: ${section}`;
    }
    case "modal_abandoned": {
      const plan = target ? (TARGET_LABEL[target] ?? target) : "Genel Liste";
      return `${plan} (e-posta göndermeden kapattı)`;
    }
    case "waitlist_submitted": {
      const plan = target ? (TARGET_LABEL[target] ?? target) : "Genel Liste";
      return `${plan} (e-posta gönderildi)`;
    }
    case "plan_click_annual":
    case "plan_click_monthly": {
      const plan = target ? (TARGET_LABEL[target] ?? target) : "Plan butonu";
      return `${plan} (modal açıldı)`;
    }
    case "preview_tab_click":
      return target ? `Sekme: ${target}` : "Telefon önizleme sekmesi";
    case "cta_click":
      return target ? (TARGET_LABEL[target] ?? target) : "Erken erişim butonu";
    case "calculator_used":
      return "Maliyet hesaplayıcı etkileşimi (sağlık verisi kaydedilmez)";
    case "page_view":
      return "Sayfaya giriş yapıldı";
    default:
      return target ?? "—";
  }
}

export function AdminDashboard({
  initialAuthenticated,
  adminConfigured,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(false);

  const [stats, setStats] = useState<AdminStatsSummary | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  const [adminTab, setAdminTab] = useState<AdminTab>("overview");
  const [logFilter, setLogFilter] = useState<LogFilter>("all");
  const [selectedSession, setSelectedSession] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    setStatsError(null);
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        setStats(null);
        return;
      }
      const data = (await res.json()) as AdminStatsSummary & { error?: string };
      if (!res.ok) {
        setStatsError(data.error || "İstatistikler yüklenemedi.");
        return;
      }
      setStats(data);
    } catch {
      setStatsError("Sunucuya bağlanılamadı.");
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      fetchStats();
    }
  }, [authenticated, fetchStats]);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthError(null);
    setLoadingAuth(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setAuthError(data.error || "Giriş başarısız.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
    } catch {
      setAuthError("Bağlantı hatası.");
    } finally {
      setLoadingAuth(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setStats(null);
  }

  const filteredEvents = useMemo(() => {
    if (!stats) return [];
    return stats.recentEvents.filter((ev) => {
      if (selectedSession && ev.session_id !== selectedSession) return false;
      if (logFilter === "all") return true;
      const meta = EVENT_META[ev.event_name];
      if (!meta) return false;
      if (logFilter === "abandoned") return ev.event_name === "modal_abandoned";
      return meta.group === logFilter;
    });
  }, [stats, logFilter, selectedSession]);

  if (!adminConfigured) {
    return (
      <div className="max-w-[520px] mx-auto my-16 bg-surface rounded-2xl hairline-border p-8 space-y-3 shadow-paper">
        <h1 className="font-display text-[28px] text-ink">
          Admin şifresi tanımlanmamış
        </h1>
        <p className="text-[15px] text-muted leading-relaxed">
          Bu paneli açmak için{" "}
          <code className="font-mono text-[13px]">web/.env.local</code> içinde{" "}
          <code className="font-mono text-[13px]">ADMIN_PASSWORD</code>{" "}
          değişkenini tanımlayıp sunucuyu yeniden başlatın.
        </p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="max-w-[420px] mx-auto my-16 bg-surface rounded-2xl hairline-border p-7 sm:p-8 shadow-paper">
        <div className="space-y-2 mb-6">
          <div className="mb-3">
            <Image
              src="/brand/logo-emerald.png"
              alt="DozNot"
              width={908}
              height={200}
              className="h-[28px] w-auto"
            />
          </div>
          <h1 className="font-display text-[28px] leading-tight text-ink">
            Kurucu Smoke Test Paneli
          </h1>
          <p className="text-[14px] text-muted">
            Onaylı kayıtları, yarıda kalan işlemleri ve anonim sayfa akışı
            loglarını görmek için yönetici şifresini girin.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-[13px] font-semibold text-ink"
            >
              Yönetici şifresi
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-[10px] bg-bg hairline-border text-[15px] text-ink"
            />
          </div>

          {authError ? (
            <p
              role="alert"
              className="text-[13px] font-medium text-warn bg-warn-soft rounded-lg px-3 py-2"
            >
              {authError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loadingAuth}
            className="w-full min-h-[46px] rounded-full bg-accent text-[#F7F5F0] text-[14.5px] font-semibold hover:bg-accent-hover transition-colors whitespace-nowrap"
          >
            {loadingAuth ? "Kontrol ediliyor..." : "Giriş yap"}
          </button>
        </form>
      </div>
    );
  }

  const filterChips: { id: LogFilter; label: string }[] = [
    { id: "all", label: "Tümü" },
    { id: "abandoned", label: "Yarıda Kalanlar" },
    { id: "plans", label: "Plan & Kayıt" },
    { id: "navigation", label: "Sayfa & Çıkış" },
    { id: "interaction", label: "Etkileşim" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 hairline-b">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-[32px] leading-tight text-ink">
              Smoke Test Paneli
            </h1>
            {stats ? (
              <span className="px-2.5 py-0.5 rounded-full bg-accent-soft text-accent font-mono text-[11.5px] font-semibold">
                {stats.storageMode === "supabase"
                  ? "Supabase DB"
                  : "Yerel JSON Fallback"}
              </span>
            ) : null}
          </div>
          <p className="text-[14px] text-muted">
            Onaylı e-posta kayıtları, yarıda kalan işlemler ve anonim ziyaretçi
            logları (sağlık verisi ve loglarda e-posta tutulmaz).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={fetchStats}
            disabled={loadingStats}
            className="min-h-[40px] px-4 rounded-full hairline-border bg-surface text-[13.5px] font-medium text-ink hover:bg-surface-tinted inline-flex items-center gap-2 whitespace-nowrap"
          >
            <DozRefresh
              className={`h-3.5 w-3.5 ${loadingStats ? "animate-spin" : ""}`}
              strokeWidth={1.8}
            />
            Yenile
          </button>
          <a
            href="/api/admin/export"
            className="min-h-[40px] px-4 rounded-full bg-accent text-[#F7F5F0] text-[13.5px] font-semibold hover:bg-accent-hover inline-flex items-center gap-2 whitespace-nowrap"
          >
            <DozExportCsv className="h-4 w-4" strokeWidth={1.8} />
            CSV indir
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[40px] px-4 rounded-full hairline-border bg-surface text-[13.5px] font-medium text-muted hover:text-ink inline-flex items-center gap-2 whitespace-nowrap"
          >
            <DozLogout className="h-3.5 w-3.5" strokeWidth={1.8} />
            Çıkış
          </button>
        </div>
      </div>

      {statsError && adminTab === "overview" ? (
        <p className="rounded-xl bg-warn-soft text-warn px-4 py-3 text-[14px] font-medium">
          {statsError}
        </p>
      ) : null}

      {/* Admin Tab Switcher */}
      <div
        role="tablist"
        aria-label="Admin panel sekmeleri"
        className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-surface-tinted hairline-border"
      >
        <button
          role="tab"
          type="button"
          aria-selected={adminTab === "overview"}
          onClick={() => setAdminTab("overview")}
          className={`min-h-[40px] px-4 rounded-xl text-[13.5px] font-semibold transition-all whitespace-nowrap ${
            adminTab === "overview"
              ? "bg-surface text-ink shadow-sm"
              : "text-muted hover:text-ink"
          }`}
        >
          Genel Bakış & Loglar
        </button>
        <button
          role="tab"
          type="button"
          aria-selected={adminTab === "prices"}
          onClick={() => setAdminTab("prices")}
          className={`min-h-[40px] px-4 rounded-xl text-[13.5px] font-semibold transition-all whitespace-nowrap ${
            adminTab === "prices"
              ? "bg-surface text-ink shadow-sm"
              : "text-muted hover:text-ink"
          }`}
        >
          Fiyat Yönetimi (8 doz)
        </button>
      </div>

      {adminTab === "prices" ? (
        <AdminPriceManager />
      ) : stats ? (
        <>
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-surface hairline-border p-5">
              <p className="text-[12.5px] text-muted">Onaylı bekleme listesi</p>
              <p className="font-mono text-[32px] font-semibold text-accent tabular-num mt-1">
                {stats.totalWaitlist}
              </p>
              <p className="text-[11.5px] text-muted mt-1">
                E-posta gönderen kayıtlar
              </p>
            </div>
            <div className="rounded-2xl bg-surface border border-warn/30 p-5">
              <p className="text-[12.5px] text-muted">Yarıda kalmış işlem</p>
              <p className="font-mono text-[32px] font-semibold text-warn tabular-num mt-1">
                {stats.abandonedPlans.total}
              </p>
              <p className="text-[11.5px] text-muted mt-1">
                E-posta göndermeden kapatılan
              </p>
            </div>
            <div className="rounded-2xl bg-surface hairline-border p-5">
              <p className="text-[12.5px] text-muted">Tekil oturum</p>
              <p className="font-mono text-[32px] font-semibold text-ink tabular-num mt-1">
                {stats.uniqueSessions}
              </p>
              <p className="text-[11.5px] text-muted mt-1 tabular-num">
                {stats.eventCounts.page_view} sayfa ziyareti
              </p>
            </div>
            <div className="rounded-2xl bg-surface hairline-border p-5">
              <p className="text-[12.5px] text-muted">Hesaplayıcı kullanımı</p>
              <p className="font-mono text-[32px] font-semibold text-ink tabular-num mt-1">
                {stats.eventCounts.calculator_used}
              </p>
              <p className="text-[11.5px] text-muted mt-1 tabular-num">
                {stats.totalEvents} toplam log olayı
              </p>
            </div>
          </div>

          {/* Confirmed Plans vs Abandoned Attempts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Confirmed Ratio (ONLY email submissions count!) */}
            <div className="lg:col-span-7 rounded-2xl bg-surface hairline-border p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-[23px] leading-tight text-ink">
                    Onaylanan Yıllık vs Aylık plan oranı
                  </h2>
                  <p className="text-[13px] text-muted mt-1">
                    Yalnızca e-posta göndererek tamamlayan kayıtlar sayılır;
                    butona basıp çıkanlar burada sayılmaz.
                  </p>
                </div>
                <div className="flex flex-col sm:items-end gap-1 text-[13px] font-mono tabular-num shrink-0">
                  <span className="text-accent font-semibold">
                    Yıllık: {stats.confirmedPlans.annual} (
                    {formatPercent(stats.confirmedPlans.annualSharePercent)})
                  </span>
                  <span className="text-warn font-semibold">
                    Aylık: {stats.confirmedPlans.monthly} (
                    {formatPercent(stats.confirmedPlans.monthlySharePercent)})
                  </span>
                </div>
              </div>

              <div className="w-full h-4 rounded-full bg-surface-tinted overflow-hidden flex">
                <div
                  className="bg-accent h-full transition-all"
                  style={{
                    width: `${
                      stats.confirmedPlans.paidChoiceTotal > 0
                        ? stats.confirmedPlans.annualSharePercent
                        : 0
                    }%`,
                  }}
                />
                <div
                  className="bg-warn h-full transition-all"
                  style={{
                    width: `${
                      stats.confirmedPlans.paidChoiceTotal > 0
                        ? stats.confirmedPlans.monthlySharePercent
                        : 0
                    }%`,
                  }}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-[12.5px]">
                <div className="rounded-xl bg-bg p-3 flex items-center justify-between">
                  <span className="text-muted">Genel Liste</span>
                  <span className="font-mono font-semibold text-ink tabular-num">
                    {stats.confirmedPlans.general}
                  </span>
                </div>
                <div className="rounded-xl bg-bg p-3 flex items-center justify-between">
                  <span className="text-muted">iOS</span>
                  <span className="font-mono font-semibold text-ink tabular-num">
                    {stats.waitlistByPlatform.ios}
                  </span>
                </div>
                <div className="rounded-xl bg-bg p-3 flex items-center justify-between">
                  <span className="text-muted">Android</span>
                  <span className="font-mono font-semibold text-ink tabular-num">
                    {stats.waitlistByPlatform.android}
                  </span>
                </div>
                <div className="rounded-xl bg-bg p-3 flex items-center justify-between">
                  <span className="text-muted">Belirtilmemiş</span>
                  <span className="font-mono font-semibold text-ink tabular-num">
                    {stats.waitlistByPlatform.unspecified}
                  </span>
                </div>
              </div>
            </div>

            {/* Separate Abandoned Card */}
            <div className="lg:col-span-5 rounded-2xl bg-warn-soft/75 border border-warn/25 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div>
                  <h2 className="font-display text-[23px] leading-tight text-ink">
                    Yarıda kalmış işlemler
                  </h2>
                  <p className="text-[13px] text-muted mt-1">
                    Plan veya erken erişim modalını açıp e-posta göndermeden
                    kapatanlar.
                  </p>
                </div>

                <div className="space-y-2 pt-1 text-[13.5px]">
                  <div className="rounded-xl bg-surface px-4 py-2.5 flex items-center justify-between hairline-border">
                    <span className="text-ink font-medium">
                      Yıllık kurucu yarıda kalan
                    </span>
                    <span className="font-mono font-semibold text-warn tabular-num">
                      {stats.abandonedPlans.annual}
                    </span>
                  </div>
                  <div className="rounded-xl bg-surface px-4 py-2.5 flex items-center justify-between hairline-border">
                    <span className="text-ink font-medium">
                      Aylık esnek yarıda kalan
                    </span>
                    <span className="font-mono font-semibold text-warn tabular-num">
                      {stats.abandonedPlans.monthly}
                    </span>
                  </div>
                  <div className="rounded-xl bg-surface px-4 py-2.5 flex items-center justify-between hairline-border">
                    <span className="text-ink font-medium">
                      Genel CTA yarıda kalan
                    </span>
                    <span className="font-mono font-semibold text-muted tabular-num">
                      {stats.abandonedPlans.general}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-warn/20 flex flex-wrap items-center justify-between gap-2 text-[12px] text-muted font-mono tabular-num">
                <span>
                  Ham tık · Yıllık: {stats.planClicks.annual} · Aylık:{" "}
                  {stats.planClicks.monthly}
                </span>
                <span className="text-ink font-semibold">
                  Tamamlama: {formatPercent(stats.planClicks.completionRatePercent)}
                </span>
              </div>
            </div>
          </div>

          {/* Waitlist Table */}
          <div className="rounded-2xl bg-surface hairline-border overflow-hidden">
            <div className="px-6 py-4 hairline-b flex items-center justify-between">
              <h2 className="font-display text-[22px] text-ink">
                Bekleyen e-posta listesi ({stats.totalWaitlist})
              </h2>
            </div>

            {stats.waitlist.length === 0 ? (
              <p className="px-6 py-10 text-[14.5px] text-muted text-center">
                Henüz onaylı kayıt yok. Ana sayfadaki erken erişim modalından
                ilk test kaydını oluşturabilirsiniz.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead>
                    <tr className="bg-surface-tinted hairline-b text-[12px] font-semibold text-muted">
                      <th className="px-5 py-3">E-posta</th>
                      <th className="px-5 py-3">Plan</th>
                      <th className="px-5 py-3">Platform</th>
                      <th className="px-5 py-3">Ürün</th>
                      <th className="px-5 py-3">UTM</th>
                      <th className="px-5 py-3">Tarih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10 text-[13.5px]">
                    {stats.waitlist.map((row) => (
                      <tr key={row.id} className="hover:bg-bg/60">
                        <td className="px-5 py-3 font-medium text-ink">
                          {row.email}
                        </td>
                        <td className="px-5 py-3 text-ink whitespace-nowrap">
                          {PLAN_BADGE[row.selected_plan] ?? row.selected_plan}
                        </td>
                        <td className="px-5 py-3 text-muted uppercase text-[12px]">
                          {row.platform ?? "—"}
                        </td>
                        <td className="px-5 py-3 text-muted">
                          {row.drug ? (DRUG_LABEL[row.drug] ?? row.drug) : "—"}
                        </td>
                        <td className="px-5 py-3 font-mono text-[12px] text-muted">
                          {row.utm_source || row.utm_campaign
                            ? `${row.utm_source ?? "-"} / ${row.utm_campaign ?? "-"}`
                            : "—"}
                        </td>
                        <td className="px-5 py-3 font-mono text-[12px] text-muted tabular-num whitespace-nowrap">
                          {new Date(row.created_at).toLocaleString("tr-TR")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Chronological Visitor Journey Logs */}
          <div className="rounded-2xl bg-surface hairline-border overflow-hidden">
            <div className="px-6 py-4 hairline-b flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[22px] text-ink">
                  Ziyaretçi logları ({filteredEvents.length})
                </h2>
                <p className="text-[12.5px] text-muted mt-0.5">
                  Sayfa girişleri, görülen bölümler, tıklamalar, yarıda kalan
                  modallar ve çıkış noktaları. Bir oturum koduna tıklayarak o
                  ziyaretçinin akışını filtreleyin.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {filterChips.map((chip) => {
                  const active = logFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setLogFilter(chip.id)}
                      aria-pressed={active}
                      className={`min-h-[34px] px-3 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? "bg-ink text-[#F7F5F0]"
                          : "bg-bg text-muted hairline-border hover:text-ink"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
                {selectedSession ? (
                  <button
                    type="button"
                    onClick={() => setSelectedSession(null)}
                    className="min-h-[34px] px-3 rounded-full bg-accent text-[#F7F5F0] text-[12px] font-mono font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>{selectedSession}</span>
                    <DozClose className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                ) : null}
              </div>
            </div>

            {filteredEvents.length === 0 ? (
              <p className="px-6 py-10 text-[14.5px] text-muted text-center">
                Bu filtreye uygun log kaydı bulunamadı.
              </p>
            ) : (
              <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
                <table className="w-full text-left border-collapse min-w-[780px]">
                  <thead className="sticky top-0 z-10 bg-surface-tinted hairline-b text-[12px] font-semibold text-muted">
                    <tr>
                      <th className="px-5 py-3">Tarih / Saat</th>
                      <th className="px-5 py-3">Oturum</th>
                      <th className="px-5 py-3">Olay</th>
                      <th className="px-5 py-3">Sayfa</th>
                      <th className="px-5 py-3">Detay / Hedef</th>
                      <th className="px-5 py-3">UTM</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10 text-[13px]">
                    {filteredEvents.map((ev) => {
                      const meta = EVENT_META[ev.event_name] ?? {
                        label: ev.event_name,
                        className: "bg-surface-tinted text-ink",
                        group: "interaction" as LogFilter,
                      };
                      return (
                        <tr key={ev.id} className="hover:bg-bg/60">
                          <td className="px-5 py-2.5 font-mono text-[12px] text-muted tabular-num whitespace-nowrap">
                            {new Date(ev.created_at).toLocaleString("tr-TR")}
                          </td>
                          <td className="px-5 py-2.5 whitespace-nowrap">
                            {ev.session_id ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedSession((prev) =>
                                    prev === ev.session_id
                                      ? null
                                      : (ev.session_id ?? null)
                                  )
                                }
                                className={`px-2 py-0.5 rounded font-mono text-[11.5px] transition-colors ${
                                  selectedSession === ev.session_id
                                    ? "bg-accent text-[#F7F5F0]"
                                    : "bg-surface-tinted text-ink hover:bg-accent-soft hover:text-accent"
                                }`}
                                title="Bu oturumun akışını filtrele"
                              >
                                {ev.session_id}
                              </button>
                            ) : (
                              <span className="text-muted">—</span>
                            )}
                          </td>
                          <td className="px-5 py-2.5 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${meta.className}`}
                            >
                              {meta.label}
                            </span>
                          </td>
                          <td className="px-5 py-2.5 font-mono text-[12px] text-ink whitespace-nowrap">
                            {ev.path ?? "—"}
                          </td>
                          <td className="px-5 py-2.5 text-ink">
                            {describeEventDetail(ev)}
                          </td>
                          <td className="px-5 py-2.5 font-mono text-[11.5px] text-muted whitespace-nowrap">
                            {ev.utm_source || ev.utm_campaign
                              ? `${ev.utm_source ?? "-"} / ${ev.utm_campaign ?? "-"}`
                              : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="py-12 text-center text-[14.5px] text-muted">
          Veriler yükleniyor...
        </div>
      )}
    </div>
  );
}
