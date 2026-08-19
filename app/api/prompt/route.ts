import { generateText, Output } from "ai";
import { NextRequest } from "next/server";
import { promptResultSchema } from "@/lib/schema";
import type { SolidDocument } from "@/lib/types";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      prompt?: string;
      solid?: SolidDocument;
    };
    if (!body.prompt || !body.solid) {
      return Response.json({ error: "内容が足りません" }, { status: 400 });
    }

    const { output } = await generateText({
      model: "google/gemini-3.7-flash",
      output: Output.object({
        schema: promptResultSchema,
        name: "SolidUpdate",
        description: "立体の点・線分・断面の更新",
      }),
      messages: [
        {
          role: "user",
          content: `あなたは中学数学の空間図形の先生です。
今の立体データと生徒の指示から、点・線分・切断面を更新してください。

頂点の約束:
- 直方体・立方体は ABCD-EFGH（上面 ABCD、下面 EFGH、縦 AE BF CG DH）
- 中点・内分点は constructions に入れ、elements にも点として出します。
- 切断面は type: "plane" で points に3点。
- 今ある点は残し、指示されたものだけ追加・変更します。
- explanation は中学生向けに短く。

今の立体:
${JSON.stringify(body.solid, null, 2)}

生徒の指示:
${body.prompt}`,
        },
      ],
    });

    if (!output) {
      return Response.json({ error: "立体を更新できませんでした" }, { status: 422 });
    }
    return Response.json({ result: output });
  } catch (error) {
    const message = error instanceof Error ? error.message : "作成に失敗しました";
    return Response.json({ error: message }, { status: 500 });
  }
}
