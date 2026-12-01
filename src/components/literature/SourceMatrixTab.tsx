"use client";

import { useMemo, useState, useTransition } from "react";
import {
  formatAuthorsShort,
  IMPORTANCE_LABELS,
  LiteratureMatrixPayload,
  LiteratureSourceItem,
  READ_STATUSES,
} from "./types";
import {
  toggleSourcePriority,
  updateSourceImportance,
  updateSourceReadStatus,
} from "@/app/literature/actions";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Copy,
  Download,
  FileText,
  Filter,
  Flag,
  Plus,
  Search,
  Star,
  X,
} from "lucide-react";

type SortColumn = "title" | "authors" | "year" | "importance" | "readStatus";
type SortDirection = "ascending" | "descending";

interface SourceMatrixTabProps {
  data: LiteratureMatrixPayload;
  initialConceptId: number | null;
  initialChapterFilter: number | "unused" | "all";
  onClearExternalFilters: () => void;
  onOpenAddSource: () => void;
  onSelectSource: (source: LiteratureSourceItem) => void;
}

const STATUS_BADGE: Record<string, string> = {
  "To Read": "bg-slate-100 text-slate-700 border-slate-200",
  Reading: "bg-amber-50 text-amber-800 border-amber-200",
  Read: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cited: "bg-blue-50 text-blue-700 border-blue-200",
  Integrated: "bg-purple-50 text-purple-800 border-purple-200",
};

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

