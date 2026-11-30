"use client";

import { useState, useTransition } from "react";
import InteractiveCheckbox from "@/components/TaskCheckbox";
import MilestoneDeliverablesView from "@/components/MilestoneDeliverablesView";
import { setActiveMonth, addNewTask, deleteTask } from "@/app/actions";
import Link from "next/link";
import {
  Calendar,
  Target,
  Users,
  CheckCircle2,
  Plus,
  Trash2,
  Star,
  ArrowRight,
  Filter,
  Check,
  FileText,
} from "lucide-react";

interface TaskItem {
  id: number;
  title: string;
  isCompleted: boolean;
}

interface MonthPlanItem {
  id: number;
  yearNumber: number;
  monthNumber: number;
  focusTitle: string;
  isCurrent: boolean;
  notes: string | null;
  tasks: TaskItem[];
  supervisorGoals: Array<{
    id: number;
    goalText: string;
    isDiscussed: boolean;
  }>;
  milestones: Array<{
    id: number;
    title: string;
    isAchieved: boolean;
  }>;
}

export default function RoadmapClient({ monthPlans }: { monthPlans: MonthPlanItem[] }) {
  const [activeTab, setActiveTab] = useState<"months" | "milestones">("months");
  const [activeYear, setActiveYear] = useState<2 | 3>(2);
  const [taskFilter, setTaskFilter] = useState<"all" | "pending" | "completed">("all");

  // State for adding a new task to a specific month
  const [addingTaskForMonthId, setAddingTaskForMonthId] = useState<number | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSetActiveMonth = (monthNumber: number) => {
    startTransition(async () => {
      await setActiveMonth(monthNumber);
    });
  };

  const handleCreateTask = (monthPlanId: number) => {
    if (!newTaskTitle.trim()) return;
    startTransition(async () => {
      await addNewTask(monthPlanId, newTaskTitle.trim());
      setNewTaskTitle("");
      setAddingTaskForMonthId(null);
    });
  };

  const handleDeleteTask = (taskId: number) => {
    startTransition(async () => {
      await deleteTask(taskId);
    });
  };

  const filteredMonths = monthPlans.filter((m) => m.yearNumber === activeYear);

  const year2Count = monthPlans.filter((m) => m.yearNumber === 2);
  const year2CompletedTasks = year2Count.reduce((a, m) => a + m.tasks.filter((t) => t.isCompleted).length, 0);
  const year2TotalTasks = year2Count.reduce((a, m) => a + m.tasks.length, 0);

  const year3Count = monthPlans.filter((m) => m.yearNumber === 3);
  const year3CompletedTasks = year3Count.reduce((a, m) => a + m.tasks.filter((t) => t.isCompleted).length, 0);
  const year3TotalTasks = year3Count.reduce((a, m) => a + m.tasks.length, 0);

  // Flatten milestones for the Milestone pipeline view
  const allMilestones = monthPlans.flatMap((m) =>
    m.milestones.map((ms) => ({
      id: ms.id,
      monthPlanId: m.id,
      title: ms.title,
      isAchieved: ms.isAchieved,
      achievedAt: null,
      monthNumber: m.monthNumber,
      yearNumber: m.yearNumber,
      focusTitle: m.focusTitle,
    }))
  );

  return (
    <div className="space-y-6">
      {/* Top Banner & Main View Switcher */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">24-Month Thesis Roadmap</h1>
          <p className="text-sm text-slate-500 mt-1">
            Month-by-month focus, custom writing tasks, supervisor discussion topics, and milestone deliverables.
          </p>
        </div>

        {/* View Switcher: Months vs Milestones */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl">
          <button
            onClick={() => setActiveTab("months")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
              activeTab === "months"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Monthly Roadmap</span>
          </button>
          <button
            onClick={() => setActiveTab("milestones")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
              activeTab === "milestones"
                ? "bg-white text-amber-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Target className="w-4 h-4" />
            <span>Milestones Pipeline (25)</span>
          </button>
        </div>
      </div>

      {/* RENDER MILESTONES VIEW */}
      {activeTab === "milestones" && <MilestoneDeliverablesView milestones={allMilestones} />}

      {/* RENDER MONTHLY ROADMAP VIEW */}
      {activeTab === "months" && (
        <div className="space-y-6">
          {/* Subheader: Year Tabs & Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Year Selector Tabs */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveYear(2)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                  activeYear === 2
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span>YEAR 2 (Months 1–12)</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeYear === 2 ? "bg-indigo-700 text-indigo-100" : "bg-white text-slate-500"}`}>
                  {year2CompletedTasks}/{year2TotalTasks}
                </span>
              </button>
              <button
                onClick={() => setActiveYear(3)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                  activeYear === 3
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span>YEAR 3 (Months 13–24)</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeYear === 3 ? "bg-indigo-700 text-indigo-100" : "bg-white text-slate-500"}`}>
                  {year3CompletedTasks}/{year3TotalTasks}
                </span>
              </button>
            </div>

            {/* Task Status Filters */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400 font-medium mr-1 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Task Filter:
              </span>
              <button
                onClick={() => setTaskFilter("all")}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition ${
                  taskFilter === "all" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setTaskFilter("pending")}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition ${
                  taskFilter === "pending" ? "bg-amber-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Pending
              </button>
              <button
                onClick={() => setTaskFilter("completed")}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition ${
                  taskFilter === "completed" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Completed
              </button>
            </div>
          </div>

          {/* Month Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMonths.map((m) => {
              const completedTasksCount = m.tasks.filter((t) => t.isCompleted).length;
              const totalMonthTasks = m.tasks.length;
              const monthPercent = totalMonthTasks > 0 ? Math.round((completedTasksCount / totalMonthTasks) * 100) : 0;
              const isMonthFinished = totalMonthTasks > 0 && completedTasksCount === totalMonthTasks && m.milestones.every((ms) => ms.isAchieved);

              // Filter tasks inside card based on filter
              const visibleTasks = m.tasks.filter((t) => {
                if (taskFilter === "pending") return !t.isCompleted;
                if (taskFilter === "completed") return t.isCompleted;
                return true;
              });

              return (
                <div
                  key={m.id}
                  className={`bg-white rounded-xl border p-5 shadow-sm transition flex flex-col justify-between relative ${
                    m.isCurrent
                      ? "ring-2 ring-indigo-600 border-indigo-200 shadow-md"
                      : isMonthFinished
                      ? "border-emerald-200 bg-emerald-50/15"
                      : "border-slate-200"
                  }`}
                >
                  <div>
                    {/* Month Header / Badges */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                          m.isCurrent ? "bg-indigo-600 text-white" : "bg-indigo-50 text-indigo-700 border border-indigo-150"
                        }`}>
                          Month {m.monthNumber}
                        </span>
                        {m.isCurrent && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                            Current Active Month
                          </span>
                        )}
                      </div>

                      {/* Set Active Button */}
                      {!m.isCurrent && (
                        <button
                          type="button"
                          onClick={() => handleSetActiveMonth(m.monthNumber)}
                          className="text-[11px] text-slate-400 hover:text-indigo-600 font-medium transition"
                          title="Set as your current working month"
                        >
                          Set Active
                        </button>
                      )}
                    </div>

                    <h3 className="font-bold text-base text-slate-900 leading-snug mb-3">
                      {m.focusTitle}
                    </h3>

                    {/* Mini Month Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                        <span>Month Progress</span>
                        <span className="font-bold text-slate-700">{monthPercent}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                        <div
                          className="bg-indigo-600 h-1.5 rounded-full transition-all"
                          style={{ width: `${monthPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Tasks Section */}
                    <div className="space-y-2.5 mb-5">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
                          <span>Writing & Research Tasks ({completedTasksCount}/{totalMonthTasks})</span>
                        </span>

                        <button
                          type="button"
                          onClick={() => setAddingTaskForMonthId(addingTaskForMonthId === m.id ? null : m.id)}
                          className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-0.5"
                          title="Add a custom task"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>

                      {/* Inline Add Task Form */}
                      {addingTaskForMonthId === m.id && (
                        <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2 text-xs">
                          <input
                            type="text"
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            placeholder="Enter new writing or research task..."
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleCreateTask(m.id);
                            }}
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setAddingTaskForMonthId(null);
                                setNewTaskTitle("");
                              }}
                              className="px-2 py-1 text-slate-500 hover:bg-slate-200 rounded"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={isPending || !newTaskTitle.trim()}
                              onClick={() => handleCreateTask(m.id)}
                              className="px-3 py-1 bg-indigo-600 text-white font-bold rounded hover:bg-indigo-700"
                            >
                              Save Task
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Tasks List */}
                      <div className="space-y-2">
                        {visibleTasks.length === 0 ? (
                          <p className="text-xs text-slate-400 italic py-1">No tasks match current filter.</p>
                        ) : (
                          visibleTasks.map((task) => (
                            <div key={task.id} className="flex items-start justify-between gap-2 group">
                              <InteractiveCheckbox
                                id={task.id}
                                initialChecked={task.isCompleted}
                                type="task"
                                label={task.title}
                              />
                              <button
                                type="button"
                                onClick={() => handleDeleteTask(task.id)}
                                className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-rose-500 p-0.5 transition"
                                title="Delete task"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Supervisor Goals */}
                    {m.supervisorGoals.length > 0 && (
                      <div className="space-y-2 pt-3 border-t border-slate-100 mb-5">
                        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                          <span className="flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-purple-500" />
                            <span>Supervisor Discussion</span>
                          </span>

                          <Link
                            href={`/supervisor?month=${m.monthNumber}`}
                            className="text-[11px] text-purple-600 hover:text-purple-800 font-semibold flex items-center gap-0.5"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Sheet</span>
                          </Link>
                        </div>

                        <div className="space-y-1.5">
                          {m.supervisorGoals.map((goal) => (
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

                  {/* Milestones / Deliverable Footer */}
                  {m.milestones.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 bg-amber-50/40 -mx-5 -mb-5 p-4 rounded-b-xl border-t">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1.5 mb-2">
                        <Target className="w-3.5 h-3.5 text-amber-600" />
                        <span>Target Milestone Deliverable</span>
                      </div>
                      <div className="space-y-1.5">
                        {m.milestones.map((ms) => (
                          <InteractiveCheckbox
                            key={ms.id}
                            id={ms.id}
                            initialChecked={ms.isAchieved}
                            type="milestone"
                            label={ms.title}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
