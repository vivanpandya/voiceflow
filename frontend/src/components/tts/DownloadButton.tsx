import { Download } from "lucide-react";

interface DownloadButtonProps {
  audioUrl: string;
  fileName?: string;
}

function DownloadButton({
  audioUrl,
  fileName = "voiceflow-audio.mp3",
}: DownloadButtonProps) {
  const handleDownload = () => {
    const link = document.createElement("a");

    link.href = audioUrl;
    link.download = fileName;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-2.5 text-sm font-medium text-slate-100 transition duration-200 hover:border-slate-600 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 sm:w-auto"
    >
      <Download size={18} aria-hidden="true" />

      Download Audio
    </button>
  );
}

export default DownloadButton;
