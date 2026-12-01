"use client";

import { useMemo, useState, useTransition } from "react";
import ModalDialog from "./ModalDialog";
import {
  CONTRIBUTION_CATEGORIES,
  CONTRIBUTION_STATUSES,
  formatAuthorsShort,
  LiteratureMatrixPayload,
  LiteratureSourceItem,
  ResearchContributionItem,
} from "./types";
import {
  deleteContribution,
  saveContribution,
  updateContributionStatus,
} from "@/app/literature/actions";
import { Award, Check, Edit3, Plus, Sparkles, Trash2 } from "lucide-react";

interface ContributionsTabProps {
  data: LiteratureMatrixPayload;
  onSelectSource: (source: LiteratureSourceItem) => void;
}

const CAT_BADGE: Record<string, string> = {
  Theoretical: "bg-indigo-100 text-indigo-800",
  Methodological: "bg-emerald-100 text-emerald-800",
  Practical: "bg-amber-100 text-amber-800",
};

export default function ContributionsTab({ data, onSelectSource }: ContributionsTabProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ResearchContributionItem | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("Theoretical");
  const [status, setStatus] = useState<string>("Emerging");
  const [description, setDescription] = useState("");
  const [sectionId, setSectionId] = useState<string>("");
  const [sourceIds, setSourceIds] = useState<number[]>([]);
  const [isPending, startTransition] = useTransition();

  const sourceMap = useMemo(() => new Map(data.sources.map((s) => [s.id, s])), [data.sources]);
  const allSections = useMemo(() => data.chapters.flatMap((c) => c.sections), [data.chapters]);

  const filtered = useMemo(() => {
    return data.contributions.filter(
      (c) => categoryFilter === "all" || c.category === categoryFilter
    );
  }, [data.contributions, categoryFilter]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setCategory("Theoretical");
    setStatus("Idea");
    setDescription("");
    setSectionId("");
    setSourceIds([]);
    setModalOpen(true);
  };

  const openEdit = (c: ResearchContributionItem) => {
    setEditing(c);
    setTitle(c.title);
    setCategory(c.category);
    setStatus(c.status);
    setDescription(c.description || "");
    setSectionId(c.sectionId ? String(c.sectionId) : "");
    setSourceIds(c.sourceIds);
    setModalOpen(true);
  };

  const toggleSource = (id: number) => {
    setSourceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    startTransition(async () => {
      await saveContribution({
        id: editing?.id,
        title,
        category,
        status,
        description,
        sectionId: sectionId ? Number(sectionId) : null,
        sourceIds,
      });
      setModalOpen(false);
    });
  };

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              categoryFilter === "all"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All ({data.contributions.length})
          </button>
          {CONTRIBUTION_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                categoryFilter === cat
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat} ({data.contributions.filter((c) => c.category === cat).length})
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add Contribution
        </button>
      </div>

      {/* Contribution Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((c) => {
          const stageIdx = CONTRIBUTION_STATUSES.indexOf(
            c.status as (typeof CONTRIBUTION_STATUSES)[number]
          );
          const linkedSources = c.sourceIds
            .map((id) => sourceMap.get(id))
            .filter((s): s is LiteratureSourceItem => Boolean(s));

          return (
            <div
              key={c.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        CAT_BADGE[c.category] || "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {c.category}
                    </span>
                    {c.sectionLabel && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                        Section {c.sectionLabel}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${c.title}`}
                      onClick={() => openEdit(c)}
                      className="p-1 text-slate-400 hover:text-indigo-600 rounded"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${c.title}`}
                      onClick={() => {
                        if (window.confirm(`Delete contribution "${c.title}"?`)) {
                          startTransition(() => deleteContribution(c.id));
                        }
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-extrabold text-slate-900 mt-2 flex items-center gap-2">
                  <Award className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
                  {c.title}
                </h3>

                {c.description && (
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{c.description}</p>
                )}

                {/* 5-Stage Originality Maturity Pipeline */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    <span>Contribution Readiness</span>
                    <span className="text-indigo-700">{c.status}</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {CONTRIBUTION_STATUSES.map((st, idx) => {
                      const active = idx <= stageIdx;
                      const current = idx === stageIdx;
                      return (
                        <button
                          key={st}
                          type="button"
                          disabled={isPending}
                          onClick={() => startTransition(() => updateContributionStatus(c.id, st))}
                          title={`Set status to ${st}`}
                          className={`py-1.5 px-1 rounded text-[10px] font-bold text-center transition border ${
                            current
                              ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                              : active
                                ? "bg-indigo-100 text-indigo-800 border-indigo-200 hover:bg-indigo-200"
                                : "bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {st === "Well Supported"
                            ? "Well Supp."
                            : st === "Contribution Ready"
                              ? "Ready"
                              : st}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Supporting Sources */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                  Supporting Literature ({linkedSources.length})
                </span>
                {linkedSources.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">No supporting sources linked yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {linkedSources.map((src) => (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => onSelectSource(src)}
                        className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-[11px] font-semibold transition"
                      >
                        {formatAuthorsShort(src.authors)} ({src.year})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Contribution Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Doctoral Contribution" : "Add Emerging Contribution"}
        subtitle="Track Theoretical, Methodological, and Practical originality backed by literature."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Contribution Title *</label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Disability Sonic Citizenship Framework"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                {CONTRIBUTION_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Maturity Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                {CONTRIBUTION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Primary Thesis Section</label>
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
            <label className="block font-bold text-slate-700 mb-1">Originality Statement</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Articulate what makes this contribution original to disability and media studies..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Supporting Sources ({sourceIds.length} selected)
            </label>
            <div className="max-h-40 overflow-y-auto p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              {data.sources.map((src) => (
                <label key={src.id} className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={sourceIds.includes(src.id)}
                    onChange={() => toggleSource(src.id)}
                    className="rounded text-indigo-600"
                  />
                  <span className="truncate">
                    <strong>
                      {formatAuthorsShort(src.authors)} ({src.year})
                    </strong>{" "}
                    — {src.title}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              {isPending ? "Saving..." : "Save Contribution"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
