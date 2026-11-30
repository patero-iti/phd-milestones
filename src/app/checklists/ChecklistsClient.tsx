"use client";

import { useState } from "react";
import InteractiveCheckbox from "@/components/TaskCheckbox";
import {
  CheckSquare,
  ShieldCheck,
  Award,
  Copy,
  Printer,
  Check,
  Filter,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface Item {
  id: number;
  category: string | null;
  title: string;
  isCompleted: boolean;
}

interface Group {
  id: number;
  groupKey: string;
  title: string;
  items: Item[];
}

export default function ChecklistsClient({ groups }: { groups: Group[] }) {
  const [activeGroupKey, setActiveGroupKey] = useState<string>(
    groups[0]?.groupKey || "YEAR_2_CHECKPOINT"
  );
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "completed">("all");
  const [copiedSuccess, setCopiedSuccess] = useState(false);

  const activeGroup = groups.find((g) => g.groupKey === activeGroupKey);

  const categories = Array.from(
    new Set(activeGroup?.items.map((i) => i.category || "General") || [])
  );

  const totalItems = activeGroup?.items.length || 0;
  const completedItems = activeGroup?.items.filter((i) => i.isCompleted).length || 0;
  const readinessPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const handleCopyReport = () => {
    if (!activeGroup) return;

    let md = `# PhD Thesis Quality & Audit Report: ${activeGroup.title}\n`;
    md += `**Candidate:** Dennis Collins | **Institution:** Murdoch University\n`;
    md += `**Project:** Disability Sovereignty & Sonic Citizenship at Radio DADAA\n`;
    md += `**Overall Audit Readiness:** ${readinessPercent}% (${completedItems}/${totalItems} criteria met)\n`;
    md += `**Date:** ${new Date().toLocaleDateString("en-AU", { dateStyle: "long" })}\n\n`;

    for (const cat of categories) {
      md += `### ${cat}\n`;
      const catItems = activeGroup.items.filter((i) => (i.category || "General") === cat);
      for (const item of catItems) {
        md += `- [${item.isCompleted ? "x" : " "}] ${item.title}\n`;
      }
      md += `\n`;
    }

    navigator.clipboard.writeText(md);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner (hidden on print) */}
      <div className="print:hidden bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-600" />
            <span>Master Quality & Submission Audits</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Formal criteria for annual checkpoints, chapter sign-offs, and pre-submission examination readiness.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 transition"
          >
            {copiedSuccess ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700">Audit Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-500" />
                <span>Copy Audit Report</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-sm transition"
          >
            <Printer className="w-4 h-4 text-slate-300" />
            <span>Print Audit</span>
          </button>
        </div>
      </div>

      {/* Group Tabs & Filter Bar (hidden on print) */}
      <div className="print:hidden bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Audit Group Selector */}
        <div className="flex flex-wrap gap-2">
          {groups.map((group) => {
            const completed = group.items.filter((i) => i.isCompleted).length;
            const total = group.items.length;
            const isActive = group.groupKey === activeGroupKey;

            return (
              <button
                key={group.id}
                onClick={() => setActiveGroupKey(group.groupKey)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                }`}
              >
                <span>{group.title}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                    isActive ? "bg-indigo-700 text-indigo-100" : "bg-white text-slate-500"
                  }`}
                >
                  {completed}/{total}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400 font-medium mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          <button
            type="button"
            onClick={() => setFilterStatus("all")}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition ${
              filterStatus === "all" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus("pending")}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition ${
              filterStatus === "pending" ? "bg-amber-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Pending
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus("completed")}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition ${
              filterStatus === "completed" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Completed
          </button>
        </div>
      </div>

      {/* Active Audit Group Workspace */}
      {activeGroup && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
          {/* Header & Readiness Gauge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 px-2.5 py-1 rounded">
                Formal Audit Record
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-2">{activeGroup.title}</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Murdoch University Doctoral Quality Standards • Dennis Collins
              </p>
            </div>

            {/* Readiness Score Progress Widget */}
            <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Readiness Score
                </div>
                <div className="text-lg font-bold text-slate-900">
                  <span className="text-indigo-600">{completedItems}</span> / {totalItems} criteria
                </div>
              </div>
              <div className="w-24 bg-slate-200 rounded-full h-2.5">
                <div
                  className="bg-indigo-600 h-2.5 rounded-full transition-all"
                  style={{ width: `${readinessPercent}%` }}
                />
              </div>
              <span className="text-sm font-extrabold text-indigo-600">{readinessPercent}%</span>
            </div>
          </div>

          {/* Categorized Criteria Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {categories.map((category) => {
              const allCategoryItems = activeGroup.items.filter(
                (i) => (i.category || "General") === category
              );

              const visibleItems = allCategoryItems.filter((item) => {
                if (filterStatus === "pending") return !item.isCompleted;
                if (filterStatus === "completed") return item.isCompleted;
                return true;
              });

              const categoryCompleted = allCategoryItems.filter((i) => i.isCompleted).length;

              return (
                <div key={category} className="space-y-3">
                  <div className="flex items-center justify-between bg-indigo-50/70 px-3 py-1.5 rounded-md border border-indigo-100">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-800">
                      {category}
                    </h3>
                    <span className="text-[11px] font-semibold text-indigo-600">
                      {categoryCompleted}/{allCategoryItems.length}
                    </span>
                  </div>

                  <div className="space-y-2.5 pl-1">
                    {visibleItems.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-1">No items match current filter.</p>
                    ) : (
                      visibleItems.map((item) => (
                        <InteractiveCheckbox
                          key={item.id}
                          id={item.id}
                          initialChecked={item.isCompleted}
                          type="checklist"
                          label={item.title}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
