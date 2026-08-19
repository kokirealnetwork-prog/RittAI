"use client";

import { Logo } from "@/components/logo";
import { PhoneShell } from "@/components/phone-shell";
import { SolidCanvas } from "@/components/solid-canvas-dynamic";
import { useSolids } from "@/components/solids-provider";
import { startCameraSession } from "@/lib/camera-session";
import { seedSolids } from "@/lib/demos";
import { ChevronLeft, ChevronRight, ScanLine } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export function HomeScreen() {
  const { solids, hydrated, replaceAll } = useSolids();
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const current = solids[index] ?? solids[0];

  function shift(delta: number) {
    if (solids.length === 0) return;
    setIndex((i) => (i + delta + solids.length) % solids.length);
  }

  function restoreSamples() {
    replaceAll(seedSolids());
    setIndex(0);
  }

  async function openScanner() {
    try {
      await startCameraSession();
    } catch {
      // Scan screen shows a fallback to start the camera or pick from the album.
    }
    router.push("/scan");
  }

  return (
    <PhoneShell>
      <div className="flex min-h-dvh flex-col px-6 pb-8 pt-10">
        <Logo className="mb-6" />

        <div className="relative flex flex-1 flex-col items-center justify-center">
          {!hydrated ? (
            <p className="text-sm text-[#8a949c]">読み込み中…</p>
          ) : solids.length === 0 ? (
            <div className="text-center">
              <p className="mb-4 text-[#5b6570]">まだ立体がありません</p>
              <button
                type="button"
                onClick={restoreSamples}
                className="rounded-full bg-white px-4 py-2 text-sm font-medium text-[#2f8f86] shadow-sm"
              >
                サンプルを見る
              </button>
            </div>
          ) : (
            <>
              <div className="flex w-full items-center gap-1">
                <button
                  type="button"
                  onClick={() => shift(-1)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center text-[#c5cdd3]"
                  aria-label="前の立体"
                >
                  <ChevronLeft className="h-8 w-8" />
                </button>
                <div
                  className="h-[280px] flex-1"
                  onPointerDown={(e) => {
                    pointer.current = { x: e.clientX, y: e.clientY };
                  }}
                  onPointerUp={(e) => {
                    if (!pointer.current) return;
                    const dx = e.clientX - pointer.current.x;
                    const dy = e.clientY - pointer.current.y;
                    if (Math.hypot(dx, dy) < 8) {
                      router.push(`/solids/${current.id}`);
                    }
                  }}
                >
                  <SolidCanvas
                    doc={current}
                    className="h-full w-full"
                    showLabels={false}
                    autoRotate
                    highlightPlanes={false}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => shift(1)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center text-[#c5cdd3]"
                  aria-label="次の立体"
                >
                  <ChevronRight className="h-8 w-8" />
                </button>
              </div>
              <p className="mt-2 text-[15px] font-medium text-[#6b7580]">
                {current.title}
              </p>
              <div className="mt-3 flex gap-1.5">
                {solids.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === index ? "w-4 bg-[#7ed9c3]" : "w-1.5 bg-[#d5dee2]"
                    }`}
                    aria-label={s.title}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={openScanner}
          className="mt-6 flex items-center justify-center gap-3 rounded-[22px] bg-white py-4 text-[16px] font-semibold text-[#2f8f86] shadow-[0_10px_28px_rgba(80,120,130,0.12)]"
        >
          <ScanLine className="h-5 w-5" />
          立体をスキャンする
        </button>
      </div>
    </PhoneShell>
  );
}
