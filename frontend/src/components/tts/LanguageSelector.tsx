import type { Language } from "../../types/language.types";

interface LanguageSelectorProps {
  languages: Language[];
  value: string;
  onChange: (language: string) => void;
  disabled?: boolean;
}

function LanguageSelector({
  languages,
  value,
  onChange,
  disabled = false,
}: LanguageSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor="language"
        className="text-sm font-medium text-slate-300"
      >
        Language
      </label>

      <select
        id="language"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className="vf-field h-11 w-full px-3.5 text-sm"
      >
        <option value="" disabled>
          Select a language
        </option>

        {languages.map((language) => (
          <option
            key={language.code}
            value={language.code}
          >
            {language.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default LanguageSelector;
