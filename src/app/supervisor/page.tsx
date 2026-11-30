import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import SupervisorClient from "./SupervisorClient";

export const dynamic = "force-dynamic";

export default async function SupervisorPage() {
  const monthPlans = await prisma.monthPlan.findMany({
    include: {
      tasks: { orderBy: { orderIndex: "asc" } },
      supervisorGoals: { orderBy: { orderIndex: "asc" } },
      milestones: true,
      meetingNotes: {
        include: {
          actionItemsList: { orderBy: { createdAt: "asc" } },
        },
      },
    },
    orderBy: { monthNumber: "asc" },
  });

  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading supervisor notes...</div>}>
      <SupervisorClient monthPlans={monthPlans} />
    </Suspense>
  );
}
