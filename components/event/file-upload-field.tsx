"use client";

import {
  File,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  UploadCloud,
  X,
} from "lucide-react";
import { ChangeEvent, DragEvent, useId, useState } from "react";
import { MAX_FILE_SIZE } from "@/lib/event-options";

function humanSize(size: number) {
  if (size < 1024 * 1024) return `${Math.ceil(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function iconFor(file: File) {
  if (file.type.startsWith("image/")) return ImageIcon;
  if (file.type.includes("sheet") || file.type.includes("csv")) {
    return FileSpreadsheet;
  }
  if (file.type.includes("pdf") || file.type.includes("word")) return FileText;
  return File;
}

export function FileUploadField({
  title,
  description,
  accept,
  files,
  onChange,
}: {
  title: string;
  description: string;
  accept: string;
  files: File[];
  onChange: (files: File[]) => void;
}) {
  const id = useId();
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  function addFiles(next: File[]) {
    const tooLarge = next.find((file) => file.size > MAX_FILE_SIZE);
    if (tooLarge) {
      setError(`${tooLarge.name} 10 MB sınırını aşıyor.`);
      return;
    }
    setError("");
    const unique = next.filter(
      (file) =>
        !files.some(
          (existing) =>
            existing.name === file.name &&
            existing.size === file.size &&
            existing.lastModified === file.lastModified,
        ),
    );
    onChange([...files, ...unique]);
  }

  function selectFiles(event: ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(event.target.files ?? []));
    event.target.value = "";
  }

  function dropFiles(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  return (
    <div className="file-field">
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <div
        className={dragging ? "drop-zone is-dragging" : "drop-zone"}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={dropFiles}
      >
        <UploadCloud aria-hidden="true" size={28} />
        <p>Dosyaları buraya sürükle</p>
        <span>veya</span>
        <label htmlFor={id}>Dosya seç</label>
        <input
          id={id}
          type="file"
          multiple
          accept={accept}
          onChange={selectFiles}
        />
        <small>Dosya başına en fazla 10 MB</small>
      </div>
      {error && (
        <p className="file-error" role="alert">
          {error}
        </p>
      )}
      {files.length > 0 && (
        <ul className="uploaded-files">
          {files.map((file, index) => {
            const Icon = iconFor(file);
            return (
              <li key={`${file.name}-${file.lastModified}`}>
                <span className="file-icon">
                  <Icon aria-hidden="true" size={18} />
                </span>
                <p>
                  <strong>{file.name}</strong>
                  <span>
                    {file.type || "Dosya"} · {humanSize(file.size)}
                  </span>
                </p>
                <button
                  type="button"
                  aria-label={`${file.name} dosyasını kaldır`}
                  onClick={() =>
                    onChange(files.filter((_, fileIndex) => fileIndex !== index))
                  }
                >
                  <X aria-hidden="true" size={17} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
