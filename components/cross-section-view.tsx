"use client";

import { sectionPolygon } from "@/lib/cross-section";
import { resolveSolid } from "@/lib/resolve-solid";
import type { SolidDocument } from "@/lib/types";
import { useMemo } from "react";

export function CrossSectionView({
  doc,
  planePoints,
}: {
  doc: SolidDocument;
  planePoints: [string, string, string];
}) {
  const drawing = useMemo(() => {
    const resolved = resolveSolid(doc);
    const [a, b, c] = planePoints;
    const pa = resolved.vertices[a];
    const pb = resolved.vertices[b];
    const pc = resolved.vertices[c];
    if (!pa || !pb || !pc) return null;
    const section = sectionPolygon(
      resolved.vertices,
      resolved.edges,
      pa,
      pb,
      pc,
      resolved.vertices,
    );
    if (!section) return null;
    const xs = section.points2.map((p) => p.x);
    const ys = section.points2.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const pad = 28;
    const w = 280;
    const h = 220;
    const spanX = Math.max(maxX - minX, 0.001);
    const spanY = Math.max(maxY - minY, 0.001);
    const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanY);
    const mapped = section.points2.map((p, i) => ({
      x: pad + (p.x - minX) * scale,
      y: h - (pad + (p.y - minY) * scale),
      label: section.labels[i],
    }));
    const d = mapped
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");
    return { w, h, d: `${d} Z`, mapped };
  }, [doc, planePoints]);

  if (!drawing) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-[#4f8a82]">
        この3点では断面を作れません
      </div>
    );
  }

  return (
    <div className="flex h-full items-center justify-center">
      <svg
        width={drawing.w}
        height={drawing.h}
        viewBox={`0 0 ${drawing.w} ${drawing.h}`}
        className="overflow-visible"
      >
        <defs>
          <pattern
            id="hatch"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="8" stroke="#2ef0c8" strokeWidth="2" />
          </pattern>
        </defs>
        <path
          d={drawing.d}
          fill="url(#hatch)"
          stroke="#00a894"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {drawing.mapped.map((p, i) => (
          <g key={`${p.label}-${i}`}>
            <circle cx={p.x} cy={p.y} r="4" fill="#8b6cff" />
            {p.label ? (
              <text
                x={p.x}
                y={p.y - 10}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="#1a4a44"
              >
                {p.label}
              </text>
            ) : null}
          </g>
        ))}
      </svg>
    </div>
  );
}
