import { prisma } from "@/lib/prisma";
import Link from "next/link";
import QuickLogModal from "@/components/QuickLogModal";
import ChapterDistributionChart from "@/components/ChapterDistributionChart";
import InteractiveCheckbox from "@/components/TaskCheckbox";
import {
  BookOpen,
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Target,
  Award,
  Star,
  Users,
  FileText,
  Library,
  Quote,
  GitBranch,
  AlertTriangle,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const chapters = await prisma.chapter.findMany({
    include: {
      sections: {
        include: {
          subsections: true,
        },
      },
    },
    orderBy: { orderIndex: "asc" },
  });

  const centrepieces = await prisma.section.findMany({
    where: { isCentrepiece: true },
    include: {
      chapter: true,
      subsections: true,
      _count: { select: { literatureSources: true, quotes: true } },
    },
    orderBy: { sectionNumber: "asc" },
  });

  const [litSources, litQuotesCount, litOpenGapsCount, litConceptsCount] = await Promise.all([
    prisma.literatureSource.findMany({ select: { readStatus: true } }),
    prisma.literatureQuote.count(),
    prisma.researchGap.count({ where: { status: { not: "Addressed" } } }),
    prisma.literatureConcept.count(),
  ]);

  const litTotal = litSources.length;
  const litRead = litSources.filter((s) => ["Read", "Cited", "Integrated"].includes(s.readStatus)).length;
  const litIntegrated = litSources.filter((s) => s.readStatus === "Integrated").length;

  const monthPlans = await prisma.monthPlan.findMany({
    include: {
      tasks: true,
      milestones: true,
      supervisorGoals: true,
    },
    orderBy: { monthNumber: "asc" },
  });

  // Calculate Aggregates
  const totalTargetWords = chapters.reduce((acc, c) => acc + c.targetWords, 0); // 90,000
  const totalActualWords = chapters.reduce(
    (acc, c) => acc + c.sections.reduce((sAcc, s) => sAcc + s.actualWords, 0),
    0
  );
  const overallPercentage = totalTargetWords > 0 ? Math.round((totalActualWords / totalTargetWords) * 100) : 0;

  const totalTasks = monthPlans.reduce((acc, m) => acc + m.tasks.length, 0);
  const completedTasks = monthPlans.reduce(
    (acc, m) => acc + m.tasks.filter((t) => t.isCompleted).length,
    0
  );

  const totalMilestones = monthPlans.reduce((acc, m) => acc + m.milestones.length, 0);
  const achievedMilestones = monthPlans.reduce(
    (acc, m) => acc + m.milestones.filter((ms) => ms.isAchieved).length,
    0
  );

  const nextUpcomingMilestones = monthPlans
    .flatMap((m) =>
      m.milestones
        .filter((ms) => !ms.isAchieved)
        .map((ms) => ({ ...ms, monthNumber: m.monthNumber, focus: m.focusTitle }))
    )
    .slice(0, 3);

  // Chapter statistics for chart
  const chapterChartData = chapters.map((ch) => ({
    id: ch.id,
    number: ch.number,
    title: ch.title,
    targetWords: ch.targetWords,
    actualWords: ch.sections.reduce((a, s) => a + s.actualWords, 0),
    percentageOfThesis: totalTargetWords > 0 ? (ch.targetWords / totalTargetWords) * 100 : 0,
  }));

  const currentMonth = monthPlans.find((m) => m.isCurrent) || monthPlans[0];

  return (
    <div className="space-y-10">
      {/* Top Banner / Welcome */}
      <div className="bg-gradient-to-r from-navy-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/30 text-indigo-200 text-xs font-semibold mb-4 backdrop-blur-sm border border-indigo-400/20">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span>PhD Thesis & Milestone Management</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Thesis Completion Command Center
          </h1>
          <p className="mt-3 text-slate-300 text-sm leading-relaxed">
            Case Study: <strong className="text-white">Radio DADAA</strong>. Tracking 90,000 words across 7 chapters, 24-month supervisory milestones, and the six core intellectual centrepieces of your doctoral contribution.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-medium">
            <QuickLogModal chapters={chapters} buttonText="Quick Log Session" />
            <Link
              href="/literature"
              className="inline-flex items-center gap-2 bg-purple-600/80 hover:bg-purple-500 text-white px-4 py-2.5 rounded-lg backdrop-blur-sm border border-purple-400/30 transition font-semibold"
            >
              <Library className="w-4 h-4" />
              <span>Literature Matrix</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/word-budget"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-lg backdrop-blur-sm border border-white/10 transition"
            >
              <BookOpen className="w-4 h-4" />
              <span>Full Word Budget Tree</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/roadmap"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-lg backdrop-blur-sm border border-white/10 transition"
            >
              <Calendar className="w-4 h-4" />
              <span>24-Month Roadmap</span>
            </Link>
            <Link
              href="/analytics"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-lg backdrop-blur-sm border border-white/10 transition"
            >
              <TrendingUp className="w-4 h-4" />
              <span>Velocity Analytics</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-500 text-sm font-medium">
              <span>Words Written</span>
              <TrendingUp className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{totalActualWords.toLocaleString()}</span>
              <span className="text-xs text-slate-500">/ {totalTargetWords.toLocaleString()} target</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-600 mb-1">
              <span>Thesis Word Budget</span>
              <span className="font-semibold text-indigo-600">{overallPercentage}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div
                className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(overallPercentage, 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-500 text-sm font-medium">
              <span>24-Month Tasks</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{completedTasks}</span>
              <span className="text-xs text-slate-500">/ {totalTasks} tasks</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-600 mb-1">
              <span>Task Progress</span>
              <span className="font-semibold text-emerald-600">
                {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div
                className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-500 text-sm font-medium">
              <span>Milestones Achieved</span>
              <Award className="w-4 h-4 text-amber-500" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{achievedMilestones}</span>
              <span className="text-xs text-slate-500">/ {totalMilestones} deliverables</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-600 mb-1">
              <span>Milestone Rate</span>
              <span className="font-semibold text-amber-600">
                {totalMilestones > 0 ? Math.round((achievedMilestones / totalMilestones) * 100) : 0}%
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div
                className="bg-amber-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${totalMilestones > 0 ? (achievedMilestones / totalMilestones) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-500 text-sm font-medium">
              <span>Next Upcoming Milestone</span>
              <Target className="w-4 h-4 text-purple-600" />
            </div>
            <div className="mt-2">
              {nextUpcomingMilestones[0] ? (
                <div>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-purple-100 text-purple-700">
                    Month {nextUpcomingMilestones[0].monthNumber}
                  </span>
                  <p className="text-sm font-bold text-slate-900 mt-1 line-clamp-2">
                    {nextUpcomingMilestones[0].title}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-slate-500">All milestones achieved! 🎉</p>
              )}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs">
            <Link href="/roadmap" className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1">
              View full 24-month roadmap <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Current Month Active Spotlight */}
      {currentMonth && (
        <div className="bg-white rounded-2xl border-2 border-indigo-600 shadow-md p-6 sm:p-7 relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[11px] font-bold px-3 py-1 rounded-bl-xl flex items-center gap-1.5 shadow-sm">
            <Star className="w-3.5 h-3.5 fill-white text-white" />
            <span>Active Priority Month</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-150 px-2.5 py-1 rounded-md">
                  Month {currentMonth.monthNumber}
                </span>
                <span className="text-xs font-medium text-slate-400">
                  Year {currentMonth.yearNumber} Timeline
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
                {currentMonth.focusTitle}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={`/supervisor?month=${currentMonth.monthNumber}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold rounded-lg transition"
              >
                <Users className="w-4 h-4 text-purple-600" />
                <span>Supervisor Prep Sheet</span>
              </Link>
              <Link
                href="/roadmap"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition shadow-sm"
              >
                <span>Full Roadmap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Writing & Research Tasks */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                <span>Immediate Writing Tasks ({currentMonth.tasks.filter((t) => t.isCompleted).length}/{currentMonth.tasks.length})</span>
              </h3>
              <div className="space-y-2 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
                {currentMonth.tasks.map((task) => (
                  <InteractiveCheckbox
                    key={task.id}
                    id={task.id}
                    initialChecked={task.isCompleted}
                    type="task"
                    label={task.title}
                  />
                ))}
              </div>
            </div>

            {/* Target Milestone Deliverable & Goals */}
            <div className="space-y-4">
              {currentMonth.milestones[0] && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1.5 mb-2">
                    <Target className="w-4 h-4 text-amber-600" />
                    <span>Target Milestone Deliverable</span>
                  </h3>
                  <div className="bg-amber-50/60 border border-amber-200/80 p-3.5 rounded-xl">
                    <InteractiveCheckbox
                      id={currentMonth.milestones[0].id}
                      initialChecked={currentMonth.milestones[0].isAchieved}
                      type="milestone"
                      label={currentMonth.milestones[0].title}
                    />
                  </div>
                </div>
              )}

              {currentMonth.supervisorGoals.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-purple-600 flex items-center gap-1.5 mb-2">
                    <FileText className="w-4 h-4 text-purple-600" />
                    <span>Key Meeting Discussion Goals</span>
                  </h3>
                  <div className="space-y-1.5 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
                    {currentMonth.supervisorGoals.slice(0, 3).map((goal) => (
                      <InteractiveCheckbox
                        key={goal.id}
                        id={goal.id}
                        initialChecked={goal.isDiscussed}
                        type="goal"
                        label={goal.goalText}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Literature Matrix Pulse Card */}
      <div className="bg-white rounded-2xl border border-indigo-200/80 shadow-sm p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              <Library className="w-3.5 h-3.5" />
              Literature Matrix
            </span>
            <span className="text-xs text-slate-400 font-medium">
              {litConceptsCount} concepts mapped • {litQuotesCount} quotes ready
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            {litTotal} Sources Tracked • {litRead} Read • {litIntegrated} Integrated
          </h2>
          <p className="text-xs text-slate-500">
            Connect literature directly to chapters, harvest citations in your Quote Bank, monitor {litOpenGapsCount} active research gaps, and explore your conceptual network.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs font-semibold">
          <Link
            href="/literature"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm transition"
          >
            <Library className="w-3.5 h-3.5" />
            Open Matrix
          </Link>
          <Link
            href="/literature?tab=quotes"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg transition"
          >
            <Quote className="w-3.5 h-3.5" />
            Quote Bank ({litQuotesCount})
          </Link>
          <Link
            href="/literature?tab=gaps"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg transition"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Gaps ({litOpenGapsCount})
          </Link>
          <Link
            href="/literature?tab=network"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg transition"
          >
            <GitBranch className="w-3.5 h-3.5" />
            Concept Network
          </Link>
        </div>
      </div>

      {/* The 6 Intellectual Centrepieces Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              The 6 Intellectual Centrepieces of Your Thesis
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Identified in your thesis plan as the core sections where the originality and doctoral contribution emerge.
            </p>
          </div>
          <Link
            href="/word-budget"
            className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            Manage in Word Budget <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {centrepieces.map((cp) => {
            const cpActual = cp.actualWords;
            const cpPercent = cp.targetWords > 0 ? Math.round((cpActual / cp.targetWords) * 100) : 0;
            return (
              <div
                key={cp.id}
                className="bg-white rounded-xl border border-amber-200/80 p-5 shadow-sm hover:shadow-md transition relative flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                      Section {cp.sectionNumber}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">Ch {cp.chapter.number}</span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm leading-snug">{cp.title}</h3>
                  <p className="text-xs text-slate-500 mt-2 italic">{cp.notes}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5">
                  <div>
                    <div className="flex justify-between items-baseline text-xs mb-1.5">
                      <span className="text-slate-600 font-medium">
                        {cpActual.toLocaleString()} / {cp.targetWords.toLocaleString()} words
                      </span>
                      <span className="font-bold text-amber-600">{cpPercent}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div
                        className="bg-amber-500 h-2 rounded-full transition-all"
                        style={{ width: `${Math.min(cpPercent, 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className="text-slate-500 font-medium">
                      {cp._count.literatureSources} sources • {cp._count.quotes} quotes
                    </span>
                    <Link
                      href={`/literature?section=${cp.id}`}
                      className="text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-0.5"
                    >
                      View Literature <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Visual Chapter Word Budget Distribution Chart */}
      <ChapterDistributionChart chapters={chapterChartData} />

      {/* Chapters Summary Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">7-Chapter Word Budget Breakdown</h2>
            <p className="text-xs text-slate-500 mt-0.5">Total Allocation: 90,000 words</p>
          </div>
          <Link
            href="/word-budget"
            className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium px-3 py-1.5 rounded-md transition"
          >
            Open Full Budget Tree
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 text-xs uppercase font-semibold">
              <tr>
                <th className="py-3.5 px-6">Chapter</th>
                <th className="py-3.5 px-6">Description</th>
                <th className="py-3.5 px-6 text-right">Target Words</th>
                <th className="py-3.5 px-6 text-right">Actual Words</th>
                <th className="py-3.5 px-6 text-center">% Complete</th>
                <th className="py-3.5 px-6 text-center">Sections</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {chapters.map((ch) => {
                const chActual = ch.sections.reduce((acc, s) => acc + s.actualWords, 0);
                const chPercent = ch.targetWords > 0 ? Math.round((chActual / ch.targetWords) * 100) : 0;
                return (
                  <tr key={ch.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-4 px-6 font-semibold text-slate-900">
                      Chapter {ch.number}: {ch.title}
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-500 max-w-xs truncate">
                      {ch.description || "—"}
                    </td>
                    <td className="py-4 px-6 text-right font-medium text-slate-900">
                      {ch.targetWords.toLocaleString()}
                    </td>
                    <td className="py-4 px-6 text-right font-medium text-indigo-600">
                      {chActual.toLocaleString()}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2 justify-center">
                        <div className="w-20 bg-slate-100 rounded-full h-1.5">
                          <div
                            className="bg-indigo-600 h-1.5 rounded-full"
                            style={{ width: `${Math.min(chPercent, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-700 w-8 text-right">
                          {chPercent}%
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-center text-xs text-slate-500">
                      {ch.sections.length} sections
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
