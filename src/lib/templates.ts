import proposalJson from "./templates/proposal.json";

export type QuestionKey = "q1" | "q2" | "q3" | "q4" | "q5" | "q6";

export interface Question {
  key: QuestionKey;
  label: string;
  tag: string;
  required: boolean;
  questionText: string;
  placeholder: string;
  minHeight?: number;
}

export interface ChapterTemplate {
  title: string;
  sourceQuestion?: string;
  placeholder: string;
  defaultEnabled: boolean;
}

export interface DocumentTemplate {
  id: string;
  label: string;
  questions: Question[];
  chapters: ChapterTemplate[];
}

// JSONファイルを型付きオブジェクトとして読み込む
export const templates: Record<string, DocumentTemplate> = {
  proposal: proposalJson as DocumentTemplate,
};

export function getTemplate(documentType: string): DocumentTemplate {
  return templates[documentType] ?? templates.proposal;
}
