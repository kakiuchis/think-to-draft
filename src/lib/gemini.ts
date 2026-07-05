import { GoogleGenerativeAI } from "@google/generative-ai";
import { readFileSync } from "fs";
import { join } from "path";
import { AnswersJson, ChapterJson } from "./types";

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY が設定されていません");
  return new GoogleGenerativeAI(apiKey);
}

function loadPrompt(filename: string): string {
  const promptPath = join(process.cwd(), "src", "prompts", filename);
  return readFileSync(promptPath, "utf-8");
}

function fillTemplate(template: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce(
    (text, [key, value]) => text.replaceAll(`{{${key}}}`, value || "（未入力）"),
    template
  );
}

function extractJson(text: string): unknown {
  // コードブロック内のJSONを除去してから抽出
  const cleaned = text.replace(/```json\s*/g, "").replace(/```\s*/g, "");
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("JSONの解析に失敗しました");
  return JSON.parse(match[0]);
}

export interface GeneratedChapter {
  title: string;
  content: string;
}

export interface FeedbackCategory {
  category: string;
  items: string[];
}

export async function generateOutline(answers: AnswersJson): Promise<GeneratedChapter[]> {
  const client = getClient();
  const model = client.getGenerativeModel({ model: "gemini-1.5-flash" });

  const promptTemplate = loadPrompt("generate-outline.md");
  const prompt = fillTemplate(promptTemplate, {
    q1: answers.q1,
    q2: answers.q2,
    q3: answers.q3,
    q4: answers.q4,
    q5: answers.q5,
    q6: answers.q6,
  });

  const result = await model.generateContent(prompt);
  const parsed = extractJson(result.response.text()) as { chapters: GeneratedChapter[] };
  return parsed.chapters;
}

export async function generateFeedback(
  answers: AnswersJson,
  chapters: ChapterJson[]
): Promise<FeedbackCategory[]> {
  const client = getClient();
  const model = client.getGenerativeModel({ model: "gemini-1.5-flash" });

  const outlineText = chapters
    .filter((c) => c.isEnabled && c.content)
    .map((c) => `【${c.title}】\n${c.content}`)
    .join("\n\n");

  const promptTemplate = loadPrompt("generate-feedback.md");
  const prompt = fillTemplate(promptTemplate, {
    q1: answers.q1,
    q2: answers.q2,
    q3: answers.q3,
    q5: answers.q5,
    q6: answers.q6,
    outline: outlineText || "（構成がまだ生成されていません）",
  });

  const result = await model.generateContent(prompt);
  const parsed = extractJson(result.response.text()) as { feedback: FeedbackCategory[] };
  return parsed.feedback;
}
