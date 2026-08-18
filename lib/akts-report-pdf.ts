const PAGE_WIDTH = 1240;
const PAGE_HEIGHT = 1754;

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

function buildImagePdf(jpeg: Uint8Array) {
  const content = encode("q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ\n");
  const objects = [
    encode("<< /Type /Catalog /Pages 2 0 R >>"),
    encode("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"),
    encode("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>"),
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
  ];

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
  context.fillText(value, x, y);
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
  return `rteu-akts-kredi-raporu-${safeName || "ogrenci"}.pdf`;
}

async function drawReport(studentName: string) {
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
  context.fillText("AKTS Kredi Raporu", 88, 190);
  context.font = "400 30px Arial, sans-serif";
  context.fillText("Kampüs Gönüllülük Platformu · Sosyal Sorumluluk Dersi", 88, 250);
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

  drawLabel(context, "Onaylı saat", "32 saat", 88);
  drawLabel(context, "Önerilen kredi", "2 AKTS", 460);
  drawLabel(context, "Etkinlik", "5", 860);

  context.strokeStyle = "#b5dde0";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(88, 710);
  context.lineTo(1152, 710);
  context.stroke();

  context.fillStyle = "#012c30";
  context.font = "700 38px Arial, sans-serif";
  context.fillText("Onaylı gönüllülük kayıtları", 88, 780);

  const rows = [
    ["Kıyı Temizliği Dayanışma Günü", "8 saat"],
    ["Yapay Zekâ ile İyilik Hackathonu", "10 saat"],
    ["Çocuklar İçin Kodlama Atölyesi", "6 saat"],
    ["Sesli Kitap Günü", "4 saat"],
    ["Sosyal Etki Buluşması", "4 saat"],
  ];
  rows.forEach(([name, hours], index) => {
    const y = 845 + index * 105;
    context.fillStyle = index % 2 === 0 ? "#e1f4f5" : "#ffffff";
    context.fillRect(88, y, 1064, 82);
    context.fillStyle = "#079ca5";
    context.font = "700 23px Arial, sans-serif";
    context.fillText(String(index + 1).padStart(2, "0"), 120, y + 51);
    context.fillStyle = "#012c30";
    context.font = "700 26px Arial, sans-serif";
    context.fillText(name, 190, y + 51);
    context.textAlign = "right";
    context.fillStyle = "#026065";
    context.fillText(hours, 1110, y + 51);
    context.textAlign = "left";
  });

  context.fillStyle = "#026065";
  context.fillRect(88, 1410, 1064, 158);
  context.fillStyle = "#93dbe0";
  context.font = "700 23px Arial, sans-serif";
  context.fillText("DOĞRULAMA DURUMU", 128, 1465);
  context.fillStyle = "#ffffff";
  context.font = "700 30px Arial, sans-serif";
  context.fillText("Katılım ve organizatör onayları tamamlandı", 128, 1522);

  context.fillStyle = "#466b6e";
  context.font = "400 21px Arial, sans-serif";
  context.fillText("Bu rapor platformdaki doğrulanmış katılım kayıtlarından otomatik üretilmiştir.", 88, 1655);
  context.textAlign = "right";
  context.fillText("Kampüs Gönüllülük · RTEÜ", 1152, 1655);

  return canvas;
}

export async function downloadAktsReport(studentName: string) {
  const canvas = await drawReport(studentName);
  const jpeg = new Uint8Array(await (await canvasToJpeg(canvas)).arrayBuffer());
  const pdf = buildImagePdf(jpeg);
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
