import { z } from "zod";
import { uid } from "./utils";
import type { Construction, GeometryItem, SolidDocument, SolidKind } from "./types";

export const solidKindSchema = z.enum([
  "cuboid",
  "cube",
  "triangularPrism",
  "squarePyramid",
  "triangularPyramid",
  "cylinder",
  "cone",
]);

export const constructionSchema = z.object({
  kind: z.enum(["midpoint", "internal-division", "external-division"]),
  label: z.string().describe("新しい点の名前。例: M"),
  a: z.string().describe("線分の一端の頂点名"),
  b: z.string().describe("線分のもう一端の頂点名"),
  m: z.number().optional().describe("内分・外分の比 m:n の m。中点なら不要"),
  n: z.number().optional().describe("内分・外分の比 m:n の n。中点なら不要"),
});

export const elementSchema = z.object({
  type: z.enum(["point", "segment", "plane"]),
  label: z.string().describe("表示名。点なら M、線分なら AB、面なら MBD"),
  a: z.string().optional().describe("線分の始点"),
  b: z.string().optional().describe("線分の終点"),
  points: z.array(z.string()).optional().describe("面を決める3点"),
});

export const scanResultSchema = z.object({
  title: z.string().describe("問題の短いタイトル。日付や問題番号があればそれを使う"),
  kind: solidKindSchema,
  width: z.number().describe("幅。単位はcm。数値がなければ 4"),
  height: z.number().describe("高さ。数値がなければ 3"),
  depth: z.number().describe("奥行き。数値がなければ 5。円柱・円錐では幅を直径とみなす"),
  explanation: z.string().describe("中学生が立体をイメージできる短い説明"),
  constructions: z.array(constructionSchema).describe("中点や内分点など、問題文で指定された点"),
  elements: z
    .array(elementSchema)
    .describe("画面に出したい点・線分・切断面。切断面は plane にする"),
});

export type ScanResult = z.infer<typeof scanResultSchema>;

export const promptResultSchema = z.object({
  title: z.string().optional(),
  kind: solidKindSchema.optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  depth: z.number().optional(),
  explanation: z.string(),
  constructions: z.array(constructionSchema),
  elements: z.array(elementSchema),
});

export type PromptResult = z.infer<typeof promptResultSchema>;

function toItems(elements: z.infer<typeof elementSchema>[]): GeometryItem[] {
  const items: GeometryItem[] = [];
  for (const el of elements) {
    if (el.type === "point") {
      items.push({ id: uid(), type: "point", label: el.label, visible: true });
    } else if (el.type === "segment" && el.a && el.b) {
      items.push({
        id: uid(),
        type: "segment",
        label: el.label || `${el.a}${el.b}`,
        a: el.a,
        b: el.b,
        visible: true,
      });
    } else if (el.type === "plane" && el.points && el.points.length >= 3) {
      items.push({
        id: uid(),
        type: "plane",
        label: el.label || el.points.slice(0, 3).join(""),
        points: [el.points[0], el.points[1], el.points[2]],
        visible: true,
      });
    }
  }
  return items;
}

function toConstructions(list: z.infer<typeof constructionSchema>[]): Construction[] {
  return list.map((c) => ({
    id: uid(),
    kind: c.kind,
    label: c.label,
    a: c.a,
    b: c.b,
    m: c.m,
    n: c.n,
  }));
}

export function documentFromScan(result: ScanResult, sourceImage?: string): SolidDocument {
  const constructions = toConstructions(result.constructions);
  const elements = toItems(result.elements);
  for (const c of constructions) {
    if (!elements.some((el) => el.type === "point" && el.label === c.label)) {
      elements.unshift({
        id: uid(),
        type: "point",
        label: c.label,
        visible: true,
      });
    }
  }
  return {
    id: uid(),
    title: result.title,
    kind: result.kind as SolidKind,
    createdAt: Date.now(),
    width: result.width,
    height: result.height,
    depth: result.depth,
    explanation: result.explanation,
    sourceImage,
    constructions,
    elements,
  };
}
