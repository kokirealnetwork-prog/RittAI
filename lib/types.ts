export type Vec3 = { x: number; y: number; z: number };

export type SolidKind =
  | "cuboid"
  | "cube"
  | "triangularPrism"
  | "squarePyramid"
  | "triangularPyramid"
  | "cylinder"
  | "cone";

export type ConstructionKind =
  | "midpoint"
  | "internal-division"
  | "external-division";

export type Construction = {
  id: string;
  kind: ConstructionKind;
  label: string;
  a: string;
  b: string;
  m?: number;
  n?: number;
};

export type GeometryItem =
  | { id: string; type: "point"; label: string; visible: boolean }
  | {
      id: string;
      type: "segment";
      label: string;
      a: string;
      b: string;
      visible: boolean;
    }
  | {
      id: string;
      type: "plane";
      label: string;
      points: [string, string, string];
      visible: boolean;
    };

export type SolidDocument = {
  id: string;
  title: string;
  kind: SolidKind;
  createdAt: number;
  width: number;
  height: number;
  depth: number;
  explanation?: string;
  sourceImage?: string;
  constructions: Construction[];
  elements: GeometryItem[];
};

export type ResolvedSolid = {
  vertices: Record<string, Vec3>;
  baseLabels: string[];
  edges: [string, string][];
  faces: string[][];
};

export type SectionPolygon = {
  points3: Vec3[];
  points2: { x: number; y: number }[];
  labels: string[];
};
