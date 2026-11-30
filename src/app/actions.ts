"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateSectionWordCount(sectionId: number, actualWords: number, notes?: string) {
  await prisma.section.update({
    where: { id: sectionId },
    data: {
      actualWords,
      wordLogs: {
        create: {
          wordCount: actualWords,
          notes: notes || "Manual update",
        },
      },
    },
  });

  revalidatePath("/");
  revalidatePath("/word-budget");
}

export async function updateSubsectionWordCount(subsectionId: number, actualWords: number, notes?: string) {
  const subsection = await prisma.subsection.update({
    where: { id: subsectionId },
    data: {
      actualWords,
      wordLogs: {
        create: {
          wordCount: actualWords,
          notes: notes || "Manual update",
        },
      },
    },
    include: {
      section: {
        include: {
          subsections: true,
        },
      },
    },
  });

  // Roll up the section's total if it has subsections
  const totalInSubsections = subsection.section.subsections.reduce((acc, sub) => acc + sub.actualWords, 0);
  await prisma.section.update({
    where: { id: subsection.sectionId },
    data: { actualWords: totalInSubsections },
  });

  revalidatePath("/");
  revalidatePath("/word-budget");
}

export async function toggleTask(taskId: number, isCompleted: boolean) {
  await prisma.task.update({
    where: { id: taskId },
    data: {
      isCompleted,
      completedAt: isCompleted ? new Date() : null,
    },
  });

  revalidatePath("/");
  revalidatePath("/roadmap");
}

export async function toggleSupervisorGoal(goalId: number, isDiscussed: boolean) {
  await prisma.supervisorGoal.update({
    where: { id: goalId },
    data: { isDiscussed },
  });

  revalidatePath("/roadmap");
  revalidatePath("/supervisor");
}

export async function toggleMilestone(milestoneId: number, isAchieved: boolean) {
  await prisma.milestone.update({
    where: { id: milestoneId },
    data: {
      isAchieved,
      achievedAt: isAchieved ? new Date() : null,
    },
  });

  revalidatePath("/");
  revalidatePath("/roadmap");
}

export async function setActiveMonth(monthNumber: number) {
  await prisma.monthPlan.updateMany({
    data: { isCurrent: false },
  });

  await prisma.monthPlan.update({
    where: { monthNumber },
    data: { isCurrent: true },
  });

  revalidatePath("/");
  revalidatePath("/roadmap");
  revalidatePath("/supervisor");
}

export async function addNewTask(monthPlanId: number, title: string, category: string = "writing") {
  const lastTask = await prisma.task.findFirst({
    where: { monthPlanId },
    orderBy: { orderIndex: "desc" },
  });

  const nextIndex = (lastTask?.orderIndex || 0) + 1;

  await prisma.task.create({
    data: {
      monthPlanId,
      title: title.trim(),
      category,
      orderIndex: nextIndex,
    },
  });

  revalidatePath("/");
  revalidatePath("/roadmap");
}

export async function deleteTask(taskId: number) {
  await prisma.task.delete({
    where: { id: taskId },
  });

  revalidatePath("/");
  revalidatePath("/roadmap");
}

export async function toggleChecklistItem(itemId: number, isCompleted: boolean) {
  await prisma.masterChecklistItem.update({
    where: { id: itemId },
    data: {
      isCompleted,
      completedAt: isCompleted ? new Date() : null,
    },
  });

  revalidatePath("/checklists");
}

export async function logWritingSession({
  targetType,
  targetId,
  mode,
  words,
  notes,
}: {
  targetType: "section" | "subsection";
  targetId: number;
  mode: "total" | "delta";
  words: number;
  notes?: string;
}) {
  if (targetType === "section") {
    const current = await prisma.section.findUnique({ where: { id: targetId } });
    if (!current) return;
    const newTotal = mode === "delta" ? Math.max(0, current.actualWords + words) : Math.max(0, words);
    await prisma.section.update({
      where: { id: targetId },
      data: {
        actualWords: newTotal,
        wordLogs: {
          create: {
            wordCount: newTotal,
            notes: notes || (mode === "delta" ? `Session: +${words} words` : "Updated word count"),
          },
        },
      },
    });
  } else {
    const current = await prisma.subsection.findUnique({
      where: { id: targetId },
      include: { section: { include: { subsections: true } } },
    });
    if (!current) return;
    const newTotal = mode === "delta" ? Math.max(0, current.actualWords + words) : Math.max(0, words);
    await prisma.subsection.update({
      where: { id: targetId },
      data: {
        actualWords: newTotal,
        wordLogs: {
          create: {
            wordCount: newTotal,
            notes: notes || (mode === "delta" ? `Session: +${words} words` : "Updated word count"),
          },
        },
      },
    });

    const allSubs = await prisma.subsection.findMany({ where: { sectionId: current.sectionId } });
    const rolledUp = allSubs.reduce((acc, s) => acc + (s.id === targetId ? newTotal : s.actualWords), 0);
    await prisma.section.update({
      where: { id: current.sectionId },
      data: { actualWords: rolledUp },
    });
  }

  revalidatePath("/");
  revalidatePath("/word-budget");
}

export async function saveMeetingNote({
  monthPlanId,
  agenda,
  notes,
  actionItems,
  meetingDate,
}: {
  monthPlanId: number;
  agenda: string;
  notes: string;
  actionItems: string;
  meetingDate?: string | null;
}) {
  const existing = await prisma.meetingNote.findFirst({
    where: { monthPlanId },
  });

  const parsedDate = meetingDate ? new Date(meetingDate) : null;

  if (existing) {
    await prisma.meetingNote.update({
      where: { id: existing.id },
      data: { agenda, notes, actionItems, meetingDate: parsedDate },
    });
  } else {
    await prisma.meetingNote.create({
      data: {
        monthPlanId,
        agenda,
        notes,
        actionItems,
        meetingDate: parsedDate,
      },
    });
  }

  revalidatePath("/supervisor");
}

export async function addMeetingActionItem(monthPlanId: number, title: string) {
  let note = await prisma.meetingNote.findFirst({
    where: { monthPlanId },
  });

  if (!note) {
    note = await prisma.meetingNote.create({
      data: {
        monthPlanId,
      },
    });
  }

  await prisma.meetingActionItem.create({
    data: {
      meetingNoteId: note.id,
      title: title.trim(),
    },
  });

  revalidatePath("/supervisor");
}

export async function toggleMeetingActionItem(actionItemId: number, isCompleted: boolean) {
  await prisma.meetingActionItem.update({
    where: { id: actionItemId },
    data: {
      isCompleted,
      completedAt: isCompleted ? new Date() : null,
    },
  });

  revalidatePath("/supervisor");
}

export async function deleteMeetingActionItem(actionItemId: number) {
  await prisma.meetingActionItem.delete({
    where: { id: actionItemId },
  });

  revalidatePath("/supervisor");
}
