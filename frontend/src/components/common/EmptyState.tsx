import type { ReactNode } from "react";
import { AudioLines } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
}

function EmptyState({
  title,
  description,
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex max-w-sm flex-col items-center justify-center px-6 py-8 text-center">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-blue-300">
        {icon ?? <AudioLines size={20} aria-hidden="true" />}
      </div>

      <h3 className="text-base font-semibold text-slate-200">
        {title}
      </h3>

      {description && (
        <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

export default EmptyState;
