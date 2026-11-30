import { prisma } from "@/lib/prisma";
import RoadmapClient from "./RoadmapClient";

export const dynamic = "force-dynamic";

export default async function RoadmapPage() {
  const monthPlans = await prisma.monthPlan.findMany({
    include: {
      tasks: { orderBy: { orderIndex: "asc" } },
      supervisorGoals: { orderBy: { orderIndex: "asc" } },
      milestones: true,
    },
    orderBy: { monthNumber: "asc" },
  });

  return <RoadmapClient monthPlans={monthPlans} />;
}
