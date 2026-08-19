import type { SectionPolygon, Vec3 } from "./types";
import { almostEqual, cross, dot, lerp, normalize, sub } from "./vec3";

type Plane = { n: Vec3; d: number };

export function planeFromPoints(p1: Vec3, p2: Vec3, p3: Vec3): Plane | null {
  const n = normalize(cross(sub(p2, p1), sub(p3, p1)));
  if (n.x === 0 && n.y === 0 && n.z === 0) return null;
  return { n, d: dot(n, p1) };
}

function intersectEdge(a: Vec3, b: Vec3, plane: Plane, eps = 1e-7): Vec3 | null {
  const da = dot(plane.n, a) - plane.d;
  const db = dot(plane.n, b) - plane.d;
  if (Math.abs(da) <= eps && Math.abs(db) <= eps) return a;
  if (Math.abs(da) <= eps) return a;
  if (Math.abs(db) <= eps) return b;
  if (da * db > 0) return null;
  const t = da / (da - db);
  return lerp(a, b, t);
}

function uniquePoints(points: Vec3[]): Vec3[] {
  const out: Vec3[] = [];
  for (const p of points) {
    if (out.some((q) => almostEqual(p, q, 1e-4))) continue;
    out.push(p);
  }
  return out;
}

function projectToPlane(points: Vec3[], plane: Plane) {
  const n = plane.n;
  const helper =
    Math.abs(n.y) < 0.9
      ? { x: 0, y: 1, z: 0 }
      : { x: 1, y: 0, z: 0 };
  const u = normalize(cross(helper, n));
  const v = normalize(cross(n, u));
  const origin = points[0];
  return points.map((p) => ({
    x: dot(sub(p, origin), u),
    y: dot(sub(p, origin), v),
  }));
}

function sortConvex(points3: Vec3[], points2: { x: number; y: number }[]) {
  const cx = points2.reduce((s, p) => s + p.x, 0) / points2.length;
  const cy = points2.reduce((s, p) => s + p.y, 0) / points2.length;
  const indexed = points2.map((p, i) => ({
    i,
    a: Math.atan2(p.y - cy, p.x - cx),
  }));
  indexed.sort((a, b) => a.a - b.a);
  return {
    points3: indexed.map((x) => points3[x.i]),
    points2: indexed.map((x) => points2[x.i]),
  };
}

export function sectionPolygon(
  vertices: Record<string, Vec3>,
  edges: [string, string][],
  p: Vec3,
  q: Vec3,
  r: Vec3,
  named: Record<string, Vec3>,
): SectionPolygon | null {
  const plane = planeFromPoints(p, q, r);
  if (!plane) return null;
  const hits: Vec3[] = [];
  for (const [a, b] of edges) {
    const pa = vertices[a];
    const pb = vertices[b];
    if (!pa || !pb) continue;
    const hit = intersectEdge(pa, pb, plane);
    if (hit) hits.push(hit);
  }
  const unique = uniquePoints(hits);
  if (unique.length < 3) return null;
  const projected = projectToPlane(unique, plane);
  const sorted = sortConvex(unique, projected);
  const labels = sorted.points3.map((pt) => {
    const found = Object.entries(named).find(([, v]) => almostEqual(v, pt, 1e-3));
    return found?.[0] ?? "";
  });
  return { points3: sorted.points3, points2: sorted.points2, labels };
}
