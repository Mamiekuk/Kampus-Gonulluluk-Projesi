"use client";

import { CheckCircle2, Clock3, RefreshCw, Save, UserCheck } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export type ApplicationStatus =
  | "DEGERLENDIRMEDE"
  | "ONAYLANDI"
  | "YEDEK"
  | "REDDEDILDI";

export type Applicant = {
  id: string;
  name: string;
  email: string;
  department: string;
  interests: string[];
  motivation: string;
  applicationDate: string;
  status: ApplicationStatus;
  approvedMinutes: number;
};

export type ApplicationSummary = {
  total: number;
  approved: number;
  waiting: number;
  waitlist: number;
  hoursApproved: number;
};

export type ManagedEvent = {
  id: string;
  name: string;
  startsAt: string;
  location: string;
  capacity: number;
};

const labels: Record<ApplicationStatus, string> = {
  DEGERLENDIRMEDE: "Beklemede",
  ONAYLANDI: "Onaylandı",
  YEDEK: "Yedek",
  REDDEDILDI: "Reddedildi",
};

const filters: Array<["TUMU" | ApplicationStatus, string]> = [
  ["TUMU", "Tümü"],
  ["DEGERLENDIRMEDE", "Beklemede"],
  ["ONAYLANDI", "Onaylandı"],
  ["YEDEK", "Yedek"],
  ["REDDEDILDI", "Reddedildi"],
];

