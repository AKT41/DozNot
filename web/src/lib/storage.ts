import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  DrugOption,
  PlanOption,
  PlatformOption,
  SmokeEventName,
  ValidatedEventInput,
  ValidatedWaitlistInput,
} from "./validation";

export type StorageMode = "supabase" | "local-json";

export interface WaitlistRecord {
  id: string;
  email: string;
  drug: DrugOption | null;
  platform: PlatformOption | null;
  selected_plan: PlanOption;
  utm_source: string | null;
  utm_campaign: string | null;
  created_at: string;
}

export interface SmokeEventRecord {
  id: string;
  event_name: SmokeEventName;
  path: string | null;
  session_id?: string | null;
  target?: string | null;
  duration_sec?: number | null;
  utm_source: string | null;
  utm_campaign: string | null;
  created_at: string;
}

interface LocalStoreFile {
  waitlist: WaitlistRecord[];
  events: SmokeEventRecord[];
}

export interface AdminStatsSummary {
  storageMode: StorageMode;
  totalWaitlist: number;
  totalEvents: number;
  uniqueSessions: number;
  eventCounts: Record<SmokeEventName, number>;
  confirmedPlans: {
    annual: number;
    monthly: number;
    general: number;
    paidChoiceTotal: number;
    annualSharePercent: number;
    monthlySharePercent: number;
  };
  abandonedPlans: {
    annual: number;
    monthly: number;
    general: number;
    total: number;
  };
  planClicks: {
    annual: number;
    monthly: number;
    total: number;
    completionRatePercent: number;
  };
  waitlistByPlan: Record<PlanOption, number>;
  waitlistByPlatform: Record<"ios" | "android" | "unspecified", number>;
  waitlist: WaitlistRecord[];
  recentEvents: SmokeEventRecord[];
  generatedAt: string;
}

const LOCAL_STORE_PATH = path.join(process.cwd(), "data", "local-store.json");

let writeQueue: Promise<unknown> = Promise.resolve();

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function getStorageMode(): StorageMode {
  return getSupabaseAdmin() ? "supabase" : "local-json";
}

async function readLocalStore(): Promise<LocalStoreFile> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStoreFile>;
    return {
      waitlist: Array.isArray(parsed.waitlist) ? parsed.waitlist : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
    };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      return { waitlist: [], events: [] };
    }
    throw err;
  }
}

async function writeLocalStoreAtomic(data: LocalStoreFile): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  const tmpPath = `${LOCAL_STORE_PATH}.tmp.${process.pid}.${Date.now()}`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmpPath, LOCAL_STORE_PATH);
}

function enqueueLocal<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.catch(() => undefined);
  return next;
}

export async function addWaitlistSignup(
  input: ValidatedWaitlistInput
): Promise<{ ok: true; duplicate: boolean; mode: StorageMode }> {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { data: existing, error: selectErr } = await supabase
      .from("waitlist_signups")
      .select("id, drug, platform, selected_plan, utm_source, utm_campaign")
      .ilike("email", input.email)
      .maybeSingle();

    if (selectErr) {
      throw new Error(`Supabase lookup failed: ${selectErr.message}`);
    }

    if (existing) {
      const { error: updateErr } = await supabase
        .from("waitlist_signups")
        .update({
          drug: input.drug ?? existing.drug,
          platform: input.platform ?? existing.platform,
          selected_plan:
            input.selected_plan !== "waitlist_only"
              ? input.selected_plan
              : existing.selected_plan,
          utm_source: input.utm_source ?? existing.utm_source,
          utm_campaign: input.utm_campaign ?? existing.utm_campaign,
        })
        .eq("id", existing.id);

      if (updateErr) {
        throw new Error(`Supabase update failed: ${updateErr.message}`);
      }

      return { ok: true, duplicate: true, mode: "supabase" };
    }

    const { error: insertErr } = await supabase.from("waitlist_signups").insert({
      email: input.email,
      drug: input.drug,
      platform: input.platform,
      selected_plan: input.selected_plan,
      utm_source: input.utm_source,
      utm_campaign: input.utm_campaign,
    });

    if (insertErr) {
      throw new Error(`Supabase insert failed: ${insertErr.message}`);
    }

    return { ok: true, duplicate: false, mode: "supabase" };
  }

  return enqueueLocal(async () => {
    const store = await readLocalStore();
    const existingIndex = store.waitlist.findIndex(
      (row) => row.email.toLowerCase() === input.email.toLowerCase()
    );

    if (existingIndex >= 0) {
      const prev = store.waitlist[existingIndex];
      store.waitlist[existingIndex] = {
        ...prev,
        drug: input.drug ?? prev.drug,
        platform: input.platform ?? prev.platform,
        selected_plan:
          input.selected_plan !== "waitlist_only"
            ? input.selected_plan
            : prev.selected_plan,
        utm_source: input.utm_source ?? prev.utm_source,
        utm_campaign: input.utm_campaign ?? prev.utm_campaign,
      };
      await writeLocalStoreAtomic(store);
      return { ok: true, duplicate: true, mode: "local-json" as const };
    }

    store.waitlist.unshift({
      id: crypto.randomUUID(),
      email: input.email,
      drug: input.drug,
      platform: input.platform,
      selected_plan: input.selected_plan,
      utm_source: input.utm_source,
      utm_campaign: input.utm_campaign,
      created_at: new Date().toISOString(),
    });
    await writeLocalStoreAtomic(store);
    return { ok: true, duplicate: false, mode: "local-json" as const };
  });
}

