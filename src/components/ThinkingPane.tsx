"use client";

import { useCallback } from "react";
import { AnswersJson } from "@/lib/types";
import { DocumentTemplate, QuestionKey } from "@/lib/templates";
import { cn } from "@/lib/utils";

interface ThinkingPaneProps {
  template: DocumentTemplate;
  answers: AnswersJson;
  onAnswerChange: (key: keyof AnswersJson, text: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  disabled: boolean;
}

export function ThinkingPane({ template, answers, onAnswerChange, onGenerate, isGenerating, disabled }: ThinkingPaneProps) {
  const getValue = useCallback((key: QuestionKey) => answers[key] ?? "", [answers]);

  const requiredQuestions = template.questions.filter((q) => q.required);
  const optionalQuestions = template.questions.filter((q) => !q.required);

  return (
    <div className="flex flex-col h-full">
      <div className="px-3.5 py-2.5 border-b border-zinc-200 flex-shrink-0 flex items-center justify-between">
        <span className="text-[13px] font-bold">思考入力エリア</span>
        <span className="text-[11px] text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded">{template.label}</span>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <div className="space-y-3.5">
          {requiredQuestions.map((q) => (
            <QuestionBlock
              key={q.key}
              label={q.label}
              tag={q.tag}
              required={q.required}
              questionText={q.questionText}
              placeholder={q.placeholder}
              value={getValue(q.key)}
              minHeight={q.minHeight}
              disabled={disabled}
              onChange={(text) => onAnswerChange(q.key, text)}
            />
          ))}
        </div>

        <hr className="border-dashed border-zinc-200 my-4" />

        <div className="space-y-3.5">
          {optionalQuestions.map((q) => (
            <QuestionBlock
              key={q.key}
              label={q.label}
              tag={q.tag}
              required={q.required}
              questionText={q.questionText}
              placeholder={q.placeholder}
              value={getValue(q.key)}
              minHeight={q.minHeight}
              disabled={disabled}
              onChange={(text) => onAnswerChange(q.key, text)}
            />
          ))}
        </div>

        <button
          onClick={onGenerate}
          disabled={isGenerating || disabled}
          className={cn(
            "w-full py-2.5 mt-4 rounded-md text-[13px] font-bold tracking-wide transition-colors",
            isGenerating || disabled
              ? "bg-zinc-300 text-zinc-500 cursor-not-allowed"
              : "bg-zinc-800 text-white hover:bg-zinc-700"
          )}
        >
          {isGenerating ? "生成中…" : "▶ 構成プレビューを生成"}
        </button>
      </div>
    </div>
  );
}

interface QuestionBlockProps {
  label: string;
  tag: string;
  required: boolean;
  questionText: string;
  placeholder: string;
  value: string;
  minHeight?: number;
  disabled: boolean;
  onChange: (text: string) => void;
}

function QuestionBlock({ label, tag, required, questionText, placeholder, value, minHeight, disabled, onChange }: QuestionBlockProps) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-[10px] font-bold text-zinc-400 tracking-wider uppercase">{label}</span>
        <span className={cn("text-[9px] font-semibold px-1.5 py-px rounded", required ? "bg-zinc-200 text-zinc-600" : "bg-zinc-100 text-zinc-400")}>
          {tag}
        </span>
      </div>
      <div className="text-[13px] font-semibold text-zinc-700 mb-1">{questionText}</div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        style={{ minHeight: minHeight ?? 58 }}
        className="w-full px-2.5 py-2 border border-zinc-200 rounded-md text-[12px] text-zinc-700 bg-zinc-50 resize-y leading-relaxed outline-none focus:border-zinc-400 focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed font-[inherit] transition-colors"
      />
    </div>
  );
}
