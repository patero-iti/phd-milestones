"use client";

import { useState, useTransition, useEffect, useMemo } from "react";
import {
  saveMeetingNote,
  addMeetingActionItem,
  toggleMeetingActionItem,
  deleteMeetingActionItem,
} from "@/app/actions";
import { useSearchParams } from "next/navigation";
import {
  Users,
  Calendar,
  FileText,
  CheckCircle,
  Save,
  Printer,
  Sparkles,
  Mail,
  Copy,
  Plus,
  Trash2,
  Check,
  Search,
  CheckSquare,
  Clock,
  ArrowRight,
  Filter,
} from "lucide-react";

interface ActionItem {
  id: number;
  meetingNoteId: number;
  title: string;
  isCompleted: boolean;
  completedAt: Date | string | null;
}

interface MeetingNoteItem {
  id: number;
  monthPlanId: number;
  meetingDate: Date | string | null;
  agenda: string | null;
  notes: string | null;
  actionItems: string | null;
  actionItemsList: ActionItem[];
}

interface MonthPlanItem {
  id: number;
  yearNumber: number;
  monthNumber: number;
  focusTitle: string;
  isCurrent: boolean;
  tasks: Array<{
    id: number;
    title: string;
    isCompleted: boolean;
  }>;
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
  meetingNotes: MeetingNoteItem[];
}

