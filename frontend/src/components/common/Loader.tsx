interface LoaderProps {
  size?: "sm" | "md" | "lg";
  text?: string;
}

const sizeClasses = {
  sm: "h-5 w-5 border-2",
  md: "h-8 w-8 border-4",
  lg: "h-12 w-12 border-4",
};

function Loader({
  size = "md",
  text,
}: LoaderProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`animate-spin rounded-full border-slate-700 border-t-blue-400 ${sizeClasses[size]}`}
      />

      {text && (
          <p className="text-sm text-slate-400">
          {text}
        </p>
      )}
    </div>
  );
}

export default Loader;
