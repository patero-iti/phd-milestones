"use client";

import { useState, useTransition } from "react";
import ModalDialog from "./ModalDialog";
import {
  IMPORTANCE_LABELS,
  LiteratureConceptItem,
  LiteratureSourceItem,
  READ_STATUSES,
  ThesisChapterLite,
} from "./types";
import { saveConcept, saveLiteratureSource } from "@/app/literature/actions";
import { Check, Plus, Star } from "lucide-react";

interface SourceFormModalProps {
  open: boolean;
  onClose: () => void;
  editingSource: LiteratureSourceItem | null;
  concepts: LiteratureConceptItem[];
  chapters: ThesisChapterLite[];
}

export default function SourceFormModal({
  open,
  onClose,
  editingSource,
  concepts,
  chapters,
}: SourceFormModalProps) {
  const [title, setTitle] = useState(editingSource?.title ?? "");
  const [authorsText, setAuthorsText] = useState(editingSource?.authors.join("; ") ?? "");
  const [year, setYear] = useState(String(editingSource?.year ?? new Date().getFullYear()));
  const [journal, setJournal] = useState(editingSource?.journal ?? "");
  const [publisher, setPublisher] = useState(editingSource?.publisher ?? "");
  const [doi, setDoi] = useState(editingSource?.doi ?? "");
  const [isbn, setIsbn] = useState(editingSource?.isbn ?? "");
  const [url, setUrl] = useState(editingSource?.url ?? "");
  const [abstract, setAbstract] = useState(editingSource?.abstract ?? "");
  const [notes, setNotes] = useState(editingSource?.notes ?? "");
  const [readStatus, setReadStatus] = useState(editingSource?.readStatus ?? "To Read");
  const [importance, setImportance] = useState(editingSource?.importance ?? 3);
  const [isPriority, setIsPriority] = useState(editingSource?.isPriority ?? false);
  const [selectedConceptIds, setSelectedConceptIds] = useState<number[]>(editingSource?.conceptIds ?? []);
  const [selectedSectionIds, setSelectedSectionIds] = useState<number[]>(editingSource?.sectionIds ?? []);
  const [selectedSubsectionIds, setSelectedSubsectionIds] = useState<number[]>(
    editingSource?.subsectionIds ?? []
  );

  const [newConceptName, setNewConceptName] = useState("");
  const [sectionChapterFilter, setSectionChapterFilter] = useState<number>(2);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const toggleId = (list: number[], id: number, setter: (v: number[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleQuickAddConcept = () => {
    const clean = newConceptName.trim();
    if (!clean) return;
    startTransition(async () => {
      await saveConcept({ name: clean, category: "Emerging", targetSources: 10 });
      setNewConceptName("");
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const authors = authorsText
      .split(/[;\n]/)
      .map((a) => a.trim())
      .filter(Boolean);

    if (!title.trim() || authors.length === 0) {
      setError("Please provide both a title and at least one author (separate multiple authors with semicolons).");
      return;
    }

    setError(null);
    startTransition(async () => {
      await saveLiteratureSource({
        id: editingSource?.id,
        title,
        authors,
        year: parseInt(year, 10) || new Date().getFullYear(),
        journal,
        publisher,
        doi,
        isbn,
        url,
        abstract,
        notes,
        readStatus,
        importance,
        isPriority,
        conceptIds: selectedConceptIds,
        sectionIds: selectedSectionIds,
        subsectionIds: selectedSubsectionIds,
      });
      onClose();
    });
  };

  const filteredChapter = chapters.find((c) => c.number === sectionChapterFilter) || chapters[0];

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={editingSource ? "Edit Literature Source" : "Add Literature Source"}
      subtitle="Link metadata, reading status, conceptual tags, and exact thesis sections."
      maxWidthClass="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5 text-xs">
        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-medium">
            {error}
          </div>
        )}

        {/* Core Metadata */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          <div className="md:col-span-12">
            <label className="block font-bold text-slate-700 mb-1">Title *</label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Rethinking the Public Sphere: A Contribution to the Critique of Actually Existing Democracy"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>

          <div className="md:col-span-9">
            <label className="block font-bold text-slate-700 mb-1">
              Authors * <span className="font-normal text-slate-400">(separate multiple with ;)</span>
            </label>
            <input
              type="text"
              required
              value={authorsText}
              onChange={(e) => setAuthorsText(e.target.value)}
              placeholder="e.g., Ellis, K.; Goggin, G."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block font-bold text-slate-700 mb-1">Year *</label>
            <input
              type="number"
              required
              min={1800}
              max={2100}
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
            />
          </div>

          <div className="md:col-span-6">
            <label className="block font-bold text-slate-700 mb-1">Journal</label>
            <input
              type="text"
              value={journal}
              onChange={(e) => setJournal(e.target.value)}
              placeholder="e.g., Disability & Society"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="md:col-span-6">
            <label className="block font-bold text-slate-700 mb-1">Publisher</label>
            <input
              type="text"
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
              placeholder="e.g., Palgrave Macmillan"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="md:col-span-4">
            <label className="block font-bold text-slate-700 mb-1">DOI</label>
            <input
              type="text"
              value={doi}
              onChange={(e) => setDoi(e.target.value)}
              placeholder="10.xxxx/..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
            />
          </div>

          <div className="md:col-span-4">
            <label className="block font-bold text-slate-700 mb-1">ISBN</label>
            <input
              type="text"
              value={isbn}
              onChange={(e) => setIsbn(e.target.value)}
              placeholder="978..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
            />
          </div>

          <div className="md:col-span-4">
            <label className="block font-bold text-slate-700 mb-1">URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Workflow & Importance */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
          <div className="md:col-span-5">
            <label className="block font-bold text-slate-700 mb-1">Read Status Workflow</label>
            <select
              value={readStatus}
              onChange={(e) => setReadStatus(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              {READ_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-5">
            <label className="block font-bold text-slate-700 mb-1">
              Importance Rating ({importance} — {IMPORTANCE_LABELS[importance]})
            </label>
            <div className="flex items-center gap-1 pt-1">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setImportance(rating)}
                  title={`${rating} = ${IMPORTANCE_LABELS[rating]}`}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition ${
                    importance === rating
                      ? "bg-amber-50 border-amber-400 text-amber-800"
                      : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  <Star
                    className={`w-3.5 h-3.5 ${rating <= importance ? "fill-amber-400 text-amber-500" : "text-slate-300"}`}
                    aria-hidden="true"
                  />
                  {rating}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 flex items-end">
            <label className="flex items-center gap-2 cursor-pointer px-2.5 py-2 bg-white rounded-lg border border-slate-200 w-full justify-center font-semibold text-slate-700 hover:bg-indigo-50">
              <input
                type="checkbox"
                checked={isPriority}
                onChange={(e) => setIsPriority(e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500"
              />
              <span>Priority</span>
            </label>
          </div>
        </div>

        {/* Multi-select Concept Tags */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="font-bold text-slate-700">
              Concept Tags ({selectedConceptIds.length} selected)
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={newConceptName}
                onChange={(e) => setNewConceptName(e.target.value)}
                placeholder="New emerging concept..."
                className="px-2.5 py-1 border border-slate-300 rounded-md text-xs w-44 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={handleQuickAddConcept}
                disabled={isPending || !newConceptName.trim()}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-md border border-indigo-200 disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 p-3 bg-slate-50 rounded-xl border border-slate-200 max-h-36 overflow-y-auto">
            {concepts.map((c) => {
              const active = selectedConceptIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleId(selectedConceptIds, c.id, setSelectedConceptIds)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                    active
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : c.category === "Emerging"
                        ? "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Multi-select Thesis Section / Subsection Mapping */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="font-bold text-slate-700">
              Thesis Chapter &amp; Section Mapping ({selectedSectionIds.length} sections, {selectedSubsectionIds.length} subsections)
            </label>
            <div className="flex gap-1">
              {chapters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSectionChapterFilter(ch.number)}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold transition ${
                    sectionChapterFilter === ch.number
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Ch {ch.number}
                </button>
              ))}
            </div>
          </div>

          {filteredChapter && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 max-h-48 overflow-y-auto space-y-2">
              <p className="text-[11px] font-bold text-slate-500">
                Chapter {filteredChapter.number}: {filteredChapter.title}
              </p>
              {filteredChapter.sections.map((sec) => {
                const secChecked = selectedSectionIds.includes(sec.id);
                return (
                  <div key={sec.id} className="space-y-1">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800 hover:text-indigo-700">
                      <input
                        type="checkbox"
                        checked={secChecked}
                        onChange={() => toggleId(selectedSectionIds, sec.id, setSelectedSectionIds)}
                        className="rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>
                        {sec.sectionNumber} {sec.title}
                      </span>
                      {sec.isCentrepiece && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                          Centrepiece
                        </span>
                      )}
                    </label>
                    {sec.subsections.length > 0 && (
                      <div className="pl-6 flex flex-wrap gap-1.5">
                        {sec.subsections.map((sub) => {
                          const subChecked = selectedSubsectionIds.includes(sub.id);
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                toggleId(selectedSubsectionIds, sub.id, setSelectedSubsectionIds);
                                if (!secChecked) {
                                  setSelectedSectionIds((prev) => [...prev, sec.id]);
                                }
                              }}
                              className={`px-2 py-0.5 rounded text-[10px] font-medium border transition ${
                                subChecked
                                  ? "bg-emerald-600 text-white border-emerald-600"
                                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                              }`}
                            >
                              {sub.subsectionNumber} {sub.title}
                            </button>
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

        {/* Abstract & Research Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Abstract / Core Argument</label>
            <textarea
              rows={3}
              value={abstract}
              onChange={(e) => setAbstract(e.target.value)}
              placeholder="Summarize key thesis, methodology, or theoretical contribution..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Research &amp; Synthesis Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How does this connect to Radio DADAA, Disability Sovereignty, or your critique?"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition disabled:opacity-60"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            {isPending ? "Saving..." : editingSource ? "Update Source" : "Save to Literature Matrix"}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
