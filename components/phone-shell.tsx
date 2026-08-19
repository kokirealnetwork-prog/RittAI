import { cn } from "@/lib/utils";

export function PhoneShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="flex min-h-dvh justify-center bg-[#dfe8ea]">
      <div
        className={cn(
          "relative flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-[#eef3f4] shadow-[0_0_40px_rgba(40,70,80,0.08)]",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
