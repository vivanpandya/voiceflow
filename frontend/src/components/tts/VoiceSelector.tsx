interface Voice {
  id: string;
  name: string;
  language: string;
  gender?: string;
}

interface VoiceSelectorProps {
  voices: Voice[];
  value: string;
  onChange: (voiceId: string) => void;
  disabled?: boolean;
}

function VoiceSelector({
  voices,
  value,
  onChange,
  disabled = false,
}: VoiceSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor="voice"
        className="text-sm font-medium text-slate-300"
      >
        Voice
      </label>

      <select
        id="voice"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled || voices.length === 0}
        className="vf-field h-11 w-full px-3.5 text-sm"
      >
        <option value="" disabled>
          {voices.length === 0
            ? "No voices available"
            : "Select a voice"}
        </option>

        {voices.map((voice) => (
          <option
            key={voice.id}
            value={voice.id}
          >
            {voice.name}
            {voice.gender ? ` (${voice.gender})` : ""}
          </option>
        ))}
      </select>
    </div>
  );
}

export default VoiceSelector;