export default function SupervisorClient({ monthPlans }: { monthPlans: MonthPlanItem[] }) {
  const searchParams = useSearchParams();
  const paramMonth = searchParams.get("month");
  const initialMonthNum = paramMonth ? parseInt(paramMonth, 10) : 1;

  const [selectedMonthNumber, setSelectedMonthNumber] = useState<number>(initialMonthNum);
  const [filterMode, setFilterMode] = useState<"all" | "has_notes">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const selectedMonth = monthPlans.find((m) => m.monthNumber === selectedMonthNumber) || monthPlans[0];
  const currentNote = selectedMonth?.meetingNotes[0];

  // Previous month's note (for follow-up action items)
  const previousMonth = monthPlans.find((m) => m.monthNumber === selectedMonthNumber - 1);
  const previousNote = previousMonth?.meetingNotes[0];

  // Form states
  const [meetingDate, setMeetingDate] = useState<string>(
    currentNote?.meetingDate ? new Date(currentNote.meetingDate).toISOString().slice(0, 10) : ""
  );
  const [agenda, setAgenda] = useState(currentNote?.agenda || "");
  const [notes, setNotes] = useState(currentNote?.notes || "");
  const [actionItemsText, setActionItemsText] = useState(currentNote?.actionItems || "");
  const [newActionItemTitle, setNewActionItemTitle] = useState("");

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedEmailSuccess, setCopiedEmailSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (paramMonth) {
      const num = parseInt(paramMonth, 10);
      if (!isNaN(num)) {
        handleMonthChange(num);
      }
    }
  }, [paramMonth]);

  const handleMonthChange = (monthNum: number) => {
    setSelectedMonthNumber(monthNum);
    const m = monthPlans.find((plan) => plan.monthNumber === monthNum);
    const n = m?.meetingNotes[0];
    setMeetingDate(n?.meetingDate ? new Date(n.meetingDate).toISOString().slice(0, 10) : "");
    setAgenda(n?.agenda || "");
    setNotes(n?.notes || "");
    setActionItemsText(n?.actionItems || "");
    setSavedSuccess(false);
  };

  const handleSave = () => {
    if (!selectedMonth) return;
    startTransition(async () => {
      await saveMeetingNote({
        monthPlanId: selectedMonth.id,
        agenda,
        notes,
        actionItems: actionItemsText,
        meetingDate: meetingDate || null,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    });
  };

  const handleAddStructuredAction = () => {
    if (!newActionItemTitle.trim() || !selectedMonth) return;
    startTransition(async () => {
      await addMeetingActionItem(selectedMonth.id, newActionItemTitle.trim());
      setNewActionItemTitle("");
    });
  };

  const handleToggleAction = (id: number, currentStatus: boolean) => {
    startTransition(async () => {
      await toggleMeetingActionItem(id, !currentStatus);
    });
  };

  const handleDeleteAction = (id: number) => {
    startTransition(async () => {
      await deleteMeetingActionItem(id);
    });
  };

  // Smart Agenda Generator: combines planned goals, deliverable, and unfinished writing tasks
  const handleGenerateSmartAgenda = () => {
    if (!selectedMonth) return;

    let gen = `1. Month Focus: ${selectedMonth.focusTitle}\n`;
    if (selectedMonth.milestones[0]) {
      gen += `2. Target Milestone Deliverable: ${selectedMonth.milestones[0].title} (Status: ${selectedMonth.milestones[0].isAchieved ? "Achieved" : "In Progress"})\n`;
    }

    if (selectedMonth.supervisorGoals.length > 0) {
      gen += `\n3. Key Discussion Points:\n`;
      selectedMonth.supervisorGoals.forEach((g, i) => {
        gen += `   - ${g.goalText}\n`;
      });
    }

    if (previousNote && previousNote.actionItemsList.length > 0) {
      const pendingPrev = previousNote.actionItemsList.filter((a) => !a.isCompleted);
      if (pendingPrev.length > 0) {
        gen += `\n4. Follow-up from Previous Month (${previousMonth?.focusTitle}):\n`;
        pendingPrev.forEach((item) => {
          gen += `   - [Action] ${item.title}\n`;
        });
      }
    }

    const uncompletedTasks = selectedMonth.tasks.filter((t) => !t.isCompleted);
    if (uncompletedTasks.length > 0) {
      gen += `\n5. Current Chapter & Writing Status:\n`;
      uncompletedTasks.slice(0, 3).forEach((t) => {
        gen += `   - Drafting: ${t.title}\n`;
      });
    }

    setAgenda(gen.trim());
  };

  // Copy meeting brief as a polite email to supervisors
  const handleCopyEmailBrief = () => {
    if (!selectedMonth) return;

    let email = `Subject: PhD Supervision Meeting Brief - Month ${selectedMonth.monthNumber}: ${selectedMonth.focusTitle}\n\n`;
    email += `Dear Supervisors,\n\n`;
    email += `Ahead of our upcoming meeting for Month ${selectedMonth.monthNumber} (Year ${selectedMonth.yearNumber}), here is the brief agenda and progress summary for my PhD project ("Disability Sovereignty, Sonic Citizenship and Disability-Led Community Radio: A Qualitative Study of Radio DADAA").\n\n`;

    email += `--- FOCUS & MILESTONE ---\n`;
    email += `Monthly Focus: ${selectedMonth.focusTitle}\n`;
    if (selectedMonth.milestones[0]) {
      email += `Target Deliverable: ${selectedMonth.milestones[0].title} [${selectedMonth.milestones[0].isAchieved ? "Complete" : "In Progress"}]\n`;
    }

    if (agenda) {
      email += `\n--- PROPOSED AGENDA & QUESTIONS ---\n${agenda}\n`;
    }

    if (notes) {
      email += `\n--- KEY DISCUSSION NOTES ---\n${notes}\n`;
    }

    email += `\nLooking forward to our discussion.\n\nBest regards,\nDennis Collins\nPhD Candidate, Murdoch University`;

    navigator.clipboard.writeText(email);
    setCopiedEmailSuccess(true);
    setTimeout(() => setCopiedEmailSuccess(false), 3000);
  };

  // Filtered month list
  const filteredMonths = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return monthPlans.filter((m) => {
      const note = m.meetingNotes[0];
      const hasNotes = Boolean(note && (note.notes || note.agenda || note.actionItems || note.actionItemsList.length > 0));

      if (filterMode === "has_notes" && !hasNotes) return false;

      if (!q) return true;

      const matchTitle = m.focusTitle.toLowerCase().includes(q);
      const matchMonth = `month ${m.monthNumber}`.includes(q);
      const matchNotes = note?.notes?.toLowerCase().includes(q) || false;
      const matchAgenda = note?.agenda?.toLowerCase().includes(q) || false;
      const matchGoals = m.supervisorGoals.some((g) => g.goalText.toLowerCase().includes(q));

      return matchTitle || matchMonth || matchNotes || matchAgenda || matchGoals;
    });
  }, [monthPlans, filterMode, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Banner (hidden on print) */}
      <div className="print:hidden bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Supervisor Meeting Hub</h1>
          <p className="text-sm text-slate-500 mt-1">
            Agenda preparation, discussion tracking, supervisory feedback, and agreed action items.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleCopyEmailBrief}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 transition"
            title="Copy pre-formatted email to send to supervisors"
          >
            {copiedEmailSuccess ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700">Email Copied!</span>
              </>
            ) : (
              <>
                <Mail className="w-4 h-4 text-slate-500" />
                <span>Copy Email Brief</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-sm transition"
          >
            <Printer className="w-4 h-4 text-slate-300" />
            <span>Print Meeting Sheet</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Month Selector | Right Meeting Record */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Month Selector (hidden on print) */}
        <div className="print:hidden lg:col-span-1 space-y-3">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes & goals..."
                className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            {/* Filter Toggle */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setFilterMode("all")}
                className={`flex-1 py-1 rounded text-center font-semibold transition ${
                  filterMode === "all" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                All (24)
              </button>
              <button
                type="button"
                onClick={() => setFilterMode("has_notes")}
                className={`flex-1 py-1 rounded text-center font-semibold transition ${
                  filterMode === "has_notes" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                With Notes
              </button>
            </div>

            {/* Month Buttons List */}
            <div className="space-y-1 max-h-[620px] overflow-y-auto pr-1">
              {filteredMonths.map((m) => {
                const isSelected = m.monthNumber === selectedMonthNumber;
                const note = m.meetingNotes[0];
                const hasRecordedData = note && (note.notes || note.agenda || note.actionItemsList.length > 0);

                return (
                  <button
                    key={m.id}
                    onClick={() => handleMonthChange(m.monthNumber)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition flex items-center justify-between ${
                      isSelected
                        ? "bg-indigo-600 text-white font-bold shadow-sm"
                        : "hover:bg-slate-100 text-slate-700"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span>Month {m.monthNumber}</span>
                        {m.isCurrent && (
                          <span className={`text-[9px] px-1 py-0.2 rounded font-bold ${isSelected ? "bg-white text-indigo-700" : "bg-amber-100 text-amber-800"}`}>
                            Active
                          </span>
                        )}
                      </div>
                      <div className={`truncate max-w-[155px] text-[11px] ${isSelected ? "text-indigo-100" : "text-slate-400"}`}>
                        {m.focusTitle}
                      </div>
                    </div>
                    {hasRecordedData && (
                      <span
                        className={`w-2 h-2 rounded-full ${isSelected ? "bg-white" : "bg-emerald-500"}`}
                        title="Has recorded notes"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Active Meeting Document (printable) */}
        {selectedMonth && (
          <div className="lg:col-span-3 space-y-6 print:w-full print:m-0">
            {/* Printable Institutional Header (Visible on print, or nice academic card on screen) */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 px-2.5 py-1 rounded">
                      Month {selectedMonth.monthNumber} (Year {selectedMonth.yearNumber})
                    </span>
                    {selectedMonth.isCurrent && (
                      <span className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                        Current Thesis Month
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
                    {selectedMonth.focusTitle}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    PhD Research: <strong className="text-slate-700">Disability Sovereignty, Sonic Citizenship & Community Radio (Radio DADAA)</strong>
                  </p>
                </div>

                {/* Meeting Date Picker */}
                <div className="flex flex-col sm:items-end">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Meeting Date
                  </label>
                  <input
                    type="date"
                    value={meetingDate}
                    onChange={(e) => setMeetingDate(e.target.value)}
                    className="text-xs font-semibold px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Target Milestone Deliverable */}
              {selectedMonth.milestones[0] && (
                <div className="p-3.5 bg-amber-50/60 rounded-xl border border-amber-200/80 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
                        Monthly Target Deliverable
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        {selectedMonth.milestones[0].title}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      selectedMonth.milestones[0].isAchieved
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                        : "bg-amber-100 text-amber-800 border border-amber-300"
                    }`}
                  >
                    {selectedMonth.milestones[0].isAchieved ? "Achieved" : "In Progress"}
                  </span>
                </div>
              )}

              {/* Planned Discussion Goals from Thesis Plan */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-purple-600" />
                    Planned Supervisor Discussion Topics
                  </h3>
                  <button
                    type="button"
                    onClick={handleGenerateSmartAgenda}
                    className="print:hidden text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                    title="Auto-fill agenda below with these discussion goals and writing progress"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Auto-Populate Agenda</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
                  {selectedMonth.supervisorGoals.map((g) => (
                    <div key={g.id} className="text-xs text-slate-700 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5" />
                      <span>{g.goalText}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Meeting Agenda & Prep */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  <span>1. Pre-Meeting Agenda & Questions for Supervisors</span>
                </h3>
                <span className="text-[11px] text-slate-400">Share with supervisors ahead of meeting</span>
              </div>
              <textarea
                rows={4}
                value={agenda}
                onChange={(e) => setAgenda(e.target.value)}
                placeholder="Questions to ask, chapters submitted for review, theoretical questions to confirm..."
                className="w-full text-xs font-sans p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            {/* Meeting Notes & Supervisory Feedback */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>2. Discussion Summary & Supervisory Feedback</span>
                </h3>
                <span className="text-[11px] text-slate-400">Captured during or right after the meeting</span>
              </div>
              <textarea
                rows={6}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Key supervisor advice, literature recommended, conceptual revisions requested..."
                className="w-full text-xs font-sans p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            {/* Structured Agreed Action Items */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-indigo-600" />
                  <span>3. Agreed Action Items for Candidate</span>
                </h3>
                <span className="text-[11px] text-slate-400">
                  {currentNote?.actionItemsList.filter((a) => a.isCompleted).length || 0} of{" "}
                  {currentNote?.actionItemsList.length || 0} done
                </span>
              </div>

              {/* Add Action Item Input (hidden on print) */}
              <div className="print:hidden flex items-center gap-2">
                <input
                  type="text"
                  value={newActionItemTitle}
                  onChange={(e) => setNewActionItemTitle(e.target.value)}
                  placeholder="Add agreed action item (e.g. revise Section 2.3 by Nov 15)..."
                  className="flex-1 text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddStructuredAction();
                  }}
                />
                <button
                  type="button"
                  disabled={!newActionItemTitle.trim() || isPending}
                  onClick={handleAddStructuredAction}
                  className="inline-flex items-center gap-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Action</span>
                </button>
              </div>

              {/* Action Items List */}
              <div className="space-y-2 divide-y divide-slate-100">
                {currentNote && currentNote.actionItemsList.length > 0 ? (
                  currentNote.actionItemsList.map((item) => (
                    <div
                      key={item.id}
                      className="pt-2 first:pt-0 flex items-center justify-between gap-3 text-xs"
                    >
                      <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          checked={item.isCompleted}
                          onChange={() => handleToggleAction(item.id, item.isCompleted)}
                          className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                        />
                        <span className={item.isCompleted ? "line-through text-slate-400" : "text-slate-800 font-medium"}>
                          {item.title}
                        </span>
                      </label>

                      <button
                        type="button"
                        onClick={() => handleDeleteAction(item.id)}
                        className="print:hidden text-slate-300 hover:text-rose-500 p-1 rounded"
                        title="Delete action item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic py-1">
                    No discrete action items added yet for this meeting.
                  </p>
                )}
              </div>
            </div>

            {/* Save Buttons Bar (hidden on print) */}
            <div className="print:hidden flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div>
                {savedSuccess && (
                  <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" />
                    <span>Meeting notes saved successfully to SQLite database!</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isPending}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm transition"
                >
                  <Save className="w-4 h-4" />
                  <span>{isPending ? "Saving..." : "Save Meeting Record"}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
