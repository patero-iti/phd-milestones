"use client";

import { useMemo, useState, useTransition } from "react";
import {
  formatAuthorsShort,
  LiteratureMatrixPayload,
  LiteratureSourceItem,
  READ_STATUSES,
} from "./types";
import {
  logReadingActivity,
  toggleSourcePriority,
  updateMonthlyReadingGoal,
  updateSourceReadStatus,
} from "@/app/literature/actions";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Flame,
  Flag,
  Plus,
  Sparkles,
  Target,
} from "lucide-react";

interface ReadingWorkflowTabProps {
  data: LiteratureMatrixPayload;
  onSelectSource: (source: LiteratureSourceItem) => void;
}

export default function ReadingWorkflowTab({ data, onSelectSource }: ReadingWorkflowTabProps) {
  const [goalInput, setGoalInput] = useState(String(data.monthlyGoal));
  const [editingGoal, setEditingGoal] = useState(false);
  const [sessionArticles, setSessionArticles] = useState("1");
  const [sessionMinutes, setSessionMinutes] = useState("45");
  const [sessionNotes, setSessionNotes] = useState("");
  const [loggedTodayBanner, setLoggedTodayBanner] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Compute Consecutive-Day Reading Streak from readingLogs
  const streakInfo = useMemo(() => {
    const dateSet = new Set(data.readingLogs.map((l) => l.dateKey));
    const today = new Date();
    const toKey = (d: Date) => d.toISOString().slice(0, 10);

    let streak = 0;
    const cursor = new Date(today);
    // Allow streak to start today or yesterday
    if (!dateSet.has(toKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (dateSet.has(toKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    const totalMinutes = data.readingLogs.reduce((acc, l) => acc + l.minutesSpent, 0);
    return {
      streak,
      loggedToday: dateSet.has(toKey(today)),
      totalMinutes,
      totalDays: dateSet.size,
    };
  }, [data.readingLogs]);

  const workflowData = useMemo(() => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const readThisMonth = data.sources.filter(
      (s) => s.readAt && new Date(s.readAt) >= monthStart
    ).length;

    const priorityQueue = data.sources
      .filter((s) => s.isPriority && ["To Read", "Reading"].includes(s.readStatus))
      .sort((a, b) => b.importance - a.importance);

    const readingNow = data.sources
      .filter((s) => s.readStatus === "Reading")
      .sort((a, b) => b.importance - a.importance);

    const recentlyAdded = [...data.sources]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6);

    const readingThisWeek = data.sources.filter(
      (s) =>
        s.readStatus === "Reading" ||
        (s.readAt && new Date(s.readAt) >= weekAgo)
    );

    return { readThisMonth, priorityQueue, readingNow, recentlyAdded, readingThisWeek };
  }, [data.sources]);

  const handleAdvanceStatus = (src: LiteratureSourceItem) => {
    const idx = READ_STATUSES.indexOf(src.readStatus as (typeof READ_STATUSES)[number]);
    if (idx < 0 || idx >= READ_STATUSES.length - 1) return;
    const next = READ_STATUSES[idx + 1];
    startTransition(() => updateSourceReadStatus(src.id, next));
  };

  const handleSaveGoal = () => {
    const parsed = parseInt(goalInput, 10);
    if (isNaN(parsed) || parsed < 1) return;
    startTransition(async () => {
      await updateMonthlyReadingGoal(parsed);
      setEditingGoal(false);
    });
  };

  const handleLogSession = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await logReadingActivity({
        articlesRead: parseInt(sessionArticles, 10) || 1,
        minutesSpent: parseInt(sessionMinutes, 10) || 30,
        notes: sessionNotes,
      });
      setSessionNotes("");
      setLoggedTodayBanner(true);
      setTimeout(() => setLoggedTodayBanner(false), 3000);
    });
  };

  const goalPct = Math.min(
    100,
    Math.round((workflowData.readThisMonth / Math.max(1, data.monthlyGoal)) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Top Row: Reading Streak + Monthly Reading Goal + Quick Log Session */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Reading Streak */}
        <div className="lg:col-span-4 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl p-6 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-amber-100 text-xs font-bold uppercase tracking-wider">
              <span>Reading Streak</span>
              <Flame className="w-5 h-5 fill-amber-200 text-white" aria-hidden="true" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-5xl font-black">{streakInfo.streak}</span>
              <span className="text-sm font-bold text-amber-100">
                Consecutive {streakInfo.streak === 1 ? "Day" : "Days"}
              </span>
            </div>
            <p className="text-xs text-amber-100/90 mt-2">
              {streakInfo.loggedToday
                ? "Today's reading session is logged — streak active!"
                : "Log a reading session today to extend your streak."}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-white/20 flex justify-between text-xs text-amber-50 font-medium">
            <span>{streakInfo.totalDays} active days logged</span>
            <span>{Math.round(streakInfo.totalMinutes / 60)} hrs total</span>
          </div>
        </div>

        {/* Monthly Reading Goal */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                Monthly Reading Goal
              </span>
              {!editingGoal && (
                <button
                  type="button"
                  onClick={() => setEditingGoal(true)}
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Edit Target
                </button>
              )}
            </div>

            {editingGoal ? (
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="w-20 px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono text-sm"
                />
                <span className="text-xs text-slate-500">articles / month</span>
                <button
                  type="button"
                  onClick={handleSaveGoal}
                  disabled={isPending}
                  className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg"
                >
                  Save
                </button>
              </div>
            ) : (
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-slate-900">
                  {workflowData.readThisMonth}
                </span>
                <span className="text-sm text-slate-500 font-medium">
                  / {data.monthlyGoal} articles this month
                </span>
              </div>
            )}
          </div>

          <div className="mt-5">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-600 font-medium">Goal Progress</span>
              <span className="font-bold text-indigo-600">{goalPct}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5">
              <div
                className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${goalPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Log Reading Session Today */}
        <form
          onSubmit={handleLogSession}
          className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3 text-xs"
        >
          <h2 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
            <Calendar className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            Log Reading Session Today
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Articles Read</label>
              <input
                type="number"
                min={0}
                value={sessionArticles}
                onChange={(e) => setSessionArticles(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Minutes</label>
              <input
                type="number"
                min={5}
                step={5}
                value={sessionMinutes}
                onChange={(e) => setSessionMinutes(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono"
              />
            </div>
          </div>
          <input
            type="text"
            value={sessionNotes}
            onChange={(e) => setSessionNotes(e.target.value)}
            placeholder="Session note (e.g., Annotated Lacey Ch. 3)..."
            className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"
          />
          <button
            type="submit"
            disabled={isPending}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm transition"
          >
            {loggedTodayBanner ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" /> Session Logged!
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" aria-hidden="true" /> Log Today&apos;s Reading
              </>
            )}
          </button>
        </form>
      </div>

      {/* Reading Queues: Priority Reading, Reading This Week, Recently Added */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Priority Reading */}
        <div className="bg-white rounded-xl border border-rose-200/80 shadow-sm p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Flag className="w-4 h-4 fill-rose-500 text-rose-500" aria-hidden="true" />
            Priority Reading ({workflowData.priorityQueue.length})
          </h2>
          {workflowData.priorityQueue.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-4">
              No unread priority sources queued. Flag any source in the Matrix to pin it here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {workflowData.priorityQueue.map((src) => (
                <div
                  key={src.id}
                  className="p-3 rounded-lg bg-rose-50/40 border border-rose-100 space-y-2"
                >
                  <button
                    type="button"
                    onClick={() => onSelectSource(src)}
                    className="text-left text-xs font-bold text-slate-900 hover:text-indigo-600"
                  >
                    {formatAuthorsShort(src.authors)} ({src.year}) — {src.title}
                  </button>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-white border border-rose-200 font-semibold text-rose-700">
                      {src.readStatus}
                    </span>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleAdvanceStatus(src)}
                      className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800"
                    >
                      Advance <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reading This Week / Active */}
        <div className="bg-white rounded-xl border border-amber-200/80 shadow-sm p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-600" aria-hidden="true" />
            Reading This Week ({workflowData.readingThisWeek.length})
          </h2>
          {workflowData.readingThisWeek.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-4">
              Move a source to &ldquo;Reading&rdquo; to track active reading progress.
            </p>
          ) : (
            <div className="space-y-2.5">
              {workflowData.readingThisWeek.map((src) => (
                <div
                  key={src.id}
                  className="p-3 rounded-lg bg-amber-50/40 border border-amber-100 space-y-2"
                >
                  <button
                    type="button"
                    onClick={() => onSelectSource(src)}
                    className="text-left text-xs font-bold text-slate-900 hover:text-indigo-600"
                  >
                    {formatAuthorsShort(src.authors)} ({src.year}) — {src.title}
                  </button>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-white border border-amber-200 font-semibold text-amber-800">
                      {src.readStatus}
                    </span>
                    {src.readStatus !== "Integrated" && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleAdvanceStatus(src)}
                        className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800"
                      >
                        Next Stage <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recently Added */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" aria-hidden="true" />
            Recently Added
          </h2>
          <div className="space-y-2.5">
            {workflowData.recentlyAdded.map((src) => (
              <div
                key={src.id}
                className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex items-start justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() => onSelectSource(src)}
                  className="text-left text-xs font-semibold text-slate-800 hover:text-indigo-600 line-clamp-2"
                >
                  {formatAuthorsShort(src.authors)} ({src.year}) — {src.title}
                </button>
                <button
                  type="button"
                  title={src.isPriority ? "Unpin priority" : "Pin as priority"}
                  onClick={() => startTransition(() => toggleSourcePriority(src.id, !src.isPriority))}
                  className="shrink-0 p-1"
                >
                  <Flag
                    className={`w-3.5 h-3.5 ${
                      src.isPriority ? "fill-rose-500 text-rose-500" : "text-slate-300 hover:text-rose-400"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5-Stage Read Status Kanban Pipeline */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Read Status Workflow Pipeline (To Read → Reading → Read → Cited → Integrated)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track every source from saved reference through deep theoretical integration.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {READ_STATUSES.map((stage, stageIdx) => {
            const items = data.sources.filter((s) => s.readStatus === stage);
            return (
              <div
                key={stage}
                className="bg-slate-50 rounded-xl border border-slate-200 p-3 flex flex-col space-y-2.5 min-h-[220px]"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-xs font-bold text-slate-800">{stage}</span>
                  <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-indigo-700">
                    {items.length}
                  </span>
                </div>
                <div className="space-y-2 flex-1 overflow-y-auto max-h-72">
                  {items.map((src) => (
                    <div
                      key={src.id}
                      className="p-2.5 bg-white rounded-lg border border-slate-200 shadow-xs space-y-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectSource(src)}
                        className="text-left text-[11px] font-bold text-slate-900 hover:text-indigo-600 leading-snug block"
                      >
                        {formatAuthorsShort(src.authors)} ({src.year})
                      </button>
                      <p className="text-[10px] text-slate-500 line-clamp-2">{src.title}</p>
                      {stageIdx < READ_STATUSES.length - 1 && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleAdvanceStatus(src)}
                          className="w-full text-[10px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded py-1 transition"
                        >
                          Move to {READ_STATUSES[stageIdx + 1]} →
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
