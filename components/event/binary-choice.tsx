export function BinaryChoice({
  label,
  value,
  error,
  onChange,
}: {
  label: string;
  value?: string;
  error?: string;
  onChange: (value: "Evet" | "Hayır") => void;
}) {
  return (
    <fieldset className="binary-field">
      <legend>{label}</legend>
      <div>
        {(["Evet", "Hayır"] as const).map((option) => (
          <button
            type="button"
            key={option}
            role="radio"
            aria-checked={value === option}
            className={value === option ? "is-selected" : ""}
            onClick={() => onChange(option)}
          >
            <i aria-hidden="true" />
            {option}
          </button>
        ))}
      </div>
      {error && <span className="form-error">{error}</span>}
    </fieldset>
  );
}
