type DatabaseBinding = import("@cloudflare/workers-types").D1Database;

async function getDatabase(): Promise<DatabaseBinding> {
  const { env } = await import("cloudflare:workers");
  if (!env.DB) throw new Error("Veritabanı bağlantısı kullanılamıyor.");
  return env.DB;
}

export async function POST() {
  return Response.json(
    { success: false, message: "Etkinlikler yalnızca SKS takviminden alınır; bu sitede etkinlik oluşturulamaz." },
    { status: 410 },
  );
}
export async function GET(request: Request) {
  try {
    const db = await getDatabase();
    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
    const limit = Math.min(
      50,
      Math.max(1, Number(url.searchParams.get("limit") ?? 20)),
    );
    const search = url.searchParams.get("search")?.trim() ?? "";
    const faaliyetTuru = url.searchParams.get("faaliyetTuru")?.trim();
    const etkinlikTemasi = url.searchParams.get("etkinlikTemasi")?.trim();
    const ulusalUluslararasi = url.searchParams
      .get("ulusalUluslararasi")
      ?.trim();
    const baslamaTarihi = url.searchParams.get("baslamaTarihi")?.trim();
    const sortColumns = {
      faaliyetAdi: "faaliyet_adi",
      baslamaTarihi: "baslama_tarihi",
      createdAt: "created_at",
    } as const;
    const requestedSort = url.searchParams.get("sortBy") ?? "createdAt";
    const sortBy =
      sortColumns[requestedSort as keyof typeof sortColumns] ??
      sortColumns.createdAt;
    const sortOrder =
      url.searchParams.get("sortOrder") === "asc" ? "ASC" : "DESC";

    const clauses: string[] = ["e.id NOT LIKE 'test-event:%'", "e.id NOT LIKE 'public-event:%'"];
    const bindings: Array<string | number> = [];
    if (search) {
      clauses.push("(e.faaliyet_adi LIKE ? OR e.duzenleyen_birim LIKE ?)");
      bindings.push(`%${search}%`, `%${search}%`);
    }
    if (faaliyetTuru) {
      clauses.push("e.faaliyet_turu = ?");
      bindings.push(faaliyetTuru);
    }
    if (etkinlikTemasi) {
      clauses.push("e.etkinlik_temasi = ?");
      bindings.push(etkinlikTemasi);
    }
    if (ulusalUluslararasi) {
      clauses.push("e.ulusal_uluslararasi = ?");
      bindings.push(ulusalUluslararasi);
    }
    if (baslamaTarihi) {
      clauses.push("date(e.baslama_tarihi) = date(?)");
      bindings.push(baslamaTarihi);
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

    const count = await db.prepare(
      `SELECT COUNT(*) AS total FROM etkinlikler e ${where}`,
    )
      .bind(...bindings)
      .first<{ total: number }>();
    const total = Number(count?.total ?? 0);
    const rows = await db.prepare(
      `SELECT e.*, (SELECT COUNT(*) FROM gonullu_basvurulari gb
        WHERE gb.etkinlik_id = e.id AND gb.durum = 'ONAYLANDI') AS approved_count
       FROM etkinlikler e ${where}
       ORDER BY e.${sortBy} ${sortOrder}
       LIMIT ? OFFSET ?`,
    )
      .bind(...bindings, limit, (page - 1) * limit)
      .all();

    return Response.json({
      success: true,
      data: rows.results,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch {
    return Response.json(
      { success: false, message: "Etkinlikler listelenemedi." },
      { status: 500 },
    );
  }
}
