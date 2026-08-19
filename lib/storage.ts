import { seedSolids } from "./demos";
import type { SolidDocument } from "./types";

const KEY = "rittai.solids.v1";

export function loadSolids(): SolidDocument[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(KEY);
  if (raw === null) {
    const seeded = seedSolids();
    localStorage.setItem(KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    const parsed = JSON.parse(raw) as SolidDocument[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return seedSolids();
  }
}

export function saveSolids(solids: SolidDocument[]) {
  localStorage.setItem(KEY, JSON.stringify(solids));
}