export async function recordSmokeEvent(
  input: ValidatedEventInput
): Promise<{ ok: true; mode: StorageMode }> {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { error } = await supabase.from("smoke_events").insert({
      event_name: input.event_name,
      path: input.path,
      session_id: input.session_id,
      target: input.target,
      duration_sec: input.duration_sec,
      utm_source: input.utm_source,
      utm_campaign: input.utm_campaign,
    });

    if (error) {
      throw new Error(`Supabase event insert failed: ${error.message}`);
    }

    return { ok: true, mode: "supabase" };
  }

  return enqueueLocal(async () => {
    const store = await readLocalStore();
    store.events.unshift({
      id: crypto.randomUUID(),
      event_name: input.event_name,
      path: input.path,
      session_id: input.session_id,
      target: input.target,
      duration_sec: input.duration_sec,
      utm_source: input.utm_source,
      utm_campaign: input.utm_campaign,
      created_at: new Date().toISOString(),
    });
    if (store.events.length > 10_000) {
      store.events = store.events.slice(0, 10_000);
    }
    await writeLocalStoreAtomic(store);
    return { ok: true, mode: "local-json" as const };
  });
}

function buildSummary(
  storageMode: StorageMode,
  waitlist: WaitlistRecord[],
  events: SmokeEventRecord[]
): AdminStatsSummary {
  const eventCounts: Record<SmokeEventName, number> = {
    page_view: 0,
    section_view: 0,
    cta_click: 0,
    preview_tab_click: 0,
    calculator_used: 0,
    plan_click_annual: 0,
    plan_click_monthly: 0,
    modal_abandoned: 0,
    waitlist_submitted: 0,
    page_exit: 0,
  };

  const sessionSet = new Set<string>();
  const abandonedPlans = {
    annual: 0,
    monthly: 0,
    general: 0,
    total: 0,
  };

  for (const ev of events) {
    if (ev.event_name in eventCounts) {
      eventCounts[ev.event_name] += 1;
    }
    if (ev.session_id) {
      sessionSet.add(ev.session_id);
    }
    if (ev.event_name === "modal_abandoned") {
      if (ev.target === "annual_founder") {
        abandonedPlans.annual += 1;
      } else if (ev.target === "monthly_flex") {
        abandonedPlans.monthly += 1;
      } else {
        abandonedPlans.general += 1;
      }
      abandonedPlans.total += 1;
    }
  }

  const waitlistByPlan: Record<PlanOption, number> = {
    annual_founder: 0,
    monthly_flex: 0,
    waitlist_only: 0,
  };

  const waitlistByPlatform: Record<"ios" | "android" | "unspecified", number> = {
    ios: 0,
    android: 0,
    unspecified: 0,
  };

  for (const row of waitlist) {
    if (row.selected_plan in waitlistByPlan) {
      waitlistByPlan[row.selected_plan] += 1;
    }
    if (row.platform === "ios") waitlistByPlatform.ios += 1;
    else if (row.platform === "android") waitlistByPlatform.android += 1;
    else waitlistByPlatform.unspecified += 1;
  }

  // Confirmed plan ratio comes strictly from completed email waitlist signups
  const confirmedAnnual = waitlistByPlan.annual_founder;
  const confirmedMonthly = waitlistByPlan.monthly_flex;
  const confirmedGeneral = waitlistByPlan.waitlist_only;
  const paidChoiceTotal = confirmedAnnual + confirmedMonthly;

  const rawAnnualClicks = eventCounts.plan_click_annual;
  const rawMonthlyClicks = eventCounts.plan_click_monthly;
  const rawPlanClickTotal = rawAnnualClicks + rawMonthlyClicks;

  return {
    storageMode,
    totalWaitlist: waitlist.length,
    totalEvents: events.length,
    uniqueSessions: sessionSet.size,
    eventCounts,
    confirmedPlans: {
      annual: confirmedAnnual,
      monthly: confirmedMonthly,
      general: confirmedGeneral,
      paidChoiceTotal,
      annualSharePercent:
        paidChoiceTotal > 0 ? (confirmedAnnual / paidChoiceTotal) * 100 : 0,
      monthlySharePercent:
        paidChoiceTotal > 0 ? (confirmedMonthly / paidChoiceTotal) * 100 : 0,
    },
    abandonedPlans,
    planClicks: {
      annual: rawAnnualClicks,
      monthly: rawMonthlyClicks,
      total: rawPlanClickTotal,
      completionRatePercent:
        rawPlanClickTotal > 0
          ? (paidChoiceTotal / rawPlanClickTotal) * 100
          : 0,
    },
    waitlistByPlan,
    waitlistByPlatform,
    waitlist,
    recentEvents: events.slice(0, 150),
    generatedAt: new Date().toISOString(),
  };
}

export async function getAdminStats(): Promise<AdminStatsSummary> {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const [waitlistRes, eventsRes] = await Promise.all([
      supabase
        .from("waitlist_signups")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5000),
      supabase
        .from("smoke_events")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10000),
    ]);

    if (waitlistRes.error) {
      throw new Error(`Supabase waitlist read failed: ${waitlistRes.error.message}`);
    }
    if (eventsRes.error) {
      throw new Error(`Supabase events read failed: ${eventsRes.error.message}`);
    }

    return buildSummary(
      "supabase",
      (waitlistRes.data ?? []) as WaitlistRecord[],
      (eventsRes.data ?? []) as SmokeEventRecord[]
    );
  }

  const store = await readLocalStore();
  return buildSummary("local-json", store.waitlist, store.events);
}

export async function getWaitlistExportRows(): Promise<WaitlistRecord[]> {
  const stats = await getAdminStats();
  return stats.waitlist;
}