function summarize(applicants: Applicant[]): ApplicationSummary {
  return {
    total: applicants.length,
    approved: applicants.filter((item) => item.status === "ONAYLANDI").length,
    waiting: applicants.filter((item) => item.status === "DEGERLENDIRMEDE").length,
    waitlist: applicants.filter((item) => item.status === "YEDEK").length,
    hoursApproved:
      applicants.reduce((total, item) => total + item.approvedMinutes, 0) / 60,
  };
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toLocaleUpperCase("tr-TR");
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("tr-TR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
}

type ApiResult = {
  success: boolean;
  message?: string;
  data?: { applications: Applicant[]; event: ManagedEvent | null; events: ManagedEvent[] };
};

export function ApplicationTable({
  onSummaryChange,
  onMessage,
  onEventData,
  selectedEventId,
}: {
  onSummaryChange: (summary: ApplicationSummary) => void;
  onMessage: (message: string) => void;
  onEventData: (event: ManagedEvent | null, events: ManagedEvent[]) => void;
  selectedEventId: string;
}) {
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [filter, setFilter] = useState<"TUMU" | ApplicationStatus>("TUMU");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [hours, setHours] = useState<Record<string, number>>({});
  const requestId = useRef(0);

  const visible = useMemo(
    () =>
      filter === "TUMU"
        ? applicants
        : applicants.filter((item) => item.status === filter),
    [applicants, filter],
  );

  async function loadApplications(signal?: AbortSignal) {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError("");
    try {
      const query = selectedEventId ? `?eventId=${encodeURIComponent(selectedEventId)}` : "";
      const response = await fetch(`/api/organizasyon/basvurular${query}`, {
        headers: { accept: "application/json" },
        signal,
      });
      const result = (await response.json()) as ApiResult;
      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message ?? "Başvurular yüklenemedi.");
      }
      if (signal?.aborted || currentRequest !== requestId.current) return;
      setApplicants(result.data.applications);
      onEventData(result.data.event, result.data.events);
      setHours(
        Object.fromEntries(
          result.data.applications.map((item) => [
            item.id,
            item.approvedMinutes > 0 ? item.approvedMinutes / 60 : 4,
          ]),
        ),
      );
      onSummaryChange(summarize(result.data.applications));
    } catch (loadError) {
      if (signal?.aborted || currentRequest !== requestId.current) return;
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Başvurular yüklenemedi.",
      );
    } finally {
      if (!signal?.aborted && currentRequest === requestId.current) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => void loadApplications(controller.signal), 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Reload only when the selected event changes.
  }, [selectedEventId]);

  async function updateStatus(applicant: Applicant, status: ApplicationStatus) {
    setBusyId(applicant.id);
    setError("");
    try {
      const response = await fetch("/api/organizasyon/basvurular", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "status",
          applicationId: applicant.id,
          status,
        }),
      });
      const result = (await response.json()) as ApiResult;
      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Başvuru durumu güncellenemedi.");
      }
      const next = applicants.map((item) =>
        item.id === applicant.id ? { ...item, status } : item,
      );
      setApplicants(next);
      onSummaryChange(summarize(next));
      onMessage(`${applicant.name}: ${labels[status]}`);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Başvuru durumu güncellenemedi.",
      );
    } finally {
      setBusyId("");
    }
  }

  async function approveAttendance(applicant: Applicant) {
    const selectedHours = hours[applicant.id] ?? 4;
    setBusyId(applicant.id);
    setError("");
    try {
      const response = await fetch("/api/organizasyon/basvurular", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "attendance",
          applicationId: applicant.id,
          minutes: Math.round(selectedHours * 60),
        }),
      });
      const result = (await response.json()) as ApiResult;
      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Gönüllülük saati onaylanamadı.");
      }
      const next = applicants.map((item) =>
        item.id === applicant.id
          ? { ...item, approvedMinutes: Math.round(selectedHours * 60) }
          : item,
      );
      setApplicants(next);
      onSummaryChange(summarize(next));
      onMessage(`${applicant.name} için ${selectedHours} saat onaylandı.`);
    } catch (attendanceError) {
      setError(
        attendanceError instanceof Error
          ? attendanceError.message
          : "Gönüllülük saati onaylanamadı.",
      );
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="applications-table-wrap">
      <div className="table-filters" aria-label="Başvuru filtreleri">
        {filters.map(([value, label]) => (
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

      {error && (
        <div className="dashboard-inline-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => void loadApplications()}>
            <RefreshCw aria-hidden="true" size={16} /> Yeniden dene
          </button>
        </div>
      )}

      {loading ? (
        <div className="applications-loading" role="status">
          <span />
          Başvurular yükleniyor…
        </div>
      ) : visible.length === 0 ? (
        <div className="applications-empty-state">
          Bu durumda bir başvuru bulunmuyor.
        </div>
      ) : (
        <div className="application-card-list" aria-label="Gönüllü başvuruları">
          {visible.map((applicant) => (
            <article className="application-manage-card" key={applicant.id}>
              <div className="application-person">
                <span className="student-avatar" aria-hidden="true">
                  {initials(applicant.name)}
                </span>
                <div>
                  <div className="application-person-title">
                    <h3>{applicant.name}</h3>
                    <span className={`status-pill ${applicant.status.toLowerCase()}`}>
                      {labels[applicant.status]}
                    </span>
                  </div>
                  <p>{applicant.department}</p>
                  <a href={`mailto:${applicant.email}`}>{applicant.email}</a>
                </div>
              </div>

              <div className="application-context">
                <div className="applicant-interests">
                  {applicant.interests.map((interest) => (
                    <span className="soft-tag" key={interest}>
                      {interest}
                    </span>
                  ))}
                </div>
                <p className="application-motivation">{applicant.motivation}</p>
                <span className="application-date">
                  <Clock3 aria-hidden="true" size={15} />
                  {formatDate(applicant.applicationDate)} tarihinde başvurdu
                </span>
              </div>

              <div className="application-controls">
                <label>
                  Başvuru durumu
                  <select
                    value={applicant.status}
                    disabled={busyId === applicant.id}
                    onChange={(event) =>
                      void updateStatus(
                        applicant,
                        event.target.value as ApplicationStatus,
                      )
                    }
                  >
                    <option value="DEGERLENDIRMEDE">Beklemede</option>
                    <option value="ONAYLANDI">Onaylandı</option>
                    <option value="YEDEK">Yedek</option>
                    <option value="REDDEDILDI">Reddedildi</option>
                  </select>
                </label>

                {applicant.status === "ONAYLANDI" && (
                  <div className="attendance-control">
                    <div>
                      <UserCheck aria-hidden="true" size={19} />
                      <span>
                        <strong>Yoklama ve saat onayı</strong>
                        <small>
                          {applicant.approvedMinutes > 0
                            ? `${applicant.approvedMinutes / 60} saat doğrulandı`
                            : "Etkinlik sonrası katılımı doğrula"}
                        </small>
                      </span>
                    </div>
                    <label>
                      <span>Saat</span>
                      <input
                        type="number"
                        min="0.5"
                        max="16"
                        step="0.5"
                        value={hours[applicant.id] ?? 4}
                        disabled={busyId === applicant.id}
                        onChange={(event) =>
                          setHours((current) => ({
                            ...current,
                            [applicant.id]: Number(event.target.value),
                          }))
                        }
                      />
                    </label>
                    <button
                      className="approve-hours-button"
                      type="button"
                      disabled={busyId === applicant.id}
                      onClick={() => void approveAttendance(applicant)}
                    >
                      {applicant.approvedMinutes > 0 ? (
                        <Save aria-hidden="true" size={16} />
                      ) : (
                        <CheckCircle2 aria-hidden="true" size={16} />
                      )}
                      {applicant.approvedMinutes > 0
                        ? "Saati güncelle"
                        : "Saatleri onayla"}
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
