"use client";

import { Loader2, Lightbulb, Check } from "lucide-react";
import { useState } from "react";
import { FeedbackJson, AnswersJson, SUGGESTION_CATEGORY } from "@/lib/types";
import { DocumentTemplate } from "@/lib/templates";
import { cn } from "@/lib/utils";

interface FeedbackPaneProps {
  feedbacks: FeedbackJson[];
  onRunFeedback: () => void;
  isRunning: boolean;
  disabled: boolean;
  template: DocumentTemplate;
  onApplySuggestion: (key: keyof AnswersJson, content: string) => void;
}

const CATEGORY_ORDER = ["論理の穴", "想定反論", "改善提案"];

export function FeedbackPane({ feedbacks, onRunFeedback, isRunning, disabled, template, onApplySuggestion }: FeedbackPaneProps) {
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());

  const questionLabels = new Map(template.questions.map((q) => [q.key, q.label]));

  const suggestions = feedbacks.filter((f) => f.category === SUGGESTION_CATEGORY && f.questionKey);
  const critiques = feedbacks.filter((f) => f.category !== SUGGESTION_CATEGORY);

  const allCategories = [
    ...CATEGORY_ORDER,
    ...[...new Set(critiques.map((f) => f.category))].filter((c) => !CATEGORY_ORDER.includes(c)),
  ];

  function handleApply(item: FeedbackJson) {
    if (!item.questionKey) return;
    onApplySuggestion(item.questionKey as keyof AnswersJson, item.content);
    setAppliedIds((prev) => new Set(prev).add(item.id));
  }

  const hasContent = feedbacks.length > 0;

  return (
    <div className="flex flex-col h-full">
      <div className="px-3.5 py-2.5 border-b border-zinc-200 flex-shrink-0 flex items-center">
        <span className="text-[13px] font-bold">AIフィードバック</span>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <button
          onClick={onRunFeedback}
          disabled={isRunning || disabled}
          className={cn(
            "w-full py-2.5 mb-3.5 rounded-md text-[13px] font-bold tracking-wide transition-colors flex items-center justify-center gap-2",
            isRunning || disabled
              ? "bg-zinc-300 text-zinc-500 cursor-not-allowed"
              : "bg-zinc-800 text-white hover:bg-zinc-700"
          )}
        >
          {isRunning && <Loader2 className="w-4 h-4 animate-spin" />}
          {isRunning ? "分析中…" : "AIにフィードバックを依頼"}
        </button>

        {isRunning ? (
          <div className="flex flex-col items-center justify-center gap-3 mt-10">
            <Loader2 className="w-7 h-7 text-zinc-700 animate-spin" />
            <div className="text-center">
              <p className="text-[13px] font-bold text-zinc-700">レビューしています…</p>
              <p className="text-[11px] text-zinc-400 mt-1">AIが構成を批判的に読み込んでいます</p>
            </div>
            <div className="flex gap-1 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" />
            </div>
          </div>
        ) : !hasContent ? (
          <p className="text-[12px] text-zinc-400 text-center mt-6">
            構成プレビューを生成してから<br />フィードバックを依頼してください
          </p>
        ) : (
          <div className="space-y-3.5">
            {allCategories.map((cat) => {
              const items = critiques.filter((f) => f.category === cat);
              if (items.length === 0) return null;
              return (
                <div key={cat}>
                  <div className="text-[10px] font-bold text-zinc-400 tracking-widest uppercase mb-1.5">{cat}</div>
                  <div className="space-y-1.5">
                    {items.map((item) => (
                      <div key={item.id} className="px-2.5 py-2 rounded-md text-[12px] text-zinc-700 leading-relaxed border-l-2 border-zinc-300 bg-zinc-50">
                        {item.content}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {suggestions.length > 0 && (
              <div>
                <div className="flex items-center gap-1 text-[10px] font-bold text-amber-600 tracking-widest uppercase mb-1.5">
                  <Lightbulb className="w-3 h-3" />
                  推奨の思考入力
                </div>
                <div className="space-y-2">
                  {suggestions.map((item) => {
                    const applied = appliedIds.has(item.id);
                    return (
                      <div key={item.id} className="px-2.5 py-2 rounded-md border border-amber-200 bg-amber-50/60">
                        <div className="text-[10px] font-bold text-amber-700 mb-1">
                          {questionLabels.get(item.questionKey as never) ?? item.questionKey}
                        </div>
                        <div className="text-[12px] text-zinc-700 leading-relaxed mb-2 whitespace-pre-wrap">
                          {item.content}
                        </div>
                        <button
                          onClick={() => handleApply(item)}
                          className={cn(
                            "w-full py-1.5 rounded text-[11px] font-semibold transition-colors flex items-center justify-center gap-1",
                            applied
                              ? "bg-amber-100 text-amber-700 border border-amber-300"
                              : "bg-amber-500 text-white hover:bg-amber-600"
                          )}
                        >
                          {applied ? (<><Check className="w-3 h-3" /> 反映しました</>) : "この内容を思考入力に反映"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
