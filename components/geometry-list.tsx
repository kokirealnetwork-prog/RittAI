"use client";

import type { GeometryItem } from "@/lib/types";
import { Eye, EyeOff, Minus, Plus } from "lucide-react";

function ItemIcon({ item }: { item: GeometryItem }) {
  if (item.type === "point") {
    return <span className="h-3 w-3 rounded-full bg-[#8b6cff]" />;
  }
  if (item.type === "segment") {
    return (
      <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true">
        <circle cx="3" cy="5" r="2" fill="#ff5c6a" />
        <path d="M5 5h8" stroke="#ff5c6a" strokeWidth="2" />
        <circle cx="15" cy="5" r="2" fill="#ff5c6a" />
      </svg>
    );
  }
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
      <path
        d="M2 9.5 5 2.5h8L11 9.5H2Z"
        fill="#9adfd0"
        stroke="#00a894"
        strokeWidth="1"
      />
    </svg>
  );
}

function itemTitle(item: GeometryItem, midpointLabels: Set<string>) {
  if (item.type === "point") {
    return midpointLabels.has(item.label) ? `中点 ${item.label}` : `点 ${item.label}`;
  }
  if (item.type === "segment") return `線分 ${item.label}`;
  return `面 ${item.label}`;
}

export function GeometryList({
  items,
  midpointLabels = [],
  onToggle,
  onRemove,
  onAdd,
}: {
  items: GeometryItem[];
  midpointLabels?: string[];
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onAdd: () => void;
}) {
  const midpoints = new Set(midpointLabels);
  return (
    <div>
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="text-[17px] font-bold text-[#1a4a44]">ジオメトリ</h2>
        <button
          type="button"
          onClick={onAdd}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#00a894] hover:bg-[#e7f7f2]"
          aria-label="ジオメトリを追加"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>
      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="rounded-2xl bg-[#eefaf6] px-4 py-5 text-center text-sm text-[#4f8a82]">
            まだ点がありません。＋から追加できます
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-2xl bg-[#eefaf6] px-4 py-3"
            >
              <ItemIcon item={item} />
              <span className="flex-1 text-[15px] font-medium text-[#1a4a44]">
                {itemTitle(item, midpoints)}
              </span>
              <button
                type="button"
                onClick={() => onToggle(item.id)}
                className="text-[#7aa8a1] hover:text-[#1a4a44]"
                aria-label={item.visible ? "非表示" : "表示"}
              >
                {item.visible ? (
                  <Eye className="h-5 w-5" />
                ) : (
                  <EyeOff className="h-5 w-5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                className="text-[#9adfd0] hover:text-[#ff5c6a]"
                aria-label="削除"
              >
                <Minus className="h-5 w-5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
