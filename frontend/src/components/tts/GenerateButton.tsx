import { Sparkles } from "lucide-react";

interface GenerateButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
}

function GenerateButton({
  onClick,
  isLoading = false,
  disabled = false,
}: GenerateButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
      className="
        flex min-h-12 w-full items-center justify-center gap-2
        rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-5 py-3
        text-sm font-semibold text-white shadow-lg shadow-blue-950/35
        transition duration-200 hover:-translate-y-0.5 hover:from-blue-500 hover:to-indigo-500
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300
        disabled:cursor-not-allowed
        disabled:transform-none disabled:opacity-50
      "
    >
      {isLoading ? (
        <>
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />

          Generating Speech...
        </>
      ) : (
        <>
          <Sparkles size={18} aria-hidden="true" />

          Generate Speech
        </>
      )}
    </button>
  );
}

export default GenerateButton;
