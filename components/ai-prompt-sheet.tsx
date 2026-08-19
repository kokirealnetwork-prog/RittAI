"use client";

import { documentFromScan, promptResultSchema } from "@/lib/schema";
import type { SolidDocument } from "@/lib/types";
import { Sparkles } from "lucide-react";
import { useState } from "react";

export function AiPromptSheet({
  doc,
  onUpdated,
}: {
  doc: SolidDocument;
  onUpdated: (next: SolidDocument, explanation: string) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    if (!prompt.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), solid: doc }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "作成に失敗しました");
      }
      const parsed = promptResultSchema.parse(data.result);
      const next = documentFromScan(
        {
          title: parsed.title ?? doc.title,
          kind: parsed.kind ?? doc.kind,
          width: parsed.width ?? doc.width,
          height: parsed.height ?? doc.height,
          depth: parsed.depth ?? doc.depth,
          explanation: parsed.explanation,
          constructions: parsed.constructions,
          elements: parsed.elements,
        },
        doc.sourceImage,
      );
      onUpdated({ ...next, id: doc.id, createdAt: doc.createdAt }, parsed.explanation);
    } catch (err) {
      setError(err instanceof Error ? err.message : "作成に失敗しました");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h2 className="mb-3 text-[17px] font-bold text-[#1a4a44]">AIプロンプトで作成</h2>
      <p className="mb-3 text-sm leading-6 text-[#4f8a82]">
        例: CGの中点をMとして、平面MBDで切って
      </p>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={4}
        placeholder="問題文や追加したい点を書いてください"
        className="w-full resize-none rounded-2xl border border-[#9adfd0] bg-[#eefaf6] px-4 py-3 text-[15px] text-[#1a4a44] outline-none focus:border-[#2ef0c8]"
      />
      {error ? <p className="mt-2 text-sm text-[#ff5c6a]">{error}</p> : null}
      <button
        type="button"
        onClick={submit}
        disabled={busy}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#6cf3c9] py-4 text-[15px] font-bold text-[#007a6e] disabled:opacity-60"
      >
        <Sparkles className="h-4 w-4" />
        {busy ? "作成しています…" : "この内容で立体を更新する"}
      </button>
    </div>
  );
}
