"use client";

import Link from "next/link";
import { BarChart2, BookOpen, ArrowUpRight } from "lucide-react";

interface ChapterStat {
  id: number;
  number: number;
  title: string;
  targetWords: number;
  actualWords: number;
  percentageOfThesis: number; // e.g. 24.4%
}

export default function ChapterDistributionChart({ chapters }: { chapters: ChapterStat[] }) {
  const totalTarget = chapters.reduce((a, c) => a + c.targetWords, 0); // 90,000
  const totalActual = chapters.reduce((a, c) => a + c.actualWords, 0);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-indigo-600" />
            <span>Thesis Word Budget Distribution</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Breakdown of the 90,000-word target across all 7 chapters
          </p>
        </div>
        <div className="text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-2">
          <span>Global Progress:</span>
          <span className="text-indigo-600 font-bold">
            {totalTarget > 0 ? Math.round((totalActual / totalTarget) * 100) : 0}%
          </span>
        </div>
      </div>

      {/* Visual Stacked Proportional Bar */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
          Target Proportions (% of 90,000 Words)
        </div>
        <div className="w-full h-7 rounded-lg overflow-hidden flex shadow-inner bg-slate-100 p-0.5 gap-0.5">
          {chapters.map((ch, idx) => {
            const colors = [
              "bg-blue-500",
              "bg-indigo-600",
              "bg-purple-600",
              "bg-emerald-600",
              "bg-teal-600",
              "bg-amber-500",
              "bg-slate-700",
            ];
            const color = colors[idx % colors.length];
            const pct = (ch.targetWords / totalTarget) * 100;

            return (
              <div
                key={ch.id}
                style={{ width: `${pct}%` }}
                className={`${color} h-full relative group cursor-pointer transition hover:opacity-90 flex items-center justify-center text-[10px] text-white font-bold truncate px-1`}
                title={`Ch ${ch.number}: ${ch.title} (${ch.targetWords.toLocaleString()} words / ${pct.toFixed(1)}%)`}
              >
                <span>Ch {ch.number}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chapter Bars List */}
      <div className="space-y-3.5">
        {chapters.map((ch) => {
          const chPercent = ch.targetWords > 0 ? Math.round((ch.actualWords / ch.targetWords) * 100) : 0;
          const share = ((ch.targetWords / totalTarget) * 100).toFixed(1);

          return (
            <div key={ch.id} className="group">
              <div className="flex justify-between items-center text-xs mb-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800">
                    Chapter {ch.number}: {ch.title}
                  </span>
                  <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded font-medium">
                    {share}% of thesis
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-600">
                    <strong className="text-slate-900">{ch.actualWords.toLocaleString()}</strong> /{" "}
                    {ch.targetWords.toLocaleString()} w
                  </span>
                  <span className="font-bold text-indigo-600 w-10 text-right">{chPercent}%</span>
                </div>
              </div>

              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(chPercent, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
