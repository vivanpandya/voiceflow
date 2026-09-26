import { AlertCircle, X } from "lucide-react";

interface ErrorMessageProps {
  message: string;
  onClose?: () => void;
}

function ErrorMessage({
  message,
  onClose,
}: ErrorMessageProps) {
  return (
    <div
      className="flex items-start justify-between gap-3 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3.5 text-red-100 shadow-sm shadow-black/20"
      role="alert"
    >
      <div className="flex min-w-0 items-start gap-3">
        <AlertCircle size={19} className="mt-0.5 shrink-0 text-red-400" aria-hidden="true" />

        <p className="text-sm leading-6 text-red-100">
          {message}
        </p>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-red-200 transition hover:bg-red-500/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
          aria-label="Close error message"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
