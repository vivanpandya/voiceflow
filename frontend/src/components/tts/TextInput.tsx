interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  disabled?: boolean;
}

function TextInput({
  value,
  onChange,
  maxLength = 5000,
  disabled = false,
}: TextInputProps) {
  return (
    <div>
      <label htmlFor="text-input" className="sr-only">
        Text to convert into speech
      </label>
      <textarea
        id="text-input"
        aria-describedby="speech-disclosure"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={maxLength}
        disabled={disabled}
        placeholder="Type or paste the text you want to convert into speech..."
        rows={8}
        className="vf-field min-h-56 w-full resize-y px-4 py-3.5 text-sm leading-7"
      />
    </div>
  );
}

export default TextInput;
