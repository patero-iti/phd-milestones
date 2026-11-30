"use client";

import { useState, useTransition } from "react";
import { logWritingSession } from "@/app/actions";
import { PlusCircle, PenTool, Check, X } from "lucide-react";

interface SubItem {
  id: number;
  subsectionNumber: string | null;
  title: string;
  targetWords: number;
  actualWords: number;
}

interface SecItem {
  id: number;
  sectionNumber: string;
  title: string;
  targetWords: number;
  actualWords: number;
  subsections?: SubItem[];
}

interface ChapItem {
  id: number;
  number: number;
  title: string;
  sections: SecItem[];
}

export default function QuickLogModal({
  chapters,
  buttonText = "Quick Log Session",
  buttonClassName = "inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-lg shadow-sm transition text-xs font-semibold",
}: {
  chapters: ChapItem[];
  buttonText?: string;
  buttonClassName?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedChapterId, setSelectedChapterId] = useState<number>(chapters[0]?.id || 1);
  const selectedChapter = chapters.find((c) => c.id === selectedChapterId) || chapters[0];

  // Selected target
  const [targetType, setTargetType] = useState<"section" | "subsection">("section");
  const [targetId, setTargetId] = useState<number>(selectedChapter?.sections[0]?.id || 1);

  // Form inputs
  const [mode, setMode] = useState<"delta" | "total">("delta");
  const [words, setWords] = useState<string>("500");
  const [notes, setNotes] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  const handleOpen = () => {
    setIsOpen(true);
    if (selectedChapter?.sections[0]) {
      setTargetType("section");
      setTargetId(selectedChapter.sections[0].id);
    }
  };

  const handleChapterChange = (chId: number) => {
    setSelectedChapterId(chId);
    const ch = chapters.find((c) => c.id === chId);
    if (ch && ch.sections.length > 0) {
      setTargetType("section");
      setTargetId(ch.sections[0].id);
    }
  };

  const handleTargetChange = (val: string) => {
    const [type, idStr] = val.split(":");
    setTargetType(type as "section" | "subsection");
    setTargetId(parseInt(idStr, 10));
  };

  const handleSave = () => {
    const parsedWords = parseInt(words, 10);
    if (isNaN(parsedWords) || parsedWords <= 0) return;

    startTransition(async () => {
      await logWritingSession({
        targetType,
        targetId,
        mode,
        words: parsedWords,
        notes: notes.trim() || undefined,
      });
      setIsOpen(false);
      setNotes("");
    });
  };

  return (
    <>
      <button type="button" onClick={handleOpen} className={buttonClassName}>
        <PenTool className="w-4 h-4" />
        <span>{buttonText}</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
                  <PenTool className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Log Writing Session</h3>
                  <p className="text-xs text-slate-500">Record words written today or update current section totals</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Fields */}
            <div className="space-y-4 text-xs">
              {/* Chapter Select */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">1. Select Chapter</label>
                <select
                  value={selectedChapterId}
                  onChange={(e) => handleChapterChange(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  {chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      Chapter {ch.number}: {ch.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Section / Subsection Select */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">2. Select Section / Subsection</label>
                <select
                  value={`${targetType}:${targetId}`}
                  onChange={(e) => handleTargetChange(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  {selectedChapter?.sections.map((sec) => (
                    <optgroup key={sec.id} label={`${sec.sectionNumber} ${sec.title}`}>
                      <option value={`section:${sec.id}`}>
                        {sec.sectionNumber} {sec.title} (Currently: {sec.actualWords.toLocaleString()} / {sec.targetWords.toLocaleString()} w)
                      </option>
                      {sec.subsections?.map((sub) => (
                        <option key={sub.id} value={`subsection:${sub.id}`}>
                          &nbsp;&nbsp;↳ {sub.subsectionNumber || "•"} {sub.title} ({sub.actualWords.toLocaleString()} / {sub.targetWords.toLocaleString()} w)
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              {/* Mode: Delta vs Total */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">3. Update Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMode("delta")}
                    className={`py-2 px-3 rounded-lg border text-left font-medium transition ${
                      mode === "delta"
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700 font-bold"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div>+ Add words written today</div>
                    <div className="text-[10px] text-slate-500 font-normal mt-0.5">Increases existing word count</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("total")}
                    className={`py-2 px-3 rounded-lg border text-left font-medium transition ${
                      mode === "total"
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700 font-bold"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div>Set exact total words</div>
                    <div className="text-[10px] text-slate-500 font-normal mt-0.5">Replaces current actual total</div>
                  </button>
                </div>
              </div>

              {/* Word Count Input */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {mode === "delta" ? "Words Written in This Session" : "New Total Word Count"}
                </label>
                <input
                  type="number"
                  min="1"
                  value={words}
                  onChange={(e) => setWords(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                  placeholder="e.g. 500"
                />
              </div>

              {/* Session Notes */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Session Notes / Summary <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Drafted literature on Access Intimacy and Disability Justice"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleSave}
                className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition flex items-center gap-1.5 shadow-sm"
              >
                <Check className="w-4 h-4" />
                <span>{isPending ? "Logging..." : "Save Writing Session"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
