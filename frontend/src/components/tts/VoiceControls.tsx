interface VoiceControlsProps {
  rate: number;
  pitch: number;
  volume: number;
  onRateChange: (rate: number) => void;
  onPitchChange: (pitch: number) => void;
  onVolumeChange: (volume: number) => void;
  disabled?: boolean;
}

function VoiceControls({
  rate,
  pitch,
  volume,
  onRateChange,
  onPitchChange,
  onVolumeChange,
  disabled = false,
}: VoiceControlsProps) {
  // Convert values into slider percentages
  const ratePercentage = ((rate - 0.5) / 1.5) * 100;
  const pitchPercentage = ((pitch - 0.5) / 1.5) * 100;
  const volumePercentage = volume * 100;

  return (
    <div className="space-y-6">

        {/* Speed */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <label
              htmlFor="rate"
              className="text-sm font-medium text-slate-300"
            >
              Speed
            </label>

            <span className="text-sm font-medium text-slate-400">
              {rate.toFixed(1)}x
            </span>
          </div>

          <input
            id="rate"
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            value={rate}
            aria-valuetext={`${rate.toFixed(1)} times speed`}
            onChange={(event) =>
              onRateChange(Number(event.target.value))
            }
            disabled={disabled}
            className="voice-slider"
            style={
              {
                "--slider-progress": `${ratePercentage}%`,
              } as React.CSSProperties
            }
          />
        </div>

        {/* Pitch */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <label
              htmlFor="pitch"
              className="text-sm font-medium text-slate-300"
            >
              Pitch
            </label>

            <span className="text-sm font-medium text-slate-400">
              {pitch.toFixed(1)}
            </span>
          </div>

          <input
            id="pitch"
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            value={pitch}
            aria-valuetext={`${pitch.toFixed(1)} pitch`}
            onChange={(event) =>
              onPitchChange(Number(event.target.value))
            }
            disabled={disabled}
            className="voice-slider"
            style={
              {
                "--slider-progress": `${pitchPercentage}%`,
              } as React.CSSProperties
            }
          />
        </div>

        {/* Volume */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <label
              htmlFor="volume"
              className="text-sm font-medium text-slate-300"
            >
              Volume
            </label>

            <span className="text-sm font-medium text-slate-400">
              {Math.round(volume * 100)}%
            </span>
          </div>

          <input
            id="volume"
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            aria-valuetext={`${Math.round(volume * 100)} percent volume`}
            onChange={(event) =>
              onVolumeChange(Number(event.target.value))
            }
            disabled={disabled}
            className="voice-slider"
            style={
              {
                "--slider-progress": `${volumePercentage}%`,
              } as React.CSSProperties
            }
          />
        </div>

    </div>
  );
}

export default VoiceControls;
