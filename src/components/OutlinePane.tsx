"use client";

import { useState } from "react";
import { ChapterJson } from "@/lib/types";
import { cn } from "@/lib/utils";

interface OutlinePaneProps {
  chapters: ChapterJson[];
  onToggleChapter: (chapterId: string, isEnabled: boolean) => void;
  disabled: boolean;
}

export function OutlinePane({ chapters, onToggleChapter, disabled }: OutlinePaneProps) {
  const [copied, setCopied] = useState(false);

  function copyOutline() {
    const enabled = chapters.filter((c) => c.isEnabled);
    const text = enabled.map((c, i) => `${i + 1}. ${c.title}\n   ${c.content || "（未生成）"}`).join("\n\n");
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  let enabledIndex = 0;

  return (
    <div className="flex flex-col h-full">
      <div className="px-3.5 py-2.5 border-b border-zinc-200 flex-shrink-0 flex items-center justify-between">
        <span className="text-[13px] font-bold">構成プレビュー</span>
        <button
          onClick={copyOutline}
          disabled={disabled || chapters.length === 0}
          className={cn(
            "text-[11px] font-semibold px-2.5 py-1 border rounded transition-colors",
            copied ? "border-zinc-300 bg-zinc-100 text-zinc-700" : "border-zinc-200 bg-white text-zinc-500 hover:bg-zinc-50"
          )}
        >
          {copied ? "✓ 完了" : "コピー"}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {chapters.length === 0 ? (
          <p className="text-[12px] text-zinc-400 text-center mt-8">案件を選択してください</p>
        ) : (
          <div className="space-y-1">
            {chapters.map((chapter) => {
              const isOn = chapter.isEnabled;
              if (isOn) enabledIndex++;
              return (
                <div key={chapter.id}>
                  <div className={cn("flex items-center justify-between px-2.5 py-[7px] rounded-md border", isOn ? "border-zinc-300 bg-white" : "border-zinc-200 bg-zinc-50")}>
                    <div className="flex items-center gap-2">
                      <span className={cn("text-[10px] font-bold w-4", isOn ? "text-zinc-500" : "text-zinc-300")}>
                        {isOn ? enabledIndex : "—"}
                      </span>
                      <span className={cn("text-[13px] font-semibold", isOn ? "text-zinc-800" : "text-zinc-300")}>
                        {chapter.title}
                      </span>
                    </div>
                    <button
                      disabled={disabled}
                      onClick={() => onToggleChapter(chapter.id, !chapter.isEnabled)}
                      className={cn("relative w-[30px] h-[16px] rounded-full transition-colors flex-shrink-0", isOn ? "bg-zinc-600" : "bg-zinc-300", disabled && "cursor-not-allowed opacity-60")}
                    >
                      <span className={cn("absolute top-[3px] w-[10px] h-[10px] bg-white rounded-full transition-all", isOn ? "left-[17px]" : "left-[3px]")} />
                    </button>
                  </div>
                  {isOn && (
                    <div className="px-2.5 pb-2 pt-1 pl-9 text-[12px] text-zinc-600 leading-relaxed">
                      {chapter.content || <span className="text-zinc-300 italic">（まだ生成されていません）</span>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
