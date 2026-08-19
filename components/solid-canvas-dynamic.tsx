"use client";

import dynamic from "next/dynamic";

export const SolidCanvas = dynamic(
  () => import("./solid-canvas").then((m) => m.SolidCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-sm text-[#4f8a82]">
        立体を読み込み中…
      </div>
    ),
  },
);
