import { uid } from "./utils";
import type { SolidDocument, SolidKind } from "./types";

export const KIND_LABEL: Record<SolidKind, string> = {
  cuboid: "直方体",
  cube: "立方体",
  triangularPrism: "三角柱",
  squarePyramid: "四角錐",
  triangularPyramid: "三角錐",
  cylinder: "円柱",
  cone: "円錐",
};

export function createDecemberDemo(): SolidDocument {
  return {
    id: "demo-december-3",
    title: "12月第3回",
    kind: "cuboid",
    createdAt: Date.now(),
    width: 4,
    height: 3,
    depth: 5,
    explanation: "直方体 ABCD-EFGH で、辺 CG の中点を M とします。",
    constructions: [
      {
        id: "c-m",
        kind: "midpoint",
        label: "M",
        a: "C",
        b: "G",
      },
    ],
    elements: [
      { id: "el-m", type: "point", label: "M", visible: true },
      { id: "el-ab", type: "segment", label: "AB", a: "A", b: "B", visible: true },
      {
        id: "el-mbd",
        type: "plane",
        label: "MBD",
        points: ["M", "B", "D"],
        visible: true,
      },
    ],
  };
}

export function createCubeDemo(): SolidDocument {
  return {
    id: "demo-cube",
    title: "立方体の対角線",
    kind: "cube",
    createdAt: Date.now() - 1000,
    width: 3,
    height: 3,
    depth: 3,
    constructions: [
      { id: "c-m", kind: "midpoint", label: "M", a: "A", b: "C", m: 1, n: 1 },
    ],
    elements: [
      { id: "el-m", type: "point", label: "M", visible: true },
      { id: "el-ag", type: "segment", label: "AG", a: "A", b: "G", visible: true },
    ],
  };
}

export function createPrismDemo(): SolidDocument {
  return {
    id: "demo-prism",
    title: "三角柱の切断",
    kind: "triangularPrism",
    createdAt: Date.now() - 2000,
    width: 4,
    height: 3.5,
    depth: 3.5,
    constructions: [
      { id: "c-p", kind: "midpoint", label: "P", a: "A", b: "B" },
    ],
    elements: [
      { id: "el-p", type: "point", label: "P", visible: true },
      {
        id: "el-plane",
        type: "plane",
        label: "PEF",
        points: ["P", "E", "F"],
        visible: true,
      },
    ],
  };
}

export function seedSolids(): SolidDocument[] {
  return [createDecemberDemo(), createCubeDemo(), createPrismDemo()];
}

export function emptySolid(partial: Partial<SolidDocument> & Pick<SolidDocument, "kind" | "title">): SolidDocument {
  return {
    id: uid(),
    createdAt: Date.now(),
    width: 4,
    height: 3,
    depth: 5,
    constructions: [],
    elements: [],
    ...partial,
  };
}
