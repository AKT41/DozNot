"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, RotateCcw, Save } from "lucide-react";
import {
  formatPriceCheckDate,
  formatTRY,
  type DrugPriceItem,
  type PricesPayload,
} from "@/lib/format";

type LivePricesResponse = PricesPayload & {
  source?: "supabase" | "local-json";
  error?: string;
};

export function AdminPriceManager() {
  const [items, setItems] = useState<DrugPriceItem[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [source, setSource] = useState<"supabase" | "local-json">("local-json");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadPrices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/prices", { cache: "no-store" });
      const data = (await res.json()) as LivePricesResponse;
      if (!res.ok) {
        setError(data.error || "Fiyatlar yüklenemedi.");
        return;
      }
      setItems(data.items);
      setUpdatedAt(data.updatedAt);
      setSource(data.source === "supabase" ? "supabase" : "local-json");
      const map: Record<string, string> = {};
      for (const item of data.items) {
        map[item.id] = item.priceTry.toFixed(2);
      }
      setDrafts(map);
    } catch {
      setError("Sunucuya bağlanılamadı.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPrices();
  }, [loadPrices]);

  function parseDraftPrice(raw: string): number {
    const cleaned = raw.trim().replace(/\s+/g, "");
    const normalized = cleaned.includes(",")
      ? cleaned.replace(/\./g, "").replace(",", ".")
      : cleaned;
    return Number.parseFloat(normalized);
  }

  function handleReset() {
    const map: Record<string, string> = {};
    for (const item of items) {
      map[item.id] = item.priceTry.toFixed(2);
    }
    setDrafts(map);
    setError(null);
    setSuccess(null);
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const updates: { id: string; priceTry: number }[] = [];
    for (const item of items) {
      const val = parseDraftPrice(drafts[item.id] ?? "");
      if (!Number.isFinite(val) || val <= 0 || val > 500_000) {
        setError(`${item.label} için geçerli bir TL tutarı girin.`);
        return;
      }
      updates.push({ id: item.id, priceTry: Math.round(val * 100) / 100 });
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/prices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
      const data = (await res.json()) as LivePricesResponse & { ok?: boolean };
      if (!res.ok || !data.ok) {
        setError(data.error || "Fiyatlar kaydedilemedi.");
        return;
      }
      setItems(data.items);
      setUpdatedAt(data.updatedAt);
      setSource(data.source === "supabase" ? "supabase" : "local-json");
      const nextDrafts: Record<string, string> = {};
      for (const item of data.items) {
        nextDrafts[item.id] = item.priceTry.toFixed(2);
      }
      setDrafts(nextDrafts);
      setSuccess(
        `Tüm fiyatlar güncellendi ve sitede yayına alındı (${formatPriceCheckDate(data.updatedAt)}).`
      );
    } catch {
      setError("Bağlantı hatası. Fiyatlar kaydedilemedi.");
    } finally {
      setSaving(false);
    }
  }

  const hasChanges = items.some((item) => {
    const val = parseDraftPrice(drafts[item.id] ?? "");
    return !Number.isFinite(val) || Math.abs(val - item.priceTry) > 0.009;
  });

  if (loading) {
    return (
      <div className="rounded-2xl bg-surface hairline-border p-10 text-center text-[14.5px] text-muted">
        Fiyat listesi yükleniyor...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="rounded-2xl bg-surface hairline-border overflow-hidden">
        <div className="px-6 py-4 hairline-b flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-[24px] text-ink">
                Fiyat Yönetimi ({items.length} doz)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-accent-soft text-accent font-mono text-[11px] font-semibold">
                {source === "supabase" ? "Supabase DB" : "Yerel JSON"}
              </span>
            </div>
            <p className="text-[13px] text-muted mt-0.5 tabular-num">
              Son fiyat kontrolü: <strong>{formatPriceCheckDate(updatedAt)}</strong>{" "}
              — Kaydettiğinizde ana sayfa, /hesaplayici ve /api/prices anında
              güncellenir.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasChanges ? (
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[40px] px-4 rounded-full hairline-border bg-surface text-[13px] font-medium text-muted hover:text-ink inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} />
                Değişiklikleri geri al
              </button>
            ) : null}
            <button
              type="submit"
              disabled={saving}
              className="min-h-[40px] px-5 rounded-full bg-accent text-[#F7F5F0] text-[13.5px] font-semibold hover:bg-accent-hover disabled:opacity-60 inline-flex items-center gap-2 whitespace-nowrap shadow-accent"
            >
              <Save className="h-3.5 w-3.5" strokeWidth={1.8} />
              {saving ? "Kaydediliyor..." : "Fiyatları kaydet ve yayınla"}
            </button>
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="mx-6 mt-4 rounded-xl bg-warn-soft text-warn px-4 py-3 text-[13.5px] font-medium"
          >
            {error}
          </p>
        ) : null}

        {success ? (
          <p
            role="status"
            className="mx-6 mt-4 rounded-xl bg-accent-soft text-accent px-4 py-3 text-[13.5px] font-medium flex items-center gap-2"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2} />
            <span>{success}</span>
          </p>
        ) : null}

        <div className="overflow-x-auto mt-2">
          <table className="w-full text-left border-collapse min-w-[620px]">
            <thead>
              <tr className="bg-surface-tinted hairline-b text-[12px] font-semibold text-muted">
                <th className="px-4 py-3">Ürün ve doz</th>
                <th className="px-4 py-3">Form</th>
                <th className="px-4 py-3 w-[175px]">Kutu fiyatı (TL)</th>
                <th className="px-4 py-3 text-right">Doz başı (4 doz)</th>
                <th className="px-4 py-3 text-right">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10 text-[13.5px]">
              {items.map((item) => {
                const rawVal = drafts[item.id] ?? "";
                const parsed = parseDraftPrice(rawVal);
                const valid = Number.isFinite(parsed) && parsed > 0;
                const changed = valid && Math.abs(parsed - item.priceTry) > 0.009;
                return (
                  <tr
                    key={item.id}
                    className={changed ? "bg-accent-soft/35" : "hover:bg-bg/50"}
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{item.label}</p>
                      <p className="font-mono text-[11px] text-muted">{item.id}</p>
                    </td>
                    <td className="px-5 py-3.5 text-muted text-[12.5px] whitespace-nowrap">
                      {item.formLabel}
                    </td>
                    <td className="px-5 py-3">
                      <div className="relative">
                        <span
                          className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[14px] text-muted"
                          aria-hidden="true"
                        >
                          ₺
                        </span>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={rawVal}
                          aria-label={`${item.label} kutu fiyatı`}
                          onChange={(e) => {
                            const cleaned = e.target.value.replace(/[^0-9.,]/g, "");
                            setDrafts((prev) => ({ ...prev, [item.id]: cleaned }));
                            setSuccess(null);
                          }}
                          className={`w-full min-h-[42px] pl-8 pr-3 rounded-[10px] bg-bg font-mono text-[14.5px] font-semibold text-ink tabular-num border transition-colors ${
                            changed
                              ? "border-accent bg-surface"
                              : "border-ink/15 focus:border-accent"
                          }`}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-ink tabular-num whitespace-nowrap">
                      {valid ? formatTRY(parsed / item.dosesPerBox) : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      {changed ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-warn-soft text-warn text-[11.5px] font-semibold">
                          Değiştirildi
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-surface-tinted text-muted text-[11.5px] font-medium">
                          Yayında
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </form>
  );
}
