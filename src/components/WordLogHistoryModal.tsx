"use client";

import { History, X, Calendar, Clock } from "lucide-react";

interface WordLogItem {
  id: number;
  wordCount: number;
  notes: string | null;
  loggedAt: Date | string;
}

export default function WordLogHistoryModal({
  isOpen,
  onClose,
  title,
  wordLogs,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  wordLogs: WordLogItem[];
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="bg-amber-50 p-2 rounded-lg text-amber-700">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Writing Session History</h3>
              <p className="text-xs text-slate-500 truncate max-w-sm">{title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 pr-1">
          {wordLogs.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No previous writing sessions logged yet for this section.
            </div>
          ) : (
            wordLogs.map((log) => {
              const date = new Date(log.loggedAt);
              return (
                <div key={log.id} className="py-3 text-xs flex justify-between items-start gap-3">
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-800">
                      {log.notes || "Writing session update"}
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                      <Calendar className="w-3 h-3" />
                      <span>{date.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}</span>
                      <span>•</span>
                      <Clock className="w-3 h-3" />
                      <span>{date.toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                  </div>
                  <div className="text-right whitespace-nowrap">
                    <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      {log.wordCount.toLocaleString()} words
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
