import type { SocialTranscript } from "@/lib/social-transcript";

const PAGE_WIDTH = 1240;
const PAGE_HEIGHT = 1754;
const ROWS_PER_PAGE = 5;

function formatHours(minutes: number) {
  return (minutes / 60).toLocaleString("tr-TR", { maximumFractionDigits: 1 });
}

function encode(value: string) {
  return new TextEncoder().encode(value);
}

function joinBytes(chunks: Uint8Array[]) {
  const length = chunks.reduce((total, chunk) => total + chunk.length, 0);
  const output = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.length;
  }
  return output;
}

function canvasToJpeg(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error("Rapor görseli hazırlanamadı.")),
      "image/jpeg",
      0.94,
    );
  });
}

function buildImagePdf(pages: Uint8Array[]) {
  const content = encode("q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ\n");
  const pageIds = pages.map((_, index) => `${3 + index * 3} 0 R`).join(" ");
  const objects: Uint8Array[] = [
    encode("<< /Type /Catalog /Pages 2 0 R >>"),
    encode(`<< /Type /Pages /Kids [${pageIds}] /Count ${pages.length} >>`),
  ];
  pages.forEach((jpeg, index) => {
    const pageId = 3 + index * 3;
    objects.push(
      encode(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ${pageId + 1} 0 R >> >> /Contents ${pageId + 2} 0 R >>`),
      joinBytes([
        encode(`<< /Type /XObject /Subtype /Image /Width ${PAGE_WIDTH} /Height ${PAGE_HEIGHT} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`),
        jpeg,
        encode("\nendstream"),
      ]),
      joinBytes([
        encode(`<< /Length ${content.length} >>\nstream\n`),
        content,
        encode("endstream"),
      ]),
    );
  });

  const header = joinBytes([
    encode("%PDF-1.4\n%"),
    new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3]),
    encode("\n"),
  ]);
  const chunks: Uint8Array[] = [header];
  const offsets = [0];
  let position = header.length;

  objects.forEach((body, index) => {
    offsets[index + 1] = position;
    const object = joinBytes([
      encode(`${index + 1} 0 obj\n`),
      body,
      encode("\nendobj\n"),
    ]);
    chunks.push(object);
    position += object.length;
  });

  const xrefPosition = position;
  const xrefRows = offsets.slice(1)
    .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
    .join("");
  chunks.push(encode(
    `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${xrefRows}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPosition}\n%%EOF`,
  ));
  return joinBytes(chunks);
}

function drawLabel(context: CanvasRenderingContext2D, label: string, value: string, x: number) {
  context.fillStyle = "#076f74";
  context.font = "700 24px Arial, sans-serif";
  context.fillText(label.toLocaleUpperCase("tr-TR"), x, 585);
  context.fillStyle = "#012c30";
  context.font = "700 48px Arial, sans-serif";
  context.fillText(value, x, 650);
}

function drawFittedText(
  context: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  maxWidth: number,
  initialSize: number,
) {
  let fontSize = initialSize;
  context.font = `700 ${fontSize}px Arial, sans-serif`;
  while (fontSize > 24 && context.measureText(value).width > maxWidth) {
    fontSize -= 2;
    context.font = `700 ${fontSize}px Arial, sans-serif`;
  }
  context.fillText(value, x, y, maxWidth);
}

function reportFileName(studentName: string) {
  const safeName = studentName
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
  return `rteu-sosyal-transkript-kaydi-${safeName || "ogrenci"}.pdf`;
}

async function drawReport(studentName: string, transcript: SocialTranscript, pageIndex: number, totalPages: number) {
  const canvas = document.createElement("canvas");
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Tarayıcı PDF raporu oluşturamıyor.");

  context.fillStyle = "#f4fbfb";
  context.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  const headerGradient = context.createLinearGradient(0, 0, PAGE_WIDTH, 420);
  headerGradient.addColorStop(0, "#012c30");
  headerGradient.addColorStop(1, "#079ca5");
  context.fillStyle = headerGradient;
  context.fillRect(0, 0, PAGE_WIDTH, 420);

  context.fillStyle = "#93dbe0";
  context.font = "700 24px Arial, sans-serif";
  context.fillText("RECEP TAYYİP ERDOĞAN ÜNİVERSİTESİ", 88, 92);
  context.fillStyle = "#ffffff";
  context.font = "700 68px Arial, sans-serif";
  context.fillText("Katılım Kaydı", 88, 190);
  context.font = "400 30px Arial, sans-serif";
  context.fillText("Kampüs Gönüllülük Platformu · Sosyal Transkript Hazırlığı", 88, 250);
  context.fillStyle = "rgba(255,255,255,.74)";
  context.font = "400 23px Arial, sans-serif";
  context.fillText("Etkinlik, kazanım ve organizatör doğrulamalarından oluşturulmuştur.", 88, 310);

  context.fillStyle = "#ffffff";
  context.fillRect(88, 360, 1064, 160);
  context.fillStyle = "#076f74";
  context.font = "700 22px Arial, sans-serif";
  context.fillText("ÖĞRENCİ", 128, 415);
  context.fillStyle = "#012c30";
  drawFittedText(context, studentName, 128, 472, 640, 42);
  context.textAlign = "right";
  context.fillStyle = "#076f74";
  context.font = "700 21px Arial, sans-serif";
  context.fillText("RAPOR TARİHİ", 1112, 415);
  context.fillStyle = "#012c30";
  context.font = "700 29px Arial, sans-serif";
  context.fillText(new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "long", year: "numeric" }).format(new Date()), 1112, 468);
  context.textAlign = "left";

  drawLabel(context, "Onaylı saat", `${formatHours(transcript.totalMinutes)} saat`, 88);
  drawLabel(context, "Doğrulama", String(transcript.completedEvents), 460);
  drawLabel(context, "Etkinlik", String(transcript.records.length), 860);

  context.strokeStyle = "#b5dde0";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(88, 710);
  context.lineTo(1152, 710);
  context.stroke();

  context.fillStyle = "#012c30";
  context.font = "700 38px Arial, sans-serif";
  context.fillText("Onaylı gönüllülük kayıtları", 88, 780);

  const rows = transcript.records.slice(pageIndex * ROWS_PER_PAGE, (pageIndex + 1) * ROWS_PER_PAGE);
  rows.forEach((record, index) => {
    const y = 845 + index * 105;
    context.fillStyle = index % 2 === 0 ? "#e1f4f5" : "#ffffff";
    context.fillRect(88, y, 1064, 82);
    context.fillStyle = "#079ca5";
    context.font = "700 23px Arial, sans-serif";
    context.fillText(String(pageIndex * ROWS_PER_PAGE + index + 1).padStart(2, "0"), 120, y + 45);
    context.fillStyle = "#012c30";
    drawFittedText(context, record.eventName, 190, y + 39, 700, 26);
    context.font = "400 19px Arial, sans-serif";
    const eventDate = new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(record.eventDate));
    context.fillText(`${eventDate} · Doğrulayan: ${record.verifiedBy}`, 190, y + 67);
    context.textAlign = "right";
    context.fillStyle = "#026065";
    context.font = "700 24px Arial, sans-serif";
    context.fillText(`${formatHours(record.minutes)} saat`, 1110, y + 51);
    context.textAlign = "left";
  });

  context.fillStyle = "#026065";
  context.fillRect(88, 1410, 1064, 158);
  context.fillStyle = "#93dbe0";
  context.font = "700 23px Arial, sans-serif";
  context.fillText("DOĞRULAMA DURUMU", 128, 1465);
  context.fillStyle = "#ffffff";
  context.font = "700 30px Arial, sans-serif";
  context.fillText("Bu sayfadaki katılımlar organizatörce doğrulandı", 128, 1522);

  context.fillStyle = "#466b6e";
  context.font = "400 21px Arial, sans-serif";
  context.fillText("Platform kaydıdır; resmî sosyal transkript veya AKTS onayı yerine geçmez.", 88, 1655);
  context.textAlign = "right";
  context.fillText(`${pageIndex + 1} / ${totalPages}`, 1152, 1690);

  return canvas;
}

export async function downloadSocialTranscript(studentName: string, transcript: SocialTranscript) {
  if (!transcript.records.length) throw new Error("Doğrulanmış katılım kaydı bulunmuyor.");
  const totalPages = Math.ceil(transcript.records.length / ROWS_PER_PAGE);
  const pages: Uint8Array[] = [];
  for (let index = 0; index < totalPages; index++) {
    const canvas = await drawReport(studentName, transcript, index, totalPages);
    pages.push(new Uint8Array(await (await canvasToJpeg(canvas)).arrayBuffer()));
  }
  const pdf = buildImagePdf(pages);
  const fileName = reportFileName(studentName);
  const url = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
  return fileName;
}
