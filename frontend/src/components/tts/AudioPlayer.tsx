import { useRef, useState } from "react";
import {
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";

interface AudioPlayerProps {
  audioUrl: string;
}

function formatTime(time: number): string {
  if (!Number.isFinite(time)) {
    return "0:00";
  }

  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function AudioPlayer({
  audioUrl,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  const [playbackError, setPlaybackError] = useState("");

  const handlePlayPause = async () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      setPlaybackError("");
      await audio.play();
      setIsPlaying(true);
    } catch {
      setPlaybackError("Could not play this MP3. Try generating it again.");
      setIsPlaying(false);
    }
  };

  const handleTimeUpdate = () => {
    const audio = audioRef.current;

    if (!audio) return;

    setCurrentTime(audio.currentTime);
  };

  const handleLoadedMetadata = () => {
    const audio = audioRef.current;

    if (!audio) return;

    setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
  };

  const handleSeek = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const audio = audioRef.current;

    if (!audio) return;

    const newTime = Number(event.target.value);

    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const audio = audioRef.current;

    if (!audio) return;

    const newVolume = Number(event.target.value);

    audio.volume = newVolume;
    setVolume(newVolume);
  };

  const handleMute = () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (volume > 0) {
      audio.volume = 0;
      setVolume(0);
    } else {
      audio.volume = 1;
      setVolume(1);
    }
  };

  const progressPercentage = duration
    ? Math.min((currentTime / duration) * 100, 100)
    : 0;

  return (
    <div className="p-1 sm:p-2">
      {playbackError && <p role="alert" className="text-sm text-red-300">{playbackError}</p>}
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onError={() => { setIsPlaying(false); setPlaybackError("Could not decode this audio."); }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="flex items-center gap-3 sm:gap-4">
        {/* Play / Pause */}
        <button
          type="button"
          onClick={handlePlayPause}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-950/40 transition duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
          aria-label={
            isPlaying
              ? "Pause audio"
              : "Play audio"
          }
        >
          {isPlaying ? (
            <Pause size={22} />
          ) : (
            <Play size={20} className="ml-0.5" />
          )}
        </button>

        {/* Progress */}
        <div className="flex flex-1 flex-col gap-2">
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={handleSeek}
            className="audio-slider"
            aria-label="Audio progress"
            aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
            style={
              {
                "--slider-progress": `${progressPercentage}%`,
              } as React.CSSProperties
            }
          />

          <div className="flex justify-between text-[11px] tabular-nums text-slate-500">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume */}
        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={handleMute}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-blue-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            aria-label={volume === 0 ? "Unmute audio" : "Mute audio"}
          >
            {volume === 0 ? (
              <VolumeX size={20} />
            ) : (
              <Volume2 size={20} />
            )}
          </button>

          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={handleVolumeChange}
            className="audio-slider w-20"
            aria-label="Volume"
            style={
              {
                "--slider-progress": `${volume * 100}%`,
              } as React.CSSProperties
            }
          />
        </div>
      </div>
    </div>
  );
}

export default AudioPlayer;
