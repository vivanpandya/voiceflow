import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

export interface LegalSection {
  title: string;
  content: string;
}

interface LegalPageProps {
  eyebrow: string;
  title: string;
  introduction: string;
  sections: LegalSection[];
}

function LegalPage({
  eyebrow,
  title,
  introduction,
  sections,
}: LegalPageProps) {
  return (
    <main className="px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mx-auto w-full max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/55 px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:border-blue-400/40 hover:bg-slate-800 hover:text-white"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to VoiceFlow
        </Link>

        <header className="mt-10 border-b border-slate-800 pb-9 sm:mt-12">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300">
            <ShieldCheck size={21} aria-hidden="true" />
          </div>
          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-300">
            {eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {title}
          </h1>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-400 sm:text-base">
            {introduction}
          </p>
        </header>

        <aside className="mt-7 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5">
          <p className="text-sm font-semibold text-amber-200">
            Customize before production
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            These terms are a neutral starting point, not legal advice. Replace
            placeholders and confirm the final wording with a qualified legal
            professional before publishing.
          </p>
        </aside>

        <div className="mt-7 space-y-4">
          {sections.map((section, index) => (
            <section
              key={section.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/45 p-5 sm:p-6"
            >
              <p className="text-[10px] font-semibold tracking-[0.18em] text-indigo-300">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h2 className="mt-2 text-lg font-semibold text-slate-100">
                {section.title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                {section.content}
              </p>
            </section>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-slate-500">
          Last updated: [Customize before production]
        </p>
      </div>
    </main>
  );
}

export default LegalPage;
