export const ALLOWED_DRUGS = ["mounjaro", "ozempic", "wegovy", "diger"] as const;
export type DrugOption = (typeof ALLOWED_DRUGS)[number];

export const ALLOWED_PLATFORMS = ["ios", "android"] as const;
export type PlatformOption = (typeof ALLOWED_PLATFORMS)[number];

export const ALLOWED_PLANS = [
  "annual_founder",
  "monthly_flex",
  "waitlist_only",
] as const;
export type PlanOption = (typeof ALLOWED_PLANS)[number];

export const ALLOWED_EVENTS = [
  "page_view",
  "section_view",
  "cta_click",
  "preview_tab_click",
  "calculator_used",
  "plan_click_annual",
  "plan_click_monthly",
  "modal_abandoned",
  "waitlist_submitted",
  "page_exit",
] as const;
export type SmokeEventName = (typeof ALLOWED_EVENTS)[number];

export interface ValidatedWaitlistInput {
  email: string;
  drug: DrugOption | null;
  platform: PlatformOption | null;
  selected_plan: PlanOption;
  utm_source: string | null;
  utm_campaign: string | null;
}

export interface ValidatedEventInput {
  event_name: SmokeEventName;
  path: string | null;
  session_id: string | null;
  target: string | null;
  duration_sec: number | null;
  utm_source: string | null;
  utm_campaign: string | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizeShortText(value: unknown, maxLen = 100): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.replace(/[\u0000-\u001F\u007F]/g, "").slice(0, maxLen);
}

function sanitizePath(value: unknown): string | null {
  const cleaned = sanitizeShortText(value, 160);
  if (!cleaned) return null;
  if (!cleaned.startsWith("/")) return `/${cleaned}`;
  return cleaned;
}

function sanitizeSessionId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24);
  return cleaned.length >= 4 ? cleaned : null;
}

function sanitizeDurationSec(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.min(86400, Math.round(num));
}

export function validateWaitlistInput(
  raw: unknown
): { ok: true; data: ValidatedWaitlistInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Geçersiz istek gövdesi." };
  }

  const body = raw as Record<string, unknown>;
  const rawEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!rawEmail || rawEmail.length > 254 || !EMAIL_RE.test(rawEmail)) {
    return { ok: false, error: "Lütfen geçerli bir e-posta adresi girin." };
  }

  let drug: DrugOption | null = null;
  if (typeof body.drug === "string" && body.drug.trim() !== "") {
    const candidate = body.drug.trim().toLowerCase();
    if ((ALLOWED_DRUGS as readonly string[]).includes(candidate)) {
      drug = candidate as DrugOption;
    } else if (candidate !== "none" && candidate !== "unspecified") {
      return { ok: false, error: "Geçersiz ilaç seçimi." };
    }
  }

  let platform: PlatformOption | null = null;
  if (typeof body.platform === "string" && body.platform.trim() !== "") {
    const candidate = body.platform.trim().toLowerCase();
    if ((ALLOWED_PLATFORMS as readonly string[]).includes(candidate)) {
      platform = candidate as PlatformOption;
    } else if (candidate !== "none" && candidate !== "unspecified") {
      return { ok: false, error: "Geçersiz platform seçimi." };
    }
  }

  let selected_plan: PlanOption = "waitlist_only";
  if (typeof body.selected_plan === "string" && body.selected_plan.trim() !== "") {
    const candidate = body.selected_plan.trim().toLowerCase();
    if ((ALLOWED_PLANS as readonly string[]).includes(candidate)) {
      selected_plan = candidate as PlanOption;
    }
  }

  return {
    ok: true,
    data: {
      email: rawEmail,
      drug,
      platform,
      selected_plan,
      utm_source: sanitizeShortText(body.utm_source, 80),
      utm_campaign: sanitizeShortText(body.utm_campaign, 80),
    },
  };
}

export function validateEventInput(
  raw: unknown
): { ok: true; data: ValidatedEventInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Geçersiz olay verisi." };
  }

  const body = raw as Record<string, unknown>;
  const eventName =
    typeof body.event_name === "string" ? body.event_name.trim() : "";

  if (!(ALLOWED_EVENTS as readonly string[]).includes(eventName)) {
    return { ok: false, error: "Desteklenmeyen olay türü." };
  }

  // Strictly drop any unexpected keys so health data or email can never be accepted or stored.
  return {
    ok: true,
    data: {
      event_name: eventName as SmokeEventName,
      path: sanitizePath(body.path),
      session_id: sanitizeSessionId(body.session_id),
      target: sanitizeShortText(body.target, 64),
      duration_sec: sanitizeDurationSec(body.duration_sec),
      utm_source: sanitizeShortText(body.utm_source, 80),
      utm_campaign: sanitizeShortText(body.utm_campaign, 80),
    },
  };
}

export function sanitizeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = formulaSafe.replaceAll('"', '""');
  return `"${escaped}"`;
}

// Lightweight in-memory rate limiter for smoke test public endpoints
const buckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  limit = 40,
  windowMs = 60_000
): boolean {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [k, v] of buckets.entries()) {
      if (v.resetAt <= now) buckets.delete(k);
    }
  }

  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (current.count >= limit) {
    return false;
  }

  current.count += 1;
  return true;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}
