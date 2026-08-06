import { ArrowLeft, ArrowRight, Eye, Save } from "lucide-react";

export function FormNavigation({
  step,
  lastStep,
  busy,
  onBack,
  onNext,
  onConfirm,
}: {
  step: number;
  lastStep: number;
  busy: boolean;
  onBack: () => void;
  onNext: () => void;
  onConfirm: () => void;
}) {
  const isPreview = step === lastStep;
  return (
    <div className="form-navigation">
      <button
        className="form-back-button"
        type="button"
        disabled={step === 0 || busy}
        onClick={onBack}
      >
        <ArrowLeft aria-hidden="true" size={17} />
        Geri
      </button>
      <p>Taslağın bu sayfada korunur.</p>
      {isPreview ? (
        <button
          className="primary-button"
          type="button"
          disabled={busy}
          onClick={onConfirm}
        >
          <Save aria-hidden="true" size={17} />
          {busy ? "Kaydediliyor…" : "Onayla ve kaydet"}
        </button>
      ) : (
        <button
          className="primary-button"
          type="button"
          disabled={busy}
          onClick={onNext}
        >
          {step === lastStep - 1 ? (
            <Eye aria-hidden="true" size={17} />
          ) : null}
          {step === lastStep - 1 ? "Önizlemeyi oluştur" : "İleri"}
          {step !== lastStep - 1 ? (
            <ArrowRight aria-hidden="true" size={17} />
          ) : null}
        </button>
      )}
    </div>
  );
}
