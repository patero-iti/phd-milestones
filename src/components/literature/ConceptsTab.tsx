"use client";

import { useMemo, useState, useTransition } from "react";
import ModalDialog from "./ModalDialog";
import { LiteratureConceptItem, LiteratureMatrixPayload } from "./types";
import { deleteConcept, saveConcept } from "@/app/literature/actions";
import { Check, Edit3, Layers, Plus, Sparkles, Trash2 } from "lucide-react";

interface ConceptsTabProps {
  data: LiteratureMatrixPayload;
  onFilterMatrixByConcept: (conceptId: number) => void;
}

export default function ConceptsTab({ data, onFilterMatrixByConcept }: ConceptsTabProps) {
  const [categoryFilter, setCategoryFilter] = useState<"all" | "Core" | "Emerging">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LiteratureConceptItem | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<"Core" | "Emerging">("Emerging");
  const [description, setDescription] = useState("");
  const [targetSources, setTargetSources] = useState("10");
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    return data.concepts
      .filter((c) => categoryFilter === "all" || c.category === categoryFilter)
      .sort((a, b) => b.sourceIds.length - a.sourceIds.length || a.name.localeCompare(b.name));
  }, [data.concepts, categoryFilter]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setCategory("Emerging");
    setDescription("");
    setTargetSources("10");
    setModalOpen(true);
  };

  const openEdit = (c: LiteratureConceptItem) => {
    setEditing(c);
    setName(c.name);
    setCategory(c.category === "Core" ? "Core" : "Emerging");
    setDescription(c.description || "");
    setTargetSources(String(c.targetSources));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    startTransition(async () => {
      await saveConcept({
        id: editing?.id,
        name,
        category,
        description,
        targetSources: parseInt(targetSources, 10) || 10,
      });
      setModalOpen(false);
    });
  };

  const handleDelete = (c: LiteratureConceptItem) => {
    if (!window.confirm(`Delete concept "${c.name}"? Linked sources will remain intact.`)) return;
    startTransition(() => deleteConcept(c.id));
  };

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(["all", "Core", "Emerging"] as const).map((cat) => (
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
              {cat === "all"
                ? `All Concepts (${data.concepts.length})`
                : cat === "Core"
                  ? `Core Framework (${data.concepts.filter((c) => c.category === "Core").length})`
                  : `Emerging Concepts (${data.concepts.filter((c) => c.category === "Emerging").length})`}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          New Concept Tag
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => {
          const count = c.sourceIds.length;
          const pct = Math.min(100, Math.round((count / Math.max(1, c.targetSources)) * 100));
          const statusLabel =
            pct < 35 ? "Expand Literature" : pct < 75 ? "Moderate Coverage" : "Strong Coverage";

          return (
            <div
              key={c.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between hover:shadow-md transition"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      c.category === "Emerging"
                        ? "bg-purple-100 text-purple-800"
                        : "bg-indigo-50 text-indigo-700"
                    }`}
                  >
                    {c.category === "Emerging" ? (
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <Layers className="w-3 h-3" aria-hidden="true" />
                    )}
                    {c.category}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${c.name}`}
                      onClick={() => openEdit(c)}
                      className="p-1 text-slate-400 hover:text-indigo-600 rounded"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${c.name}`}
                      onClick={() => handleDelete(c)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-slate-900 text-sm mt-2">{c.name}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-3 leading-relaxed">
                  {c.description || "No conceptual definition recorded yet."}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    {count} / {c.targetSources} sources
                  </span>
                  <span
                    className={`text-[10px] font-bold ${
                      pct < 35 ? "text-rose-600" : pct < 75 ? "text-amber-600" : "text-emerald-600"
                    }`}
                  >
                    {statusLabel}
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full ${
                      pct < 35 ? "bg-rose-500" : pct < 75 ? "bg-amber-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span className="text-slate-400">{c.quoteCount} quotes linked</span>
                  <button
                    type="button"
                    onClick={() => onFilterMatrixByConcept(c.id)}
                    className="font-bold text-indigo-600 hover:text-indigo-800"
                  >
                    View Sources →
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Concept: ${editing.name}` : "Create Concept Tag"}
        subtitle="Add Core theoretical lenses or user-created Emerging Concepts."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Concept Name *</label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Disability Sonic Citizenship"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as "Core" | "Emerging")}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="Core">Core Framework</option>
                <option value="Emerging">Emerging Concept</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Target Sources</label>
              <input
                type="number"
                min={1}
                max={200}
                value={targetSources}
                onChange={(e) => setTargetSources(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Conceptual Definition / Scope</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="How does this concept operate in your theoretical framework?"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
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
              {isPending ? "Saving..." : "Save Concept"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
