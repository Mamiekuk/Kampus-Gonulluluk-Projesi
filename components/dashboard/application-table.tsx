"use client";

import { Check, Clock3, X } from "lucide-react";
import { useMemo, useState } from "react";

type Status = "DEGERLENDIRMEDE" | "ONAYLANDI" | "REDDEDILDI";

type Applicant = {
  id: number;
  name: string;
  initials: string;
  department: string;
  interests: string[];
  motivation: string;
  date: string;
  status: Status;
};

const initialApplicants: Applicant[] = [
  {
    id: 1,
    name: "Deniz Kaya",
    initials: "DK",
    department: "Endüstri Mühendisliği",
    interests: ["Yapay Zekâ", "Girişimcilik"],
    motivation:
      "Takım koordinasyonu deneyimimi sosyal etki odaklı bir çözüm geliştirmek için kullanmak istiyorum.",
    date: "30 Tem 2026",
    status: "DEGERLENDIRMEDE",
  },
  {
    id: 2,
    name: "Zeynep Arslan",
    initials: "ZA",
    department: "İletişim Tasarımı",
    interests: ["Sanat", "Sosyal Sorumluluk"],
    motivation:
      "Proje sunumu, kullanıcı araştırması ve görsel hikâyeleştirme alanlarında ekibe katkı sunabilirim.",
    date: "29 Tem 2026",
    status: "DEGERLENDIRMEDE",
  },
  {
    id: 3,
    name: "Mert Özdemir",
    initials: "MÖ",
    department: "Bilgisayar Mühendisliği",
    interests: ["Teknoloji", "Bilim"],
    motivation:
      "Makine öğrenmesi ve veri görselleştirme bilgimle hızlı bir prototip oluşturmak istiyorum.",
    date: "28 Tem 2026",
    status: "ONAYLANDI",
  },
];

const labels: Record<Status, string> = {
  DEGERLENDIRMEDE: "Değerlendirmede",
  ONAYLANDI: "Onaylandı",
  REDDEDILDI: "Reddedildi",
};

export function ApplicationTable({
  onStatusChange,
}: {
  onStatusChange: (message: string, approvedCount: number) => void;
}) {
  const [applicants, setApplicants] = useState(initialApplicants);
  const [filter, setFilter] = useState<"TUMU" | Status>("TUMU");
  const visible = useMemo(
    () =>
      filter === "TUMU"
        ? applicants
        : applicants.filter((item) => item.status === filter),
    [applicants, filter],
  );

  function updateStatus(applicant: Applicant, status: Status) {
    const next = applicants.map((item) =>
      item.id === applicant.id ? { ...item, status } : item,
    );
    setApplicants(next);
    const approvedCount = next.filter((item) => item.status === "ONAYLANDI").length;
    onStatusChange(
      `${applicant.name} başvurusu ${status === "ONAYLANDI" ? "onaylandı" : "reddedildi"}; öğrenciye bildirim gönderildi.`,
      approvedCount,
    );
  }

  return (
    <div className="applications-table-wrap">
      <div className="table-filters" aria-label="Başvuru filtreleri">
        {(
          [
            ["TUMU", "Tümü"],
            ["DEGERLENDIRMEDE", "Değerlendirmede"],
            ["ONAYLANDI", "Onaylanan"],
            ["REDDEDILDI", "Reddedilen"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            className={filter === value ? "is-active" : ""}
            type="button"
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="application-table" role="table" aria-label="Gönüllü başvuruları">
        <div className="table-row table-head" role="row">
          <span role="columnheader">Öğrenci</span>
          <span role="columnheader">İlgi alanları</span>
          <span role="columnheader">Motivasyon</span>
          <span role="columnheader">Başvuru</span>
          <span role="columnheader">İşlem</span>
        </div>
        {visible.map((applicant) => (
          <div className="table-row" role="row" key={applicant.id}>
            <div className="student-cell" role="cell" data-label="Öğrenci">
              <span className="student-avatar">{applicant.initials}</span>
              <p>
                <strong>{applicant.name}</strong>
                <span>{applicant.department}</span>
              </p>
            </div>
            <div className="applicant-interests" role="cell" data-label="İlgi alanları">
              {applicant.interests.map((interest) => (
                <span className="soft-tag" key={interest}>
                  {interest}
                </span>
              ))}
            </div>
            <p className="motivation-cell" role="cell" data-label="Motivasyon">
              {applicant.motivation}
            </p>
            <div className="date-cell" role="cell" data-label="Başvuru tarihi">
              <Clock3 aria-hidden="true" size={15} />
              {applicant.date}
              <span className={`status-pill ${applicant.status.toLowerCase()}`}>
                {labels[applicant.status]}
              </span>
            </div>
            <div className="application-actions" role="cell" data-label="İşlem">
              {applicant.status === "DEGERLENDIRMEDE" ? (
                <>
                  <button
                    className="approve-button"
                    type="button"
                    aria-label={`${applicant.name} başvurusunu onayla`}
                    onClick={() => updateStatus(applicant, "ONAYLANDI")}
                  >
                    <Check aria-hidden="true" size={16} />
                    Onayla
                  </button>
                  <button
                    className="reject-button"
                    type="button"
                    aria-label={`${applicant.name} başvurusunu reddet`}
                    onClick={() => updateStatus(applicant, "REDDEDILDI")}
                  >
                    <X aria-hidden="true" size={16} />
                    Reddet
                  </button>
                </>
              ) : (
                <span className="processed-label">İşlem tamamlandı</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
