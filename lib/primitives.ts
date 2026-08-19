import type { ResolvedSolid, SolidKind, Vec3 } from "./types";
import { vec } from "./vec3";

function uniqueEdges(faces: string[][]): [string, string][] {
  const seen = new Set<string>();
  const edges: [string, string][] = [];
  for (const face of faces) {
    for (let i = 0; i < face.length; i++) {
      const a = face[i];
      const b = face[(i + 1) % face.length];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push([a, b]);
    }
  }
  return edges;
}

function pack(
  vertices: Record<string, Vec3>,
  faces: string[][],
  baseLabels: string[],
): ResolvedSolid {
  return { vertices, faces, baseLabels, edges: uniqueEdges(faces) };
}

/** 直方体 ABCD-EFGH。上面 ABCD、下面 EFGH、縦の辺 AE BF CG DH */
export function makeCuboid(width: number, height: number, depth: number) {
  const w = width;
  const h = height;
  const d = depth;
  const vertices: Record<string, Vec3> = {
    A: vec(-w / 2, h / 2, d / 2),
    B: vec(w / 2, h / 2, d / 2),
    C: vec(w / 2, h / 2, -d / 2),
    D: vec(-w / 2, h / 2, -d / 2),
    E: vec(-w / 2, -h / 2, d / 2),
    F: vec(w / 2, -h / 2, d / 2),
    G: vec(w / 2, -h / 2, -d / 2),
    H: vec(-w / 2, -h / 2, -d / 2),
  };
  const faces = [
    ["A", "B", "C", "D"],
    ["E", "H", "G", "F"],
    ["A", "E", "F", "B"],
    ["B", "F", "G", "C"],
    ["C", "G", "H", "D"],
    ["D", "H", "E", "A"],
  ];
  return pack(vertices, faces, ["A", "B", "C", "D", "E", "F", "G", "H"]);
}

export function makeTriangularPrism(width: number, height: number, depth: number) {
  const w = width;
  const h = height;
  const d = depth;
  const vertices: Record<string, Vec3> = {
    A: vec(-w / 2, -h / 2, -d / 3),
    B: vec(w / 2, -h / 2, -d / 3),
    C: vec(0, -h / 2, (d * 2) / 3),
    D: vec(-w / 2, h / 2, -d / 3),
    E: vec(w / 2, h / 2, -d / 3),
    F: vec(0, h / 2, (d * 2) / 3),
  };
  const faces = [
    ["A", "B", "C"],
    ["D", "F", "E"],
    ["A", "D", "E", "B"],
    ["B", "E", "F", "C"],
    ["C", "F", "D", "A"],
  ];
  return pack(vertices, faces, ["A", "B", "C", "D", "E", "F"]);
}

export function makeSquarePyramid(width: number, height: number, depth: number) {
  const w = width;
  const h = height;
  const d = depth;
  const vertices: Record<string, Vec3> = {
    A: vec(-w / 2, -h / 2, d / 2),
    B: vec(w / 2, -h / 2, d / 2),
    C: vec(w / 2, -h / 2, -d / 2),
    D: vec(-w / 2, -h / 2, -d / 2),
    S: vec(0, h / 2, 0),
  };
  const faces = [
    ["A", "B", "C", "D"],
    ["S", "A", "B"],
    ["S", "B", "C"],
    ["S", "C", "D"],
    ["S", "D", "A"],
  ];
  return pack(vertices, faces, ["S", "A", "B", "C", "D"]);
}

export function makeTriangularPyramid(width: number, height: number, depth: number) {
  const w = width;
  const h = height;
  const d = depth;
  const vertices: Record<string, Vec3> = {
    A: vec(-w / 2, -h / 2, -d / 3),
    B: vec(w / 2, -h / 2, -d / 3),
    C: vec(0, -h / 2, (d * 2) / 3),
    S: vec(0, h / 2, 0),
  };
  const faces = [
    ["A", "B", "C"],
    ["S", "A", "B"],
    ["S", "B", "C"],
    ["S", "C", "A"],
  ];
  return pack(vertices, faces, ["S", "A", "B", "C"]);
}

export function makeCylinder(radius: number, height: number, segments = 24) {
  const vertices: Record<string, Vec3> = {
    O: vec(0, -height / 2, 0),
    "O'": vec(0, height / 2, 0),
  };
  const bottom: string[] = [];
  const top: string[] = [];
  for (let i = 0; i < segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const x = Math.cos(t) * radius;
    const z = Math.sin(t) * radius;
    const b = `B${i}`;
    const tp = `T${i}`;
    vertices[b] = vec(x, -height / 2, z);
    vertices[tp] = vec(x, height / 2, z);
    bottom.push(b);
    top.push(tp);
  }
  vertices.A = vertices.B0;
  vertices["A'"] = vertices.T0;
  const faces: string[][] = [];
  faces.push([...bottom].reverse());
  faces.push(top);
  for (let i = 0; i < segments; i++) {
    const j = (i + 1) % segments;
    faces.push([`B${i}`, `B${j}`, `T${j}`, `T${i}`]);
  }
  return pack(vertices, faces, ["O", "O'", "A", "A'"]);
}

export function makeCone(radius: number, height: number, segments = 24) {
  const vertices: Record<string, Vec3> = {
    S: vec(0, height / 2, 0),
    O: vec(0, -height / 2, 0),
  };
  const bottom: string[] = [];
  for (let i = 0; i < segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const x = Math.cos(t) * radius;
    const z = Math.sin(t) * radius;
    const b = `B${i}`;
    vertices[b] = vec(x, -height / 2, z);
    bottom.push(b);
  }
  vertices.A = vertices.B0;
  const faces: string[][] = [[...bottom].reverse()];
  for (let i = 0; i < segments; i++) {
    const j = (i + 1) % segments;
    faces.push(["S", `B${i}`, `B${j}`]);
  }
  return pack(vertices, faces, ["S", "O", "A"]);
}

export function primitiveOf(
  kind: SolidKind,
  width: number,
  height: number,
  depth: number,
): ResolvedSolid {
  switch (kind) {
    case "cube":
      return makeCuboid(width, width, width);
    case "cuboid":
      return makeCuboid(width, height, depth);
    case "triangularPrism":
      return makeTriangularPrism(width, height, depth);
    case "squarePyramid":
      return makeSquarePyramid(width, height, depth);
    case "triangularPyramid":
      return makeTriangularPyramid(width, height, depth);
    case "cylinder":
      return makeCylinder(width / 2, height);
    case "cone":
      return makeCone(width / 2, height);
  }
}
