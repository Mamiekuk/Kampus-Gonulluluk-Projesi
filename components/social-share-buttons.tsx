"use client";

import { Download, ImageUp, Share2 } from "lucide-react";
import { useEffect, useState } from "react";

type ShareKind = "project" | "badge";

function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function storyFileName(title: string) {
  const safe = title
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 54);
  return `kampus-gonulluluk-${safe || "paylasim"}.png`;
}

async function createStoryFile(
  title: string,
  description: string,
  kind: ShareKind,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const gradient = context.createLinearGradient(0, 0, 1080, 1920);
  gradient.addColorStop(0, "#fff9ef");
  gradient.addColorStop(0.55, "#f7eee1");
  gradient.addColorStop(1, "#e7eef6");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 1080, 1920);

  context.fillStyle = "#ff6559";
  context.beginPath();
  context.arc(905, 205, 260, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#b9d6cb";
  context.beginPath();
  context.arc(95, 1700, 305, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "rgba(255, 253, 248, 0.92)";
  context.strokeStyle = "rgba(16, 35, 63, 0.12)";
  context.lineWidth = 3;
  context.beginPath();
  context.roundRect(80, 310, 920, 1240, 64);
  context.fill();
  context.stroke();

  context.fillStyle = "#10233f";
  context.font = "700 42px Arial, sans-serif";
  context.fillText("KAMPÜS GÖNÜLLÜLÜK", 135, 420);
  context.fillStyle = "#ff6559";
  context.font = "700 30px Arial, sans-serif";
  context.fillText(
    kind === "badge" ? "KAZANILAN ROZET" : "TAMAMLANAN PROJE",
    135,
    500,
  );

  context.fillStyle = "#10233f";
  context.font = "700 88px Georgia, serif";
  const titleLines = wrapText(context, title, 800).slice(0, 5);
  titleLines.forEach((line, index) => {
    context.fillText(line, 135, 650 + index * 106);
  });

  const descriptionY = 700 + titleLines.length * 106;
  context.fillStyle = "#536174";
  context.font = "400 38px Arial, sans-serif";
  const descriptionLines = wrapText(context, description, 790).slice(0, 7);
  descriptionLines.forEach((line, index) => {
    context.fillText(line, 135, descriptionY + index * 56);
  });

  context.fillStyle = "#10233f";
  context.font = "700 31px Arial, sans-serif";
  context.fillText("İyilik, paylaştıkça büyür.", 135, 1450);
  context.fillStyle = "#ffffff";
  context.font = "700 30px Arial, sans-serif";
  context.fillText("kampusgonulluluk", 690, 1765);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png", 0.94),
  );
  return blob
    ? new File([blob], storyFileName(title), { type: "image/png" })
    : null;
}

export function SocialShareButtons({
  title,
  description,
  kind,
}: {
  title: string;
  description: string;
  kind: ShareKind;
}) {
  const [storyFile, setStoryFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    void createStoryFile(title, description, kind).then((file) => {
      if (active) setStoryFile(file);
    });
    return () => {
      active = false;
    };
  }, [description, kind, title]);

  function shareOnLinkedIn() {
    const text = `${title} — ${description}`;
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
      "linkedin-share",
      "noopener,noreferrer,width=720,height=740",
    );
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(text).then(() => {
        setMessage("Paylaşım metni kopyalandı; LinkedIn penceresi açıldı.");
      });
    } else {
      setMessage("LinkedIn paylaşım penceresi açıldı.");
    }
  }

  function downloadStory() {
    if (!storyFile) {
      setMessage("Story görseli hazırlanıyor; birkaç saniye sonra yeniden deneyin.");
      return;
    }
    const url = URL.createObjectURL(storyFile);
    const link = document.createElement("a");
    link.href = url;
    link.download = storyFile.name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Story görseli indirildi.");
  }

  async function shareToInstagram() {
    if (!storyFile) {
      setMessage("Story görseli hazırlanıyor; birkaç saniye sonra yeniden deneyin.");
      return;
    }
    const shareData = {
      files: [storyFile],
      title,
      text: `${title} — Kampüs Gönüllülük`,
    };
    if (navigator.share && navigator.canShare?.(shareData)) {
      try {
        await navigator.share(shareData);
        setMessage("Paylaşım menüsü açıldı.");
      } catch (shareError) {
        if (shareError instanceof DOMException && shareError.name === "AbortError") {
          return;
        }
        downloadStory();
      }
      return;
    }
    downloadStory();
  }

  return (
    <div className="social-share-block">
      <div className="social-share-buttons" aria-label={`${title} paylaşım seçenekleri`}>
        <button className="linkedin-share" type="button" onClick={shareOnLinkedIn}>
          <Share2 aria-hidden="true" size={17} />
          LinkedIn
        </button>
        <button
          className="instagram-share"
          type="button"
          onClick={() => void shareToInstagram()}
        >
          {storyFile ? (
            <ImageUp aria-hidden="true" size={17} />
          ) : (
            <Download aria-hidden="true" size={17} />
          )}
          Instagram Story
        </button>
      </div>
      {message && <p className="share-feedback" role="status">{message}</p>}
    </div>
  );
}
