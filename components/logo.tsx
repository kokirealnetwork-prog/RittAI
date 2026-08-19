export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <path
          d="M6 18.5 14 22l8-3.5V9.5L14 6 6 9.5v9z"
          fill="#9ee0d1"
          fillOpacity="0.55"
          stroke="#5fb9a8"
          strokeWidth="1.2"
        />
        <path
          d="M6 9.5 14 13l8-3.5"
          fill="none"
          stroke="#5fb9a8"
          strokeWidth="1.2"
        />
        <path d="M14 13v9" fill="none" stroke="#5fb9a8" strokeWidth="1.2" />
      </svg>
      <span className="text-[26px] font-extrabold tracking-tight">
        <span className="text-[#7ed9c3]">Ritt</span>
        <span className="text-[#2f8f86]">AI</span>
      </span>
    </div>
  );
}
