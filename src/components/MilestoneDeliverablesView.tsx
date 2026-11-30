"use client";

import { useTransition } from "react";
import { toggleMilestone } from "@/app/actions";
import { Target, CheckCircle2, Circle, Calendar, ArrowRight } from "lucide-react";
import Link from "next/link";

interface MilestoneItem {
  id: number;
  monthPlanId: number;
  title: string;
  isAchieved: boolean;
  achievedAt: Date | string | null;
  monthNumber: number;
  yearNumber: number;
  focusTitle: string;
}

export default function MilestoneDeliverablesView({
  milestones,
}: {
  milestones: MilestoneItem[];
}) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = (id: number, currentStatus: boolean) => {
    startTransition(async () => {
      await toggleMilestone(id, !currentStatus);
    });
  };

  const achievedCount = milestones.filter((m) => m.isAchieved).length;
  const totalCount = milestones.length;
  const completionRate = totalCount > 0 ? Math.round((achievedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Overview Stat Bar */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Target className="w-5 h-5 text-amber-500" />
            <span>25 Master Deliverables & Milestones Pipeline</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Key outputs required across the 24 months of Year 2 and Year 3.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 px-4 py-2 rounded-lg">
          <div className="text-right">
            <div className="text-xs text-slate-500 font-medium">Achieved Deliverables</div>
            <div className="text-sm font-bold text-slate-900">
              <span className="text-amber-600 font-extrabold">{achievedCount}</span> / {totalCount}
            </div>
          </div>
          <div className="w-20 bg-slate-200 rounded-full h-2">
            <div
              className="bg-amber-500 h-2 rounded-full transition-all"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <span className="text-xs font-bold text-amber-600">{completionRate}%</span>
        </div>
      </div>

      {/* Deliverables Chronological List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
        {milestones.map((ms, index) => {
          return (
            <div
              key={ms.id}
              className={`p-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition ${
                ms.isAchieved ? "bg-amber-50/20" : ""
              }`}
            >
              <div className="flex items-center gap-3.5">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggle(ms.id, ms.isAchieved)}
                  className={`w-6 h-6 rounded-md flex items-center justify-center border transition ${
                    ms.isAchieved
                      ? "bg-amber-500 border-amber-600 text-white shadow-sm"
                      : "border-slate-300 hover:border-amber-500 bg-white"
                  }`}
                  title={ms.isAchieved ? "Mark as pending" : "Mark as achieved"}
                >
                  {ms.isAchieved ? (
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300" />
                  )}
                </button>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">#{index + 1}</span>
                    <span
                      className={`text-sm font-bold ${
                        ms.isAchieved ? "line-through text-slate-400" : "text-slate-900"
                      }`}
                    >
                      {ms.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                    <span className="font-semibold text-indigo-600">Month {ms.monthNumber}</span>
                    <span>•</span>
                    <span className="text-slate-400">Year {ms.yearNumber}</span>
                    <span>•</span>
                    <span className="truncate max-w-md">{ms.focusTitle}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    ms.isAchieved
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {ms.isAchieved ? "Achieved" : "Pending"}
                </span>

                <Link
                  href={`/supervisor?month=${ms.monthNumber}`}
                  className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-md transition"
                  title="Prepare Supervisor Meeting for this milestone"
                >
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