export default function SourceMatrixTab({
  data,
  initialConceptId,
  initialChapterFilter,
  onClearExternalFilters,
  onOpenAddSource,
  onSelectSource,
}: SourceMatrixTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [conceptFilter, setConceptFilter] = useState<number | "all">(initialConceptId ?? "all");
  const [chapterFilter, setChapterFilter] = useState<number | "unused" | "all">(
    initialChapterFilter ?? "all"
  );
  const [importanceFilter, setImportanceFilter] = useState<number | "all">("all");
  const [sortCol, setSortCol] = useState<SortColumn>("importance");
  const [sortDir, setSortDir] = useState<SortDirection>("descending");
  const [statusAnnouncement, setStatusAnnouncement] = useState("");
  const [copiedReport, setCopiedReport] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Sync external drill-down clicks from Dashboard
  const activeConceptFilter = initialConceptId ?? conceptFilter;
  const activeChapterFilter = initialChapterFilter !== "all" ? initialChapterFilter : chapterFilter;

  const conceptMap = useMemo(
    () => new Map(data.concepts.map((c) => [c.id, c])),
    [data.concepts]
  );

  const sectionMap = useMemo(() => {
    const map = new Map<number, { sectionNumber: string; title: string; chapterNumber: number }>();
    for (const ch of data.chapters) {
      for (const sec of ch.sections) {
        map.set(sec.id, { sectionNumber: sec.sectionNumber, title: sec.title, chapterNumber: ch.number });
      }
    }
    return map;
  }, [data.chapters]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = data.sources.filter((src) => {
      if (statusFilter !== "all" && src.readStatus !== statusFilter) return false;
      if (activeConceptFilter !== "all" && !src.conceptIds.includes(activeConceptFilter)) return false;
      if (importanceFilter !== "all" && src.importance < importanceFilter) return false;

      if (activeChapterFilter === "unused") {
        if (src.sectionIds.length > 0 || src.subsectionIds.length > 0) return false;
      } else if (activeChapterFilter !== "all") {
        const matchesCh = src.sectionIds.some(
          (sid) => sectionMap.get(sid)?.chapterNumber === activeChapterFilter
        );
        if (!matchesCh) return false;
      }

      if (!q) return true;
      const inTitle = src.title.toLowerCase().includes(q);
      const inAuthor = src.authors.some((a) => a.toLowerCase().includes(q));
      const inNotes = (src.notes || "").toLowerCase().includes(q);
      const inJournal = (src.journal || src.publisher || "").toLowerCase().includes(q);
      const inYear = String(src.year).includes(q);
      return inTitle || inAuthor || inNotes || inJournal || inYear;
    });

    const factor = sortDir === "ascending" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      switch (sortCol) {
        case "title":
          return factor * collator.compare(a.title, b.title);
        case "authors":
          return factor * collator.compare(formatAuthorsShort(a.authors), formatAuthorsShort(b.authors));
        case "year":
          return factor * (a.year - b.year);
        case "importance":
          return factor * (a.importance - b.importance);
        case "readStatus": {
          const idxA = READ_STATUSES.indexOf(a.readStatus as (typeof READ_STATUSES)[number]);
          const idxB = READ_STATUSES.indexOf(b.readStatus as (typeof READ_STATUSES)[number]);
          return factor * (idxA - idxB);
        }
        default:
          return 0;
      }
    });
  }, [
    data.sources,
    search,
    statusFilter,
    activeConceptFilter,
    activeChapterFilter,
    importanceFilter,
    sortCol,
    sortDir,
    sectionMap,
  ]);

  const handleSort = (col: SortColumn, label: string) => {
    const nextDir: SortDirection =
      sortCol === col && sortDir === "ascending" ? "descending" : "ascending";
    setSortCol(col);
    setSortDir(nextDir);
    setStatusAnnouncement(`Sorted by ${label}, ${nextDir}, ${filteredAndSorted.length} rows`);
  };

  const handleExportCSV = () => {
    const headers = [
      "Authors",
      "Year",
      "Title",
      "Journal/Publisher",
      "Read Status",
      "Importance",
      "Concepts",
      "Thesis Sections",
      "DOI",
      "Notes",
    ];
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const rows = filteredAndSorted.map((s) => [
      esc(s.authors.join("; ")),
      String(s.year),
      esc(s.title),
      esc(s.journal || s.publisher || ""),
      esc(s.readStatus),
      `${s.importance} (${IMPORTANCE_LABELS[s.importance]})`,
      esc(s.conceptIds.map((id) => conceptMap.get(id)?.name || "").filter(Boolean).join("; ")),
      esc(s.sectionIds.map((id) => sectionMap.get(id)?.sectionNumber || "").filter(Boolean).join("; ")),
      esc(s.doi || ""),
      esc(s.notes || ""),
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `phd-literature-matrix-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySupervisorReport = async () => {
    const total = data.sources.length;
    const read = data.sources.filter((s) => ["Read", "Cited", "Integrated"].includes(s.readStatus)).length;
    const cited = data.sources.filter((s) => ["Cited", "Integrated"].includes(s.readStatus)).length;
    const integrated = data.sources.filter((s) => s.readStatus === "Integrated").length;

    const topGaps = data.gaps
      .filter((g) => g.status !== "Addressed")
      .map((g) => `- **${g.topic}** (${g.priority} Priority): ${g.currentCoverage}/${g.desiredCoverage} sources`)
      .join("\n");

    const topContribs = data.contributions
      .map((c) => `- **${c.title}** (${c.category} — *${c.status}*): ${c.sourceIds.length} supporting sources`)
      .join("\n");

    const md = [
      `# Supervisor Literature Progress Report`,
      `Date: ${new Date().toLocaleDateString("en-AU", { year: "numeric", month: "long", day: "numeric" })}`,
      ``,
      `## Summary Metrics`,
      `- Total Sources: ${total}`,
      `- Read: ${read} | Cited: ${cited} | Integrated: ${integrated}`,
      `- Saved Quotes: ${data.quotes.length}`,
      ``,
      `## Priority Research Gaps`,
      topGaps || "- No open research gaps recorded.",
      ``,
      `## Emerging Doctoral Contributions`,
      topContribs || "- No contributions recorded.",
      ``,
      `## Filtered Source List (${filteredAndSorted.length} sources)`,
      ...filteredAndSorted.map(
        (s) => `- ${formatAuthorsShort(s.authors)} (${s.year}). *${s.title}*. [${s.readStatus}, Importance ${s.importance}/5]`
      ),
    ].join("\n");

    await navigator.clipboard.writeText(md);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2500);
  };

  const hasFilters =
    search !== "" ||
    statusFilter !== "all" ||
    activeConceptFilter !== "all" ||
    activeChapterFilter !== "all" ||
    importanceFilter !== "all";

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setConceptFilter("all");
    setChapterFilter("all");
    setImportanceFilter("all");
    onClearExternalFilters();
  };

  const renderSortIcon = (col: SortColumn) => {
    if (sortCol !== col) return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />;
    return sortDir === "ascending" ? (
      <ArrowUp className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
    );
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, author, year, journal, or synthesis notes..."
              aria-label="Search literature sources"
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopySupervisorReport}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
            >
              {copiedReport ? (
                <>
                  <Copy className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span className="text-emerald-700">Report Copied!</span>
                </>
              ) : (
                <>
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Supervisor Report</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddSource}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm transition"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Source</span>
            </button>
          </div>
        </div>

        {/* Filter Row */}
        <div className="flex flex-wrap items-center gap-2 text-xs pt-2 border-t border-slate-100">
          <span className="inline-flex items-center gap-1 text-slate-400 font-semibold mr-1">
            <Filter className="w-3.5 h-3.5" aria-hidden="true" /> Filters:
          </span>

          <select
            aria-label="Filter by read status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 font-medium text-slate-700"
          >
            <option value="all">All Statuses</option>
            {READ_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by concept"
            value={activeConceptFilter}
            onChange={(e) => {
              onClearExternalFilters();
              setConceptFilter(e.target.value === "all" ? "all" : Number(e.target.value));
            }}
            className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 font-medium text-slate-700 max-w-[200px]"
          >
            <option value="all">All Concepts</option>
            {data.concepts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.sourceIds.length})
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by chapter"
            value={activeChapterFilter}
            onChange={(e) => {
              onClearExternalFilters();
              const val = e.target.value;
              setChapterFilter(val === "all" || val === "unused" ? val : Number(val));
            }}
            className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 font-medium text-slate-700"
          >
            <option value="all">All Chapters</option>
            {data.chapters.map((ch) => (
              <option key={ch.number} value={ch.number}>
                Ch {ch.number}: {ch.title}
              </option>
            ))}
            <option value="unused">Unused / Unmapped Sources</option>
          </select>

          <select
            aria-label="Filter by minimum importance"
            value={importanceFilter}
            onChange={(e) => setImportanceFilter(e.target.value === "all" ? "all" : Number(e.target.value))}
            className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 font-medium text-slate-700"
          >
            <option value="all">Any Importance</option>
            <option value={5}>5 — Foundational Only</option>
            <option value={4}>4+ — Key &amp; Foundational</option>
            <option value={3}>3+ — Important &amp; Above</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg font-semibold"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Clear
            </button>
          )}

          <span className="ml-auto text-slate-400 font-medium">
            Showing <strong className="text-slate-700">{filteredAndSorted.length}</strong> of {data.sources.length}
          </span>
        </div>
      </div>

      {/* Visually hidden live region for screen reader sort announcements (modern-web-guidance: sortable-table) */}
      <div role="status" className="sr-only-live">
        {statusAnnouncement}
      </div>

      {/* Responsive & Sortable Literature Matrix Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="lit-matrix-caption"
          className="lit-table-wrapper"
        >
          <table className="lit-table text-left text-xs text-slate-700">
            <caption id="lit-matrix-caption" className="sr-only">
              PhD Literature Matrix source database with concepts, thesis section mapping, importance ratings, and read workflow status
            </caption>
            <thead className="bg-slate-50 text-slate-700 text-[11px] uppercase font-bold border-b border-slate-200">
              <tr>
                <th
                  scope="col"
                  aria-sort={sortCol === "authors" ? sortDir : undefined}
                  className="border-b border-slate-200 min-w-[140px]"
                >
                  <button
                    type="button"
                    aria-description="Sortable"
                    onClick={() => handleSort("authors", "Author")}
                    className="w-full flex items-center justify-between gap-1 px-4 py-3 text-left font-bold hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
                  >
                    <span>Author</span>
                    {renderSortIcon("authors")}
                  </button>
                </th>
                <th
                  scope="col"
                  aria-sort={sortCol === "year" ? sortDir : undefined}
                  className="border-b border-slate-200 w-20"
                >
                  <button
                    type="button"
                    aria-description="Sortable"
                    onClick={() => handleSort("year", "Year")}
                    className="w-full flex items-center justify-between gap-1 px-3 py-3 text-left font-bold hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
                  >
                    <span>Year</span>
                    {renderSortIcon("year")}
                  </button>
                </th>
                <th
                  scope="col"
                  aria-sort={sortCol === "title" ? sortDir : undefined}
                  className="border-b border-slate-200 min-w-[240px]"
                >
                  <button
                    type="button"
                    aria-description="Sortable"
                    onClick={() => handleSort("title", "Title")}
                    className="w-full flex items-center justify-between gap-1 px-4 py-3 text-left font-bold hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
                  >
                    <span>Source Title</span>
                    {renderSortIcon("title")}
                  </button>
                </th>
                <th scope="col" className="border-b border-slate-200 px-4 py-3 min-w-[180px]">
                  Concepts
                </th>
                <th scope="col" className="border-b border-slate-200 px-4 py-3 min-w-[130px]">
                  Thesis Sections
                </th>
                <th
                  scope="col"
                  aria-sort={sortCol === "importance" ? sortDir : undefined}
                  className="border-b border-slate-200 w-32"
                >
                  <button
                    type="button"
                    aria-description="Sortable"
                    onClick={() => handleSort("importance", "Importance")}
                    className="w-full flex items-center justify-between gap-1 px-3 py-3 text-left font-bold hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
                  >
                    <span>Importance</span>
                    {renderSortIcon("importance")}
                  </button>
                </th>
                <th
                  scope="col"
                  aria-sort={sortCol === "readStatus" ? sortDir : undefined}
                  className="border-b border-slate-200 w-36"
                >
                  <button
                    type="button"
                    aria-description="Sortable"
                    onClick={() => handleSort("readStatus", "Read Status")}
                    className="w-full flex items-center justify-between gap-1 px-3 py-3 text-left font-bold hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
                  >
                    <span>Status</span>
                    {renderSortIcon("readStatus")}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAndSorted.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No literature sources match your current filters.
                  </td>
                </tr>
              ) : (
                filteredAndSorted.map((src) => (
                  <tr key={src.id} className="hover:bg-slate-50/90 transition align-top">
                    <th scope="row" className="px-4 py-3.5 font-bold text-slate-900 border-b border-slate-100">
                      <div className="flex items-start gap-1.5">
                        <button
                          type="button"
                          title={src.isPriority ? "Priority reading (click to remove)" : "Mark as priority reading"}
                          aria-label={src.isPriority ? "Remove from priority reading" : "Mark as priority reading"}
                          onClick={() => startTransition(() => toggleSourcePriority(src.id, !src.isPriority))}
                          className="mt-0.5 shrink-0"
                        >
                          <Flag
                            className={`w-3.5 h-3.5 ${
                              src.isPriority ? "fill-rose-500 text-rose-500" : "text-slate-300 hover:text-rose-400"
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectSource(src)}
                          className="text-left hover:text-indigo-600 transition"
                        >
                          {formatAuthorsShort(src.authors)}
                        </button>
                      </div>
                    </th>

                    <td data-label="Year" className="px-3 py-3.5 font-mono font-semibold text-slate-600 border-b border-slate-100">
                      {src.year}
                    </td>

                    <td data-label="Title" className="px-4 py-3.5 border-b border-slate-100">
                      <button
                        type="button"
                        onClick={() => onSelectSource(src)}
                        className="text-left font-semibold text-slate-900 hover:text-indigo-600 transition leading-snug"
                      >
                        {src.title}
                      </button>
                      <div className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                        {(src.journal || src.publisher) && <span>{src.journal || src.publisher}</span>}
                        {src.quoteCount > 0 && (
                          <span className="text-emerald-700 font-semibold">
                            • {src.quoteCount} {src.quoteCount === 1 ? "quote" : "quotes"}
                          </span>
                        )}
                      </div>
                    </td>

                    <td data-label="Concepts" className="px-4 py-3.5 border-b border-slate-100">
                      <div className="flex flex-wrap gap-1">
                        {src.conceptIds.length === 0 ? (
                          <span className="text-slate-300 italic">Untagged</span>
                        ) : (
                          src.conceptIds.slice(0, 4).map((cid) => {
                            const c = conceptMap.get(cid);
                            if (!c) return null;
                            return (
                              <span
                                key={cid}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                  c.category === "Emerging"
                                    ? "bg-purple-50 text-purple-700 border-purple-200"
                                    : "bg-indigo-50 text-indigo-700 border-indigo-200"
                                }`}
                              >
                                {c.name}
                              </span>
                            );
                          })
                        )}
                        {src.conceptIds.length > 4 && (
                          <span className="text-[10px] text-slate-400 font-semibold px-1">
                            +{src.conceptIds.length - 4}
                          </span>
                        )}
                      </div>
                    </td>

                    <td data-label="Sections" className="px-4 py-3.5 border-b border-slate-100">
                      <div className="flex flex-wrap gap-1">
                        {src.sectionIds.length === 0 ? (
                          <span className="text-amber-600 text-[10px] font-semibold">Unmapped</span>
                        ) : (
                          src.sectionIds.map((sid) => {
                            const sec = sectionMap.get(sid);
                            if (!sec) return null;
                            return (
                              <span
                                key={sid}
                                title={`${sec.sectionNumber} ${sec.title}`}
                                className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-bold"
                              >
                                {sec.sectionNumber}
                              </span>
                            );
                          })
                        )}
                      </div>
                    </td>

                    <td data-label="Importance" className="px-3 py-3.5 border-b border-slate-100">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500 shrink-0" aria-hidden="true" />
                        <select
                          aria-label={`Importance rating for ${src.title}`}
                          value={src.importance}
                          disabled={isPending}
                          onChange={(e) =>
                            startTransition(() => updateSourceImportance(src.id, Number(e.target.value)))
                          }
                          className="text-[11px] font-bold text-slate-700 bg-transparent border border-transparent hover:border-slate-200 rounded px-1 py-0.5 cursor-pointer"
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                              {n} — {IMPORTANCE_LABELS[n]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td data-label="Status" className="px-3 py-3.5 border-b border-slate-100">
                      <select
                        aria-label={`Read status for ${src.title}`}
                        value={src.readStatus}
                        disabled={isPending}
                        onChange={(e) =>
                          startTransition(() => updateSourceReadStatus(src.id, e.target.value))
                        }
                        className={`text-[11px] font-bold px-2 py-1 rounded-full border cursor-pointer ${
                          STATUS_BADGE[src.readStatus] || STATUS_BADGE["To Read"]
                        }`}
                      >
                        {READ_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
