"use client";

import { useTransition } from "react";
import { toggleTask, toggleSupervisorGoal, toggleMilestone, toggleChecklistItem } from "@/app/actions";
import { Check } from "lucide-react";

interface Props {
  id: number;
  initialChecked: boolean;
  type: "task" | "goal" | "milestone" | "checklist";
  label: string;
}

export default function InteractiveCheckbox({ id, initialChecked, type, label }: Props) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      if (type === "task") {
        await toggleTask(id, !initialChecked);
      } else if (type === "goal") {
        await toggleSupervisorGoal(id, !initialChecked);
      } else if (type === "milestone") {
        await toggleMilestone(id, !initialChecked);
      } else if (type === "checklist") {
        await toggleChecklistItem(id, !initialChecked);
      }
    });
  };

  return (
    <label
      className={`flex items-start gap-3 cursor-pointer group select-none text-sm transition ${
        isPending ? "opacity-60" : ""
      }`}
    >
      <div
        onClick={handleToggle}
        className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border transition-all ${
          initialChecked
            ? type === "milestone"
              ? "bg-amber-500 border-amber-600 text-white"
              : type === "goal"
              ? "bg-purple-600 border-purple-700 text-white"
              : "bg-indigo-600 border-indigo-700 text-white"
            : "border-slate-300 bg-white group-hover:border-slate-400"
        }`}
      >
        {initialChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
      </div>
      <span
        onClick={handleToggle}
        className={`${
          initialChecked
            ? "line-through text-slate-400"
            : type === "milestone"
            ? "font-bold text-slate-900"
            : "text-slate-700"
        }`}
      >
        {label}
      </span>
    </label>
  );
}
