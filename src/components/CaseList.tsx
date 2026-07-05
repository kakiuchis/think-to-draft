"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { CaseRow, CaseStatus, STATUS_LABELS, getProgressDots } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CaseListProps {
  cases: CaseRow[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onTitleChange: (id: string, title: string) => void;
  onStatusChange: (id: string, status: CaseStatus) => void;
  onDelete: (id: string) => void;
  onDateChange: (id: string, dateStr: string) => void;
}

// ISO 文字列を <input type="date"> 用の yyyy-mm-dd に変換する
function toDateInputValue(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function CaseList({ cases, selectedId, onSelect, onCreate, onTitleChange, onStatusChange, onDelete, onDateChange }: CaseListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingDateId, setEditingDateId] = useState<string | null>(null);

  function startEdit(e: React.MouseEvent, item: CaseRow) {
    e.stopPropagation();
    setEditingId(item.id);
    setEditingTitle(item.title);
  }

  function commitEdit(id: string) {
    if (editingTitle.trim()) onTitleChange(id, editingTitle.trim());
    setEditingId(null);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2.5 border-b border-zinc-200 flex-shrink-0 flex items-center">
        <span className="text-[13px] font-bold">案件リスト</span>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <button
          onClick={onCreate}
          className="w-full py-2 px-3 bg-zinc-800 text-white text-[12px] font-semibold rounded-md mb-2.5 hover:bg-zinc-700 transition-colors"
        >
          ＋ 新規案件
        </button>

        <div className="space-y-1.5">
          {cases.map((c) => {
            const dots = getProgressDots(c.status);
            const isActive = c.id === selectedId;
            return (
              <div
                key={c.id}
                onClick={() => onSelect(c.id)}
                className={cn(
                  "group relative p-2.5 rounded-md border cursor-pointer transition-colors",
                  isActive ? "border-zinc-500 bg-zinc-50" : "border-zinc-200 hover:bg-zinc-50"
                )}
              >
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(c.id); }}
                  title="案件を削除"
                  aria-label="案件を削除"
                  className="absolute top-1.5 right-1.5 p-1 rounded text-zinc-300 opacity-0 group-hover:opacity-100 hover:text-red-500 hover:bg-red-50 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                {editingId === c.id ? (
                  <input
                    autoFocus
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    onBlur={() => commitEdit(c.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitEdit(c.id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full text-[12px] font-semibold border-b border-zinc-300 outline-none bg-transparent mb-1.5 pb-0.5 pr-6"
                  />
                ) : (
                  <div
                    className="text-[12px] font-semibold leading-snug mb-1.5 cursor-text pr-6"
                    onDoubleClick={(e) => startEdit(e, c)}
                    title="ダブルクリックで編集"
                  >
                    {c.title}
                  </div>
                )}

                <div className="text-[10px] text-zinc-500 mb-1">
                  <select
                    value={c.status}
                    onChange={(e) => { e.stopPropagation(); onStatusChange(c.id, e.target.value as CaseStatus); }}
                    onClick={(e) => e.stopPropagation()}
                    className="text-[10px] text-zinc-500 border-none bg-transparent cursor-pointer outline-none font-[inherit] p-0"
                  >
                    {STATUS_LABELS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-1 mb-1">
                  {dots.map((filled, i) => (
                    <div key={i} className={cn("w-[18px] h-[3px] rounded-full", filled ? "bg-zinc-600" : "bg-zinc-200")} />
                  ))}
                </div>

                {editingDateId === c.id ? (
                  <input
                    type="date"
                    autoFocus
                    defaultValue={toDateInputValue(c.updatedAt)}
                    onClick={(e) => e.stopPropagation()}
                    onBlur={(e) => {
                      if (e.target.value) onDateChange(c.id, e.target.value);
                      setEditingDateId(null);
                    }}
                    onChange={(e) => {
                      if (e.target.value) onDateChange(c.id, e.target.value);
                      setEditingDateId(null);
                    }}
                    onKeyDown={(e) => { if (e.key === "Escape") setEditingDateId(null); }}
                    className="text-[10px] text-zinc-500 border border-zinc-300 rounded px-1 py-0.5 outline-none bg-white"
                  />
                ) : (
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditingDateId(c.id); }}
                    title="クリックで日付を修正"
                    className="text-[10px] text-zinc-400 hover:text-zinc-600 hover:underline cursor-pointer"
                  >
                    {new Date(c.updatedAt).toLocaleDateString("ja-JP")}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
