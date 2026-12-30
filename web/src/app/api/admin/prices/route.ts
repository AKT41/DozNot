import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminConfigured, isRequestAdminAuthenticated } from "@/lib/admin-auth";
import { loadLivePrices, updateLivePrices, type PriceUpdateItem } from "@/lib/prices";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { ok: false, error: "ADMIN_PASSWORD yapılandırılmamış." },
      { status: 503 }
    );
  }
  const isAuth = await isRequestAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const payload = await loadLivePrices();
    return NextResponse.json(payload, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[api/admin/prices GET] error:", err);
    return NextResponse.json(
      { ok: false, error: "Fiyatlar okunamadı." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { ok: false, error: "ADMIN_PASSWORD yapılandırılmamış." },
      { status: 503 }
    );
  }
  const isAuth = await isRequestAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  let body: { updates?: unknown } | null = null;
  try {
    body = (await request.json()) as { updates?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz JSON verisi." },
      { status: 400 }
    );
  }

  if (!body || !Array.isArray(body.updates) || body.updates.length === 0) {
    return NextResponse.json(
      { ok: false, error: "En az bir doz fiyatı gönderilmelidir." },
      { status: 400 }
    );
  }

  const updates: PriceUpdateItem[] = [];
  for (const row of body.updates) {
    if (!row || typeof row !== "object") {
      return NextResponse.json(
        { ok: false, error: "Geçersiz fiyat satırı." },
        { status: 400 }
      );
    }
    const r = row as { id?: unknown; priceTry?: unknown };
    const id = typeof r.id === "string" ? r.id.trim() : "";
    const priceTry = Number(r.priceTry);
    if (!id || !Number.isFinite(priceTry) || priceTry <= 0 || priceTry > 500_000) {
      return NextResponse.json(
        { ok: false, error: `Geçersiz fiyat değeri (${id || "bilinmiyor"}).` },
        { status: 400 }
      );
    }
    updates.push({ id, priceTry });
  }

  try {
    const updated = await updateLivePrices(updates);
    revalidatePath("/");
    revalidatePath("/hesaplayici");
    revalidatePath("/api/prices");
    return NextResponse.json(
      { ok: true, ...updated },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Fiyatlar güncellenemedi.";
    console.error("[api/admin/prices PUT] error:", err);
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
