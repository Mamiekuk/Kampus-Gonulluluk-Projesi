import { CalendarDays, FileText, MapPin } from "lucide-react";

const applications = [
  {
    event: "Yapay Zekâ ile İyilik Hackathonu",
    applicationDate: "30 Temmuz 2026",
    eventDate: "12 Ağustos 2026",
    location: "Mühendislik Fakültesi",
    note: "Yapay zekâ bilgimi sosyal fayda odaklı bir problemde kullanmak ve disiplinler arası bir ekipte üretmek istiyorum.",
    status: "Değerlendirmede",
    statusClass: "pending",
  },
  {
    event: "Teknoloji Zirvesi 2026",
    applicationDate: "18 Temmuz 2026",
    eventDate: "3 Ağustos 2026",
    location: "Kongre Merkezi",
    note: "Katılımcı yönlendirme ve teknik ekip koordinasyonu konusunda destek sunabilirim.",
    status: "Onaylandı",
    statusClass: "approved",
  },
  {
    event: "Sürdürülebilir Kampüs Çalıştayı",
    applicationDate: "6 Haziran 2026",
    eventDate: "20 Haziran 2026",
    location: "Merkez Kütüphane",
    note: "Kampüs içi ulaşım ve enerji tüketimi üzerine geliştirilen fikirleri belgelemek istiyorum.",
    status: "Reddedildi",
    statusClass: "rejected",
  },
] as const;

export function ApplicationHistory() {
  return (
    <div className="application-history-list">
      {applications.map((application) => (
        <article className="history-card paper-card" key={application.event}>
          <div className="history-topline">
            <span className={`status-pill ${application.statusClass}`}>
              {application.status}
            </span>
            <span>Başvuru: {application.applicationDate}</span>
          </div>
          <h3>{application.event}</h3>
          <div className="history-meta">
            <span>
              <CalendarDays aria-hidden="true" size={16} />
              {application.eventDate}
            </span>
            <span>
              <MapPin aria-hidden="true" size={16} />
              {application.location}
            </span>
          </div>
          <div className="motivation-note">
            <FileText aria-hidden="true" size={17} />
            <p>
              <strong>Motivasyon notun</strong>
              {application.note}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
