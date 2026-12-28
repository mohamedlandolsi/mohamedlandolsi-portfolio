import "./filters.css";

interface Props {
  legend: string;
  name: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

/** One choice out of a few: radio inputs drawn as chips. */
export function Segmented({ legend, name, value, options, onChange }: Props) {
  return (
    <fieldset className="tool-group">
      <legend className="spec-label">{legend}</legend>
      <div className="seg">
        {options.map((option) => (
          <label key={option.value} className="seg-option">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
