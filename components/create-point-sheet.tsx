"use client";

import { nextPointLabel, pointNames, resolveSolid } from "@/lib/resolve-solid";
import type { ConstructionKind, SolidDocument } from "@/lib/types";
import { uid } from "@/lib/utils";
import { useMemo, useState } from "react";

const OPS: { value: ConstructionKind; label: string }[] = [
  { value: "internal-division", label: "内分" },
  { value: "midpoint", label: "中点" },
  { value: "external-division", label: "外分" },
];

export function CreatePointSheet({
  doc,
  onCreated,
}: {
  doc: SolidDocument;
  onCreated: (next: SolidDocument) => void;
}) {
  const names = useMemo(() => pointNames(doc), [doc]);
  const edgeOptions = useMemo(() => {
    const resolved = resolveSolid(doc);
    const named = new Set(names);
    const options: { a: string; b: string; label: string }[] = [];
    const seen = new Set<string>();
    for (const [a, b] of resolved.edges) {
      if (!named.has(a) || !named.has(b)) continue;
      const key = a < b ? `${a}|${b}` : `${b}|${a}`;
      if (seen.has(key)) continue;
      seen.add(key);
      options.push({ a, b, label: `${a}${b}` });
    }
    for (let i = 0; i < names.length; i++) {
      for (let j = i + 1; j < names.length; j++) {
        const a = names[i];
        const b = names[j];
        const key = a < b ? `${a}|${b}` : `${b}|${a}`;
        if (seen.has(key)) continue;
        seen.add(key);
        options.push({ a, b, label: `${a}${b}` });
      }
    }
    return options.slice(0, 60);
  }, [doc, names]);

  const [kind, setKind] = useState<ConstructionKind>("internal-division");
  const [edgeIndex, setEdgeIndex] = useState(0);
  const [m, setM] = useState("2");
  const [n, setN] = useState("5");
  const [label, setLabel] = useState(nextPointLabel(names));
  const [error, setError] = useState("");

  const selected = edgeOptions[edgeIndex] ?? edgeOptions[0];

  function create() {
    setError("");
    if (!selected) {
      setError("線分を選んでください");
      return;
    }
    const name = label.trim();
    if (!name) {
      setError("点の名前を入れてください");
      return;
    }
    if (names.includes(name)) {
      setError(`点 ${name} はすでにあります`);
      return;
    }
    const mNum = Number(m);
    const nNum = Number(n);
    if (
      kind !== "midpoint" &&
      (!Number.isFinite(mNum) || !Number.isFinite(nNum) || mNum <= 0 || nNum <= 0)
    ) {
      setError("比は正の数で入力してください");
      return;
    }
    if (kind === "external-division" && mNum === nNum) {
      setError("外分では比を同じにできません");
      return;
    }

    onCreated({
      ...doc,
      constructions: [
        ...doc.constructions,
        {
          id: uid(),
          kind,
          label: name,
          a: selected.a,
          b: selected.b,
          m: kind === "midpoint" ? 1 : mNum,
          n: kind === "midpoint" ? 1 : nNum,
        },
      ],
      elements: [
        { id: uid(), type: "point", label: name, visible: true },
        ...doc.elements,
      ],
    });
  }

  const ratioLabel =
    kind === "midpoint"
      ? "の中点"
      : kind === "external-division"
        ? "に外分する点"
        : "に内分する点";

  return (
    <div>
      <h2 className="mb-4 text-[17px] font-bold text-[#1a4a44]">点を作成</h2>
      <label className="mb-4 block">
        <span className="sr-only">操作</span>
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as ConstructionKind)}
          className="w-full appearance-none rounded-2xl border border-[#9adfd0] bg-white px-4 py-3 text-[15px] font-medium text-[#1a4a44] shadow-sm"
        >
          {OPS.map((op) => (
            <option key={op.value} value={op.value}>
              {op.label}
            </option>
          ))}
        </select>
      </label>

      <p className="flex flex-wrap items-center gap-2 text-[15px] leading-8 text-[#1a4a44]">
        <span>線</span>
        <select
          value={edgeIndex}
          onChange={(e) => setEdgeIndex(Number(e.target.value))}
          className="rounded-xl border border-[#9adfd0] bg-[#eefaf6] px-3 py-1 font-semibold"
        >
          {edgeOptions.map((ed, i) => (
            <option key={ed.label + i} value={i}>
              {ed.label}
            </option>
          ))}
        </select>
        <span>を</span>
        {kind === "midpoint" ? null : (
          <>
            <input
              value={m}
              onChange={(e) => setM(e.target.value)}
              inputMode="decimal"
              className="w-12 rounded-xl border border-[#9adfd0] bg-[#eefaf6] px-2 py-1 text-center font-semibold"
            />
            <span>:</span>
            <input
              value={n}
              onChange={(e) => setN(e.target.value)}
              inputMode="decimal"
              className="w-12 rounded-xl border border-[#9adfd0] bg-[#eefaf6] px-2 py-1 text-center font-semibold"
            />
          </>
        )}
        <span>{ratioLabel}</span>
      </p>

      {error ? <p className="mt-3 text-sm text-[#ff5c6a]">{error}</p> : null}

      <div className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-[#00a894] py-3 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(0,168,148,0.28)]">
        <span className="h-2.5 w-2.5 rounded-full bg-[#c4b5ff]" />
        <span>点</span>
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="w-10 rounded-md bg-white px-1 py-1 text-center font-bold text-[#00a894]"
          aria-label="点の名前"
        />
        <button type="button" onClick={create} className="pl-1">
          として作成する
        </button>
      </div>
    </div>
  );
}
