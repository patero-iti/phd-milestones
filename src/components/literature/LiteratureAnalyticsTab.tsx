"use client";

import { useMemo } from "react";
import { IMPORTANCE_LABELS, LiteratureMatrixPayload, READ_STATUSES } from "./types";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, PieChart as PieIcon, TrendingUp } from "lucide-react";

interface LiteratureAnalyticsTabProps {
  data: LiteratureMatrixPayload;
}

const STATUS_COLORS = ["#94a3b8", "#f59e0b", "#10b981", "#3b82f6", "#7c3aed"];

export default function LiteratureAnalyticsTab({ data }: LiteratureAnalyticsTabProps) {
  const analytics = useMemo(() => {
    // 1. Sources by Year
    const yearMap = new Map<number, number>();
    for (const s of data.sources) {
      yearMap.set(s.year, (yearMap.get(s.year) || 0) + 1);
    }
    const byYear = [...yearMap.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([year, count]) => ({ year: String(year), count }));

    // 2. Sources by Concept (top 12)
    const byConcept = [...data.concepts]
      .sort((a, b) => b.sourceIds.length - a.sourceIds.length)
      .slice(0, 12)
      .map((c) => ({
        name: c.name.length > 22 ? `${c.name.slice(0, 20)}…` : c.name,
        fullName: c.name,
        sources: c.sourceIds.length,
        target: c.targetSources,
      }));

    // 3. Sources by Chapter
    const byChapter = data.chapters.map((ch) => {
      const chSecIds = new Set(ch.sections.map((s) => s.id));
      const count = data.sources.filter((s) =>
        s.sectionIds.some((id) => chSecIds.has(id))
      ).length;
      return {
        name: `Ch ${ch.number}`,
        title: ch.title,
        sources: count,
      };
    });

    // 4. Read Status Breakdown
    const byStatus = READ_STATUSES.map((status, idx) => ({
      name: status,
      value: data.sources.filter((s) => s.readStatus === status).length,
      color: STATUS_COLORS[idx],
    }));

    // 5. Importance Rating Distribution
    const byImportance = [5, 4, 3, 2, 1].map((rating) => ({
      label: `${rating} — ${IMPORTANCE_LABELS[rating]}`,
      count: data.sources.filter((s) => s.importance === rating).length,
    }));

    return { byYear, byConcept, byChapter, byStatus, byImportance };
  }, [data.sources, data.concepts, data.chapters]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Read Status Breakdown */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-purple-600" aria-hidden="true" />
            Read Status Breakdown
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.byStatus.filter((s) => s.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {analytics.byStatus
                      .filter((s) => s.value > 0)
                      .map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 text-xs">
              {analytics.byStatus.map((st) => (
                <div key={st.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: st.color }}
                    />
                    <span className="font-semibold text-slate-700">{st.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">{st.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sources by Chapter */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-600" aria-hidden="true" />
            Sources by Thesis Chapter
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.byChapter} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="sources" name="Mapped Sources" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Sources by Concept */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            Sources by Concept vs. Target Coverage (Top 12)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare actual source coverage against your doctoral conceptual targets.
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.byConcept} margin={{ top: 8, right: 16, left: -12, bottom: 48 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="name"
                angle={-28}
                textAnchor="end"
                interval={0}
                tick={{ fontSize: 11 }}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="sources" name="Current Sources" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              <Bar dataKey="target" name="Target Sources" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row: Sources by Year + Importance Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" aria-hidden="true" />
            Sources by Publication Year
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.byYear} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Publications" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Importance Rating Distribution</h2>
          <div className="space-y-3 text-xs pt-2">
            {analytics.byImportance.map((item) => {
              const pct =
                data.sources.length > 0 ? Math.round((item.count / data.sources.length) * 100) : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>{item.label}</span>
                    <span className="text-slate-900">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className="bg-amber-500 h-2 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
