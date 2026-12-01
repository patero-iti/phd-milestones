"use client";

import { useMemo, useState, useTransition } from "react";
import ModalDialog from "./ModalDialog";
import {
  formatAuthorsShort,
  formatShortCitation,
  LiteratureMatrixPayload,
  LiteratureQuoteItem,
} from "./types";
import { deleteQuote, saveQuote } from "@/app/literature/actions";
import { Check, Copy, Edit3, Plus, Quote, Search, Trash2 } from "lucide-react";

interface QuoteBankTabProps {
  data: LiteratureMatrixPayload;
  prefillSourceId: number | null;
  prefillSectionId: number | null;
  openCreateSignal: number;
  onClearPrefill: () => void;
}

export default function QuoteBankTab({
  data,
  prefillSourceId,
  prefillSectionId,
  openCreateSignal,
  onClearPrefill,
}: QuoteBankTabProps) {
  const [query, setQuery] = useState("");
  const [conceptFilter, setConceptFilter] = useState<string>("all");
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [lastSignal, setLastSignal] = useState(0);
  const [editing, setEditing] = useState<LiteratureQuoteItem | null>(null);
  const [sourceId, setSourceId] = useState<string>(String(data.sources[0]?.id ?? ""));
  const [text, setText] = useState("");
  const [page, setPage] = useState("");
  const [conceptId, setConceptId] = useState<string>("");
  const [sectionId, setSectionId] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [isPending, startTransition] = useTransition();

  const allSections = useMemo(() => data.chapters.flatMap((c) => c.sections), [data.chapters]);

  // Open modal if triggered externally (e.g., from Source Detail or Thesis Mapping)
  if (openCreateSignal > 0 && openCreateSignal !== lastSignal) {
    setLastSignal(openCreateSignal);
    setEditing(null);
    setSourceId(String(prefillSourceId ?? data.sources[0]?.id ?? ""));
    setText("");
    setPage("");
    setConceptId("");
    setSectionId(prefillSectionId ? String(prefillSectionId) : "");
    setNotes("");
    setModalOpen(true);
  }

  const filteredQuotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.quotes.filter((item) => {
      if (conceptFilter !== "all" && String(item.conceptId) !== conceptFilter) return false;
      if (sectionFilter !== "all" && String(item.sectionId) !== sectionFilter) return false;
      if (!q) return true;
      return (
        item.text.toLowerCase().includes(q) ||
        item.sourceTitle.toLowerCase().includes(q) ||
        item.sourceAuthors.some((a) => a.toLowerCase().includes(q)) ||
        (item.conceptName || "").toLowerCase().includes(q) ||
        (item.sectionLabel || "").toLowerCase().includes(q) ||
        (item.notes || "").toLowerCase().includes(q)
      );
    });
  }, [data.quotes, query, conceptFilter, sectionFilter]);

  const openCreate = () => {
    setEditing(null);
    setSourceId(String(data.sources[0]?.id ?? ""));
    setText("");
    setPage("");
    setConceptId("");
    setSectionId("");
    setNotes("");
    setModalOpen(true);
  };

  const openEdit = (q: LiteratureQuoteItem) => {
    setEditing(q);
    setSourceId(String(q.sourceId));
    setText(q.text);
    setPage(q.page || "");
    setConceptId(q.conceptId ? String(q.conceptId) : "");
    setSectionId(q.sectionId ? String(q.sectionId) : "");
    setNotes(q.notes || "");
    setModalOpen(true);
  };

  const handleCopy = async (q: LiteratureQuoteItem) => {
    const citation = formatShortCitation(q.sourceAuthors, q.sourceYear, q.page);
    await navigator.clipboard.writeText(`"${q.text}" ${citation}`);
    setCopiedId(q.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const sid = Number(sourceId);
    if (!sid || !text.trim()) return;
    startTransition(async () => {
      await saveQuote({
        id: editing?.id,
        sourceId: sid,
        text,
        page,
        conceptId: conceptId ? Number(conceptId) : null,
        sectionId: sectionId ? Number(sectionId) : null,
        notes,
      });
      setModalOpen(false);
      onClearPrefill();
    });
  };

  return (
    <div className="space-y-5">
      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search quotes by author, keyword, concept, or section..."
            aria-label="Search quote bank"
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          aria-label="Filter quotes by concept"
          value={conceptFilter}
          onChange={(e) => setConceptFilter(e.target.value)}
          className="px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 font-medium"
        >
          <option value="all">All Concepts</option>
          {data.concepts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter quotes by thesis section"
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value)}
          className="px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 font-medium max-w-[220px]"
        >
          <option value="all">All Thesis Sections</option>
          {allSections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.sectionNumber} {s.title}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={openCreate}
          disabled={data.sources.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm disabled:opacity-50"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add Quote
        </button>
      </div>

      {/* Quote Cards */}
      {filteredQuotes.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400 text-sm">
          No quotes match your search. Save key excerpts with page numbers so they are ready while writing!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredQuotes.map((q) => {
            const citation = formatShortCitation(q.sourceAuthors, q.sourceYear, q.page);
            return (
              <article
                key={q.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <Quote className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>
                        {formatAuthorsShort(q.sourceAuthors)} ({q.sourceYear})
                      </span>
                      {q.page && (
                        <span className="font-mono text-[11px] text-slate-500 font-semibold">
                          • p. {q.page}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Edit quote"
                        onClick={() => openEdit(q)}
                        className="p-1 text-slate-400 hover:text-indigo-600 rounded"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete quote"
                        onClick={() => {
                          if (window.confirm("Delete this quote?")) {
                            startTransition(() => deleteQuote(q.id));
                          }
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <blockquote className="text-sm text-slate-800 italic leading-relaxed border-l-4 border-emerald-500 pl-3.5 py-0.5 bg-emerald-50/30 rounded-r-lg">
                    “{q.text}”
                  </blockquote>

                  {q.notes && <p className="text-xs text-slate-500 leading-relaxed">{q.notes}</p>}
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {q.conceptName && (
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold">
                        {q.conceptName}
                      </span>
                    )}
                    {q.sectionLabel && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-semibold">
                        Used in {q.sectionLabel}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(q)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 rounded-md font-semibold transition"
                  >
                    {copiedId === q.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        Copied {citation}
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        Copy {citation}
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Quote Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          onClearPrefill();
        }}
        title={editing ? "Edit Saved Quote" : "Add Quote to Quote Bank"}
        subtitle="Capture exact phrasing, page numbers, concept tags, and target thesis section."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Source *</label>
            <select
              required
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
            >
              {data.sources.map((s) => (
                <option key={s.id} value={s.id}>
                  {formatAuthorsShort(s.authors)} ({s.year}) — {s.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Quote Text *</label>
            <textarea
              required
              autoFocus
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste the exact verbatim quote..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Page / Location</label>
              <input
                type="text"
                value={page}
                onChange={(e) => setPage(e.target.value)}
                placeholder="e.g., 67 or 112-113"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Concept Tag</label>
              <select
                value={conceptId}
                onChange={(e) => setConceptId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="">None</option>
                {data.concepts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Thesis Section</label>
              <select
                value={sectionId}
                onChange={(e) => setSectionId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="">None</option>
                {allSections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.sectionNumber} {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Analytical Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How will you deploy this quote in your argument?"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setModalOpen(false);
                onClearPrefill();
              }}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              {isPending ? "Saving..." : "Save Quote"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
