import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cases } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generateFeedback } from "@/lib/gemini";
import { FeedbackJson, SUGGESTION_CATEGORY } from "@/lib/types";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const [caseData] = await db.select().from(cases).where(eq(cases.id, id));
    if (!caseData) return NextResponse.json({ error: "案件が見つかりません" }, { status: 404 });

    const { feedback: feedbackCategories, suggestions } = await generateFeedback(
      caseData.answers,
      caseData.chapters
    );

    let order = 0;
    const feedbacks: FeedbackJson[] = [];
    for (const cat of feedbackCategories) {
      for (const item of cat.items) {
        feedbacks.push({
          id: crypto.randomUUID(),
          category: cat.category,
          content: item,
          order: order++,
        });
      }
    }
    // 推奨の思考入力案をフィードバックの一種として保存する
    for (const s of suggestions) {
      feedbacks.push({
        id: crypto.randomUUID(),
        category: SUGGESTION_CATEGORY,
        content: s.content,
        order: order++,
        questionKey: s.question,
      });
    }

    const [updated] = await db
      .update(cases)
      .set({ feedbacks, status: "フィードバック済み", updatedAt: new Date() })
      .where(eq(cases.id, id))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "フィードバック生成に失敗しました" }, { status: 500 });
  }
}
