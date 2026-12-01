"use client";

import { useMemo } from "react";
import { LiteratureMatrixPayload } from "./types";
import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Clock,
  FileCheck2,
  Layers,
  Plus,
  Sparkles,
  TrendingUp,
} from "lucide-react";

interface LiteratureDashboardTabProps {
  data: LiteratureMatrixPayload;
  onNavigateTab: (tab: string) => void;
  onOpenAddSource: () => void;
  onSelectConceptFilter: (conceptId: number) => void;
  onSelectChapterFilter: (chapterNumber: number | "unused") => void;
}

export default function LiteratureDashboardTab({
  data,
  onNavigateTab,
  onOpenAddSource,
  onSelectConceptFilter,
  onSelectChapterFilter,
}: LiteratureDashboardTabProps) {
  const stats = useMemo(() => {
    const total = data.sources.length;
    const readOrBeyond = data.sources.filter((s) =>
      ["Read", "Cited", "Integrated"].includes(s.readStatus)
    ).length;
    const citedOrBeyond = data.sources.filter((s) =>
      ["Cited", "Integrated"].includes(s.readStatus)
    ).length;
    const integrated = data.sources.filter((s) => s.readStatus === "Integrated").length;
    const remaining = data.sources.filter((s) =>
      ["To Read", "Reading"].includes(s.readStatus)
    ).length;

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const addedThisMonth = data.sources.filter((s) => new Date(s.createdAt) >= monthStart).length;
    const readThisMonth = data.sources.filter(
      (s) => s.readAt && new Date(s.readAt) >= monthStart
    ).length;
    const citedThisMonth = data.sources.filter(
      (s) => s.citedAt && new Date(s.citedAt) >= monthStart
    ).length;

    return {
      total,
      readOrBeyond,
      citedOrBeyond,
      integrated,
      remaining,
      addedThisMonth,
      readThisMonth,
      citedThisMonth,
    };
  }, [data.sources]);

  // Literature by Chapter + Unused Sources
  const chapterBreakdown = useMemo(() => {
    const sectionToChapter = new Map<number, number>();
    for (const ch of data.chapters) {
      for (const sec of ch.sections) {
        sectionToChapter.set(sec.id, ch.number);
      }
    }

    const counts = data.chapters.map((ch) => {
      const count = data.sources.filter((src) =>
        src.sectionIds.some((secId) => sectionToChapter.get(secId) === ch.number)
      ).length;
      return { number: ch.number, title: ch.title, count };
    });

    const unusedCount = data.sources.filter(
      (src) => src.sectionIds.length === 0 && src.subsectionIds.length === 0
    ).length;

    return { counts, unusedCount };
  }, [data.chapters, data.sources]);

  // Concepts sorted by source count descending
  const conceptCounts = useMemo(() => {
    return [...data.concepts].sort((a, b) => b.sourceIds.length - a.sourceIds.length);
  }, [data.concepts]);

  // Gap Warnings: concepts below target coverage (prioritizing core concepts & biggest deficits)
  const gapWarnings = useMemo(() => {
    return data.concepts
      .map((c) => {
        const current = c.sourceIds.length;
        const ratio = c.targetSources > 0 ? current / c.targetSources : 1;
        const level =
          ratio < 0.35
            ? "Expand Literature"
            : ratio < 0.7
              ? "Moderate Coverage"
              : "Strong Coverage";
        return { ...c, current, ratio, level };
      })
      .filter((c) => c.level !== "Strong Coverage")
      .sort((a, b) => a.ratio - b.ratio)
      .slice(0, 6);
  }, [data.concepts]);

  const maxConceptCount = Math.max(1, ...conceptCounts.map((c) => c.sourceIds.length));

  return (
    <div className="space-y-6">
      {/* Core 5 KPI Cards from LiteratureMatrix.md */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Sources</span>
            <BookOpen className="w-4 h-4 text-indigo-600" aria-hidden="true" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-2">{stats.total}</p>
          <p className="text-[11px] text-slate-400 mt-1">{data.quotes.length} saved quotes</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Sources Read</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-700 mt-2">{stats.readOrBeyond}</p>
          <p className="text-[11px] text-slate-400 mt-1">
            {stats.total > 0 ? Math.round((stats.readOrBeyond / stats.total) * 100) : 0}% of library
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Sources Cited</span>
            <BookMarked className="w-4 h-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="text-3xl font-extrabold text-blue-700 mt-2">{stats.citedOrBeyond}</p>
          <p className="text-[11px] text-slate-400 mt-1">Used in thesis drafts</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Sources Integrated</span>
            <FileCheck2 className="w-4 h-4 text-purple-600" aria-hidden="true" />
          </div>
          <p className="text-3xl font-extrabold text-purple-700 mt-2">{stats.integrated}</p>
          <p className="text-[11px] text-slate-400 mt-1">Woven into argument</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Sources Remaining</span>
            <Clock className="w-4 h-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="text-3xl font-extrabold text-amber-700 mt-2">{stats.remaining}</p>
          <p className="text-[11px] text-slate-400 mt-1">To Read &amp; Reading</p>
        </div>
      </div>

      {/* Reading Activity This Month + Gap Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Reading Activity This Month */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                Reading Activity This Month
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab("workflow")}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                Reading Queue <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Monthly goal: <strong className="text-slate-700">{data.monthlyGoal} articles</strong>
            </p>

            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                <p className="text-2xl font-extrabold text-slate-900">{stats.addedThisMonth}</p>
                <p className="text-[11px] font-medium text-slate-500 mt-0.5">Added</p>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100 text-center">
                <p className="text-2xl font-extrabold text-emerald-700">{stats.readThisMonth}</p>
                <p className="text-[11px] font-medium text-emerald-700 mt-0.5">Read</p>
              </div>
              <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-100 text-center">
                <p className="text-2xl font-extrabold text-indigo-700">{stats.citedThisMonth}</p>
                <p className="text-[11px] font-medium text-indigo-700 mt-0.5">Cited</p>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 font-medium">Monthly Reading Goal Progress</span>
                <span className="font-bold text-indigo-600">
                  {stats.readThisMonth} / {data.monthlyGoal} (
                  {Math.min(100, Math.round((stats.readThisMonth / Math.max(1, data.monthlyGoal)) * 100))}%)
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5">
                <div
                  className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (stats.readThisMonth / Math.max(1, data.monthlyGoal)) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenAddSource}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Source
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("network")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold rounded-lg transition"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Concept Network
            </button>
          </div>
        </div>

        {/* Gap Warnings */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" aria-hidden="true" />
                Literature Gap Warnings
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Concepts needing deeper citation coverage relative to your thesis targets.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("gaps")}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              Gap Tracker <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {gapWarnings.map((w) => {
              const isSevere = w.level === "Expand Literature";
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onSelectConceptFilter(w.id)}
                  className={`text-left p-3.5 rounded-xl border transition hover:shadow-sm ${
                    isSevere
                      ? "bg-amber-50/70 border-amber-200 hover:border-amber-300"
                      : "bg-slate-50 border-slate-200 hover:border-indigo-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-xs text-slate-900">{w.name}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        isSevere ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {w.level}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {w.current} {w.current === 1 ? "source" : "sources"} / target {w.targetSources}
                  </p>
                  <div className="w-full bg-white/90 rounded-full h-1.5 mt-2 overflow-hidden border border-slate-200/60">
                    <div
                      className={`h-1.5 rounded-full ${isSevere ? "bg-rose-500" : "bg-amber-500"}`}
                      style={{ width: `${Math.min(100, Math.round(w.ratio * 100))}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Literature by Concept & Literature by Chapter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Literature by Concept */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                Literature by Concept
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any concept to filter the Literature Matrix.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("concepts")}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Manage Concepts
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
            {conceptCounts.map((c) => {
              const count = c.sourceIds.length;
              const widthPct = Math.round((count / maxConceptCount) * 100);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectConceptFilter(c.id)}
                  className="text-left p-2.5 rounded-lg border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/40 transition"
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-800 truncate pr-2">{c.name}</span>
                    <span className="font-bold text-indigo-700 shrink-0">{count}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full ${c.category === "Emerging" ? "bg-purple-500" : "bg-indigo-600"}`}
                      style={{ width: `${Math.max(count > 0 ? 8 : 0, widthPct)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Literature by Chapter */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Literature by Chapter</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Sources mapped across all 7 thesis chapters.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("thesis-mapping")}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Thesis Mapping
            </button>
          </div>

          <div className="space-y-2">
            {chapterBreakdown.counts.map((ch) => (
              <button
                key={ch.number}
                type="button"
                onClick={() => onSelectChapterFilter(ch.number)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-100 hover:border-indigo-200 hover:bg-slate-50 transition text-left"
              >
                <div className="min-w-0 pr-3">
                  <span className="text-xs font-bold text-slate-900">Chapter {ch.number}</span>
                  <p className="text-[11px] text-slate-500 truncate">{ch.title}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                    ch.count > 0 ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {ch.count} {ch.count === 1 ? "source" : "sources"}
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => onSelectChapterFilter("unused")}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-dashed border-amber-300 bg-amber-50/40 hover:bg-amber-50 transition text-left"
            >
              <div>
                <span className="text-xs font-bold text-amber-900">Unused / Unmapped Sources</span>
                <p className="text-[11px] text-amber-700">Not linked to any chapter yet</p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                {chapterBreakdown.unusedCount}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
