import { useEffect, useRef } from "react";
import { ArrowLeft, Sparkles, X } from "lucide-react";

interface AboutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const features = [
  {
    number: "01",
    title: "Text to Speech",
    description:
      "Convert written content into speech directly from the VoiceFlow workspace.",
    accent: "border-blue-500/30 bg-blue-500/10 text-blue-300",
    hover: "hover:border-blue-400/50",
  },
  {
    number: "02",
    title: "Voice Customization",
    description:
      "Choose your language and voice and fine-tune speed, pitch and volume.",
    accent: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300",
    hover: "hover:border-indigo-400/50",
  },
  {
    number: "03",
    title: "Audio Generation",
    description:
      "Generate, preview and download the resulting speech audio from one workspace.",
    accent: "border-violet-500/30 bg-violet-500/10 text-violet-300",
    hover: "hover:border-violet-400/50",
  },
];

function AboutDrawer({ isOpen, onClose }: AboutDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement) opener.focus();
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div
      className={`fixed inset-0 z-100 transition-[visibility] duration-500 ${
        isOpen ? "visible" : "invisible"
      }`}
      inert={!isOpen}
      aria-hidden={!isOpen}
    >
      <button
        type="button"
        aria-label="Close About"
        tabIndex={isOpen ? 0 : -1}
        onClick={onClose}
        className={`absolute inset-0 h-full w-full border-0 bg-black/60 backdrop-blur-sm transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-drawer-title"
        className={`absolute right-0 top-0 flex h-dvh w-[94vw] max-w-180 flex-col overflow-y-auto border-l border-slate-700/70 bg-[#080f1c]/98 shadow-[-24px_0_70px_rgba(0,0,0,0.42)] backdrop-blur-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[min(50vw,720px)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-6 border-b border-slate-800/90 bg-[#080f1c]/95 px-6 py-6 backdrop-blur-xl sm:px-8">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-blue-300">
              About VoiceFlow
            </p>
            <h2
              id="about-drawer-title"
              className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl"
            >
              Precision speech workstation
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close About"
            tabIndex={isOpen ? 0 : -1}
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/80 text-slate-300 transition duration-200 hover:-translate-y-0.5 hover:border-blue-400/50 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="flex flex-1 flex-col px-6 py-8 sm:px-8 sm:py-10">
          <section>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300">
              <Sparkles size={18} aria-hidden="true" />
            </div>
            <h3 className="mt-5 text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
              Turn written words into natural speech.
            </h3>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
              VoiceFlow is a modern text-to-speech workspace built around a
              simple idea: make high-quality speech generation easy to
              configure, preview and export.
            </p>
          </section>

          <section className="mt-9 space-y-3" aria-label="VoiceFlow features">
            {features.map((feature) => (
              <article
                key={feature.number}
                className={`rounded-2xl border border-slate-800 bg-slate-900/45 p-5 transition duration-300 ${feature.hover}`}
              >
                <span
                  className={`inline-flex rounded-lg border px-2.5 py-1 text-[11px] font-bold tracking-wider ${feature.accent}`}
                >
                  {feature.number}
                </span>
                <h4 className="mt-4 text-sm font-semibold text-slate-100">
                  {feature.title}
                </h4>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {feature.description}
                </p>
              </article>
            ))}
          </section>

          <section className="mt-6 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-300">
              Built for simplicity
            </p>
            <h3 className="mt-3 text-lg font-semibold text-slate-100">
              Everything in one workspace.
            </h3>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              VoiceFlow keeps text input, voice selection, speech
              configuration and audio output together so the complete workflow
              stays simple and focused.
            </p>
          </section>

          <button
            type="button"
            tabIndex={isOpen ? 0 : -1}
            onClick={onClose}
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition duration-200 hover:-translate-y-0.5 hover:from-blue-500 hover:to-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
          >
            <ArrowLeft size={17} aria-hidden="true" />
            Back to VoiceFlow
          </button>
        </div>
      </aside>
    </div>
  );
}

export default AboutDrawer;
