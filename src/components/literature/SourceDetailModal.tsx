"use client";

import { useState, useTransition } from "react";
import ModalDialog from "./ModalDialog";
import {
  formatAuthorsShort,
  formatShortCitation,
  IMPORTANCE_LABELS,
  LiteratureConceptItem,
  LiteratureQuoteItem,
  LiteratureSourceItem,
  READ_STATUSES,
  SourceRelationItem,
  ThesisChapterLite,
} from "./types";
import {
  addSourceRelation,
  deleteLiteratureSource,
  deleteSourceRelation,
  updateSourceReadStatus,
} from "@/app/literature/actions";
import {
  BookOpen,
  Edit3,
  ExternalLink,
  GitBranch,
  Plus,
  Quote,
  Star,
  Trash2,
  X,
} from "lucide-react";

interface SourceDetailModalProps {
  source: LiteratureSourceItem | null;
  onClose: () => void;
  onEdit: (source: LiteratureSourceItem) => void;
  onQuickAddQuote: (sourceId: number) => void;
  allSources: LiteratureSourceItem[];
  concepts: LiteratureConceptItem[];
  chapters: ThesisChapterLite[];
  quotes: LiteratureQuoteItem[];
  relations: SourceRelationItem[];
}

export default function SourceDetailModal({
  source,
  onClose,
  onEdit,
  onQuickAddQuote,
  allSources,
  concepts,
  chapters,
  quotes,
  relations,
}: SourceDetailModalProps) {
  const [targetSourceId, setTargetSourceId] = useState<string>("");
  const [relationLabel, setRelationLabel] = useState<string>("Builds On");
  const [isPending, startTransition] = useTransition();

  if (!source) {
    return <ModalDialog open={false} onClose={onClose} title="" children={null} />;
  }

  const linkedConcepts = concepts.filter((c) => source.conceptIds.includes(c.id));
  const sourceQuotes = quotes.filter((q) => q.sourceId === source.id);

  // Build section & subsection labels where this source is used
  const allSections = chapters.flatMap((ch) => ch.sections);
  const usedSections = allSections.filter((s) => source.sectionIds.includes(s.id));
  const usedSubsections = allSections
    .flatMap((s) => s.subsections)
    .filter((sub) => source.subsectionIds.includes(sub.id));

  // Source relationships (both outgoing and incoming)
  const sourceMap = new Map(allSources.map((s) => [s.id, s]));
  const relatedLinks = relations
    .filter((r) => r.fromSourceId === source.id || r.toSourceId === source.id)
    .map((r) => {
      const isOutgoing = r.fromSourceId === source.id;
      const other = sourceMap.get(isOutgoing ? r.toSourceId : r.fromSourceId);
      return {
        id: r.id,
        direction: isOutgoing ? r.relationship : `← ${r.relationship} by`,
        other,
      };
    })
    .filter((item) => item.other);

  const handleAddRelation = () => {
    const toId = parseInt(targetSourceId, 10);
    if (!toId || toId === source.id) return;
    startTransition(async () => {
      await addSourceRelation(source.id, toId, relationLabel);
      setTargetSourceId("");
    });
  };

  const handleDelete = () => {
    if (!window.confirm(`Delete "${source.title}" and its quotes?`)) return;
    startTransition(async () => {
      await deleteLiteratureSource(source.id);
      onClose();
    });
  };

  return (
    <ModalDialog
      open={Boolean(source)}
      onClose={onClose}
      title={`${formatAuthorsShort(source.authors)} (${source.year})`}
      subtitle={source.title}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-6 text-xs">
        {/* Top Action Bar & Read Status Workflow Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {READ_STATUSES.map((st, idx) => {
              const currentIdx = READ_STATUSES.indexOf(source.readStatus as (typeof READ_STATUSES)[number]);
              const isCurrent = st === source.readStatus;
              const isCompleted = idx < currentIdx;
              return (
                <button
                  key={st}
                  type="button"
                  disabled={isPending}
                  onClick={() => startTransition(() => updateSourceReadStatus(source.id, st))}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                    isCurrent
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : isCompleted
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                        : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {idx + 1}. {st}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(source);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-semibold transition"
            >
              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
              Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isPending}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-semibold transition"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Delete
            </button>
          </div>
        </div>

        {/* Bibliographic Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Importance</span>
            <div className="flex items-center gap-1 mt-1 font-bold text-amber-700">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
              {source.importance}/5 — {IMPORTANCE_LABELS[source.importance]}
            </div>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Publication</span>
            <p className="mt-1 font-medium text-slate-800">
              {source.journal || source.publisher || "—"}
            </p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Identifiers</span>
            <div className="mt-1 flex flex-wrap gap-2 font-mono text-[11px] text-slate-600">
              {source.doi && <span>DOI: {source.doi}</span>}
              {source.isbn && <span>ISBN: {source.isbn}</span>}
              {source.url && (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-indigo-600 hover:underline font-sans font-semibold"
                >
                  Open Link <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
              {!source.doi && !source.isbn && !source.url && <span>—</span>}
            </div>
          </div>
        </div>

        {/* Abstract & Notes */}
        {(source.abstract || source.notes) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {source.abstract && (
              <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Abstract / Core Argument
                </h2>
                <p className="text-slate-700 leading-relaxed">{source.abstract}</p>
              </div>
            )}
            {source.notes && (
              <div className="p-3.5 rounded-xl border border-indigo-100 bg-indigo-50/40">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-1.5">
                  Synthesis Notes
                </h2>
                <p className="text-slate-800 leading-relaxed">{source.notes}</p>
              </div>
            )}
          </div>
        )}

        {/* Source Usage View (Used In Thesis Sections) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5">
            <h2 className="font-bold text-slate-800 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              Used In Thesis Sections
            </h2>
            {usedSections.length === 0 && usedSubsections.length === 0 ? (
              <p className="text-slate-400 italic">Not yet mapped to a thesis section.</p>
            ) : (
              <div className="space-y-1.5">
                {usedSections.map((sec) => (
                  <div
                    key={sec.id}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100"
                  >
                    <span className="font-semibold text-slate-800">
                      {sec.sectionNumber} {sec.title}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">Ch {sec.chapterNumber}</span>
                  </div>
                ))}
                {usedSubsections.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {usedSubsections.map((sub) => (
                      <span
                        key={sub.id}
                        className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold"
                      >
                        {sub.subsectionNumber} {sub.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Linked Concepts */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5">
            <h2 className="font-bold text-slate-800">Linked Concepts ({linkedConcepts.length})</h2>
            {linkedConcepts.length === 0 ? (
              <p className="text-slate-400 italic">No concepts tagged yet.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {linkedConcepts.map((c) => (
                  <span
                    key={c.id}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                      c.category === "Emerging"
                        ? "bg-purple-50 text-purple-700 border-purple-200"
                        : "bg-indigo-50 text-indigo-700 border-indigo-200"
                    }`}
                  >
                    {c.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Theoretical Source Relationships */}
        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
          <h2 className="font-bold text-slate-800 flex items-center gap-1.5">
            <GitBranch className="w-4 h-4 text-purple-600" aria-hidden="true" />
            Source Relationships (Theoretical Lineage)
          </h2>
          {relatedLinks.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {relatedLinks.map((rel) => (
                <div
                  key={rel.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 border border-purple-200 text-purple-900"
                >
                  <span className="text-[10px] font-bold uppercase text-purple-600">{rel.direction}</span>
                  <span className="font-semibold">
                    {formatAuthorsShort(rel.other!.authors)} ({rel.other!.year})
                  </span>
                  <button
                    type="button"
                    aria-label="Remove relation"
                    onClick={() => startTransition(() => deleteSourceRelation(rel.id))}
                    className="text-purple-400 hover:text-rose-600 ml-0.5"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 italic">No related sources linked yet (e.g., Fraser → Habermas, Young, Warner).</p>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <select
              value={relationLabel}
              onChange={(e) => setRelationLabel(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-xs font-medium"
            >
              <option value="Builds On">Builds On</option>
              <option value="Critiques">Critiques</option>
              <option value="Extends">Extends</option>
              <option value="Complements">Complements</option>
              <option value="Related To">Related To</option>
            </select>
            <select
              value={targetSourceId}
              onChange={(e) => setTargetSourceId(e.target.value)}
              className="flex-1 min-w-[200px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-xs"
            >
              <option value="">Select related source...</option>
              {allSources
                .filter((s) => s.id !== source.id)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {formatAuthorsShort(s.authors)} ({s.year}) — {s.title.slice(0, 55)}
                  </option>
                ))}
            </select>
            <button
              type="button"
              disabled={!targetSourceId || isPending}
              onClick={handleAddRelation}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Link
            </button>
          </div>
        </div>

        {/* Quotes from this Source */}
        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-800 flex items-center gap-1.5">
              <Quote className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              Captured Quotes ({sourceQuotes.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                onClose();
                onQuickAddQuote(source.id);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold rounded-lg border border-emerald-200"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Quote
            </button>
          </div>
          {sourceQuotes.length === 0 ? (
            <p className="text-slate-400 italic">No quotes saved for this source yet.</p>
          ) : (
            <div className="space-y-2.5">
              {sourceQuotes.map((q) => (
                <blockquote
                  key={q.id}
                  className="p-3 rounded-lg bg-slate-50 border-l-4 border-emerald-500 space-y-1"
                >
                  <p className="text-slate-800 italic">“{q.text}”</p>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-mono font-semibold">
                      {formatShortCitation(q.sourceAuthors, q.sourceYear, q.page)}
                    </span>
                    {q.conceptName && (
                      <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-medium">
                        {q.conceptName}
                      </span>
                    )}
                    {q.sectionLabel && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 font-medium">
                        Used in {q.sectionLabel}
                      </span>
                    )}
                  </div>
                </blockquote>
              ))}
            </div>
          )}
        </div>
      </div>
    </ModalDialog>
  );
}
