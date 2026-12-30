import { NextResponse } from "next/server";
import { addWaitlistSignup } from "@/lib/storage";
import {
  checkRateLimit,
  getClientIp,
  validateWaitlistInput,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`waitlist:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Çok fazla istek gönderildi. Lütfen bir dakika bekleyin." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz JSON verisi." },
      { status: 400 }
    );
  }

  const parsed = validateWaitlistInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
  }

  try {
    const result = await addWaitlistSignup(parsed.data);
    return NextResponse.json(
      {
        ok: true,
        duplicate: result.duplicate,
        message: result.duplicate
          ? "E-posta adresiniz zaten bekleme listesinde; tercihiniz güncellendi."
          : "Kaydınız alındı. Erken erişim açıldığında ilk size haber vereceğiz.",
      },
      { status: result.duplicate ? 200 : 201 }
    );
  } catch (err) {
    console.error("[api/waitlist] error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: "Kayıt şu anda tamamlanamadı. Lütfen birkaç saniye sonra tekrar deneyin.",
      },
      { status: 500 }
    );
  }
}
