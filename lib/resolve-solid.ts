import { primitiveOf } from "./primitives";
import type { Construction, ResolvedSolid, SolidDocument, Vec3 } from "./types";
import { externalDivision, internalDivision, midpoint } from "./vec3";

export function applyConstruction(
  vertices: Record<string, Vec3>,
  construction: Construction,
): Vec3 {
  const a = vertices[construction.a];
  const b = vertices[construction.b];
  if (!a || !b) {
    throw new Error(`点 ${construction.a}${construction.b} が見つかりません`);
  }
  if (construction.kind === "midpoint") {
    return midpoint(a, b);
  }
  const m = construction.m ?? 1;
  const n = construction.n ?? 1;
  if (construction.kind === "internal-division") {
    return internalDivision(a, b, m, n);
  }
  return externalDivision(a, b, m, n);
}

export function resolveSolid(doc: SolidDocument): ResolvedSolid {
  const base = primitiveOf(doc.kind, doc.width, doc.height, doc.depth);
  const vertices = { ...base.vertices };
  for (const construction of doc.constructions) {
    vertices[construction.label] = applyConstruction(vertices, construction);
  }
  return { ...base, vertices };
}

export function pointNames(doc: SolidDocument): string[] {
  const resolved = resolveSolid(doc);
  return Object.keys(resolved.vertices).filter((name) => !/^([BT]\d+)$/.test(name));
}

export function nextPointLabel(existing: string[]): string {
  const used = new Set(existing);
  const preferred = "MNPQRSTUVWXYZJKL";
  for (const ch of preferred) {
    if (!used.has(ch)) return ch;
  }
  for (let i = 2; i < 50; i++) {
    const label = `P${i}`;
    if (!used.has(label)) return label;
  }
  return "X";
}

export function segmentKey(a: string, b: string) {
  return a < b ? `${a}${b}` : `${b}${a}`;
}
