export function PhoneShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh justify-center bg-[#dfe8ea]">
      <div className="relative flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-[#eef3f4] shadow-[0_0_40px_rgba(40,70,80,0.08)]">
        {children}
      </div>
    </div>
  );
}
