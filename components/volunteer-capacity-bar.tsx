import { UsersRound } from "lucide-react";

export function VolunteerCapacityBar({
  dolu,
  kontenjan,
}: {
  dolu: number;
  kontenjan: number;
}) {
  const percentage = kontenjan > 0 ? Math.min(100, Math.round((dolu / kontenjan) * 100)) : 0;

  return (
    <div className="volunteer-capacity" aria-label={`${dolu} / ${kontenjan} gönüllü dolu`}>
      <div>
        <span>
          <UsersRound aria-hidden="true" size={19} />
          Canlı gönüllü kontenjanı
        </span>
        <strong>
          {dolu} / {kontenjan} Gönüllü Dolu
        </strong>
      </div>
      <div
        className="capacity-large-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={kontenjan}
        aria-valuenow={dolu}
      >
        <i style={{ width: `${percentage}%` }} />
      </div>
      <p>{kontenjan > 0 ? `${Math.max(0, kontenjan - dolu)} kişilik yer kaldı` : "Gönüllü kontenjanı henüz açılmadı"}</p>
    </div>
  );
}
