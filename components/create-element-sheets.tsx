"use client";

import { pointNames } from "@/lib/resolve-solid";
import type { SolidDocument } from "@/lib/types";
import { uid } from "@/lib/utils";
import { useMemo, useState } from "react";

export function CreateSegmentSheet({
  doc,
  onCreated,
}: {
  doc: SolidDocument;
  onCreated: (next: SolidDocument) => void;
}) {
  const names = useMemo(() => pointNames(doc), [doc]);
  const [a, setA] = useState(names[0] ?? "A");
  const [b, setB] = useState(names[1] ?? "B");

  return (
    <div>
      <h2 className="mb-4 text-[17px] font-bold text-[#4b5560]">線分を作成</h2>
      <div className="flex items-center gap-3 text-[15px] text-[#4b5560]">
        <select
          value={a}
          onChange={(e) => setA(e.target.value)}
          className="flex-1 rounded-2xl border border-[#e4eaed] bg-[#f7f9fa] px-3 py-3 font-semibold"
        >
          {names.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <span>と</span>
        <select
          value={b}
          onChange={(e) => setB(e.target.value)}
          className="flex-1 rounded-2xl border border-[#e4eaed] bg-[#f7f9fa] px-3 py-3 font-semibold"
        >
          {names.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </div>
      <button
        type="button"
        onClick={() => {
          if (a === b) return;
          onCreated({
            ...doc,
            elements: [
              ...doc.elements,
              {
                id: uid(),
                type: "segment",
                label: `${a}${b}`,
                a,
                b,
                visible: true,
              },
            ],
          });
        }}
        className="mt-8 w-full rounded-full bg-[#3d4a5c] py-4 text-[15px] font-semibold text-white"
      >
        線分 {a}
        {b} を作成する
      </button>
    </div>
  );
}

export function CreatePlaneSheet({
  doc,
  onCreated,
}: {
  doc: SolidDocument;
  onCreated: (next: SolidDocument) => void;
}) {
  const names = useMemo(() => pointNames(doc), [doc]);
  const [p1, setP1] = useState(names[0] ?? "A");
  const [p2, setP2] = useState(names[1] ?? "B");
  const [p3, setP3] = useState(names[2] ?? "C");

  return (
    <div>
      <h2 className="mb-4 text-[17px] font-bold text-[#4b5560]">面（断面）を作成</h2>
      <p className="mb-3 text-sm text-[#7b8790]">3点を通る平面で立体を切ります</p>
      <div className="grid grid-cols-3 gap-2">
        <select
          value={p1}
          onChange={(e) => setP1(e.target.value)}
          className="rounded-2xl border border-[#e4eaed] bg-[#f7f9fa] px-2 py-3 text-center font-semibold"
        >
          {names.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <select
          value={p2}
          onChange={(e) => setP2(e.target.value)}
          className="rounded-2xl border border-[#e4eaed] bg-[#f7f9fa] px-2 py-3 text-center font-semibold"
        >
          {names.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <select
          value={p3}
          onChange={(e) => setP3(e.target.value)}
          className="rounded-2xl border border-[#e4eaed] bg-[#f7f9fa] px-2 py-3 text-center font-semibold"
        >
          {names.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </div>
      <button
        type="button"
        onClick={() => {
          if (new Set([p1, p2, p3]).size < 3) return;
          onCreated({
            ...doc,
            elements: [
              ...doc.elements,
              {
                id: uid(),
                type: "plane",
                label: `${p1}${p2}${p3}`,
                points: [p1, p2, p3],
                visible: true,
              },
            ],
          });
        }}
        className="mt-8 w-full rounded-full bg-[#3d4a5c] py-4 text-[15px] font-semibold text-white"
      >
        面 {p1}
        {p2}
        {p3} を作成する
      </button>
    </div>
  );
}
