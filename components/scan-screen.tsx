"use client";

import { PhoneShell } from "@/components/phone-shell";
import { useSolids } from "@/components/solids-provider";
import {
  getCameraStream,
  startCameraSession,
  stopCameraSession,
  subscribeCamera,
} from "@/lib/camera-session";
import { emptySolid, KIND_LABEL } from "@/lib/demos";
import { canvasToJpeg, fileToDataUrl } from "@/lib/image";
import { documentFromScan, scanResultSchema } from "@/lib/schema";
import type { SolidKind } from "@/lib/types";
import { ArrowLeft, ImageIcon, RotateCcw, SwitchCamera } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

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
  const videoRef = useRef<HTMLVideoElement>(null);
  const albumRef = useRef<HTMLInputElement>(null);
  const nativeCameraRef = useRef<HTMLInputElement>(null);
  const stream = useSyncExternalStore(
    subscribeCamera,
    getCameraStream,
    () => null,
  );
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [cameraError, setCameraError] = useState("");
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!stream || preview) {
      video.srcObject = null;
      return;
    }
    video.srcObject = stream;
    void video.play().catch(() => undefined);
    return () => {
      video.srcObject = null;
    };
  }, [stream, preview]);

  useEffect(() => {
    if (preview) {
      return () => stopCameraSession();
    }
    if (!getCameraStream()?.active) {
      void startCameraSession().catch(() => undefined);
    }
    return () => stopCameraSession();
  }, [preview]);

  async function startLiveCamera() {
    setStarting(true);
    setCameraError("");
    try {
      await startCameraSession();
    } catch {
      setCameraError("カメラを使えませんでした。許可を確認するか、アルバムから選んでください。");
    } finally {
      setStarting(false);
    }
  }

  async function onAlbumFile(file: File | undefined) {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    setPreview(dataUrl);
    setError("");
    stopCameraSession();
  }

  function captureStill() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;
    const dataUrl = canvasToJpeg(video, video.videoWidth, video.videoHeight);
    setPreview(dataUrl);
    setError("");
    stopCameraSession();
  }

  async function retake() {
    setPreview(null);
    setError("");
    await startLiveCamera();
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
      stopCameraSession();
      router.push(`/solids/${solid.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "読み取りに失敗しました");
    } finally {
      setBusy(false);
    }
  }

  function createManual(kind: SolidKind) {
    stopCameraSession();
    const solid = emptySolid({
      kind,
      title: KIND_LABEL[kind],
      sourceImage: preview ?? undefined,
    });
    upsert(solid);
    router.push(`/solids/${solid.id}`);
  }

  const live = Boolean(stream?.active) && !preview;

  return (
    <PhoneShell className="bg-[#11181a]">
      <div className="relative flex min-h-dvh flex-col text-white">
        <header className="absolute inset-x-0 top-0 z-20 flex items-center px-4 py-4">
          <Link
            href="/"
            onClick={() => stopCameraSession()}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur"
            aria-label="戻る"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="absolute inset-x-0 text-center text-[17px] font-bold">
            立体をスキャン
          </h1>
        </header>

        <div className="relative min-h-0 flex-1 bg-black">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="撮影した問題"
              className="h-full w-full object-contain bg-black"
            />
          ) : (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={`h-full w-full object-cover ${live ? "opacity-100" : "opacity-0"}`}
            />
          )}

          {!preview && !live ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8 text-center">
              <p className="text-sm leading-6 text-white/80">
                教科書やプリントの立体の問題を
                <br />
                カメラで撮ると、3Dにします
              </p>
              <button
                type="button"
                onClick={startLiveCamera}
                disabled={starting}
                className="rounded-full bg-[#2ef0c8] px-6 py-3 text-sm font-bold text-[#007a6e] disabled:opacity-60"
              >
                {starting ? "起動しています…" : "カメラを起動する"}
              </button>
              {cameraError ? (
                <p className="text-sm text-[#ffb4b4]">{cameraError}</p>
              ) : null}
            </div>
          ) : null}

          {live ? (
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute inset-x-10 top-[22%] bottom-[28%]">
                <span className="absolute left-0 top-0 h-8 w-8 rounded-tl-md border-l-[3px] border-t-[3px] border-white/90" />
                <span className="absolute right-0 top-0 h-8 w-8 rounded-tr-md border-r-[3px] border-t-[3px] border-white/90" />
                <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-md border-b-[3px] border-l-[3px] border-white/90" />
                <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-md border-b-[3px] border-r-[3px] border-white/90" />
              </div>
              <p className="absolute inset-x-0 bottom-36 text-center text-sm font-medium text-white/90 drop-shadow">
                問題の立体を枠に入れて撮影
              </p>
            </div>
          ) : null}

          {busy ? (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/55">
              <div className="mb-3 h-10 w-10 animate-spin rounded-full border-4 border-[#6cf3c9] border-t-[#2ef0c8]" />
              <p className="text-sm font-medium text-[#6cf3c9]">立体を読み取っています…</p>
            </div>
          ) : null}
        </div>

        {error ? (
          <p className="relative z-10 px-5 py-2 text-center text-sm text-[#ffb4b4]">
            {error}
          </p>
        ) : null}

        <div className="relative z-10 bg-gradient-to-t from-black via-black/90 to-black/40 px-6 pb-8 pt-5">
          {preview ? (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={retake}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white/15 py-4 text-[15px] font-semibold"
              >
                <RotateCcw className="h-4 w-4" />
                撮り直す
              </button>
              <button
                type="button"
                onClick={analyze}
                disabled={busy}
                className="flex-[1.4] rounded-full bg-[#2ef0c8] py-4 text-[15px] font-bold text-[#007a6e] disabled:opacity-50"
              >
                この写真から立体をつくる
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => albumRef.current?.click()}
                className="flex w-20 flex-col items-center gap-1 text-xs font-medium text-white/90"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                  <ImageIcon className="h-6 w-6" />
                </span>
                アルバム
              </button>

              <button
                type="button"
                onClick={live ? captureStill : startLiveCamera}
                disabled={starting}
                className="flex h-[74px] w-[74px] items-center justify-center rounded-full border-[4px] border-white bg-white/15"
                aria-label="撮影する"
              >
                <span className="h-14 w-14 rounded-full bg-white" />
              </button>

              <button
                type="button"
                onClick={() => nativeCameraRef.current?.click()}
                className="flex w-20 flex-col items-center gap-1 text-xs font-medium text-white/90"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                  <SwitchCamera className="h-6 w-6" />
                </span>
                カメラアプリ
              </button>
            </div>
          )}

          <div className="mt-5">
            <p className="mb-2 text-center text-[11px] text-white/45">写真なしで種類から作る</p>
            <div className="flex flex-wrap justify-center gap-2">
              {MANUAL_KINDS.map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => createManual(kind)}
                  className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80"
                >
                  {KIND_LABEL[kind]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <input
          ref={albumRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            void onAlbumFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <input
          ref={nativeCameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            void onAlbumFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
    </PhoneShell>
  );
}
