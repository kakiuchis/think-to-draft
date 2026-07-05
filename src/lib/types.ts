export type CaseStatus = "未着手" | "思考中" | "構成済み" | "フィードバック済み" | "完了";
export type DocumentType = "proposal";

export interface AnswersJson {
  q1: string;
  q2: string;
  q3: string;
  q4: string;
  q5: string;
  q6: string;
}

export interface ChapterJson {
  id: string;
  order: number;
  title: string;
  content: string;
  isEnabled: boolean;
}

export interface FeedbackJson {
  id: string;
  category: string;
  content: string;
  order: number;
  // 推奨入力案の場合、反映先の設問キーを保持する
  questionKey?: keyof AnswersJson;
}

// 推奨入力カテゴリのラベル
export const SUGGESTION_CATEGORY = "推奨の思考入力";

export interface CaseRow {
  id: string;
  title: string;
  status: CaseStatus;
  documentType: DocumentType;
  answers: AnswersJson;
  chapters: ChapterJson[];
  feedbacks: FeedbackJson[];
  createdAt: string;
  updatedAt: string;
}

export const STATUS_LABELS: CaseStatus[] = [
  "未着手",
  "思考中",
  "構成済み",
  "フィードバック済み",
  "完了",
];

export function getProgressDots(status: CaseStatus): boolean[] {
  const idx = STATUS_LABELS.indexOf(status);
  return [0, 1, 2, 3].map((i) => i < idx);
}
