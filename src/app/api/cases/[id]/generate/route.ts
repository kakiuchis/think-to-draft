import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cases } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generateOutline } from "@/lib/gemini";
import { ChapterJson } from "@/lib/types";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const [caseData] = await db.select().from(cases).where(eq(cases.id, id));
    if (!caseData) return NextResponse.json({ error: "案件が見つかりません" }, { status: 404 });

    const generated = await generateOutline(caseData.answers);

    // 既存章のタイトルで対応付けして content を上書き
    const updatedChapters: ChapterJson[] = caseData.chapters.map((ch) => {
      const match = generated.find((g) => g.title === ch.title);
      return match ? { ...ch, content: match.content } : ch;
    });

    const [updated] = await db
      .update(cases)
      .set({ chapters: updatedChapters, status: "構成済み", updatedAt: new Date() })
      .where(eq(cases.id, id))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "生成に失敗しました" }, { status: 500 });
  }
}
