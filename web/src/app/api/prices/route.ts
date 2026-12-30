import { NextResponse } from "next/server";
import { loadLivePrices } from "@/lib/prices";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const payload = await loadLivePrices();
    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[api/prices] error:", err);
    return NextResponse.json(
      { ok: false, error: "Referans fiyatlar yüklenemedi." },
      { status: 500 }
    );
  }
}
