"use client";

import { useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Calendar,
  Target,
  Sparkles,
  Clock,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Award,
  Zap,
  Flame,
  Printer,
  Copy,
  Check,
} from "lucide-react";

interface WordLogItem {
  id: number;
  wordCount: number;
  notes: string | null;
  loggedAt: Date | string;
}

interface ChapterItem {
  id: number;
  number: number;
  title: string;
  targetWords: number;
  actualWords: number;
  sectionsCount: number;
  centrepiecesCount: number;
}

interface MonthPlanItem {
  id: number;
  monthNumber: number;
  yearNumber: number;
  focusTitle: string;
  isCurrent: boolean;
  totalTasks: number;
  completedTasks: number;
  milestoneTitle: string | null;
  isMilestoneAchieved: boolean;
}

export default function AnalyticsClient({
  chapters,
  monthPlans,
  wordLogs,
}: {
  chapters: ChapterItem[];
  monthPlans: MonthPlanItem[];
  wordLogs: WordLogItem[];
}) {
  const [copiedReport, setCopiedReport] = useState(false);

  const totalTargetWords = 90000;
  const totalActualWords = chapters.reduce((a, c) => a + c.actualWords, 0);
  const wordsRemaining = Math.max(0, totalTargetWords - totalActualWords);
  const completionPercentage = Math.round((totalActualWords / totalTargetWords) * 100);

  const activeMonth = monthPlans.find((m) => m.isCurrent)?.monthNumber || 1;
  const monthsRemaining = Math.max(1, 24 - activeMonth + 1);

  // Daily target calculation (assuming ~30 days per month remaining)
  const daysRemaining = monthsRemaining * 30;
  const recommendedDailyPace = Math.ceil(wordsRemaining / daysRemaining);

  // Recent 30-day velocity from logs
  const now = new Date().getTime();
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
  const recentLogs = wordLogs.filter((l) => new Date(l.loggedAt).getTime() >= thirtyDaysAgo);
  const recentWordsLogged = recentLogs.reduce((a, l) => a + l.wordCount, 0);

  // Milestone and Task totals
  const totalMilestones = monthPlans.filter((m) => m.milestoneTitle).length;
  const achievedMilestones = monthPlans.filter((m) => m.isMilestoneAchieved).length;
  const totalTasks = monthPlans.reduce((a, m) => a + m.totalTasks, 0);
  const completedTasks = monthPlans.reduce((a, m) => a + m.completedTasks, 0);

  // Burn-up points for 24 months
  const burnUpData = Array.from({ length: 24 }, (_, i) => {
    const monthNum = i + 1;
    const targetTrajectory = Math.round((totalTargetWords / 24) * monthNum);
    // For months up to current active month, estimate actual progress curve
    let actualTrajectory: number | null = null;
    if (monthNum <= activeMonth) {
      actualTrajectory = Math.round((totalActualWords / activeMonth) * monthNum);
    }

    return {
      month: monthNum,
      target: targetTrajectory,
      actual: actualTrajectory,
    };
  });

  const handleCopyReport = () => {
    let report = `# PhD Thesis Progress & Velocity Report\n`;
    report += `**Candidate:** Dennis Collins | **Institution:** Murdoch University\n`;
    report += `**Project:** Disability Sovereignty, Sonic Citizenship and Disability-Led Radio (Radio DADAA)\n`;
    report += `**Date:** ${new Date().toLocaleDateString("en-AU", { dateStyle: "long" })}\n\n`;

    report += `## 1. Thesis Word Budget\n`;
    report += `- Total Budget: ${totalTargetWords.toLocaleString()} words\n`;
    report += `- Actual Written: ${totalActualWords.toLocaleString()} words (${completionPercentage}%)\n`;
    report += `- Words Remaining: ${wordsRemaining.toLocaleString()} words\n`;
    report += `- Current Active Timeline: Month ${activeMonth} of 24 (Months Remaining: ${monthsRemaining})\n`;
    report += `- Target Daily Writing Pace: ~${recommendedDailyPace} words/day\n\n`;

    report += `## 2. Chapter Breakdown\n`;
    report += `| Chapter | Target | Actual | % Complete |\n`;
    report += `| :--- | :---: | :---: | :---: |\n`;
    for (const ch of chapters) {
      const pct = Math.round((ch.actualWords / ch.targetWords) * 100);
      report += `| Chapter ${ch.number}: ${ch.title} | ${ch.targetWords.toLocaleString()} | ${ch.actualWords.toLocaleString()} | ${pct}% |\n`;
    }

    report += `\n## 3. Milestones & Task Progress\n`;
    report += `- Deliverables Achieved: ${achievedMilestones} / ${totalMilestones} (${Math.round((achievedMilestones / totalMilestones) * 100)}%)\n`;
    report += `- Tasks Completed: ${completedTasks} / ${totalTasks} (${Math.round((completedTasks / totalTasks) * 100)}%)\n`;

    navigator.clipboard.writeText(report);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-indigo-600" />
            <span>PhD Velocity & Progress Analytics</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Burn-up trajectory toward the 90,000-word target, writing pace forecasting, and chapter distribution.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 transition"
          >
            {copiedReport ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700">Copied Report!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-500" />
                <span>Copy Review Report</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-sm transition"
          >
            <Printer className="w-4 h-4 text-slate-300" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* KPI Velocity Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
              <span>Overall Completion</span>
              <Target className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">{completionPercentage}%</span>
              <span className="text-xs text-slate-500 font-medium">of 90k words</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
            <span className="font-bold text-slate-700">{totalActualWords.toLocaleString()}</span> written •{" "}
            <span className="font-bold text-indigo-600">{wordsRemaining.toLocaleString()}</span> remaining
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
              <span>Target Daily Pace</span>
              <Flame className="w-4 h-4 text-amber-500" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">{recommendedDailyPace}</span>
              <span className="text-xs text-slate-500 font-medium">words / day</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
            To complete 90k words across remaining <strong className="text-slate-700">{monthsRemaining} months</strong>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
              <span>Milestones Rate</span>
              <Award className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">{achievedMilestones}</span>
              <span className="text-xs text-slate-500 font-medium">/ {totalMilestones} deliverables</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
            <strong className="text-emerald-600">
              {totalMilestones > 0 ? Math.round((achievedMilestones / totalMilestones) * 100) : 0}%
            </strong>{" "}
            milestones achieved
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
              <span>Timeline Position</span>
              <Clock className="w-4 h-4 text-purple-600" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">Month {activeMonth}</span>
              <span className="text-xs text-slate-500 font-medium">/ 24</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
            Year {activeMonth <= 12 ? "2" : "3"} •{" "}
            <strong className="text-purple-700">{monthsRemaining} months</strong> to submission
          </div>
        </div>
      </div>

      {/* 24-Month Thesis Burn-Up Trajectory Chart */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600" />
              <span>24-Month Thesis Burn-Up Trajectory</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Comparing your actual written words against the scheduled 90,000-word completion curve.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-slate-300" />
              <span className="text-slate-600">Scheduled Target (90k)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-indigo-600" />
              <span className="text-indigo-600">Actual Words</span>
            </div>
          </div>
        </div>

        {/* Responsive Visual SVG Burn-Up Line Chart */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[650px] h-64 relative flex flex-col justify-between py-2">
            {/* Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
              <div className="border-b border-dashed border-slate-400 w-full" />
              <div className="border-b border-dashed border-slate-400 w-full" />
              <div className="border-b border-dashed border-slate-400 w-full" />
              <div className="border-b border-dashed border-slate-400 w-full" />
            </div>

            {/* Target 90k Badge */}
            <div className="absolute top-0 right-2 bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded">
              90,000 Words Target
            </div>

            {/* SVG Visual Lines */}
            <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 220" preserveAspectRatio="none">
              <defs>
                <linearGradient id="gradActual" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Target Scheduled Line (straight diagonal to 90k) */}
              <line
                x1="20"
                y1="210"
                x2="980"
                y2="20"
                stroke="#94a3b8"
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />

              {/* Actual Line up to Active Month */}
              {burnUpData
                .filter((d) => d.actual !== null)
                .map((d, idx, arr) => {
                  if (idx === 0) return null;
                  const prev = arr[idx - 1];
                  const x1 = 20 + ((prev.month - 1) / 23) * 960;
                  const y1 = 210 - (prev.actual! / totalTargetWords) * 190;
                  const x2 = 20 + ((d.month - 1) / 23) * 960;
                  const y2 = 210 - (d.actual! / totalTargetWords) * 190;

                  return (
                    <g key={d.month}>
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#4f46e5" strokeWidth="3.5" />
                      <circle cx={x2} cy={y2} r="5" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
                    </g>
                  );
                })}

              {/* Origin Circle */}
              <circle cx="20" cy="210" r="4" fill="#94a3b8" />
            </svg>

            {/* X-Axis Month Markers */}
            <div className="flex justify-between text-[10px] font-semibold text-slate-400 pt-2 border-t border-slate-200">
              <span>Month 1 (Year 2)</span>
              <span>Month 6</span>
              <span>Month 12 (Midpoint)</span>
              <span>Month 18</span>
              <span>Month 24 (Submission)</span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-600 gap-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>
              At your current milestone in <strong>Month {activeMonth}</strong>, your recommended pace is{" "}
              <strong className="text-indigo-600">{recommendedDailyPace} words per day</strong> to reach 90,000 words comfortably.
            </span>
          </div>

          <Link
            href="/word-budget"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 shrink-0"
          >
            <span>Log Writing Today</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Chapter Breakdown & Readiness Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex justify-between items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">Chapter Velocity & Allocation Summary</h2>
            <p className="text-xs text-slate-500 mt-0.5">Progress toward each chapter's budgeted word quota</p>
          </div>
          <Link
            href="/word-budget"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <span>Word Budget Tree</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 text-xs uppercase font-semibold">
              <tr>
                <th className="py-3 px-6">Chapter</th>
                <th className="py-3 px-6 text-right">Target</th>
                <th className="py-3 px-6 text-right">Written</th>
                <th className="py-3 px-6 text-right">Remaining</th>
                <th className="py-3 px-6 text-center">% Done</th>
                <th className="py-3 px-6 text-center">Centrepieces</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {chapters.map((ch) => {
                const pct = Math.round((ch.actualWords / ch.targetWords) * 100);
                const rem = Math.max(0, ch.targetWords - ch.actualWords);

                return (
                  <tr key={ch.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-6 font-bold text-slate-900">
                      Chapter {ch.number}: {ch.title}
                    </td>
                    <td className="py-3.5 px-6 text-right font-medium text-slate-800">
                      {ch.targetWords.toLocaleString()} w
                    </td>
                    <td className="py-3.5 px-6 text-right font-bold text-indigo-600">
                      {ch.actualWords.toLocaleString()} w
                    </td>
                    <td className="py-3.5 px-6 text-right text-slate-500">
                      {rem > 0 ? `${rem.toLocaleString()} w` : "Target Met"}
                    </td>
                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-2 justify-center">
                        <div className="w-16 bg-slate-100 rounded-full h-1.5">
                          <div
                            className="bg-indigo-600 h-1.5 rounded-full"
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                        <span className="font-semibold text-slate-700 w-8 text-right">{pct}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      {ch.centrepiecesCount > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          <Sparkles className="w-3 h-3 text-amber-600" />
                          {ch.centrepiecesCount} Centrepiece{ch.centrepiecesCount > 1 ? "s" : ""}
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
