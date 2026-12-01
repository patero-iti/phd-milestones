"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import {
  formatAuthorsShort,
  LiteratureConceptItem,
  LiteratureMatrixPayload,
  LiteratureSourceItem,
} from "./types";
import {
  addConceptEdge,
  deleteConceptEdge,
  updateConceptPosition,
} from "@/app/literature/actions";
import {
  AlertTriangle,
  BookOpen,
  GitBranch,
  Link2,
  Plus,
  Quote,
  Sparkles,
  Trash2,
} from "lucide-react";

interface ConceptNetworkTabProps {
  data: LiteratureMatrixPayload;
  onSelectSource: (source: LiteratureSourceItem) => void;
  onJumpToSection: (sectionId: number) => void;
}

const CANVAS_W = 960;
const CANVAS_H = 560;

export default function ConceptNetworkTab({
  data,
  onSelectSource,
  onJumpToSection,
}: ConceptNetworkTabProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [selectedConceptId, setSelectedConceptId] = useState<number>(
    data.concepts.find((c) => c.name === "Disability Sonic Citizenship")?.id ??
      data.concepts[0]?.id ??
      0
  );

  // Local draggable node positions initialized from DB
  const [positions, setPositions] = useState<Record<number, { x: number; y: number }>>(() => {
    const map: Record<number, { x: number; y: number }> = {};
    data.concepts.forEach((c, idx) => {
      if (c.posX != null && c.posY != null) {
        map[c.id] = { x: c.posX, y: c.posY };
      } else {
        const angle = (idx / Math.max(1, data.concepts.length)) * Math.PI * 2;
        map[c.id] = {
          x: Math.round(CANVAS_W / 2 + Math.cos(angle) * 300),
          y: Math.round(CANVAS_H / 2 + Math.sin(angle) * 200),
        };
      }
    });
    return map;
  });

  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [fromConceptId, setFromConceptId] = useState<string>("");
  const [toConceptId, setToConceptId] = useState<string>("");
  const [edgeLabel, setEdgeLabel] = useState<string>("informs");
  const [isPending, startTransition] = useTransition();

  const getPos = (c: LiteratureConceptItem) => {
    return (
      positions[c.id] || {
        x: c.posX ?? CANVAS_W / 2,
        y: c.posY ?? CANVAS_H / 2,
      }
    );
  };

  const selectedConcept =
    data.concepts.find((c) => c.id === selectedConceptId) || data.concepts[0] || null;

  // Connected edges for selected concept highlighting
  const connectedIds = useMemo(() => {
    const set = new Set<number>();
    if (!selectedConcept) return set;
    set.add(selectedConcept.id);
    for (const e of data.conceptEdges) {
      if (e.fromConceptId === selectedConcept.id) set.add(e.toConceptId);
      if (e.toConceptId === selectedConcept.id) set.add(e.fromConceptId);
    }
    return set;
  }, [data.conceptEdges, selectedConcept]);

  // Inspector details for selected concept
  const inspector = useMemo(() => {
    if (!selectedConcept) {
      return { sources: [], quotes: [], sections: [], gaps: [], edges: [] };
    }
    const sources = data.sources.filter((s) => s.conceptIds.includes(selectedConcept.id));
    const quotes = data.quotes.filter((q) => q.conceptId === selectedConcept.id);
    const gaps = data.gaps.filter((g) => g.conceptId === selectedConcept.id);

    const sectionIds = new Set<number>();
    for (const s of sources) {
      for (const sid of s.sectionIds) sectionIds.add(sid);
    }
    const allSections = data.chapters.flatMap((ch) => ch.sections);
    const sections = allSections.filter((sec) => sectionIds.has(sec.id));

    const conceptMap = new Map(data.concepts.map((c) => [c.id, c]));
    const edges = data.conceptEdges
      .filter(
        (e) => e.fromConceptId === selectedConcept.id || e.toConceptId === selectedConcept.id
      )
      .map((e) => ({
        ...e,
        fromName: conceptMap.get(e.fromConceptId)?.name || "?",
        toName: conceptMap.get(e.toConceptId)?.name || "?",
      }));

    return { sources, quotes, sections, gaps, edges };
  }, [selectedConcept, data]);

  // Pointer drag handlers on SVG
  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 480, y: 280 };
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;
    return {
      x: Math.max(70, Math.min(CANVAS_W - 70, x)),
      y: Math.max(30, Math.min(CANVAS_H - 30, y)),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingId === null) return;
    const pt = toSvgCoords(e.clientX, e.clientY);
    setPositions((prev) => ({ ...prev, [draggingId]: pt }));
  };

  const handlePointerUp = () => {
    if (draggingId === null) return;
    const id = draggingId;
    const pt = positions[id];
    setDraggingId(null);
    if (pt) {
      startTransition(() => updateConceptPosition(id, pt.x, pt.y));
    }
  };

  const handleCreateEdge = (e: React.FormEvent) => {
    e.preventDefault();
    const fId = Number(fromConceptId);
    const tId = Number(toConceptId);
    if (!fId || !tId || fId === tId) return;
    startTransition(async () => {
      await addConceptEdge(fId, tId, edgeLabel);
      setToConceptId("");
    });
  };

  return (
    <div className="space-y-5">
      {/* Link Builder Bar */}
      <form
        onSubmit={handleCreateEdge}
        className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-2.5 text-xs"
      >
        <span className="font-bold text-slate-700 flex items-center gap-1.5 mr-1">
          <GitBranch className="w-4 h-4 text-indigo-600" aria-hidden="true" />
          Connect Concepts:
        </span>
        <select
          aria-label="Source concept"
          value={fromConceptId}
          onChange={(e) => setFromConceptId(e.target.value)}
          className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
        >
          <option value="">From concept...</option>
          {data.concepts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={edgeLabel}
          onChange={(e) => setEdgeLabel(e.target.value)}
          placeholder="relation (e.g. enables)"
          aria-label="Relationship label"
          className="w-32 px-2.5 py-1.5 border border-slate-300 rounded-lg"
        />
        <select
          aria-label="Target concept"
          value={toConceptId}
          onChange={(e) => setToConceptId(e.target.value)}
          className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
        >
          <option value="">To concept...</option>
          {data.concepts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={!fromConceptId || !toConceptId || isPending}
          className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg disabled:opacity-50"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add Link
        </button>

        <div className="ml-auto flex items-center gap-3 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-indigo-600" /> Core Concept
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-purple-600" /> Emerging Concept
          </span>
        </div>
      </form>

      {/* Main Grid: Interactive Graph + Node Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Interactive SVG Conceptual Network */}
        <div className="lg:col-span-8 bg-slate-950 rounded-2xl border border-slate-800 shadow-lg overflow-hidden relative">
          <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-300">
            <span className="font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              Interactive Conceptual Framework Map
            </span>
            <span className="text-slate-400">Click any node to inspect • Drag nodes to arrange</span>
          </div>

          <svg
            ref={svgRef}
            viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="w-full h-[500px] select-none touch-none"
            role="img"
            aria-label="Interactive concept network showing theoretical relationships across PhD concepts"
          >
            <defs>
              <marker
                id="lit-arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
              </marker>
              <marker
                id="lit-arrow-active"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#a78bfa" />
              </marker>
            </defs>

            {/* Subtle Dot Grid */}
            <pattern id="lit-dots" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#1e293b" />
            </pattern>
            <rect width={CANVAS_W} height={CANVAS_H} fill="url(#lit-dots)" />

            {/* Edges */}
            {data.conceptEdges.map((edge) => {
              const fromC = data.concepts.find((c) => c.id === edge.fromConceptId);
              const toC = data.concepts.find((c) => c.id === edge.toConceptId);
              if (!fromC || !toC) return null;
              const p1 = getPos(fromC);
              const p2 = getPos(toC);
              const isHighlighted =
                selectedConcept &&
                (edge.fromConceptId === selectedConcept.id ||
                  edge.toConceptId === selectedConcept.id);

              // Shorten line end slightly so arrowhead stops near pill edge
              const dx = p2.x - p1.x;
              const dy = p2.y - p1.y;
              const dist = Math.hypot(dx, dy) || 1;
              const pad = 34;
              const x2 = p2.x - (dx / dist) * pad;
              const y2 = p2.y - (dy / dist) * pad;
              const midX = (p1.x + x2) / 2;
              const midY = (p1.y + y2) / 2;

              return (
                <g key={edge.id} opacity={isHighlighted ? 1 : 0.35}>
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={x2}
                    y2={y2}
                    stroke={isHighlighted ? "#a78bfa" : "#475569"}
                    strokeWidth={isHighlighted ? 2.2 : 1.3}
                    markerEnd={isHighlighted ? "url(#lit-arrow-active)" : "url(#lit-arrow)"}
                  />
                  {edge.label && isHighlighted && (
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x={-28}
                        y={-9}
                        width={56}
                        height={16}
                        rx={6}
                        fill="#0f172a"
                        stroke="#4c1d95"
                        strokeWidth={1}
                      />
                      <text
                        textAnchor="middle"
                        dy="2.5"
                        fill="#ddd6fe"
                        fontSize="9"
                        fontWeight="600"
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Concept Nodes */}
            {data.concepts.map((c) => {
              const pt = getPos(c);
              const isSelected = selectedConcept?.id === c.id;
              const isNeighbor = connectedIds.has(c.id);
              const isEmerging = c.category === "Emerging";
              const count = c.sourceIds.length;
              const width = Math.max(94, Math.min(176, c.name.length * 6.8 + 26));
              const height = 32;

              return (
                <g
                  key={c.id}
                  transform={`translate(${pt.x}, ${pt.y})`}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setSelectedConceptId(c.id);
                    setDraggingId(c.id);
                  }}
                  style={{ cursor: draggingId === c.id ? "grabbing" : "grab" }}
                  opacity={isNeighbor ? 1 : 0.48}
                >
                  <rect
                    x={-width / 2}
                    y={-height / 2}
                    width={width}
                    height={height}
                    rx={16}
                    fill={
                      isSelected
                        ? "#f59e0b"
                        : isEmerging
                          ? "#6d28d9"
                          : "#3730a3"
                    }
                    stroke={isSelected ? "#fef3c7" : isEmerging ? "#c4b5fd" : "#818cf8"}
                    strokeWidth={isSelected ? 2.5 : 1.2}
                  />
                  <text
                    textAnchor="middle"
                    dy="3.5"
                    fill={isSelected ? "#0f172a" : "#ffffff"}
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    {c.name.length > 22 ? `${c.name.slice(0, 20)}…` : c.name}
                  </text>
                  {/* Source Count Badge */}
                  <circle
                    cx={width / 2 - 4}
                    cy={-height / 2 + 2}
                    r={9}
                    fill="#0f172a"
                    stroke={isSelected ? "#f59e0b" : "#94a3b8"}
                    strokeWidth={1.2}
                  />
                  <text
                    x={width / 2 - 4}
                    y={-height / 2 + 5}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="8.5"
                    fontWeight="800"
                  >
                    {count}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Node Inspector Sidebar */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4 max-h-[550px] overflow-y-auto text-xs">
          {selectedConcept ? (
            <>
              <div className="pb-3 border-b border-slate-100">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    selectedConcept.category === "Emerging"
                      ? "bg-purple-100 text-purple-800"
                      : "bg-indigo-100 text-indigo-800"
                  }`}
                >
                  {selectedConcept.category} Concept
                </span>
                <h2 className="text-lg font-extrabold text-slate-900 mt-1.5">
                  {selectedConcept.name}
                </h2>
                {selectedConcept.description && (
                  <p className="text-slate-600 mt-1 leading-relaxed">{selectedConcept.description}</p>
                )}
              </div>

              {/* Linked Literature */}
              <div className="space-y-2">
                <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  Linked Literature ({inspector.sources.length})
                </h3>
                {inspector.sources.length === 0 ? (
                  <p className="text-slate-400 italic">No sources tagged with this concept yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {inspector.sources.map((src) => (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => onSelectSource(src)}
                        className="w-full text-left p-2 rounded-lg bg-slate-50 hover:bg-indigo-50 border border-slate-100 transition"
                      >
                        <p className="font-bold text-slate-900">
                          {formatAuthorsShort(src.authors)} ({src.year})
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{src.title}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Linked Thesis Chapters/Sections */}
              <div className="space-y-2">
                <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                  Thesis Sections ({inspector.sections.length})
                </h3>
                {inspector.sections.length === 0 ? (
                  <p className="text-slate-400 italic">No thesis sections linked via sources yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {inspector.sections.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => onJumpToSection(sec.id)}
                        className="px-2 py-1 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-semibold text-[11px]"
                      >
                        {sec.sectionNumber} {sec.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Linked Quotes */}
              <div className="space-y-2">
                <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Quote className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  Quotes ({inspector.quotes.length})
                </h3>
                {inspector.quotes.length === 0 ? (
                  <p className="text-slate-400 italic">No quotes tagged with this concept.</p>
                ) : (
                  <div className="space-y-1.5">
                    {inspector.quotes.map((q) => (
                      <div key={q.id} className="p-2 rounded-lg bg-emerald-50/50 border border-emerald-100">
                        <p className="italic text-slate-700 line-clamp-2">“{q.text}”</p>
                        <p className="text-[10px] font-bold text-emerald-800 mt-0.5">
                          {formatAuthorsShort(q.sourceAuthors)} ({q.sourceYear})
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Linked Gaps */}
              {inspector.gaps.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-bold text-amber-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                    Research Gaps ({inspector.gaps.length})
                  </h3>
                  {inspector.gaps.map((g) => (
                    <div key={g.id} className="p-2 rounded-lg bg-amber-50 border border-amber-200">
                      <p className="font-bold text-slate-900">{g.topic}</p>
                      <p className="text-[11px] text-amber-800">
                        {g.currentCoverage}/{g.desiredCoverage} sources ({g.priority})
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Conceptual Edges */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h3 className="font-bold text-slate-800">Network Connections ({inspector.edges.length})</h3>
                {inspector.edges.length === 0 ? (
                  <p className="text-slate-400 italic">No outgoing or incoming connections yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {inspector.edges.map((e) => (
                      <div
                        key={e.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100"
                      >
                        <span className="truncate text-[11px] text-slate-700">
                          <strong>{e.fromName}</strong>{" "}
                          <span className="text-purple-600 italic">{e.label || "→"}</span>{" "}
                          <strong>{e.toName}</strong>
                        </span>
                        <button
                          type="button"
                          aria-label="Remove concept edge"
                          disabled={isPending}
                          onClick={() => startTransition(() => deleteConceptEdge(e.id))}
                          className="text-slate-400 hover:text-rose-600 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <p className="text-slate-400">Select a concept node on the map to inspect it.</p>
          )}
        </div>
      </div>
    </div>
  );
}
