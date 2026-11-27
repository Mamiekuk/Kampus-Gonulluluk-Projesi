export const SKS_CALENDAR_URL = "https://sks.erdogan.edu.tr/tr/page/etkinlik-takvimi/6468";
export const SKS_REFRESH_MS = 60 * 60 * 1000;

export type SksEvent = {
  id: string;
  title: string;
  club: string;
  day: string;
  end: string;
  time: string;
  place: string;
  type: string;
  detailsUrl: string;
  decisionUrl: string | null;
};

export type SksCalendarSnapshot = {
  fetchedAt: string;
  events: SksEvent[];
};

// The SKS source can publish an approval window spanning several months.
// Calendar cells show the announced start date once; the full range stays on
// the event card so the same title does not fill every day of that window.
export function groupSksEventsByStartDay(events: SksEvent[]) {
  const result = new Map<string, SksEvent[]>();
  for (const event of events) {
    result.set(event.day, [...(result.get(event.day) ?? []), event]);
  }
  return result;
}

// The model accepts at most ten candidates. Rank those candidates from the
// complete live calendar before sending them to the model.
export function selectSksCandidates(events: SksEvent[], today: string, query = "", limit = 10) {
  const terms = [...new Set((query.toLocaleLowerCase("tr-TR").match(/[\p{L}\p{N}]{4,}/gu) ?? [])
    .filter((term) => !["için", "olan", "istiyorum", "etkinlik", "etkinliği", "sosyal"].includes(term)))];
  return events.filter((event) => event.end >= today)
    .map((event) => {
      const searchable = `${event.title} ${event.club} ${event.type} ${event.place}`.toLocaleLowerCase("tr-TR");
      return { event, score: terms.reduce((sum, term) => sum + Number(searchable.includes(term)), 0) };
    })
    .sort((a, b) => b.score - a.score || a.event.day.localeCompare(b.event.day))
    .slice(0, limit)
    .map(({ event }) => event);
}

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

function text(value: unknown, limit: number) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

function extractRowsJson(html: string) {
  const scriptAt = html.indexOf('id="takvim-iyilestirme-js"');
  const searchFrom = scriptAt >= 0 ? scriptAt : 0;
  const rowsAt = html.indexOf("const rows=", searchFrom);
  const dataAt = html.indexOf("const DATA=", searchFrom);
  const legacy = rowsAt >= 0 && (dataAt < 0 || rowsAt < dataAt);
  const marker = legacy ? "const rows=" : "const DATA=";
  const markerAt = legacy ? rowsAt : dataAt;
  const scriptStart = html.lastIndexOf("<script", markerAt);
  const scriptEnd = html.indexOf("</script>", markerAt);
  if (markerAt < 0 || scriptStart < 0 || html.indexOf(">", scriptStart) > markerAt) {
    throw new Error("SKS etkinlik verisi bulunamadı.");
  }
  if (markerAt < 0 || scriptEnd < markerAt) throw new Error("SKS etkinlik dizisi bulunamadı.");
  const start = html.indexOf("[", markerAt + marker.length);
  if (start < 0 || start > scriptEnd) throw new Error("SKS etkinlik dizisi okunamadı.");

  let depth = 0;
  let quoted = false;
  let escaped = false;
  for (let index = start; index < scriptEnd; index++) {
    const char = html[index];
    if (quoted) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') quoted = false;
      continue;
    }
    if (char === '"') quoted = true;
    else if (char === "[") depth++;
    else if (char === "]" && --depth === 0) return { json: html.slice(start, index + 1), legacy };
  }
  throw new Error("SKS etkinlik dizisi tamamlanmamış.");
}

export function parseSksCalendar(html: string): SksEvent[] {
  const { json, legacy } = extractRowsJson(html);
  const rows = JSON.parse(json) as unknown;
  if (!Array.isArray(rows)) throw new Error("SKS etkinlik biçimi geçersiz.");
  const seen = new Set<string>();
  const events: SksEvent[] = [];
  rows.forEach((value, index) => {
    if (!value || typeof value !== "object") return;
    const row = value as Record<string, unknown>;
    if (legacy && (row.status !== "approved" || row.verified !== true)) return;
    if (!legacy && (row.status && row.status !== "approved" || row.verified === false)) return;
    const decisionNumber = /^([0-9]{4})\/([0-9]{1,3})$/.exec(text(row.dkkNo, 30));
    const articleNumber = /\bMadde\s+([0-9]{1,3})\b/i.exec(text(row.dkkInfo, 160));
    const decisionUrl = text(row.dkkUrl, 800);
    const id = legacy ? text(row.id, 80) : decisionNumber && articleNumber && decisionUrl.startsWith("https://sks.erdogan.edu.tr/")
      ? `${decisionNumber[1] === "2026" ? "dkk" : `dkk${decisionNumber[1]}-`}${decisionNumber[2]}-${articleNumber[1]}` : "";
    const title = text(row.title, 240);
    const club = text(row.club, 160);
    const day = text(row.day, 10);
    const end = text(row.end, 10) || day;
    if (!id || !title || !isoDate.test(day) || !isoDate.test(end) || end < day || seen.has(id)) return;
    seen.add(id);
    const pageNumber = /\bSayfa\s+([0-9]{1,3})\b/i.exec(text(row.dkkInfo, 160));
    const decision = decisionUrl && !legacy && pageNumber && !decisionUrl.includes("#")
      ? `${decisionUrl}#page=${pageNumber[1]}` : decisionUrl;
    events.push({
      id: `sks:${id}`,
      title,
      club,
      day,
      end,
      time: text(row.time, 100),
      place: text(row.place, 200),
      type: text(row.type, 100),
      detailsUrl: `${SKS_CALENDAR_URL}#rk-detay-${index + 1}`,
      decisionUrl: decision.startsWith("https://sks.erdogan.edu.tr/") ? decision : null,
    });
  });
  if (!events.length) throw new Error("SKS takviminde doğrulanmış etkinlik bulunamadı.");
  return events.sort((a, b) => a.day.localeCompare(b.day) || a.title.localeCompare(b.title, "tr"));
}
