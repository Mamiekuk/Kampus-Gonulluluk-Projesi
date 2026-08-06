import { UsersRound } from "lucide-react";

export function VolunteerCapacityBar({
  dolu,
  kontenjan,
}: {
  dolu: number;
  kontenjan: number;
}) {
  const percentage = Math.min(100, Math.round((dolu / kontenjan) * 100));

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
      <p>{kontenjan - dolu} kişilik yer kaldı · Son güncelleme şimdi</p>
    </div>
  );
}
