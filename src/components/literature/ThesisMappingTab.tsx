"use client";

import { useMemo, useState, useTransition } from "react";
import {
  formatAuthorsShort,
  formatShortCitation,
  LiteratureMatrixPayload,
  LiteratureSourceItem,
} from "./types";
import { linkSourceToSection } from "@/app/literature/actions";
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  Lightbulb,
  Link2,
  Plus,
  Quote,
  Sparkles,
  Unlink,
} from "lucide-react";

interface ThesisMappingTabProps {
  data: LiteratureMatrixPayload;
  initialSectionId?: number | null;
  onSelectSource: (source: LiteratureSourceItem) => void;
  onOpenAddQuoteForSection: (sectionId: number) => void;
}

export default function ThesisMappingTab({
  data,
  initialSectionId,
  onSelectSource,
  onOpenAddQuoteForSection,
}: ThesisMappingTabProps) {
  const defaultSection = useMemo(() => {
    if (initialSectionId) {
      for (const ch of data.chapters) {
        const found = ch.sections.find((s) => s.id === initialSectionId);
        if (found) return found;
      }
    }
    // Default to Section 2.3 (Intellectual Centrepiece) or first section
    const ch2 = data.chapters.find((c) => c.number === 2);
    return ch2?.sections.find((s) => s.sectionNumber === "2.3") || data.chapters[0]?.sections[0];
  }, [data.chapters, initialSectionId]);

  const [selectedChapterNum, setSelectedChapterNum] = useState<number>(
    defaultSection?.chapterNumber ?? 2
  );
  const [selectedSectionId, setSelectedSectionId] = useState<number>(defaultSection?.id ?? 0);
  const [linkSourceId, setLinkSourceId] = useState<string>("");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const currentChapter =
    data.chapters.find((c) => c.number === selectedChapterNum) || data.chapters[0];
  const currentSection =
    currentChapter?.sections.find((s) => s.id === selectedSectionId) ||
    currentChapter?.sections[0];

  const conceptMap = useMemo(
    () => new Map(data.concepts.map((c) => [c.id, c])),
    [data.concepts]
  );

  // Mapped sources, quotes, related concepts, gaps, and smart recommendations for the selected section
  const sectionIntel = useMemo(() => {
    if (!currentSection) {
      return {
        mappedSources: [],
        sectionQuotes: [],
        relatedConcepts: [],
        sectionGaps: [],
        recommendedSources: [],
      };
    }

    const subIds = new Set(currentSection.subsections.map((s) => s.id));
    const mappedSources = data.sources.filter(
      (src) =>
        src.sectionIds.includes(currentSection.id) ||
        src.subsectionIds.some((id) => subIds.has(id))
    );
    const mappedIds = new Set(mappedSources.map((s) => s.id));

    const sectionQuotes = data.quotes.filter(
      (q) => q.sectionId === currentSection.id || (q.subsectionId && subIds.has(q.subsectionId))
    );

    // Derive related concepts from mapped sources + title keyword matching
    const conceptIdCounts = new Map<number, number>();
    for (const s of mappedSources) {
      for (const cid of s.conceptIds) {
        conceptIdCounts.set(cid, (conceptIdCounts.get(cid) || 0) + 1);
      }
    }
    const sectionText = `${currentSection.title} ${currentSection.subsections.map((s) => s.title).join(" ")}`.toLowerCase();
    for (const c of data.concepts) {
      if (sectionText.includes(c.name.toLowerCase())) {
        conceptIdCounts.set(c.id, (conceptIdCounts.get(c.id) || 0) + 2);
      }
    }

    const relatedConcepts = [...conceptIdCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => conceptMap.get(id)!)
      .filter(Boolean);

    const relatedConceptIds = new Set(relatedConcepts.map((c) => c.id));

    // Citation recommendations: unmapped sources that share concepts with this section
    const recommendedSources = data.sources
      .filter((s) => !mappedIds.has(s.id))
      .map((s) => ({
        source: s,
        overlap: s.conceptIds.filter((cid) => relatedConceptIds.has(cid)).length,
      }))
      .filter((x) => x.overlap > 0)
      .sort((a, b) => b.overlap - a.overlap || b.source.importance - a.source.importance)
      .slice(0, 4);

    const sectionGaps = data.gaps.filter(
      (g) =>
        g.sectionId === currentSection.id ||
        (g.conceptId && relatedConceptIds.has(g.conceptId))
    );

    return {
      mappedSources,
      sectionQuotes,
      relatedConcepts,
      sectionGaps,
      recommendedSources,
    };
  }, [currentSection, data.sources, data.quotes, data.concepts, data.gaps, conceptMap]);

  const handleCopyQuote = async (quoteId: number, text: string, citation: string) => {
    await navigator.clipboard.writeText(`"${text}" ${citation}`);
    setCopiedId(quoteId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Sidebar: Chapter & Section Tree */}
      <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-900">Thesis Writing Integration</h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Select a section to see mapped sources, quotes, concepts &amp; gaps.
          </p>
          <div className="flex flex-wrap gap-1 mt-3">
            {data.chapters.map((ch) => (
              <button
                key={ch.number}
                type="button"
                onClick={() => {
                  setSelectedChapterNum(ch.number);
                  if (ch.sections[0]) setSelectedSectionId(ch.sections[0].id);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition ${
                  currentChapter?.number === ch.number
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                Ch {ch.number}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
          {currentChapter?.sections.map((sec) => {
            const count = data.sources.filter((s) => s.sectionIds.includes(sec.id)).length;
            const quoteCount = data.quotes.filter((q) => q.sectionId === sec.id).length;
            const active = currentSection?.id === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setSelectedSectionId(sec.id)}
                className={`w-full text-left px-4 py-3 transition flex items-start justify-between gap-2 ${
                  active ? "bg-indigo-50/80 border-l-4 border-indigo-600" : "hover:bg-slate-50"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-indigo-700">
                      {sec.sectionNumber}
                    </span>
                    {sec.isCentrepiece && (
                      <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-label="Intellectual Centrepiece" />
                    )}
                  </div>
                  <p className="text-xs font-semibold text-slate-900 mt-0.5 leading-snug">
                    {sec.title}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {sec.actualWords.toLocaleString()} / {sec.targetWords.toLocaleString()} words
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      count > 0 ? "bg-indigo-100 text-indigo-800" : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {count} src
                  </span>
                  {quoteCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {quoteCount} qt
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Pane: Section Writing Workspace */}
      {currentSection && (
        <div className="lg:col-span-8 space-y-5">
          {/* Header Banner */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                    Section {currentSection.sectionNumber}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    Chapter {currentSection.chapterNumber}: {currentSection.chapterTitle}
                  </span>
                  {currentSection.isCentrepiece && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      Intellectual Centrepiece
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 mt-2">
                  {currentSection.title}
                </h2>
              </div>

              <div className="flex items-center gap-4 text-center">
                <div className="px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-100">
                  <p className="text-lg font-extrabold text-indigo-700">
                    {sectionIntel.mappedSources.length}
                  </p>
                  <p className="text-[10px] font-bold text-indigo-600 uppercase">Sources</p>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-100">
                  <p className="text-lg font-extrabold text-emerald-700">
                    {sectionIntel.sectionQuotes.length}
                  </p>
                  <p className="text-[10px] font-bold text-emerald-600 uppercase">Quotes</p>
                </div>
              </div>
            </div>

            {/* Related Concepts Pills */}
            {sectionIntel.relatedConcepts.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 mr-1">Related Concepts:</span>
                {sectionIntel.relatedConcepts.map((c) => (
                  <span
                    key={c.id}
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200"
                  >
                    {c.name}
                  </span>
                ))}
              </div>
            )}

            {/* Quick Link Existing Source */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <select
                aria-label="Select source to link to section"
                value={linkSourceId}
                onChange={(e) => setLinkSourceId(e.target.value)}
                className="flex-1 min-w-[220px] px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
              >
                <option value="">Link a literature source to Section {currentSection.sectionNumber}...</option>
                {data.sources
                  .filter((s) => !s.sectionIds.includes(currentSection.id))
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {formatAuthorsShort(s.authors)} ({s.year}) — {s.title.slice(0, 60)}
                    </option>
                  ))}
              </select>
              <button
                type="button"
                disabled={!linkSourceId || isPending}
                onClick={() => {
                  const id = Number(linkSourceId);
                  if (!id) return;
                  startTransition(async () => {
                    await linkSourceToSection(id, currentSection.id, true);
                    setLinkSourceId("");
                  });
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg disabled:opacity-50"
              >
                <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                Link Source
              </button>
            </div>
          </div>

          {/* Mapped Literature Sources */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              Supporting Literature ({sectionIntel.mappedSources.length})
            </h3>
            {sectionIntel.mappedSources.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-3">
                No literature sources mapped to this section yet. Link existing sources above or check the citation recommendations below.
              </p>
            ) : (
              <div className="space-y-2">
                {sectionIntel.mappedSources.map((src) => (
                  <div
                    key={src.id}
                    className="p-3 rounded-lg border border-slate-100 bg-slate-50/70 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelectSource(src)}
                        className="text-left text-xs font-bold text-slate-900 hover:text-indigo-600 transition"
                      >
                        {formatAuthorsShort(src.authors)} ({src.year}) — {src.title}
                      </button>
                      {src.notes && <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{src.notes}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-slate-200 text-slate-700">
                        {src.readStatus}
                      </span>
                      <button
                        type="button"
                        title="Unlink from section"
                        aria-label={`Unlink ${src.title} from section`}
                        disabled={isPending}
                        onClick={() =>
                          startTransition(() => linkSourceToSection(src.id, currentSection.id, false))
                        }
                        className="p-1 text-slate-400 hover:text-rose-600 rounded"
                      >
                        <Unlink className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quotes Ready for Writing */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Quote className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                Ready-to-Cite Quotes ({sectionIntel.sectionQuotes.length})
              </h3>
              <button
                type="button"
                onClick={() => onOpenAddQuoteForSection(currentSection.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Quote
              </button>
            </div>

            {sectionIntel.sectionQuotes.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">
                No quotes linked to Section {currentSection.sectionNumber} yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {sectionIntel.sectionQuotes.map((q) => {
                  const citation = formatShortCitation(q.sourceAuthors, q.sourceYear, q.page);
                  return (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-xl bg-emerald-50/40 border border-emerald-100 space-y-1.5"
                    >
                      <p className="text-xs text-slate-800 italic leading-relaxed">“{q.text}”</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono font-bold text-emerald-800">{citation}</span>
                        <button
                          type="button"
                          onClick={() => handleCopyQuote(q.id, q.text, citation)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-semibold"
                        >
                          {copiedId === q.id ? (
                            <>
                              <Check className="w-3 h-3" aria-hidden="true" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" /> Copy Quote + Citation
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Citation Recommendations & Research Gaps for this Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-indigo-100 shadow-sm p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4" aria-hidden="true" />
                Recommended Sources to Link
              </h3>
              {sectionIntel.recommendedSources.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  No additional concept-matched suggestions right now.
                </p>
              ) : (
                <div className="space-y-2">
                  {sectionIntel.recommendedSources.map(({ source, overlap }) => (
                    <div
                      key={source.id}
                      className="p-2.5 rounded-lg bg-indigo-50/40 border border-indigo-100 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {formatAuthorsShort(source.authors)} ({source.year})
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{source.title}</p>
                        <p className="text-[10px] text-indigo-600 font-semibold mt-0.5">
                          Shares {overlap} {overlap === 1 ? "concept" : "concepts"}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(() => linkSourceToSection(source.id, currentSection.id, true))
                        }
                        className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-md shrink-0"
                      >
                        Link
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-amber-200/80 shadow-sm p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                Related Research Gaps
              </h3>
              {sectionIntel.sectionGaps.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No flagged gaps linked to this section.</p>
              ) : (
                <div className="space-y-2">
                  {sectionIntel.sectionGaps.map((g) => (
                    <div key={g.id} className="p-2.5 rounded-lg bg-amber-50/50 border border-amber-100">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">{g.topic}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          {g.priority}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Coverage: {g.currentCoverage} / {g.desiredCoverage} sources
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
