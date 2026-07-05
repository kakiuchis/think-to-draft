import { NextResponse } from "next/server";
import { db } from "@/db";
import { cases } from "@/db/schema";
import { desc } from "drizzle-orm";
import { getTemplate } from "@/lib/templates";

export async function GET() {
  try {
    const allCases = await db.select().from(cases).orderBy(desc(cases.updatedAt));
    return NextResponse.json(allCases);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "取得に失敗しました" }, { status: 500 });
  }
}

export async function POST() {
  try {
    const template = getTemplate("proposal");

    const defaultChapters = template.chapters.map((ch, i) => ({
      id: crypto.randomUUID(),
      order: i,
      title: ch.title,
      content: "",
      isEnabled: ch.defaultEnabled,
    }));

    const [newCase] = await db
      .insert(cases)
      .values({
        answers: { q1: "", q2: "", q3: "", q4: "", q5: "", q6: "" },
        chapters: defaultChapters,
        feedbacks: [],
      })
      .returning();

    return NextResponse.json(newCase, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "作成に失敗しました" }, { status: 500 });
  }
}
