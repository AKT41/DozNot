import { NextResponse } from "next/server";
import { isAdminConfigured, isRequestAdminAuthenticated } from "@/lib/admin-auth";
import { getWaitlistExportRows } from "@/lib/storage";
import { sanitizeCsvCell } from "@/lib/validation";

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
    const rows = await getWaitlistExportRows();
    const header = [
      "id",
      "email",
      "drug",
      "platform",
      "selected_plan",
      "utm_source",
      "utm_campaign",
      "created_at",
    ]
      .map(sanitizeCsvCell)
      .join(",");

    const lines = rows.map((row) =>
      [
        row.id,
        row.email,
        row.drug ?? "",
        row.platform ?? "",
        row.selected_plan,
        row.utm_source ?? "",
        row.utm_campaign ?? "",
        row.created_at,
      ]
        .map(sanitizeCsvCell)
        .join(",")
    );

    const csv = `\uFEFF${[header, ...lines].join("\r\n")}`;
    const filename = `doznot-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[api/admin/export] error:", err);
    return NextResponse.json(
      { ok: false, error: "CSV dışa aktarılamadı." },
      { status: 500 }
    );
  }
}
