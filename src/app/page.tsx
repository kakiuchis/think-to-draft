"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { CaseList } from "@/components/CaseList";
import { ThinkingPane } from "@/components/ThinkingPane";
import { OutlinePane } from "@/components/OutlinePane";
import { FeedbackPane } from "@/components/FeedbackPane";
import { CaseRow, CaseStatus, AnswersJson, ChapterJson } from "@/lib/types";
import { getTemplate } from "@/lib/templates";

export default function Home() {
  const [cases, setCases] = useState<CaseRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedCase, setSelectedCase] = useState<CaseRow | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRunningFeedback, setIsRunningFeedback] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const saveDebounce = useRef<NodeJS.Timeout | null>(null);

  const fetchCases = useCallback(async () => {
    const res = await fetch("/api/cases");
    if (res.ok) setCases(await res.json());
  }, []);

  useEffect(() => { fetchCases(); }, [fetchCases]);

  const fetchCase = useCallback(async (id: string) => {
    setIsLoading(true);
    const res = await fetch(`/api/cases/${id}`);
    if (res.ok) setSelectedCase(await res.json());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (selectedId) fetchCase(selectedId);
    else setSelectedCase(null);
  }, [selectedId, fetchCase]);

  // ケースリストと詳細の両方を同期して更新
  function syncCase(updated: CaseRow) {
    setSelectedCase(updated);
    setCases((prev) => prev.map((c) => c.id === updated.id ? updated : c));
  }

  async function patchCase(id: string, body: Partial<CaseRow>) {
    const res = await fetch(`/api/cases/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) return await res.json() as CaseRow;
    return null;
  }

  async function handleCreate() {
    const res = await fetch("/api/cases", { method: "POST" });
    if (res.ok) {
      const newCase: CaseRow = await res.json();
      setCases((prev) => [newCase, ...prev]);
      setSelectedId(newCase.id);
    }
  }

  async function handleTitleChange(id: string, title: string) {
    const updated = await patchCase(id, { title });
    if (updated) syncCase(updated);
  }

  async function handleStatusChange(id: string, status: CaseStatus) {
    const updated = await patchCase(id, { status });
    if (updated) syncCase(updated);
  }

  function handleAnswerChange(key: keyof AnswersJson, text: string) {
    if (!selectedCase) return;

    const newAnswers = { ...selectedCase.answers, [key]: text };
    const optimistic = { ...selectedCase, answers: newAnswers };
    setSelectedCase(optimistic);
    setCases((prev) => prev.map((c) => c.id === selectedCase.id ? optimistic : c));

    if (saveDebounce.current) clearTimeout(saveDebounce.current);
    saveDebounce.current = setTimeout(async () => {
      await patchCase(selectedCase.id, { answers: newAnswers });
      // 初回入力時にステータスを「思考中」へ
      if (selectedCase.status === "未着手") {
        const updated = await patchCase(selectedCase.id, { status: "思考中" });
        if (updated) syncCase({ ...updated, answers: newAnswers });
      }
    }, 800);
  }

  async function handleGenerate() {
    if (!selectedCase) return;
    setIsGenerating(true);
    try {
      const res = await fetch(`/api/cases/${selectedCase.id}/generate`, { method: "POST" });
      if (res.ok) {
        syncCase(await res.json());
      } else {
        const err = await res.json();
        alert(`生成エラー: ${err.error}`);
      }
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleToggleChapter(chapterId: string, isEnabled: boolean) {
    if (!selectedCase) return;
    const updatedChapters: ChapterJson[] = selectedCase.chapters.map((c) =>
      c.id === chapterId ? { ...c, isEnabled } : c
    );
    const optimistic = { ...selectedCase, chapters: updatedChapters };
    setSelectedCase(optimistic);
    await patchCase(selectedCase.id, { chapters: updatedChapters });
  }

  async function handleRunFeedback() {
    if (!selectedCase) return;
    setIsRunningFeedback(true);
    try {
      const res = await fetch(`/api/cases/${selectedCase.id}/feedback`, { method: "POST" });
      if (res.ok) {
        syncCase(await res.json());
      } else {
        const err = await res.json();
        alert(`フィードバックエラー: ${err.error}`);
      }
    } finally {
      setIsRunningFeedback(false);
    }
  }

  const template = getTemplate(selectedCase?.documentType ?? "proposal");
  const hasOutline = selectedCase?.chapters.some((c) => c.content) ?? false;

  return (
    <div
      style={{ fontFamily: "'Segoe UI', 'Hiragino Sans', sans-serif" }}
      className="flex flex-col h-screen bg-zinc-100"
    >
      <header className="bg-zinc-900 text-white h-12 flex items-center justify-between px-5 flex-shrink-0">
        <span className="text-[14px] font-bold tracking-wide">Think to Draft</span>
        <span className="text-[11px] text-zinc-500">考えを構成へ。AIと回すサイクルエディター</span>
      </header>

      <main className="flex flex-1 gap-1.5 p-2 overflow-hidden">
        <div className="w-[200px] flex-shrink-0 bg-white rounded-lg border border-zinc-200 overflow-hidden">
          <CaseList
            cases={cases}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onCreate={handleCreate}
            onTitleChange={handleTitleChange}
            onStatusChange={handleStatusChange}
          />
        </div>

        <div className="flex-[2] bg-white rounded-lg border border-zinc-200 overflow-hidden">
          {selectedCase ? (
            <ThinkingPane
              template={template}
              answers={selectedCase.answers}
              onAnswerChange={handleAnswerChange}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
              disabled={isLoading}
            />
          ) : (
            <EmptyState message="左の案件リストから案件を選択してください" />
          )}
        </div>

        <div className="flex-[2] bg-white rounded-lg border border-zinc-200 overflow-hidden">
          <OutlinePane
            chapters={selectedCase?.chapters ?? []}
            onToggleChapter={handleToggleChapter}
            disabled={isLoading || isGenerating}
          />
        </div>

        <div className="flex-[2] bg-white rounded-lg border border-zinc-200 overflow-hidden">
          <FeedbackPane
            feedbacks={selectedCase?.feedbacks ?? []}
            onRunFeedback={handleRunFeedback}
            isRunning={isRunningFeedback}
            disabled={!selectedCase || isLoading || !hasOutline}
          />
        </div>
      </main>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center h-full">
      <p className="text-[12px] text-zinc-400">{message}</p>
    </div>
  );
}
