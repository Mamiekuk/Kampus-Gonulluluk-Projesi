import { fileCategories, MAX_FILE_SIZE } from "@/lib/event-options";
import type { FileCategory } from "@/lib/event-options";
import { R2StorageService } from "@/lib/storage/r2-storage-service";
import { eventApiSchema } from "@/lib/validations/event-schema";

const allowedMimeTypes: Record<FileCategory, Set<string>> = {
  PROGRAM: new Set([
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/png",
    "image/jpeg",
    "image/webp",
  ]),
  KATILIMCI_LISTESI: new Set([
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/csv",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ]),
  AFIS_BROSUR: new Set([
    "image/png",
    "image/jpeg",
    "image/webp",
    "application/pdf",
  ]),
  ETKINLIK_CIKTISI: new Set([
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/png",
    "image/jpeg",
    "image/webp",
    "video/mp4",
  ]),
};

function fieldErrors(error: ReturnType<typeof eventApiSchema.safeParse>) {
  if (error.success) return {};
  return error.error.flatten().fieldErrors;
}

type DatabaseBinding = import("@cloudflare/workers-types").D1Database;

async function getDatabase(): Promise<DatabaseBinding> {
  const { env } = await import("cloudflare:workers");
  if (!env.DB) throw new Error("Veritabanı bağlantısı kullanılamıyor.");
  return env.DB;
}

async function nextActivityId(db: DatabaseBinding) {
  const row = await db.prepare(
    "SELECT faaliyet_id FROM etkinlikler ORDER BY faaliyet_id DESC LIMIT 1",
  ).first<{ faaliyet_id: string }>();
  const current = row?.faaliyet_id
    ? Number.parseInt(row.faaliyet_id.slice(1), 10)
    : 0;
  return `T${String(current + 1).padStart(5, "0")}`;
}

function fileEntries(formData: FormData) {
  const result: Array<{ category: FileCategory; file: File }> = [];
  for (const category of fileCategories) {
    for (const entry of formData.getAll(category)) {
      if (entry instanceof File && entry.size > 0) {
        result.push({ category, file: entry });
      }
    }
  }
  return result;
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("multipart/form-data")) {
    return Response.json(
      { success: false, message: "multipart/form-data bekleniyor." },
      { status: 415 },
    );
  }

  try {
    const db = await getDatabase();
    const formData = await request.formData();
    const raw = formData.get("form");
    if (typeof raw !== "string") {
      return Response.json(
        { success: false, message: "Form verileri eksik." },
        { status: 400 },
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(raw);
    } catch {
      return Response.json(
        { success: false, message: "Form verileri okunamadı." },
        { status: 400 },
      );
    }

    const parsed = eventApiSchema.safeParse(parsedJson);
    if (!parsed.success) {
      return Response.json(
        {
          success: false,
          message: "Form verileri geçersiz.",
          errors: fieldErrors(parsed),
        },
        { status: 400 },
      );
    }

    const files = fileEntries(formData);
    for (const { category, file } of files) {
      if (file.size > MAX_FILE_SIZE) {
        return Response.json(
          {
            success: false,
            message: `${file.name} dosyası 10 MB sınırını aşıyor.`,
          },
          { status: 413 },
        );
      }
      if (!allowedMimeTypes[category].has(file.type)) {
        return Response.json(
          {
            success: false,
            message: `${file.name} dosya türü desteklenmiyor.`,
          },
          { status: 415 },
        );
      }
    }

    const faaliyetId = parsed.data.faaliyetId ?? (await nextActivityId(db));
    const existing = await db.prepare(
      "SELECT id FROM etkinlikler WHERE faaliyet_id = ? LIMIT 1",
    )
      .bind(faaliyetId)
      .first();
    if (existing) {
      return Response.json(
        { success: false, message: "Bu faaliyet ID daha önce kullanılmış." },
        { status: 409 },
      );
    }

    const eventId = crypto.randomUUID();
    const storage = new R2StorageService();
    const storedFiles = await Promise.all(
      files.map(({ category, file }) => storage.save(file, category)),
    );
    const value = parsed.data;

    const statements = [
      db.prepare(
        `INSERT INTO etkinlikler (
          id, faaliyet_id, faaliyet_adi, ulusal_uluslararasi, faaliyet_turu,
          etkinlik_temasi, baslama_tarihi,
          kalite_kulturunu_yayginlastirma_amaci, yurt_disi_katilimci_sayisi,
          duzenleyen_birim, faaliyet_yurutucusu, kariyer_merkezi_faaliyeti,
          bagimlilikla_mucadele_faaliyeti, dezavantajli_gruplara_yonelik,
          sektor_is_birligi, yarisma_turu, katilim_turu, web_sayfasi_linki,
          cikti_aciklamasi, gonullu_kontenjani
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(
        eventId,
        faaliyetId,
        value.faaliyetAdi,
        value.ulusalUluslararasi,
        value.faaliyetTuru,
        value.etkinlikTemasi,
        new Date(value.baslamaTarihi).toISOString(),
        value.kaliteKulturunuYayginlastirmaAmaci ? 1 : 0,
        value.yurtDisiKatilimciSayisi,
        value.duzenleyenBirim,
        value.faaliyetYurutucusu,
        value.kariyerMerkeziFaaliyeti ? 1 : 0,
        value.bagimliliklaMucadeleFaaliyeti ? 1 : 0,
        value.dezavantajliGruplaraYonelik ? 1 : 0,
        value.sektorIsBirligi ? 1 : 0,
        value.yarismaTuru,
        value.katilimTuru,
        value.webSayfasiLinki ?? null,
        value.ciktiAciklamasi ?? null,
        value.gonulluKontenjani,
      ),
      ...storedFiles.map((file) =>
        db.prepare(
          `INSERT INTO etkinlik_dosyalari (
            id, etkinlik_id, kategori, orijinal_dosya_adi,
            depolanan_dosya_adi, dosya_yolu, mime_type, dosya_boyutu
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        ).bind(
          crypto.randomUUID(),
          eventId,
          file.category,
          file.originalName,
          file.storedName,
          file.path,
          file.mimeType,
          file.size,
        ),
      ),
    ];

    await db.batch(statements);

    return Response.json(
      {
        success: true,
        message: "Etkinlik başarıyla oluşturuldu.",
        data: { id: eventId, faaliyetId },
      },
      { status: 201 },
    );
  } catch {
    return Response.json(
      {
        success: false,
        message: "Etkinlik kaydedilirken beklenmeyen bir sorun oluştu.",
      },
      { status: 500 },
    );
  }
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

    const clauses: string[] = [];
    const bindings: Array<string | number> = [];
    if (search) {
      clauses.push("(faaliyet_adi LIKE ? OR duzenleyen_birim LIKE ?)");
      bindings.push(`%${search}%`, `%${search}%`);
    }
    if (faaliyetTuru) {
      clauses.push("faaliyet_turu = ?");
      bindings.push(faaliyetTuru);
    }
    if (etkinlikTemasi) {
      clauses.push("etkinlik_temasi = ?");
      bindings.push(etkinlikTemasi);
    }
    if (ulusalUluslararasi) {
      clauses.push("ulusal_uluslararasi = ?");
      bindings.push(ulusalUluslararasi);
    }
    if (baslamaTarihi) {
      clauses.push("date(baslama_tarihi) = date(?)");
      bindings.push(baslamaTarihi);
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

    const count = await db.prepare(
      `SELECT COUNT(*) AS total FROM etkinlikler ${where}`,
    )
      .bind(...bindings)
      .first<{ total: number }>();
    const total = Number(count?.total ?? 0);
    const rows = await db.prepare(
      `SELECT * FROM etkinlikler ${where}
       ORDER BY ${sortBy} ${sortOrder}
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
