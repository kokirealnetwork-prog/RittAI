"use client";

import { AiPromptSheet } from "@/components/ai-prompt-sheet";
import { CreatePlaneSheet, CreateSegmentSheet } from "@/components/create-element-sheets";
import { CreatePointSheet } from "@/components/create-point-sheet";
import { CrossSectionView } from "@/components/cross-section-view";
import { GeometryList } from "@/components/geometry-list";
import { PhoneShell } from "@/components/phone-shell";
import { SolidCanvas } from "@/components/solid-canvas-dynamic";
import { useSolids } from "@/components/solids-provider";
import { KIND_LABEL } from "@/lib/demos";
import type { GeometryItem, SolidDocument } from "@/lib/types";
import { ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type Sheet =
  | "list"
  | "add"
  | "point"
  | "segment"
  | "plane"
  | "prompt";

function MiniSolidIcon() {
  return (
    <svg width="36" height="32" viewBox="0 0 36 32" aria-hidden="true">
      <path
        d="M6 21 18 27l12-6V11L18 5 6 11v10z"
        fill="#9ee0d1"
        fillOpacity="0.7"
        stroke="#5fb9a8"
        strokeWidth="1.2"
      />
      <path d="M6 11 18 17l12-6M18 17v10" stroke="#5fb9a8" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

function MiniSectionIcon() {
  return (
    <svg width="36" height="32" viewBox="0 0 36 32" aria-hidden="true">
      <path
        d="M6 21 18 27l12-6V11L18 5 6 11v10z"
        fill="#9ee0d1"
        fillOpacity="0.35"
        stroke="#5fb9a8"
        strokeWidth="1.2"
      />
      <path d="M10 18 18 8l10 12H10z" fill="url(#mh)" stroke="#4f8f82" strokeWidth="1" />
      <defs>
        <pattern id="mh" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="4" stroke="#7eb8aa" strokeWidth="1.4" />
        </pattern>
      </defs>
    </svg>
  );
}

export function SolidWorkspace({ initial }: { initial: SolidDocument }) {
  const { upsert, get } = useSolids();
  const doc = get(initial.id) ?? initial;
  const [sheet, setSheet] = useState<Sheet>("list");
  const [view, setView] = useState<"solid" | "section">("solid");
  const [notice, setNotice] = useState(doc.explanation ?? "");

  const planes = doc.elements.filter(
    (el): el is Extract<GeometryItem, { type: "plane" }> => el.type === "plane" && el.visible,
  );
  const activePlane = planes[0];

  function update(next: SolidDocument) {
    upsert(next);
  }

  let panel: React.ReactNode;
  if (sheet === "point") {
    panel = (
      <CreatePointSheet
        doc={doc}
        onCreated={(next) => {
          update(next);
          setSheet("list");
        }}
      />
    );
  } else if (sheet === "segment") {
    panel = (
      <CreateSegmentSheet
        doc={doc}
        onCreated={(next) => {
          update(next);
          setSheet("list");
        }}
      />
    );
  } else if (sheet === "plane") {
    panel = (
      <CreatePlaneSheet
        doc={doc}
        onCreated={(next) => {
          update(next);
          setSheet("list");
        }}
      />
    );
  } else if (sheet === "prompt") {
    panel = (
      <AiPromptSheet
        doc={doc}
        onUpdated={(next, explanation) => {
          update(next);
          setNotice(explanation);
          setSheet("list");
        }}
      />
    );
  } else if (sheet === "add") {
    panel = (
      <div>
        <h2 className="mb-4 text-[17px] font-bold text-[#4b5560]">追加する</h2>
        <div className="space-y-2">
          {[
            ["point", "点を作成"],
            ["segment", "線分を作成"],
            ["plane", "面（断面）を作成"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSheet(id as Sheet)}
              className="w-full rounded-2xl bg-[#f4f7f8] px-4 py-3 text-left text-[15px] font-medium text-[#4b5560]"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    );
  } else {
    panel = (
      <GeometryList
        items={doc.elements}
        midpointLabels={doc.constructions
          .filter((c) => c.kind === "midpoint")
          .map((c) => c.label)}
        onAdd={() => setSheet("add")}
        onToggle={(id) =>
          update({
            ...doc,
            elements: doc.elements.map((el) =>
              el.id === id ? { ...el, visible: !el.visible } : el,
            ),
          })
        }
        onRemove={(id) => {
          const target = doc.elements.find((el) => el.id === id);
          update({
            ...doc,
            elements: doc.elements.filter((el) => el.id !== id),
            constructions:
              target?.type === "point"
                ? doc.constructions.filter((c) => c.label !== target.label)
                : doc.constructions,
          });
        }}
      />
    );
  }

  return (
    <PhoneShell>
      <div className="relative flex min-h-dvh flex-col">
        <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center px-4 py-4">
          <Link
            href="/"
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#4b5560] shadow-sm backdrop-blur"
            aria-label="戻る"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="pointer-events-none absolute inset-x-0 text-center text-[17px] font-bold text-[#4b5560]">
            {doc.title}
          </h1>
        </header>

        <div className="relative h-[48dvh] min-h-[280px] bg-[#eef3f4]">
          {view === "section" && activePlane ? (
            <CrossSectionView doc={doc} planePoints={activePlane.points} />
          ) : (
            <SolidCanvas doc={doc} className="h-full w-full" />
          )}

          {view === "section" && !activePlane ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setSheet("plane")}
                className="rounded-full border border-[#cfd8dc] bg-white/90 px-5 py-2 text-sm font-medium text-[#5b6570]"
              >
                断面を選択する
              </button>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => setView(view === "solid" ? "section" : "solid")}
            className="absolute bottom-4 right-4 flex flex-col items-center rounded-2xl bg-white/90 px-3 py-2 shadow-sm"
          >
            {view === "solid" ? <MiniSectionIcon /> : <MiniSolidIcon />}
            <span className="mt-1 text-[11px] font-medium text-[#5b6570]">
              {view === "solid" ? "断面" : "立体"}
            </span>
          </button>
        </div>

        <section className="relative z-10 -mt-4 flex flex-1 flex-col rounded-t-[28px] bg-white px-5 pb-6 pt-5 shadow-[0_-8px_30px_rgba(40,70,80,0.08)]">
          {sheet !== "list" ? (
            <button
              type="button"
              onClick={() => setSheet("list")}
              className="mb-3 self-start text-sm text-[#7b8790]"
            >
              ← ジオメトリに戻る
            </button>
          ) : (
            <p className="mb-3 text-xs font-medium tracking-wide text-[#9aa4ad]">
              {KIND_LABEL[doc.kind]}
              {notice ? ` ・ ${notice}` : ""}
            </p>
          )}
          <div className="flex-1 overflow-y-auto pb-4">{panel}</div>
          {sheet === "list" ? (
            <button
              type="button"
              onClick={() => setSheet("prompt")}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#b7f0dc] py-4 text-[15px] font-bold text-[#2f6f66] shadow-[0_8px_18px_rgba(120,200,180,0.25)]"
            >
              AIプロンプトで作成
              <Sparkles className="h-4 w-4" />
            </button>
          ) : null}
        </section>
      </div>
    </PhoneShell>
  );
}
