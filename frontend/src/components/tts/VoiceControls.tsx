import type { Voice } from "../../types/voice.types";

interface VoiceControlsProps {
  controls?: Voice["controls"];
  rate: number;
  pitch: number;
  volume: number;
  onRateChange: (rate: number) => void;
  onPitchChange: (pitch: number) => void;
  onVolumeChange: (volume: number) => void;
  disabled?: boolean;
}

function VoiceControls({
  controls,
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
  const volumeLabel = volume === 0 ? "Muted" : Math.round(volumePercentage) + "%";

  return (
    <div className="space-y-6">

        {controls && Object.values(controls).some(enabled => !enabled) && (
          <p className="text-xs text-slate-400" role="status">Unavailable for this voice: {Object.entries(controls).filter(([, enabled]) => !enabled).map(([name]) => name === "rate" ? "speed" : name).join(", ")}.</p>
        )}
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
            disabled={disabled || !controls?.rate}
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
            disabled={disabled || !controls?.pitch}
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
              {volumeLabel}
            </span>
          </div>

          <input
            id="volume"
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            aria-valuetext={volumeLabel}
            onChange={(event) =>
              onVolumeChange(Number(event.target.value))
            }
            disabled={disabled || !controls?.volume}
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
