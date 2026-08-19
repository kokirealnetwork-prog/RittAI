import type { Vec3 } from "./types";

export function vec(x: number, y: number, z: number): Vec3 {
  return { x, y, z };
}

export function add(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

export function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

export function scale(a: Vec3, s: number): Vec3 {
  return { x: a.x * s, y: a.y * s, z: a.z * s };
}

export function lerp(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
}

export function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

export function length(a: Vec3): number {
  return Math.hypot(a.x, a.y, a.z);
}

export function normalize(a: Vec3): Vec3 {
  const len = length(a);
  if (len < 1e-12) return { x: 0, y: 0, z: 0 };
  return scale(a, 1 / len);
}

export function almostEqual(a: Vec3, b: Vec3, eps = 1e-6): boolean {
  return (
    Math.abs(a.x - b.x) < eps &&
    Math.abs(a.y - b.y) < eps &&
    Math.abs(a.z - b.z) < eps
  );
}

/** 線分 AB を m:n に内分する点 */
export function internalDivision(a: Vec3, b: Vec3, m: number, n: number): Vec3 {
  const d = m + n;
  if (Math.abs(d) < 1e-12) {
    throw new Error("内分比の和が 0 です");
  }
  return {
    x: (n * a.x + m * b.x) / d,
    y: (n * a.y + m * b.y) / d,
    z: (n * a.z + m * b.z) / d,
  };
}

export function midpoint(a: Vec3, b: Vec3): Vec3 {
  return internalDivision(a, b, 1, 1);
}

/** 線分 AB を m:n に外分する点 */
export function externalDivision(a: Vec3, b: Vec3, m: number, n: number): Vec3 {
  const d = m - n;
  if (Math.abs(d) < 1e-12) {
    throw new Error("外分比 m と n が等しいときは点を取れません");
  }
  return {
    x: (m * b.x - n * a.x) / d,
    y: (m * b.y - n * a.y) / d,
    z: (m * b.z - n * a.z) / d,
  };
}
