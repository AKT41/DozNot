import { NextResponse } from "next/server";
import { isAdminConfigured, isRequestAdminAuthenticated } from "@/lib/admin-auth";
import { getAdminStats } from "@/lib/storage";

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
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 }
    );
  }

  try {
    const stats = await getAdminStats();
    return NextResponse.json(stats, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("[api/admin/stats] error:", err);
    return NextResponse.json(
      { ok: false, error: "İstatistikler okunamadı." },
      { status: 500 }
    );
  }
}
