import { generateText, Output } from "ai";
import { NextRequest } from "next/server";
import { scanResultSchema } from "@/lib/schema";

export const maxDuration = 60;

const SYSTEM = `あなたは中学数学（空間図形）の先生です。
与えられた問題の写真から、立体の種類と頂点の関係を読み取ります。

ルール:
- 直方体・立方体は頂点を ABCD-EFGH とします。上面が ABCD、下面が EFGH。縦の辺は AE, BF, CG, DH。
- 三角柱は ABC-DEF（D が A の上、E が B の上、F が C の上）。
- 四角錐は S-ABCD（S が頂点）。三角錐は S-ABC。
- 円柱は直径を width、高さを height にします。
- 問題文に中点・内分点・切断する平面があれば constructions と elements に入れてください。
- 断面は type: "plane" で、通る3点を points に入れます。
- 数値が読めなければ width=4, height=3, depth=5 を使います。
- タイトルは問題の見出しや日付があればそれを使い、なければ立体の種類にします。
- 写真が数学の立体問題でない場合でも、写っている立体に最も近い種類を返してください。`;

function parseDataUrl(image: string) {
  const match = image.match(/^data:(image\/[\w.+-]+);base64,(.+)$/);
  if (!match) {
    throw new Error("画像の形式が正しくありません");
  }
  return {
    mediaType: match[1],
    bytes: Buffer.from(match[2], "base64"),
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { image?: string };
    if (!body.image) {
      return Response.json({ error: "画像がありません" }, { status: 400 });
    }
    const { mediaType, bytes } = parseDataUrl(body.image);

    const { output } = await generateText({
      model: "google/gemini-3.7-flash",
      output: Output.object({
        schema: scanResultSchema,
        name: "SolidScan",
        description: "中学数学の立体図形",
      }),
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: SYSTEM },
            { type: "file", mediaType, data: bytes },
          ],
        },
      ],
    });

    if (!output) {
      return Response.json({ error: "立体を読み取れませんでした" }, { status: 422 });
    }
    return Response.json({ result: output });
  } catch (error) {
    const message = error instanceof Error ? error.message : "読み取りに失敗しました";
    return Response.json({ error: message }, { status: 500 });
  }
}
