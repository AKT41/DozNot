import { NextResponse } from "next/server";
import { recordSmokeEvent } from "@/lib/storage";
import {
  checkRateLimit,
  getClientIp,
  validateEventInput,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`events:${ip}`, 180, 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Rate limit exceeded" },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    const rawText = await request.text();
    if (!rawText) {
      return NextResponse.json(
        { ok: false, error: "Boş istek gövdesi." },
        { status: 400 }
      );
    }
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz JSON verisi." },
      { status: 400 }
    );
  }

  const parsed = validateEventInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
  }

  try {
    await recordSmokeEvent(parsed.data);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("[api/events] error:", err);
    return NextResponse.json(
      { ok: false, error: "Olay kaydedilemedi." },
      { status: 500 }
    );
  }
}
