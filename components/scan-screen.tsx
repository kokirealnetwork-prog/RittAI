"use client";

import { PhoneShell } from "@/components/phone-shell";
import { useSolids } from "@/components/solids-provider";
import { emptySolid, KIND_LABEL } from "@/lib/demos";
import { documentFromScan, scanResultSchema } from "@/lib/schema";
import type { SolidKind } from "@/lib/types";
import { ArrowLeft, Camera, ImageIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

async function fileToDataUrl(file: File) {
  const bitmap = await createImageBitmap(file);
  const max = 1280;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

const MANUAL_KINDS: SolidKind[] = [
  "cuboid",
  "cube",
  "triangularPrism",
  "squarePyramid",
  "triangularPyramid",
  "cylinder",
  "cone",
];

export function ScanScreen() {
  const router = useRouter();
  const { upsert } = useSolids();
  const cameraRef = useRef<HTMLInputElement>(null);
  const albumRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFile(file: File | undefined) {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    setPreview(dataUrl);
    setError("");
  }

  async function analyze() {
    if (!preview) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: preview }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "読み取りに失敗しました");
      const parsed = scanResultSchema.parse(data.result);
      const solid = documentFromScan(parsed, preview);
      upsert(solid);
      router.push(`/solids/${solid.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "読み取りに失敗しました");
    } finally {
      setBusy(false);
    }
  }

  function createManual(kind: SolidKind) {
    const solid = emptySolid({
      kind,
      title: KIND_LABEL[kind],
      sourceImage: preview ?? undefined,
    });
    upsert(solid);
    router.push(`/solids/${solid.id}`);
  }

  return (
    <PhoneShell>
      <div className="flex min-h-dvh flex-col px-5 pb-8 pt-4">
        <header className="relative mb-4 flex items-center">
          <Link
            href="/"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#4b5560] shadow-sm"
            aria-label="戻る"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="absolute inset-x-0 text-center text-[17px] font-bold text-[#4b5560]">
            立体をスキャン
          </h1>
        </header>

        <div className="flex flex-1 flex-col">
          <div className="relative flex min-h-[280px] flex-1 items-center justify-center overflow-hidden rounded-[28px] bg-[#dfe8ea]">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="問題の写真" className="h-full w-full object-contain" />
            ) : (
              <p className="px-8 text-center text-sm leading-6 text-[#7b8790]">
                教科書やプリントの立体の問題を
                <br />
                写真に撮ると、3Dにします
              </p>
            )}
            {busy ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#eef3f4]/80">
                <div className="mb-3 h-10 w-10 animate-spin rounded-full border-4 border-[#b7f0dc] border-t-[#2f8f86]" />
                <p className="text-sm font-medium text-[#2f8f86]">立体を読み取っています…</p>
              </div>
            ) : null}
          </div>

          {error ? (
            <p className="mt-3 text-center text-sm text-[#e25b5b]">{error}</p>
          ) : null}

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              className="flex items-center justify-center gap-2 rounded-2xl bg-white py-3 text-sm font-semibold text-[#2f8f86] shadow-sm"
            >
              <Camera className="h-4 w-4" />
              カメラ
            </button>
            <button
              type="button"
              onClick={() => albumRef.current?.click()}
              className="flex items-center justify-center gap-2 rounded-2xl bg-white py-3 text-sm font-semibold text-[#2f8f86] shadow-sm"
            >
              <ImageIcon className="h-4 w-4" />
              アルバム
            </button>
          </div>

          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <input
            ref={albumRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />

          <button
            type="button"
            onClick={analyze}
            disabled={!preview || busy}
            className="mt-4 rounded-full bg-[#2f8f86] py-4 text-[15px] font-bold text-white disabled:opacity-40"
          >
            この写真から立体をつくる
          </button>

          <div className="mt-6">
            <p className="mb-2 text-center text-xs text-[#9aa4ad]">写真なしで種類から作る</p>
            <div className="flex flex-wrap justify-center gap-2">
              {MANUAL_KINDS.map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => createManual(kind)}
                  className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#5b6570] shadow-sm"
                >
                  {KIND_LABEL[kind]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PhoneShell>
  );
}
