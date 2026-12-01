"use client";

import { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { updateSectionWordCount, updateSubsectionWordCount } from "@/app/actions";
import QuickLogModal from "@/components/QuickLogModal";
import WordLogHistoryModal from "@/components/WordLogHistoryModal";
import {
  Sparkles,
  Edit3,
  ChevronDown,
  ChevronRight,
  Check,
  Search,
  History,
  FileDown,
  Copy,
  CheckCircle2,
  Filter,
  Library,
} from "lucide-react";

interface WordLogItem {
  id: number;
  wordCount: number;
  notes: string | null;
  loggedAt: Date | string;
}

interface SubsectionItem {
  id: number;
  subsectionNumber: string | null;
  title: string;
  targetWords: number;
  actualWords: number;
  notes: string | null;
  wordLogs: WordLogItem[];
}

interface SectionItem {
  id: number;
  sectionNumber: string;
  title: string;
  targetWords: number;
  actualWords: number;
  isCentrepiece: boolean;
  notes: string | null;
  subsections: SubsectionItem[];
  wordLogs: WordLogItem[];
  _count?: {
    literatureSources: number;
    quotes: number;
  };
}

interface ChapterItem {
  id: number;
  number: number;
  title: string;
  targetWords: number;
  description: string | null;
  sections: SectionItem[];
}

export default function WordBudgetClient({ chapters }: { chapters: ChapterItem[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "centrepieces" | "in_progress" | "unstarted">("all");
  const [copiedSuccess, setCopiedSuccess] = useState(false);

  const [openChapters, setOpenChapters] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: false,
    4: false,
    5: false,
    6: false,
    7: false,
  });

  const [editingItem, setEditingItem] = useState<{
    type: "section" | "subsection";
    id: number;
    title: string;
    currentWords: number;
    targetWords: number;
  } | null>(null);

  const [historyTarget, setHistoryTarget] = useState<{
    title: string;
    logs: WordLogItem[];
  } | null>(null);

  const [inputValue, setInputValue] = useState("");
  const [isPending, startTransition] = useTransition();

  const toggleChapter = (num: number) => {
    setOpenChapters((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  const handleOpenEdit = (
    type: "section" | "subsection",
    id: number,
    title: string,
    current: number,
    target: number
  ) => {
    setEditingItem({ type, id, title, currentWords: current, targetWords: target });
    setInputValue(current.toString());
  };

  const handleSave = () => {
    if (!editingItem) return;
    const words = parseInt(inputValue, 10);
    if (isNaN(words) || words < 0) return;

    startTransition(async () => {
      if (editingItem.type === "section") {
        await updateSectionWordCount(editingItem.id, words);
      } else {
        await updateSubsectionWordCount(editingItem.id, words);
      }
      setEditingItem(null);
    });
  };

  // Filtered chapters calculation
  const filteredChapters = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return chapters
      .map((ch) => {
        const matchingSections = ch.sections.filter((sec) => {
          // Check Filter Mode
          if (filterType === "centrepieces" && !sec.isCentrepiece) return false;
          if (filterType === "in_progress" && sec.actualWords === 0) return false;
          if (filterType === "unstarted" && sec.actualWords > 0) return false;

          // Check Query
          if (!q) return true;
          const matchSec =
            sec.title.toLowerCase().includes(q) ||
            sec.sectionNumber.toLowerCase().includes(q) ||
            (sec.notes && sec.notes.toLowerCase().includes(q));

          const matchSub = sec.subsections.some(
            (sub) =>
              sub.title.toLowerCase().includes(q) ||
              (sub.subsectionNumber && sub.subsectionNumber.toLowerCase().includes(q))
          );

          return matchSec || matchSub;
        });

        return {
          ...ch,
          sections: matchingSections,
        };
      })
      .filter((ch) => ch.sections.length > 0 || (!searchQuery && filterType === "all"));
  }, [chapters, searchQuery, filterType]);

  const totalBudget = chapters.reduce((a, c) => a + c.targetWords, 0);
  const totalActual = chapters.reduce(
    (a, c) => a + c.sections.reduce((sa, s) => sa + s.actualWords, 0),
    0
  );
  const totalRemaining = totalBudget - totalActual;

  const handleExportMarkdown = () => {
    let md = `# PhD Thesis Word Budget Summary\n\n`;
    md += `*Overall Progress: ${totalActual.toLocaleString()} / ${totalBudget.toLocaleString()} words (${Math.round((totalActual / totalBudget) * 100)}%)*\n\n`;
    md += `| Chapter / Section | Target | Actual | Remaining | % Done |\n`;
    md += `| :--- | :---: | :---: | :---: | :---: |\n`;

    for (const ch of chapters) {
      const chActual = ch.sections.reduce((a, s) => a + s.actualWords, 0);
      const chPct = Math.round((chActual / ch.targetWords) * 100);
      md += `| **Chapter ${ch.number}: ${ch.title}** | **${ch.targetWords.toLocaleString()}** | **${chActual.toLocaleString()}** | **${(ch.targetWords - chActual).toLocaleString()}** | **${chPct}%** |\n`;

      for (const sec of ch.sections) {
        const secPct = sec.targetWords > 0 ? Math.round((sec.actualWords / sec.targetWords) * 100) : 0;
        const cpTag = sec.isCentrepiece ? " ⭐ (Centrepiece)" : "";
        md += `| ↳ ${sec.sectionNumber} ${sec.title}${cpTag} | ${sec.targetWords.toLocaleString()} | ${sec.actualWords.toLocaleString()} | ${(sec.targetWords - sec.actualWords).toLocaleString()} | ${secPct}% |\n`;
      }
    }

    navigator.clipboard.writeText(md);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 3000);
  };

  const handleDownloadCSV = () => {
    let csv = "Chapter,Section Number,Title,Is Centrepiece,Target Words,Actual Words,Remaining Words,Percent Complete\n";
    for (const ch of chapters) {
      for (const sec of ch.sections) {
        const rem = sec.targetWords - sec.actualWords;
        const pct = sec.targetWords > 0 ? Math.round((sec.actualWords / sec.targetWords) * 100) : 0;
        csv += `"${ch.number}: ${ch.title}","${sec.sectionNumber}","${sec.title.replace(/"/g, '""')}",${sec.isCentrepiece},${sec.targetWords},${sec.actualWords},${rem},${pct}%\n`;
      }
    }

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `PhD_Thesis_Word_Budget_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Thesis Word Budget</h1>
          <p className="text-sm text-slate-500 mt-1">
            90,000 Total Word Allocation across 7 Chapters, Sections & Subsections
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-6 bg-slate-50 border border-slate-200/80 px-5 py-3 rounded-xl">
            <div>
              <div className="text-xs text-slate-500 font-medium">Written Words</div>
              <div className="text-xl font-bold text-indigo-600">
                {totalActual.toLocaleString()}{" "}
                <span className="text-xs text-slate-400 font-normal">/ {totalBudget.toLocaleString()}</span>
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <div className="text-xs text-slate-500 font-medium">Remaining</div>
              <div className="text-xl font-bold text-slate-700">
                {totalRemaining > 0 ? totalRemaining.toLocaleString() : "Target Reached!"}
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <div className="text-xs text-slate-500 font-medium">Progress</div>
              <div className="text-xl font-bold text-slate-900">
                {totalBudget > 0 ? Math.round((totalActual / totalBudget) * 100) : 0}%
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <QuickLogModal chapters={chapters} />

            <button
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition"
              title="Copy Markdown summary to clipboard"
            >
              {copiedSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-500" />
                  <span>Copy Markdown</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition"
              title="Download CSV spreadsheet"
            >
              <FileDown className="w-4 h-4 text-slate-500" />
              <span>CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sections (e.g. Sovereignty, Access Intimacy, 2.3)..."
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-slate-400 font-medium mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          <button
            onClick={() => setFilterType("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterType === "all"
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Sections
          </button>
          <button
            onClick={() => setFilterType("centrepieces")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
              filterType === "centrepieces"
                ? "bg-amber-500 text-white shadow-sm"
                : "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>Centrepieces Only (6)</span>
          </button>
          <button
            onClick={() => setFilterType("in_progress")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterType === "in_progress"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
            }`}
          >
            In Progress
          </button>
          <button
            onClick={() => setFilterType("unstarted")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterType === "unstarted"
                ? "bg-slate-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Unstarted
          </button>
        </div>
      </div>

      {/* Chapters Accordion / Tree */}
      <div className="space-y-4">
        {filteredChapters.map((chapter) => {
          const chActual = chapter.sections.reduce((acc, s) => acc + s.actualWords, 0);
          const chPercent = chapter.targetWords > 0 ? Math.round((chActual / chapter.targetWords) * 100) : 0;
          const isOpen = openChapters[chapter.number] || Boolean(searchQuery) || filterType !== "all";

          return (
            <div
              key={chapter.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
            >
              {/* Chapter Header */}
              <div
                onClick={() => toggleChapter(chapter.number)}
                className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50/70 transition select-none"
              >
                <div className="flex items-center gap-3">
                  <button className="text-slate-400 hover:text-slate-600">
                    {isOpen ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                  </button>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base text-slate-900">
                        Chapter {chapter.number}: {chapter.title}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        ({chapter.sections.length} sections)
                      </span>
                    </div>
                    {chapter.description && (
                      <p className="text-xs text-slate-500 mt-0.5">{chapter.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-sm font-bold text-slate-900">
                      {chActual.toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-400"> / {chapter.targetWords.toLocaleString()} w</span>
                  </div>
                  <div className="w-24 hidden sm:block bg-slate-100 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all"
                      style={{ width: `${Math.min(chPercent, 100)}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-600 w-10 text-right">
                    {chPercent}%
                  </span>
                </div>
              </div>

              {/* Sections Breakdown */}
              {isOpen && (
                <div className="border-t border-slate-100 divide-y divide-slate-100 bg-slate-50/30">
                  {chapter.sections.map((section) => {
                    const secPercent =
                      section.targetWords > 0
                        ? Math.round((section.actualWords / section.targetWords) * 100)
                        : 0;

                    const hasSubsections = section.subsections && section.subsections.length > 0;
                    const deltaWords = section.targetWords - section.actualWords;

                    return (
                      <div key={section.id} className="p-4 sm:px-8 space-y-3">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-bold text-slate-600 bg-slate-200/70 px-2 py-0.5 rounded">
                              {section.sectionNumber}
                            </span>
                            <span className="font-semibold text-sm text-slate-900">{section.title}</span>
                            {section.isCentrepiece && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-300">
                                <Sparkles className="w-3 h-3 text-amber-600" />
                                Intellectual Centrepiece
                              </span>
                            )}
                            <Link
                              href={`/literature?section=${section.id}`}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-200 transition"
                              title="Open mapped literature, quotes & gaps for this section"
                            >
                              <Library className="w-3 h-3" />
                              <span>
                                {section._count?.literatureSources ?? 0} src
                                {(section._count?.quotes ?? 0) > 0 ? ` • ${section._count?.quotes} qt` : ""}
                              </span>
                            </Link>
                          </div>

                          <div className="flex items-center gap-4">
                            {/* Delta remaining badge */}
                            <span
                              className={`text-[11px] font-medium px-2 py-0.5 rounded ${
                                deltaWords > 0
                                  ? "bg-slate-100 text-slate-600"
                                  : "bg-emerald-50 text-emerald-700 font-bold"
                              }`}
                            >
                              {deltaWords > 0 ? `${deltaWords.toLocaleString()} to target` : `Target Met!`}
                            </span>

                            <div className="text-right">
                              <span className="text-sm font-semibold text-slate-800">
                                {section.actualWords.toLocaleString()}
                              </span>
                              <span className="text-xs text-slate-400">
                                {" "}
                                / {section.targetWords.toLocaleString()} w
                              </span>
                            </div>

                            {/* History Log Trigger */}
                            <button
                              onClick={() =>
                                setHistoryTarget({
                                  title: `${section.sectionNumber} ${section.title}`,
                                  logs: section.wordLogs || [],
                                })
                              }
                              className="p-1 text-slate-400 hover:text-amber-600 hover:bg-white rounded transition"
                              title="View session history"
                            >
                              <History className="w-4 h-4" />
                            </button>

                            {/* Edit Button */}
                            {!hasSubsections && (
                              <button
                                onClick={() =>
                                  handleOpenEdit(
                                    "section",
                                    section.id,
                                    `${section.sectionNumber} ${section.title}`,
                                    section.actualWords,
                                    section.targetWords
                                  )
                                }
                                className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-white rounded transition"
                                title="Edit actual words"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {section.notes && (
                          <p className="text-xs text-amber-800/90 italic bg-amber-50/60 p-2 rounded border border-amber-100">
                            {section.notes}
                          </p>
                        )}

                        {/* Subsections List */}
                        {hasSubsections && (
                          <div className="ml-4 pl-4 border-l-2 border-slate-200 space-y-2 mt-2">
                            {section.subsections.map((sub) => {
                              const subDelta = sub.targetWords - sub.actualWords;

                              return (
                                <div
                                  key={sub.id}
                                  className="flex items-center justify-between py-1 text-xs text-slate-600"
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-slate-400">{sub.subsectionNumber}</span>
                                    <span>{sub.title}</span>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <span className="text-[10px] text-slate-400">
                                      {subDelta > 0 ? `${subDelta} to target` : "Done"}
                                    </span>
                                    <span className="font-medium text-slate-700">
                                      {sub.actualWords.toLocaleString()} / {sub.targetWords.toLocaleString()} w
                                    </span>

                                    {/* History Button for Subsection */}
                                    <button
                                      onClick={() =>
                                        setHistoryTarget({
                                          title: `${sub.subsectionNumber || ""} ${sub.title}`,
                                          logs: sub.wordLogs || [],
                                        })
                                      }
                                      className="p-0.5 text-slate-400 hover:text-amber-600 rounded transition"
                                      title="View writing history"
                                    >
                                      <History className="w-3.5 h-3.5" />
                                    </button>

                                    {/* Edit Button */}
                                    <button
                                      onClick={() =>
                                        handleOpenEdit(
                                          "subsection",
                                          sub.id,
                                          `${sub.subsectionNumber || ""} ${sub.title}`,
                                          sub.actualWords,
                                          sub.targetWords
                                        )
                                      }
                                      className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-white rounded transition"
                                      title="Update word count"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Edit Word Count Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Update Actual Word Count</h3>
            <p className="text-xs text-slate-500">{editingItem.title}</p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Words Written (Target: {editingItem.targetWords.toLocaleString()})
              </label>
              <input
                type="number"
                min="0"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-base"
                autoFocus
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleSave}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                {isPending ? "Saving..." : "Save Word Count"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyTarget && (
        <WordLogHistoryModal
          isOpen={true}
          onClose={() => setHistoryTarget(null)}
          title={historyTarget.title}
          wordLogs={historyTarget.logs}
        />
      )}
    </div>
  );
}
