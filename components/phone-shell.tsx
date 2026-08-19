import { cn } from "@/lib/utils";

export function PhoneShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="flex min-h-dvh justify-center bg-[#c8eee4]">
      <div
        className={cn(
          "relative flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-[#e7f7f2] shadow-[0_0_40px_rgba(0,168,148,0.12)]",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
