"use client";

import type { SmokeEventName } from "./validation";

const SESSION_KEY = "doznot_anon_sid";

export interface TrackEventOptions {
  path?: string;
  target?: string;
  durationSec?: number;
  useBeacon?: boolean;
}

export function getAnonymousSessionId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    let existing = window.sessionStorage.getItem(SESSION_KEY);
    if (!existing) {
      const bytes = new Uint8Array(4);
      if (window.crypto?.getRandomValues) {
        window.crypto.getRandomValues(bytes);
      } else {
        for (let i = 0; i < bytes.length; i += 1) {
          bytes[i] = Math.floor(Math.random() * 256);
        }
      }
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      existing = `s_${hex}`;
      window.sessionStorage.setItem(SESSION_KEY, existing);
    }
    return existing;
  } catch {
    return null;
  }
}

export function readUtmParams(): {
  utm_source: string | null;
  utm_campaign: string | null;
} {
  if (typeof window === "undefined") {
    return { utm_source: null, utm_campaign: null };
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const source = params.get("utm_source")?.trim() || null;
    const campaign = params.get("utm_campaign")?.trim() || null;
    return {
      utm_source: source ? source.slice(0, 80) : null,
      utm_campaign: campaign ? campaign.slice(0, 80) : null,
    };
  } catch {
    return { utm_source: null, utm_campaign: null };
  }
}

/**
 * Anonim smoke test ve sayfa akışı olayı gönderir.
 * KESİN KURAL: Hiçbir zaman e-posta, kilo, doz, ilaç fiyatı veya PII göndermez.
 */
export function trackSmokeEvent(
  eventName: SmokeEventName,
  optionsOrPath?: string | TrackEventOptions
): void {
  if (typeof window === "undefined") return;

  const opts: TrackEventOptions =
    typeof optionsOrPath === "string"
      ? { path: optionsOrPath }
      : (optionsOrPath ?? {});

  const { utm_source, utm_campaign } = readUtmParams();
  const payload = {
    event_name: eventName,
    path: opts.path ?? window.location.pathname,
    session_id: getAnonymousSessionId(),
    target: opts.target ?? null,
    duration_sec:
      typeof opts.durationSec === "number" && Number.isFinite(opts.durationSec)
        ? Math.max(0, Math.round(opts.durationSec))
        : null,
    utm_source,
    utm_campaign,
  };

  const json = JSON.stringify(payload);

  if (opts.useBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
    try {
      const blob = new Blob([json], { type: "application/json" });
      const sent = navigator.sendBeacon("/api/events", blob);
      if (sent) return;
    } catch {
      // Fallback to fetch below
    }
  }

  try {
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: json,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Sessizce yoksay: analitik hatası kullanıcı akışını asla bozmaz
  }
}
