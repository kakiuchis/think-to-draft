import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cases } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const [caseData] = await db.select().from(cases).where(eq(cases.id, id));
    if (!caseData) return NextResponse.json({ error: "案件が見つかりません" }, { status: 404 });
    return NextResponse.json(caseData);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "取得に失敗しました" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const body = await req.json();
    const updateFields: Record<string, unknown> = { updatedAt: new Date() };
    if (body.title !== undefined) updateFields.title = body.title;
    if (body.status !== undefined) updateFields.status = body.status;
    if (body.answers !== undefined) updateFields.answers = body.answers;
    if (body.chapters !== undefined) updateFields.chapters = body.chapters;
    if (body.feedbacks !== undefined) updateFields.feedbacks = body.feedbacks;
    // 日付を明示的に指定された場合は自動更新を上書きする（日付の修正用）
    if (body.updatedAt !== undefined) {
      const parsed = new Date(body.updatedAt);
      if (!isNaN(parsed.getTime())) updateFields.updatedAt = parsed;
    }

    const [updated] = await db.update(cases).set(updateFields).where(eq(cases.id, id)).returning();
    return NextResponse.json(updated);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "更新に失敗しました" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await db.delete(cases).where(eq(cases.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "削除に失敗しました" }, { status: 500 });
  }
}
