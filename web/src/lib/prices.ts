import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { DrugPriceItem, PricesPayload } from "./format";

export {
  formatTRY,
  formatTRYCompact,
  formatPercent,
  formatNumberTR,
  formatPriceCheckDate,
  type DrugFormType,
  type DrugPriceItem,
  type PricesPayload,
} from "./format";

const PRICES_FILE_PATH = path.join(process.cwd(), "data", "prices.tr.json");

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getReferencePrices(): PricesPayload {
  const raw = fs.readFileSync(PRICES_FILE_PATH, "utf8");
  return JSON.parse(raw) as PricesPayload;
}

export async function loadLivePrices(): Promise<
  PricesPayload & { source: "supabase" | "local-json" }
> {
  const local = getReferencePrices();
  const supabase = getSupabaseAdmin();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("reference_prices")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!error && data && data.length > 0) {
        let latestUpdated = local.updatedAt;
        const items: DrugPriceItem[] = data.map((row) => {
          const fallbackMeta = local.items.find((i) => i.id === row.id);
          const rowUpdated =
            typeof row.updated_at === "string" ? row.updated_at : null;
          if (rowUpdated && rowUpdated > latestUpdated) {
            latestUpdated = rowUpdated;
          }

          return {
            id: String(row.id),
            brand: String(row.brand),
            shortLabel: fallbackMeta?.shortLabel ?? String(row.label),
            label: String(row.label),
            formType: row.form_type === "vial_4pack" ? "vial_4pack" : "pen",
            formLabel:
              fallbackMeta?.formLabel ??
              (row.form_type === "vial_4pack"
                ? "4 flakon · enjektör hariç"
                : "1 kalem · 4 doz"),
            dosesPerBox: Number(row.doses_per_box) || 4,
            priceTry: Number(row.price_try),
            sgkCoverageTry: Number(row.sgk_coverage_try) || 0,
            notes: row.notes ? String(row.notes) : (fallbackMeta?.notes ?? ""),
          };
        });

        return {
          ...local,
          updatedAt: latestUpdated,
          items,
          source: "supabase",
        };
      }
    } catch {
      // Safe fallback to local JSON
    }
  }

  return {
    ...local,
    source: "local-json",
  };
}

export interface PriceUpdateItem {
  id: string;
  priceTry: number;
}

export async function updateLivePrices(
  updates: PriceUpdateItem[]
): Promise<PricesPayload & { source: "supabase" | "local-json" }> {
  const nowIso = new Date().toISOString();
  const local = getReferencePrices();
  const validIds = new Set(local.items.map((item) => item.id));

  for (const upd of updates) {
    if (!validIds.has(upd.id)) {
      throw new Error(`Geçersiz doz kimliği: ${upd.id}`);
    }
    if (!Number.isFinite(upd.priceTry) || upd.priceTry <= 0 || upd.priceTry > 500_000) {
      throw new Error(`Geçersiz fiyat değeri (${upd.id}). 0'dan büyük bir TL tutarı girin.`);
    }
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    for (const upd of updates) {
      const rounded = Math.round(upd.priceTry * 100) / 100;
      const { error } = await supabase
        .from("reference_prices")
        .update({ price_try: rounded, updated_at: nowIso })
        .eq("id", upd.id);

      if (error) {
        throw new Error(`Supabase fiyat güncellemesi başarısız: ${error.message}`);
      }
    }

    return loadLivePrices();
  }

  // Local JSON atomic write fallback
  const updateMap = new Map(
    updates.map((u) => [u.id, Math.round(u.priceTry * 100) / 100])
  );
  const nextPayload: PricesPayload = {
    ...local,
    updatedAt: nowIso,
    items: local.items.map((item) =>
      updateMap.has(item.id)
        ? { ...item, priceTry: updateMap.get(item.id)! }
        : item
    ),
  };

  await fsp.mkdir(path.dirname(PRICES_FILE_PATH), { recursive: true });
  const tmpPath = `${PRICES_FILE_PATH}.tmp.${process.pid}.${Date.now()}`;
  await fsp.writeFile(tmpPath, JSON.stringify(nextPayload, null, 2), "utf8");
  await fsp.rename(tmpPath, PRICES_FILE_PATH);

  return {
    ...nextPayload,
    source: "local-json",
  };
}
