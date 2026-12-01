export type RteuCommunity = {
  sira: number;
  ad: string;
  url: string;
  email: string;
};

export const rteuCommunitySource =
  "https://sks.erdogan.edu.tr/tr/page/rteu-topluluklar-listesi-ve-iletisim-bilgileri/6088";

export const COMMUNITY_REFRESH_MS = 60 * 60 * 1000;

export type CommunitySnapshot = {
  fetchedAt: string;
  sourceUpdated: string;
  communities: RteuCommunity[];
};

function decodeHtml(value: string) {
  return value.replace(/&#(x[0-9a-f]+|\d+);/gi, (_match, code: string) => {
    const number = code.toLowerCase().startsWith("x") ? Number.parseInt(code.slice(1), 16) : Number.parseInt(code, 10);
    return number > 0 && number <= 0x10ffff ? String.fromCodePoint(number) : "";
  }).replace(/&(?:amp|quot|apos|lt|gt|nbsp);/gi, (entity) => ({
    "&amp;": "&", "&quot;": '"', "&apos;": "'", "&lt;": "<", "&gt;": ">", "&nbsp;": " ",
  }[entity.toLowerCase()] ?? ""));
}

function plain(value: string) {
  return decodeHtml(value.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
}

function officialUrl(value: string) {
  try {
    const parsed = new URL(decodeHtml(value));
    return parsed.protocol === "https:" && (parsed.hostname === "erdogan.edu.tr" || parsed.hostname.endsWith(".erdogan.edu.tr"))
      ? parsed.toString() : "";
  } catch { return ""; }
}

export function parseRteuCommunities(html: string) {
  // SKS publishes both labelled tables and tables with headings but no tbody.
  // Restrict parsing to the contact table, never unrelated page tables.
  const table = [...html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/gi)].find(([markup]) =>
    /aria-label=["']Öğrenci toplulukları iletişim listesi["']/i.test(markup)
    || (/Topluluk Adı\s*\/\s*Resmî İletişim/i.test(plain(markup.slice(0, markup.indexOf("</thead>") + 8)))
      && /Topluluk Başkanı/i.test(markup)));
  if (!table) throw new Error("SKS topluluk tablosu bulunamadı.");
  const tableAt = table.index!;
  const body = table[0];
  const communities: RteuCommunity[] = [];
  const seen = new Set<number>();
  for (const match of body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...match[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((item) => item[1]);
    if (cells.length < 2) continue;
    const sira = Number(plain(cells[0]));
    const nameCell = cells[1].split(/<(?:span|div)\b[^>]*class=["'][^"']*\b(?:resmi|contact-subline)\b[^"']*["'][^>]*>/i)[0];
    const link = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i.exec(nameCell);
    const ad = plain(link?.[2] ?? nameCell).slice(0, 200);
    const url = link ? officialUrl(link[1]) : "";
    const emailMatch = /href=["']mailto:([^"'?]+)["']/i.exec(cells[1]);
    const email = emailMatch ? decodeHtml(emailMatch[1]).trim().toLowerCase() : "";
    if (!Number.isInteger(sira) || sira < 1 || seen.has(sira) || !ad) continue;
    seen.add(sira);
    communities.push({ sira, ad, url, email: /^[^\s@]+@erdogan\.edu\.tr$/i.test(email) ? email : "" });
  }
  if (communities.length < 100) throw new Error("SKS topluluk listesi eksik veya okunamıyor.");
  communities.sort((a, b) => a.sira - b.sira);
  const update = /Son güncelleme:\s*([^<\r\n]+)/i.exec(html.slice(Math.max(0, tableAt - 2000), tableAt));
  return { communities, sourceUpdated: update ? plain(update[1]).slice(0, 80) : "" };
}
