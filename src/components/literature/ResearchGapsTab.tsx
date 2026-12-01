"use client";

import { useMemo, useState, useTransition } from "react";
import ModalDialog from "./ModalDialog";
import { GAP_PRIORITIES, GAP_STATUSES, LiteratureMatrixPayload, ResearchGapItem } from "./types";
import { deleteResearchGap, saveResearchGap } from "@/app/literature/actions";
import { AlertTriangle, Check, Edit3, Plus, Sparkles, Trash2 } from "lucide-react";

interface ResearchGapsTabProps {
  data: LiteratureMatrixPayload;
}

const PRIORITY_BADGE: Record<string, string> = {
  High: "bg-rose-100 text-rose-800 border-rose-200",
  Medium: "bg-amber-100 text-amber-800 border-amber-200",
  Low: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function ResearchGapsTab({ data }: ResearchGapsTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ResearchGapItem | null>(null);
  const [topic, setTopic] = useState("");
  const [conceptId, setConceptId] = useState<string>("");
  const [sectionId, setSectionId] = useState<string>("");
  const [currentCoverage, setCurrentCoverage] = useState("0");
  const [desiredCoverage, setDesiredCoverage] = useState("15");
  const [priority, setPriority] = useState("High");
  const [status, setStatus] = useState("Open");
  const [notes, setNotes] = useState("");
  const [isPending, startTransition] = useTransition();

  const conceptMap = useMemo(() => new Map(data.concepts.map((c) => [c.id, c])), [data.concepts]);
  const allSections = useMemo(() => data.chapters.flatMap((c) => c.sections), [data.chapters]);

  // Automated Gap Detection (underdeveloped concepts & weak chapters)
  const autoInsights = useMemo(() => {
    const underdevelopedConcepts = data.concepts
      .filter((c) => c.sourceIds.length < Math.ceil(c.targetSources * 0.4))
      .sort((a, b) => a.sourceIds.length / a.targetSources - b.sourceIds.length / b.targetSources)
      .slice(0, 5);

    const weakChapters = data.chapters
      .map((ch) => {
        const chSecIds = new Set(ch.sections.map((s) => s.id));
        const srcCount = data.sources.filter((s) => s.sectionIds.some((id) => chSecIds.has(id))).length;
        return { number: ch.number, title: ch.title, srcCount };
      })
      .filter((c) => c.srcCount < 3);

    const centrepieceGaps = allSections
      .filter((s) => s.isCentrepiece)
      .map((s) => ({
        section: s,
        srcCount: data.sources.filter((src) => src.sectionIds.includes(s.id)).length,
      }))
      .filter((x) => x.srcCount < 4);

    return { underdevelopedConcepts, weakChapters, centrepieceGaps };
  }, [data.concepts, data.chapters, data.sources, allSections]);

  const openCreate = (prefill?: { topic: string; conceptId?: number; desired?: number }) => {
    setEditing(null);
    setTopic(prefill?.topic ?? "");
    setConceptId(prefill?.conceptId ? String(prefill.conceptId) : "");
    setSectionId("");
    const liveCount = prefill?.conceptId ? conceptMap.get(prefill.conceptId)?.sourceIds.length ?? 0 : 0;
    setCurrentCoverage(String(liveCount));
    setDesiredCoverage(String(prefill?.desired ?? 15));
    setPriority("High");
    setStatus("Open");
    setNotes("");
    setModalOpen(true);
  };

  const openEdit = (g: ResearchGapItem) => {
    setEditing(g);
    setTopic(g.topic);
    setConceptId(g.conceptId ? String(g.conceptId) : "");
    setSectionId(g.sectionId ? String(g.sectionId) : "");
    setCurrentCoverage(String(g.currentCoverage));
    setDesiredCoverage(String(g.desiredCoverage));
    setPriority(g.priority);
    setStatus(g.status);
    setNotes(g.notes || "");
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    startTransition(async () => {
      await saveResearchGap({
        id: editing?.id,
        topic,
        conceptId: conceptId ? Number(conceptId) : null,
        sectionId: sectionId ? Number(sectionId) : null,
        currentCoverage: parseInt(currentCoverage, 10) || 0,
        desiredCoverage: parseInt(desiredCoverage, 10) || 15,
        priority,
        status,
        notes,
      });
      setModalOpen(false);
    });
  };

  return (
    <div className="space-y-6">
      {/* Automated Gap Detection Panel */}
      <div className="bg-gradient-to-r from-amber-50 via-white to-rose-50/50 rounded-xl border border-amber-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600" aria-hidden="true" />
              Automated Literature Gap Detection
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Live scan of underdeveloped concepts, weak chapters, and intellectual centrepieces needing citations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openCreate()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Track Research Gap
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-white/90 rounded-lg p-3.5 border border-amber-100 space-y-2">
            <h3 className="font-bold text-amber-900 uppercase text-[10px] tracking-wider">
              Underdeveloped Concepts
            </h3>
            {autoInsights.underdevelopedConcepts.length === 0 ? (
              <p className="text-emerald-700 font-medium">All concepts have healthy baseline coverage!</p>
            ) : (
              <div className="space-y-1.5">
                {autoInsights.underdevelopedConcepts.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800 truncate">{c.name}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-mono text-rose-600 font-bold">
                        {c.sourceIds.length}/{c.targetSources}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          openCreate({ topic: c.name, conceptId: c.id, desired: c.targetSources })
                        }
                        className="text-[10px] px-1.5 py-0.5 bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold rounded"
                      >
                        + Track
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white/90 rounded-lg p-3.5 border border-amber-100 space-y-2">
            <h3 className="font-bold text-amber-900 uppercase text-[10px] tracking-wider">
              Chapters Needing Citations (&lt; 3)
            </h3>
            {autoInsights.weakChapters.length === 0 ? (
              <p className="text-emerald-700 font-medium">Every chapter has at least 3 mapped sources.</p>
            ) : (
              <div className="space-y-1.5">
                {autoInsights.weakChapters.map((ch) => (
                  <div key={ch.number} className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800 truncate">
                      Ch {ch.number}: {ch.title}
                    </span>
                    <span className="text-[11px] font-mono text-amber-700 font-bold shrink-0">
                      {ch.srcCount} src
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white/90 rounded-lg p-3.5 border border-amber-100 space-y-2">
            <h3 className="font-bold text-amber-900 uppercase text-[10px] tracking-wider">
              Centrepieces Needing Depth (&lt; 4)
            </h3>
            {autoInsights.centrepieceGaps.length === 0 ? (
              <p className="text-emerald-700 font-medium">All 6 Intellectual Centrepieces are well cited!</p>
            ) : (
              <div className="space-y-1.5">
                {autoInsights.centrepieceGaps.map(({ section, srcCount }) => (
                  <div key={section.id} className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800 truncate">
                      {section.sectionNumber} {section.title}
                    </span>
                    <span className="text-[11px] font-mono text-rose-600 font-bold shrink-0">
                      {srcCount} src
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tracked Research Gaps Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.gaps.length === 0 ? (
          <div className="md:col-span-2 bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-400 text-sm">
            No research gaps tracked yet. Click &ldquo;Track Research Gap&rdquo; to log an area needing deeper literature.
          </div>
        ) : (
          data.gaps.map((g) => {
            const linkedConceptCount = g.conceptId ? conceptMap.get(g.conceptId)?.sourceIds.length : null;
            const effectiveCoverage =
              linkedConceptCount !== null && linkedConceptCount !== undefined
                ? Math.max(linkedConceptCount, g.currentCoverage)
                : g.currentCoverage;
            const pct = Math.min(100, Math.round((effectiveCoverage / Math.max(1, g.desiredCoverage)) * 100));

            return (
              <div
                key={g.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          PRIORITY_BADGE[g.priority] || PRIORITY_BADGE.Medium
                        }`}
                      >
                        {g.priority} Priority
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                        {g.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Edit gap ${g.topic}`}
                        onClick={() => openEdit(g)}
                        className="p-1 text-slate-400 hover:text-indigo-600 rounded"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete gap ${g.topic}`}
                        onClick={() => {
                          if (window.confirm(`Delete research gap "${g.topic}"?`)) {
                            startTransition(() => deleteResearchGap(g.id));
                          }
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base mt-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
                    {g.topic}
                  </h3>

                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {g.conceptName && (
                      <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[11px] font-semibold">
                        Concept: {g.conceptName}
                      </span>
                    )}
                    {g.sectionLabel && (
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        Section {g.sectionLabel}
                      </span>
                    )}
                  </div>

                  {g.notes && <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">{g.notes}</p>}
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-600 font-medium">
                      Coverage: <strong className="text-slate-900">{effectiveCoverage}</strong> / {g.desiredCoverage} sources
                    </span>
                    <span className="font-bold text-indigo-600">{pct}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        pct < 40 ? "bg-rose-500" : pct < 80 ? "bg-amber-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Gap Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Research Gap" : "Track Research Gap"}
        subtitle="Identify literature deficits and target source coverage for your thesis."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Topic / Gap Title *</label>
            <input
              type="text"
              required
              autoFocus
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Sonic Citizenship in Disability-Led Broadcasting"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Linked Concept</label>
              <select
                value={conceptId}
                onChange={(e) => {
                  setConceptId(e.target.value);
                  const cid = Number(e.target.value);
                  if (cid && conceptMap.has(cid)) {
                    setCurrentCoverage(String(conceptMap.get(cid)!.sourceIds.length));
                  }
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="">None</option>
                {data.concepts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.sourceIds.length})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Linked Thesis Section</label>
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

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Current</label>
              <input
                type="number"
                min={0}
                value={currentCoverage}
                onChange={(e) => setCurrentCoverage(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Target</label>
              <input
                type="number"
                min={1}
                value={desiredCoverage}
                onChange={(e) => setDesiredCoverage(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                {GAP_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                {GAP_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Notes &amp; Search Strategy</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Keywords, databases, or authors to investigate next..."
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
              {isPending ? "Saving..." : "Save Research Gap"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
