import { useEffect, useMemo, useState } from "react";

import { Link } from "react-router-dom";
import AudioPlayer from "../components/tts/AudioPlayer";
import DownloadButton from "../components/tts/DownloadButton";
import GenerateButton from "../components/tts/GenerateButton";
import LanguageSelector from "../components/tts/LanguageSelector";
import TextInput from "../components/tts/TextInput";
import VoiceControls from "../components/tts/VoiceControls";
import VoiceSelector from "../components/tts/VoiceSelector";

import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";

import useSpeech from "../hooks/useSpeech";

import type { Language } from "../types/language.types";
import type { Voice } from "../types/voice.types";

import { getVoices } from "../api/client";

import { countWords, getLanguages } from "../utils/languages";
import { getErrorMessage } from "../utils/getErrorMessage";

function HomePage() {
  const [attempt, setAttempt] = useState(0);
  const [voices, setVoices] = useState<Voice[]>([]);
  const [isVoicesLoading, setIsVoicesLoading] = useState(true);
  const [voicesError, setVoicesError] = useState<string | null>(null);

  const {
    adultConfirmed, setAdultConfirmed,
    text,
    setText,

    language,
    setLanguage,

    voiceId,
    selectVoice,

    settings,

    audio,

    isLoading,

    error,

    generate,

    clearError,

    updateRate,
    updatePitch,
    updateVolume,
  } = useSpeech();

  /* =======================================================
     LOAD VOICES FROM BACKEND
     ======================================================= */

  useEffect(() => {
    const controller = new AbortController();
    const loadVoices = async () => {
      try {
        setIsVoicesLoading(true);
        setVoicesError(null);

        const availableVoices = await getVoices(controller.signal);
        if (controller.signal.aborted) return;
        if (!availableVoices.length) throw new Error("No voices are available. Please retry.");

        setVoices(availableVoices);
      } catch (error) {
        const message = await getErrorMessage(error);
        if (!controller.signal.aborted) setVoicesError(message);
      } finally {
        if (!controller.signal.aborted) setIsVoicesLoading(false);
      }
    };

    void loadVoices();
    return () => controller.abort();
  }, [attempt]);

  /* =======================================================
     LANGUAGES
     ======================================================= */

  const languages = useMemo<Language[]>(() => getLanguages(voices.map(voice => voice.language)), [voices]);

  /* =======================================================
     FILTER VOICES BY LANGUAGE
     ======================================================= */

  const filteredVoices = useMemo(() => {
    return voices.filter(
      (voice) => voice.language === language,
    );
  }, [voices, language]);

  /* =======================================================
     SELECTED VOICE
     ======================================================= */

  const selectedVoice = useMemo(() => {
    return filteredVoices.find(
      (voice) => voice.id === voiceId,
    );
  }, [filteredVoices, voiceId]);

  /* =======================================================
     SELECTED LANGUAGE
     ======================================================= */

  const selectedLanguage = useMemo(() => {
    return languages.find(
      (item) => item.code === language,
    );
  }, [languages, language]);

  /* =======================================================
     WORD COUNT
     ======================================================= */

  const wordCount = useMemo(() => countWords(text, language), [text, language]);
  const textBytes = new TextEncoder().encode(text.trim()).length;
  const byteLimit = selectedVoice?.maxTextBytes ?? 3000;

  /* =======================================================
     ESTIMATED DURATION
     ======================================================= */

  const estimatedSeconds = useMemo(() => {
    if (wordCount === 0) {
      return 0;
    }

    const wordsPerMinute = 150 * settings.rate;

    const seconds =
      (wordCount / wordsPerMinute) * 60;

    return Math.max(1, Math.round(seconds));
  }, [wordCount, settings.rate]);

  const formattedDuration = useMemo(() => {
    const minutes = Math.floor(
      estimatedSeconds / 60,
    );

    const seconds = estimatedSeconds % 60;

    return `${minutes}:${seconds
      .toString()
      .padStart(2, "0")}`;
  }, [estimatedSeconds]);

  /* =======================================================
     LANGUAGE CHANGE
     ======================================================= */

  const handleLanguageChange = (
    selectedLanguage: string,
  ) => {
    setLanguage(selectedLanguage);
    selectVoice();
  };

  /* =======================================================
     COMMON BUTTON STATE
     ======================================================= */

  const canGenerate =
    adultConfirmed && Boolean(text.trim()) &&
    Boolean(language) &&
    Boolean(selectedVoice) && textBytes <= byteLimit;

  /* =======================================================
     RENDER
     ======================================================= */

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* =================================================
          BACKGROUND EFFECTS
          ================================================= */}

      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="
            absolute
            -left-40
            top-20
            h-112
            w-md
            rounded-full
            bg-blue-600/10
            blur-[140px]
          "
        />

        <div
          className="
            absolute
            -right-40
            top-32
            h-128
            w-lg
            rounded-full
            bg-violet-600/10
            blur-[150px]
          "
        />

        <div
          className="
            absolute
            bottom-0
            left-1/2
            h-112
            w-md
            -translate-x-1/2
            rounded-full
            bg-indigo-600/5
            blur-[140px]
          "
        />
      </div>

      {/* =================================================
          MAIN CONTAINER
          ================================================= */}

      <div
        className="
          relative
          mx-auto
          w-full
          max-w-360
          px-4
          py-8
          sm:px-6
          lg:px-8
          lg:py-10
        "
      >
        {/* =================================================
            HERO
            ================================================= */}

        <section className="mx-auto mb-10 max-w-4xl text-center">
          <div
            className="
              mb-4
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-blue-500/20
              bg-blue-500/5
              px-4
              py-2
            "
          >
            <span
              className="
                h-1.5
                w-1.5
                rounded-full
                bg-blue-400
                shadow-[0_0_12px_rgba(96,165,250,0.8)]
              "
            />

            <span
              className="
                text-[11px]
                font-semibold
                uppercase
                tracking-[0.2em]
                text-blue-300
              "
            >
              AI Voice Studio
            </span>
          </div>

          <h1
            className="
              text-4xl
              font-bold
              tracking-tight
              text-white
              sm:text-5xl
              lg:text-6xl
            "
          >
            Turn your words into{" "}
            <span
              className="
                bg-linear-to-r
                from-blue-400
                via-indigo-400
                to-violet-400
                bg-clip-text
                text-transparent
              "
            >
              natural speech.
            </span>
          </h1>

          <p
            className="
              mx-auto
              mt-5
              max-w-2xl
              text-sm
              leading-7
              text-slate-400
              sm:text-base
            "
          >
            Write your script, choose a voice, fine-tune
            the delivery and generate high-quality speech
            from one simple workspace.
          </p>
        </section>

        {/* =================================================
            ERROR
            ================================================= */}

        {error && (
          <section className="mx-auto mb-6 max-w-295">
            <ErrorMessage
              message={error}
              onClose={clearError}
            />
          </section>
        )}

        {/* =================================================
            MAIN WORKSPACE
            ================================================= */}

        <section
          className="
            mx-auto
            grid
            max-w-295
            gap-6
            xl:grid-cols-[minmax(0,1fr)_350px]
          "
        >
          {/* =================================================
              LEFT COLUMN
              ================================================= */}

          <div className="min-w-0 space-y-6">
            {/* =================================================
                SCRIPT CARD
                ================================================= */}

            <section className="premium-card overflow-hidden">
              {/* Card header */}

              <div
                className="
                  flex
                  items-center
                  justify-between
                  gap-4
                  border-b
                  border-slate-800/80
                  px-5
                  py-4
                  sm:px-6
                "
              >
                <div className="flex items-center gap-3">
                  <div
                    className="
                      flex
                      h-10
                      w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      border
                      border-blue-400/20
                      bg-blue-500/10
                      text-sm
                      font-bold
                      text-blue-400
                    "
                  >
                    T
                  </div>

                  <div>
                    <h2
                      className="
                        text-sm
                        font-semibold
                        text-slate-100
                      "
                    >
                      Your Text
                    </h2>

                    <p
                      className="
                        mt-0.5
                        text-xs
                        text-slate-500
                      "
                    >
                      Write or paste your content
                    </p>
                  </div>
                </div>

                <div
                  className="
                    items-center
                    gap-2
                    flex
                  "
                >
                  <span
                    className="
                      hidden
                      rounded-lg
                      border
                      border-slate-700
                      bg-slate-900/70
                      px-3
                      py-1.5
                      text-[11px]
                      font-medium
                      text-slate-400
                      md:inline-flex
                    "
                  >
                    {wordCount} words
                  </span>

                  <span
                    className="
                      rounded-lg
                      border
                      border-blue-500/20
                      bg-blue-500/10
                      px-3
                      py-1.5
                      text-[11px]
                      font-medium
                      text-blue-400
                    "
                  >
                    {Array.from(text).length} characters · {textBytes} / {byteLimit} bytes
                  </span>
                </div>
              </div>

              {/* Text input */}

              <div className="p-5 sm:p-6">
                <div
                  className="
                    overflow-hidden
                    rounded-xl
                    border
                    border-slate-800
                    bg-[#09111e]
                    transition-all
                    duration-300
                    focus-within:border-blue-500/40
                    focus-within:shadow-[0_0_35px_rgba(59,130,246,0.06)]
                  "
                >
                  {textBytes > byteLimit && <p role="alert" className="px-3 pt-2 text-sm text-red-300">Shorten the text to {byteLimit} UTF-8 bytes for this voice.</p>}
                  <p id="speech-disclosure" className="px-3 py-2 text-sm leading-relaxed text-slate-300">
                    Generating speech sends your text to Google Gemini. On its Free Tier, Google may use text and audio to improve its products, and people may review them. Keep personal, sensitive and confidential information out of your passage.{" "}
                    <Link className="text-blue-300 underline" to="/privacy">Privacy Policy</Link>{" · "}
                    <Link className="text-blue-300 underline" to="/terms">Terms of Service</Link>
                  </p>
                  <TextInput
                    value={text}
                    disabled={isLoading}
                    onChange={setText}
                  />
                </div>
              </div>
            </section>

            {/* =================================================
                VOICE CONFIGURATION
                ================================================= */}

            <section className="premium-card overflow-hidden">
              {/* Card header */}

              <div
                className="
                  flex
                  items-center
                  justify-between
                  gap-4
                  border-b
                  border-slate-800/80
                  px-5
                  py-4
                  sm:px-6
                "
              >
                <div className="flex items-center gap-3">
                  <div
                    className="
                      flex
                      h-10
                      w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      border
                      border-indigo-400/20
                      bg-indigo-500/10
                      text-sm
                      font-bold
                      text-indigo-400
                    "
                  >
                    V
                  </div>

                  <div>
                    <h2
                      className="
                        text-sm
                        font-semibold
                        text-slate-100
                      "
                    >
                      Voice Configuration
                    </h2>

                    <p
                      className="
                        mt-0.5
                        text-xs
                        text-slate-500
                      "
                    >
                      Select your language and voice
                    </p>
                  </div>
                </div>

                {selectedVoice && (
                  <span
                    className="
                      hidden
                      rounded-full
                      border
                      border-emerald-400/20
                      bg-emerald-400/10
                      px-3
                      py-1
                      text-[10px]
                      font-semibold
                      uppercase
                      tracking-wider
                      text-emerald-400
                      sm:block
                    "
                  >
                    Voice Selected
                  </span>
                )}
              </div>

              {/* Selectors */}

              <div className="p-5 sm:p-6">
                {voicesError && (
                  <div className="mb-5">
                    <ErrorMessage
                      message={voicesError}
                    />
                    <button className="mt-2 text-sm text-blue-300" onClick={() => setAttempt(n => n + 1)}>Retry loading voices</button>
                  </div>
                )}
                <div
                  className="
                    grid
                    gap-5
                    md:grid-cols-2
                  "
                >
                  <div className="min-w-0">
                    <LanguageSelector
                      languages={languages}
                      value={language}
                      onChange={handleLanguageChange}
                      disabled={isLoading || isVoicesLoading}
                    />
                  </div>

                  <div className="min-w-0">
                    {isVoicesLoading && (
                      <p className="mb-2 text-xs text-slate-500">
                        Loading voices...
                      </p>
                    )}
                    <VoiceSelector
                      voices={filteredVoices}
                      value={voiceId}
                      onChange={id => selectVoice(filteredVoices.find(voice => voice.id === id))}
                      disabled={
                        !language ||
                        isLoading ||
                        isVoicesLoading
                      }
                    />
                  </div>
                </div>

                {/* Selected voice */}

                {selectedVoice && (
                  <div
                    className="
                      mt-5
                      flex
                      items-center
                      justify-between
                      gap-4
                      rounded-xl
                      border
                      border-indigo-500/20
                      bg-indigo-500/5
                      p-4
                    "
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className="
                          flex
                          h-10
                          w-10
                          shrink-0
                          items-center
                          justify-center
                          rounded-full
                          bg-linear-to-br
                          from-blue-500
                          to-indigo-500
                          text-sm
                          font-bold
                          text-white
                          shadow-lg
                          shadow-blue-500/20
                        "
                      >
                        {selectedVoice.name.charAt(0)}
                      </div>

                      <div className="min-w-0">
                        <p
                          className="
                            truncate
                            text-sm
                            font-semibold
                            text-slate-200
                          "
                        >
                          {selectedVoice.name}
                        </p>

                        <p
                          className="
                            mt-0.5
                            text-xs
                            text-slate-500
                          "
                        >
                          {selectedVoice.gender ?? "Selected"} voice
                        </p>
                      </div>
                    </div>

                    <span
                      className="
                        shrink-0
                        rounded-full
                        border
                        border-emerald-400/20
                        bg-emerald-400/10
                        px-3
                        py-1
                        text-[10px]
                        font-semibold
                        text-emerald-400
                      "
                    >
                      Active
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* =================================================
                GENERATED AUDIO
                ================================================= */}

            <section className="premium-card overflow-hidden">
              {/* Card header */}

              <div
                className="
                  flex
                  items-center
                  justify-between
                  gap-4
                  border-b
                  border-slate-800/80
                  px-5
                  py-4
                  sm:px-6
                "
              >
                <div className="flex items-center gap-3">
                  <div
                    className="
                      flex
                      h-10
                      w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      border
                      border-violet-400/20
                      bg-violet-500/10
                      text-sm
                      font-bold
                      text-violet-400
                    "
                  >
                    A
                  </div>

                  <div>
                    <h2
                      className="
                        text-sm
                        font-semibold
                        text-slate-100
                      "
                    >
                      Generated Audio
                    </h2>

                    <p
                      className="
                        mt-0.5
                        text-xs
                        text-slate-500
                      "
                    >
                      Preview your generated speech
                    </p>
                  </div>
                </div>

                {audio && (
                  <div
                    className="
                      flex
                      items-center
                      gap-2
                      text-[11px]
                      font-medium
                      text-emerald-400
                    "
                  >
                    <span
                      className="
                        h-1.5
                        w-1.5
                        rounded-full
                        bg-emerald-400
                        shadow-[0_0_8px_rgba(52,211,153,0.7)]
                      "
                    />

                    Ready
                  </div>
                )}
              </div>

              {/* Audio content */}

              <div className="p-5 sm:p-6">
                {isLoading ? (
                  <div
                    className="
                      flex
                      min-h-60
                      flex-col
                      items-center
                      justify-center
                      rounded-xl
                      border
                      border-slate-800
                      bg-[#09111e]
                    "
                  >
                    <Loader />

                    <p
                      className="
                        mt-5
                        text-sm
                        text-slate-400
                      "
                    >
                      Generating your speech...
                    </p>
                  </div>
                ) : audio ? (
                  <div
                    className="
                      rounded-xl
                      border
                      border-slate-800
                      bg-[#09111e]
                      p-4
                    "
                  >
                    <AudioPlayer
                      key={audio.audioUrl}
                      audioUrl={audio.audioUrl}
                    />
                  </div>
                ) : (
                  <div
                    className="
                      flex
                      min-h-60
                      items-center
                      justify-center
                      rounded-xl
                      border
                      border-dashed
                      border-slate-800
                      bg-[#09111e]
                      p-6
                    "
                  >
                    <EmptyState
                      title="Your audio will appear here"
                      description="Configure your voice settings and generate speech to preview your audio."
                    />
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* =================================================
              RIGHT COLUMN
              ================================================= */}

          <aside
            className="
              min-w-0
              xl:sticky
              xl:top-6
              xl:h-fit
            "
          >
            {/* =================================================
                VOICE CONTROLS
                ================================================= */}

            <section className="premium-card overflow-hidden">
              <div
                className="
                  border-b
                  border-slate-800/80
                  bg-slate-900/30
                  px-5
                  py-4
                  sm:px-6
                "
              >
                <div className="flex items-center gap-3">
                  <div
                    className="
                      flex
                      h-10
                      w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-linear-to-br
                      from-blue-500
                      to-indigo-500
                      text-sm
                      font-bold
                      text-white
                      shadow-lg
                      shadow-blue-500/20
                    "
                  >
                    S
                  </div>

                  <div>
                    <h2
                      className="
                        text-sm
                        font-semibold
                        text-slate-100
                      "
                    >
                      Voice Controls
                    </h2>

                    <p
                      className="
                        mt-0.5
                        text-xs
                        text-slate-500
                      "
                    >
                      Fine tune your speech
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <VoiceControls
                  controls={selectedVoice?.controls}
                  rate={settings.rate}
                  pitch={settings.pitch}
                  volume={settings.volume}
                  onRateChange={updateRate}
                  onPitchChange={updatePitch}
                  onVolumeChange={updateVolume}
                  disabled={isLoading}
                />
              </div>

              {/* Quick tip */}

              <div
                className="
                  mx-5
                  mb-5
                  rounded-xl
                  border
                  border-blue-500/15
                  bg-blue-500/5
                  p-4
                  sm:mx-6
                  sm:mb-6
                "
              >
                <p
                  className="
                    text-xs
                    font-semibold
                    text-blue-300
                  "
                >
                  Quick Tip
                </p>

                <p
                  className="
                    mt-1
                    text-xs
                    leading-5
                    text-slate-500
                  "
                >
                  Adjust speed, pitch and volume to create
                  the delivery you want for your content.
                </p>
              </div>
            </section>

            {/* =================================================
                CONFIGURATION
                ================================================= */}

            <section className="premium-card mt-5 p-5 sm:p-6">
              <div className="mb-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2
                      className="
                        text-sm
                        font-semibold
                        text-slate-100
                      "
                    >
                      Configuration
                    </h2>

                    <p
                      className="
                        mt-1
                        text-xs
                        text-slate-500
                      "
                    >
                      Current speech configuration
                    </p>
                  </div>

                  <span
                    className={`
                      h-2
                      w-2
                      rounded-full
                      ${
                        isLoading
                          ? "animate-pulse bg-amber-400"
                          : audio
                            ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]"
                            : "bg-blue-400"
                      }
                    `}
                  />
                </div>
              </div>

              {/* Configuration rows */}

              <div className="space-y-3">
                <div
                  className="
                    flex
                    items-center
                    justify-between
                    gap-4
                  "
                >
                  <span
                    className="
                      text-xs
                      text-slate-500
                    "
                  >
                    Voice
                  </span>

                  <span
                    className="
                      max-w-45
                      truncate
                      text-right
                      text-xs
                      font-medium
                      text-slate-300
                    "
                  >
                    {selectedVoice
                      ? selectedVoice.name
                      : "Not selected"}
                  </span>
                </div>

                <div
                  className="
                    flex
                    items-center
                    justify-between
                    gap-4
                  "
                >
                  <span
                    className="
                      text-xs
                      text-slate-500
                    "
                  >
                    Language
                  </span>

                  <span
                    className="
                      max-w-45
                      truncate
                      text-right
                      text-xs
                      font-medium
                      text-slate-300
                    "
                  >
                    {selectedLanguage
                      ? selectedLanguage.name
                      : "Not selected"}
                  </span>
                </div>

                <div
                  className="
                    flex
                    items-center
                    justify-between
                    gap-4
                  "
                >
                  <span
                    className="
                      text-xs
                      text-slate-500
                    "
                  >
                    Format
                  </span>

                  <span
                    className="
                      text-xs
                      font-medium
                      text-slate-300
                    "
                  >
                    MP3
                  </span>
                </div>

                <div
                  className="
                    flex
                    items-center
                    justify-between
                    gap-4
                  "
                >
                  <span
                    className="
                      text-xs
                      text-slate-500
                    "
                  >
                    Words
                  </span>

                  <span
                    className="
                      text-xs
                      font-medium
                      text-slate-300
                    "
                  >
                    {wordCount}
                  </span>
                </div>

                <div
                  className="
                    flex
                    items-center
                    justify-between
                    gap-4
                  "
                >
                  <span
                    className="
                      text-xs
                      text-slate-500
                    "
                  >
                    Est. duration
                  </span>

                  <span
                    className="
                      text-xs
                      font-medium
                      text-slate-300
                    "
                  >
                    {formattedDuration}
                  </span>
                </div>
              </div>

              {/* Divider */}

              <div className="my-5 h-px bg-slate-800" />

              {/* Status */}

              <div
                className="
                  mb-4
                  flex
                  items-center
                  gap-2
                "
              >
                <span
                  className={`
                    h-2
                    w-2
                    rounded-full
                    ${
                      isLoading
                        ? "animate-pulse bg-amber-400"
                        : audio
                          ? "bg-emerald-400"
                          : "bg-blue-400"
                    }
                  `}
                />

                <span
                  className="
                    text-xs
                    text-slate-400
                  "
                >
                  {isLoading
                    ? "Generating audio"
                    : audio
                      ? "Audio ready"
                      : "Ready to generate"}
                </span>
              </div>

              {/* Generate */}

              <label className="mb-4 flex cursor-pointer items-start gap-3 text-sm text-slate-200">
                <input type="checkbox" className="mt-1 accent-indigo-500" checked={adultConfirmed} onChange={event => setAdultConfirmed(event.target.checked)} />
                <span>I confirm that I am 18 or older and accept the Terms of Service.</span>
              </label>

              <GenerateButton
                onClick={() => generate(selectedVoice)}
                isLoading={isLoading}
                disabled={!canGenerate}
              />

              {/* Download */}

              {audio && (
                <div className="mt-3">
                  <DownloadButton
                    audioUrl={audio.audioUrl}
                    fileName={audio.fileName}
                  />
                </div>
              )}
            </section>

          </aside>
        </section>

        {/* =================================================
            WORKFLOW
            ================================================= */}

        <section
          className="
            mx-auto
            mt-12
            max-w-295
          "
        >
          <div
            className="
              grid
              gap-4
              md:grid-cols-3
            "
          >
            {/* Step 01 */}

            <div className="premium-card p-5">
              <div
                className="
                  mb-5
                  flex
                  items-center
                  justify-between
                "
              >
                <span
                  className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-blue-500/20
                    bg-blue-500/10
                    text-xs
                    font-bold
                    text-blue-400
                  "
                >
                  01
                </span>

                <span
                  className="
                    text-[10px]
                    font-medium
                    uppercase
                    tracking-[0.18em]
                    text-slate-600
                  "
                >
                  Input
                </span>
              </div>

              <h3
                className="
                  text-sm
                  font-semibold
                  text-slate-200
                "
              >
                Write Your Text
              </h3>

              <p
                className="
                  mt-2
                  text-xs
                  leading-5
                  text-slate-500
                "
              >
                Enter the script or content you want to
                transform into speech.
              </p>
            </div>

            {/* Step 02 */}

            <div className="premium-card p-5">
              <div
                className="
                  mb-5
                  flex
                  items-center
                  justify-between
                "
              >
                <span
                  className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-indigo-500/20
                    bg-indigo-500/10
                    text-xs
                    font-bold
                    text-indigo-400
                  "
                >
                  02
                </span>

                <span
                  className="
                    text-[10px]
                    font-medium
                    uppercase
                    tracking-[0.18em]
                    text-slate-600
                  "
                >
                  Tune
                </span>
              </div>

              <h3
                className="
                  text-sm
                  font-semibold
                  text-slate-200
                "
              >
                Customize Voice
              </h3>

              <p
                className="
                  mt-2
                  text-xs
                  leading-5
                  text-slate-500
                "
              >
                Choose a language and voice, then adjust
                speed, pitch and volume.
              </p>
            </div>

            {/* Step 03 */}

            <div className="premium-card p-5">
              <div
                className="
                  mb-5
                  flex
                  items-center
                  justify-between
                "
              >
                <span
                  className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-violet-500/20
                    bg-violet-500/10
                    text-xs
                    font-bold
                    text-violet-400
                  "
                >
                  03
                </span>

                <span
                  className="
                    text-[10px]
                    font-medium
                    uppercase
                    tracking-[0.18em]
                    text-slate-600
                  "
                >
                  Output
                </span>
              </div>

              <h3
                className="
                  text-sm
                  font-semibold
                  text-slate-200
                "
              >
                Generate Audio
              </h3>

              <p
                className="
                  mt-2
                  text-xs
                  leading-5
                  text-slate-500
                "
              >
                Generate, preview and download your
                finished speech audio.
              </p>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}

export default HomePage;
