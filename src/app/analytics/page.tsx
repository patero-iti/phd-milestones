import { prisma } from "@/lib/prisma";
import AnalyticsClient from "./AnalyticsClient";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const chapters = await prisma.chapter.findMany({
    include: {
      sections: true,
    },
    orderBy: { orderIndex: "asc" },
  });

  const monthPlans = await prisma.monthPlan.findMany({
    include: {
      tasks: true,
      milestones: true,
    },
    orderBy: { monthNumber: "asc" },
  });

  const wordLogs = await prisma.wordLog.findMany({
    orderBy: { loggedAt: "desc" },
    take: 100,
  });

  const formattedChapters = chapters.map((ch) => ({
    id: ch.id,
    number: ch.number,
    title: ch.title,
    targetWords: ch.targetWords,
    actualWords: ch.sections.reduce((a, s) => a + s.actualWords, 0),
    sectionsCount: ch.sections.length,
    centrepiecesCount: ch.sections.filter((s) => s.isCentrepiece).length,
  }));

  const formattedMonths = monthPlans.map((m) => ({
    id: m.id,
    monthNumber: m.monthNumber,
    yearNumber: m.yearNumber,
    focusTitle: m.focusTitle,
    isCurrent: m.isCurrent,
    totalTasks: m.tasks.length,
    completedTasks: m.tasks.filter((t) => t.isCompleted).length,
    milestoneTitle: m.milestones[0]?.title || null,
    isMilestoneAchieved: m.milestones[0]?.isAchieved || false,
  }));

  return (
    <AnalyticsClient
      chapters={formattedChapters}
      monthPlans={formattedMonths}
      wordLogs={wordLogs}
    />
  );
}
