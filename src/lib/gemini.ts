import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";
import { readFileSync } from "fs";
import { join } from "path";
import { AnswersJson, ChapterJson } from "./types";

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY が設定されていません");
  return new GoogleGenerativeAI(apiKey);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// 503/429 などの一時的エラーに対して指数バックオフで再試行する
async function generateWithRetry(
  model: GenerativeModel,
  prompt: string,
  maxRetries = 3
): Promise<string> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      lastError = error;
      const status = (error as { status?: number })?.status;
      const retryable = status === 503 || status === 429 || status === 500;
      if (!retryable || attempt === maxRetries) break;
      await sleep(1000 * Math.pow(2, attempt)); // 1s, 2s, 4s
    }
  }
  throw lastError;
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

export interface AnswerSuggestion {
  question: keyof AnswersJson;
  content: string;
}

export interface FeedbackResult {
  feedback: FeedbackCategory[];
  suggestions: AnswerSuggestion[];
}

const MODEL_NAME = "gemini-2.5-flash-lite";

export async function generateOutline(answers: AnswersJson): Promise<GeneratedChapter[]> {
  const client = getClient();
  const model = client.getGenerativeModel({ model: MODEL_NAME });

  const promptTemplate = loadPrompt("generate-outline.md");
  const prompt = fillTemplate(promptTemplate, {
    q1: answers.q1,
    q2: answers.q2,
    q3: answers.q3,
    q4: answers.q4,
    q5: answers.q5,
    q6: answers.q6,
  });

  const text = await generateWithRetry(model, prompt);
  const parsed = extractJson(text) as { chapters: GeneratedChapter[] };
  return parsed.chapters;
}

export async function generateFeedback(
  answers: AnswersJson,
  chapters: ChapterJson[]
): Promise<FeedbackResult> {
  const client = getClient();
  const model = client.getGenerativeModel({ model: MODEL_NAME });

  const outlineText = chapters
    .filter((c) => c.isEnabled && c.content)
    .map((c) => `【${c.title}】\n${c.content}`)
    .join("\n\n");

  const promptTemplate = loadPrompt("generate-feedback.md");
  const prompt = fillTemplate(promptTemplate, {
    q1: answers.q1,
    q2: answers.q2,
    q3: answers.q3,
    q4: answers.q4,
    q5: answers.q5,
    q6: answers.q6,
    outline: outlineText || "（構成がまだ生成されていません）",
  });

  const text = await generateWithRetry(model, prompt);
  const parsed = extractJson(text) as {
    feedback: FeedbackCategory[];
    suggestions?: AnswerSuggestion[];
  };

  const validKeys = new Set<keyof AnswersJson>(["q1", "q2", "q3", "q4", "q5", "q6"]);
  const suggestions = (parsed.suggestions ?? []).filter(
    (s) => s && validKeys.has(s.question) && typeof s.content === "string" && s.content.trim() !== ""
  );

  return { feedback: parsed.feedback ?? [], suggestions };
}
