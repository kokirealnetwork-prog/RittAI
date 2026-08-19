export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <path
          d="M6 18.5 14 22l8-3.5V9.5L14 6 6 9.5v9z"
          fill="#5af5d4"
          fillOpacity="0.85"
          stroke="#00c9a8"
          strokeWidth="1.3"
        />
        <path
          d="M6 9.5 14 13l8-3.5"
          fill="none"
          stroke="#00c9a8"
          strokeWidth="1.3"
        />
        <path d="M14 13v9" fill="none" stroke="#00c9a8" strokeWidth="1.3" />
      </svg>
      <span className="text-[26px] font-extrabold tracking-tight">
        <span className="text-[#2ef0c8]">Ritt</span>
        <span className="text-[#00a894]">AI</span>
      </span>
    </div>
  );
}
