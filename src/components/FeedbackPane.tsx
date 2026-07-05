"use client";

import { FeedbackJson } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FeedbackPaneProps {
  feedbacks: FeedbackJson[];
  onRunFeedback: () => void;
  isRunning: boolean;
  disabled: boolean;
}

const CATEGORY_ORDER = ["論理の穴", "想定反論", "改善提案"];

export function FeedbackPane({ feedbacks, onRunFeedback, isRunning, disabled }: FeedbackPaneProps) {
  const allCategories = [
    ...CATEGORY_ORDER,
    ...[...new Set(feedbacks.map((f) => f.category))].filter((c) => !CATEGORY_ORDER.includes(c)),
  ];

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
            "w-full py-2.5 mb-3.5 rounded-md text-[13px] font-bold tracking-wide transition-colors",
            isRunning || disabled
              ? "bg-zinc-300 text-zinc-500 cursor-not-allowed"
              : "bg-zinc-800 text-white hover:bg-zinc-700"
          )}
        >
          {isRunning ? "分析中…" : "AIにフィードバックを依頼"}
        </button>

        {feedbacks.length === 0 && !isRunning ? (
          <p className="text-[12px] text-zinc-400 text-center mt-6">
            構成プレビューを生成してから<br />フィードバックを依頼してください
          </p>
        ) : (
          <div className="space-y-3.5">
            {allCategories.map((cat) => {
              const items = feedbacks.filter((f) => f.category === cat);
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
          </div>
        )}
      </div>
    </div>
  );
}
