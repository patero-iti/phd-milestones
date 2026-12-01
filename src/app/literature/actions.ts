"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

function revalidateLiteraturePaths() {
  revalidatePath("/literature");
  revalidatePath("/");
  revalidatePath("/word-budget");
}

// ----------------------------------------------------
// LITERATURE SOURCES CRUD
// ----------------------------------------------------

export interface SaveSourceInput {
  id?: number;
  title: string;
  authors: string[];
  year: number;
  journal?: string | null;
  publisher?: string | null;
  doi?: string | null;
  isbn?: string | null;
  url?: string | null;
  abstract?: string | null;
  notes?: string | null;
  readStatus: string;
  importance: number;
  isPriority?: boolean;
  conceptIds: number[];
  sectionIds: number[];
  subsectionIds: number[];
}

export async function saveLiteratureSource(input: SaveSourceInput) {
  const cleanTitle = input.title.trim();
  const cleanAuthors = input.authors.map((a) => a.trim()).filter(Boolean);
  if (!cleanTitle || cleanAuthors.length === 0) {
    throw new Error("Title and at least one author are required.");
  }

  const now = new Date();
  const isRead = ["Read", "Cited", "Integrated"].includes(input.readStatus);
  const isCited = ["Cited", "Integrated"].includes(input.readStatus);

  const baseData = {
    title: cleanTitle,
    authors: cleanAuthors,
    year: Math.max(1800, Math.min(2100, Number(input.year) || new Date().getFullYear())),
    journal: input.journal?.trim() || null,
    publisher: input.publisher?.trim() || null,
    doi: input.doi?.trim() || null,
    isbn: input.isbn?.trim() || null,
    url: input.url?.trim() || null,
    abstract: input.abstract?.trim() || null,
    notes: input.notes?.trim() || null,
    readStatus: input.readStatus,
    importance: Math.max(1, Math.min(5, Number(input.importance) || 3)),
    isPriority: Boolean(input.isPriority),
  };

  if (input.id) {
    const existing = await prisma.literatureSource.findUnique({ where: { id: input.id } });
    await prisma.literatureSource.update({
      where: { id: input.id },
      data: {
        ...baseData,
        readAt: isRead ? existing?.readAt ?? now : null,
        citedAt: isCited ? existing?.citedAt ?? now : null,
        concepts: { set: input.conceptIds.map((id) => ({ id })) },
        sections: { set: input.sectionIds.map((id) => ({ id })) },
        subsections: { set: input.subsectionIds.map((id) => ({ id })) },
      },
    });
  } else {
    await prisma.literatureSource.create({
      data: {
        ...baseData,
        readAt: isRead ? now : null,
        citedAt: isCited ? now : null,
        concepts: { connect: input.conceptIds.map((id) => ({ id })) },
        sections: { connect: input.sectionIds.map((id) => ({ id })) },
        subsections: { connect: input.subsectionIds.map((id) => ({ id })) },
      },
    });
  }

  revalidateLiteraturePaths();
}

export async function updateSourceReadStatus(sourceId: number, readStatus: string) {
  const existing = await prisma.literatureSource.findUnique({ where: { id: sourceId } });
  if (!existing) return;

  const now = new Date();
  const isRead = ["Read", "Cited", "Integrated"].includes(readStatus);
  const isCited = ["Cited", "Integrated"].includes(readStatus);

  await prisma.literatureSource.update({
    where: { id: sourceId },
    data: {
      readStatus,
      readAt: isRead ? existing.readAt ?? now : null,
      citedAt: isCited ? existing.citedAt ?? now : null,
    },
  });

  // Also log reading activity today if transitioning into Reading/Read/Cited/Integrated
  if (["Reading", "Read", "Cited", "Integrated"].includes(readStatus)) {
    const dateKey = now.toISOString().slice(0, 10);
    await prisma.readingActivityLog.upsert({
      where: { dateKey },
      update: { articlesRead: { increment: readStatus === "Read" ? 1 : 0 } },
      create: {
        dateKey,
        articlesRead: readStatus === "Read" ? 1 : 0,
        minutesSpent: 20,
        notes: `Updated "${existing.title.slice(0, 60)}" → ${readStatus}`,
      },
    });
  }

  revalidateLiteraturePaths();
}

export async function updateSourceImportance(sourceId: number, importance: number) {
  await prisma.literatureSource.update({
    where: { id: sourceId },
    data: { importance: Math.max(1, Math.min(5, importance)) },
  });
  revalidateLiteraturePaths();
}

export async function toggleSourcePriority(sourceId: number, isPriority: boolean) {
  await prisma.literatureSource.update({
    where: { id: sourceId },
    data: { isPriority },
  });
  revalidateLiteraturePaths();
}

export async function deleteLiteratureSource(sourceId: number) {
  await prisma.literatureSource.delete({ where: { id: sourceId } });
  revalidateLiteraturePaths();
}

export async function linkSourceToSection(sourceId: number, sectionId: number, linked: boolean) {
  await prisma.literatureSource.update({
    where: { id: sourceId },
    data: {
      sections: linked ? { connect: { id: sectionId } } : { disconnect: { id: sectionId } },
    },
  });
  revalidateLiteraturePaths();
}

// ----------------------------------------------------
// SOURCE RELATIONSHIPS
// ----------------------------------------------------

export async function addSourceRelation(fromSourceId: number, toSourceId: number, relationship: string) {
  if (fromSourceId === toSourceId) return;
  await prisma.sourceRelation.upsert({
    where: { fromSourceId_toSourceId: { fromSourceId, toSourceId } },
    update: { relationship: relationship.trim() || "Related To" },
    create: {
      fromSourceId,
      toSourceId,
      relationship: relationship.trim() || "Related To",
    },
  });
  revalidateLiteraturePaths();
}

export async function deleteSourceRelation(relationId: number) {
  await prisma.sourceRelation.delete({ where: { id: relationId } });
  revalidateLiteraturePaths();
}

// ----------------------------------------------------
// CONCEPTS & CONCEPT NETWORK EDGES
// ----------------------------------------------------

export async function saveConcept(input: {
  id?: number;
  name: string;
  category: string;
  description?: string | null;
  targetSources?: number;
}) {
  const cleanName = input.name.trim();
  if (!cleanName) throw new Error("Concept name is required.");

  if (input.id) {
    await prisma.literatureConcept.update({
      where: { id: input.id },
      data: {
        name: cleanName,
        category: input.category || "Emerging",
        description: input.description?.trim() || null,
        targetSources: Math.max(1, Number(input.targetSources) || 10),
      },
    });
  } else {
    // Generate a pleasant default position on the 960x560 canvas
    const count = await prisma.literatureConcept.count();
    const angle = (count * 2.39996) % (Math.PI * 2);
    const radius = 140 + (count % 4) * 45;
    const posX = Math.round(480 + Math.cos(angle) * radius);
    const posY = Math.round(280 + Math.sin(angle) * (radius * 0.72));

    await prisma.literatureConcept.create({
      data: {
        name: cleanName,
        category: input.category || "Emerging",
        description: input.description?.trim() || null,
        targetSources: Math.max(1, Number(input.targetSources) || 10),
        posX,
        posY,
      },
    });
  }

  revalidateLiteraturePaths();
}

export async function deleteConcept(conceptId: number) {
  await prisma.literatureConcept.delete({ where: { id: conceptId } });
  revalidateLiteraturePaths();
}

export async function updateConceptPosition(conceptId: number, posX: number, posY: number) {
  await prisma.literatureConcept.update({
    where: { id: conceptId },
    data: { posX: Math.round(posX), posY: Math.round(posY) },
  });
  revalidatePath("/literature");
}

export async function addConceptEdge(fromConceptId: number, toConceptId: number, label?: string) {
  if (fromConceptId === toConceptId) return;
  await prisma.conceptEdge.upsert({
    where: { fromConceptId_toConceptId: { fromConceptId, toConceptId } },
    update: { label: label?.trim() || null },
    create: {
      fromConceptId,
      toConceptId,
      label: label?.trim() || null,
    },
  });
  revalidatePath("/literature");
}

export async function deleteConceptEdge(edgeId: number) {
  await prisma.conceptEdge.delete({ where: { id: edgeId } });
  revalidatePath("/literature");
}

// ----------------------------------------------------
// QUOTE BANK CRUD
// ----------------------------------------------------

export async function saveQuote(input: {
  id?: number;
  sourceId: number;
  text: string;
  page?: string | null;
  conceptId?: number | null;
  sectionId?: number | null;
  subsectionId?: number | null;
  notes?: string | null;
}) {
  const cleanText = input.text.trim();
  if (!cleanText || !input.sourceId) throw new Error("Source and quote text are required.");

  const data = {
    sourceId: input.sourceId,
    text: cleanText,
    page: input.page?.trim() || null,
    conceptId: input.conceptId || null,
    sectionId: input.sectionId || null,
    subsectionId: input.subsectionId || null,
    notes: input.notes?.trim() || null,
  };

  if (input.id) {
    await prisma.literatureQuote.update({ where: { id: input.id }, data });
  } else {
    await prisma.literatureQuote.create({ data });
  }

  revalidateLiteraturePaths();
}

export async function deleteQuote(quoteId: number) {
  await prisma.literatureQuote.delete({ where: { id: quoteId } });
  revalidateLiteraturePaths();
}

// ----------------------------------------------------
// RESEARCH GAP TRACKER CRUD
// ----------------------------------------------------

export async function saveResearchGap(input: {
  id?: number;
  topic: string;
  conceptId?: number | null;
  sectionId?: number | null;
  currentCoverage: number;
  desiredCoverage: number;
  priority: string;
  status: string;
  notes?: string | null;
}) {
  const cleanTopic = input.topic.trim();
  if (!cleanTopic) throw new Error("Topic is required.");

  const data = {
    topic: cleanTopic,
    conceptId: input.conceptId || null,
    sectionId: input.sectionId || null,
    currentCoverage: Math.max(0, Number(input.currentCoverage) || 0),
    desiredCoverage: Math.max(1, Number(input.desiredCoverage) || 10),
    priority: input.priority || "Medium",
    status: input.status || "Open",
    notes: input.notes?.trim() || null,
  };

  if (input.id) {
    await prisma.researchGap.update({ where: { id: input.id }, data });
  } else {
    await prisma.researchGap.create({ data });
  }

  revalidateLiteraturePaths();
}

export async function deleteResearchGap(gapId: number) {
  await prisma.researchGap.delete({ where: { id: gapId } });
  revalidateLiteraturePaths();
}

// ----------------------------------------------------
// CONTRIBUTION TRACKER CRUD
// ----------------------------------------------------

export async function saveContribution(input: {
  id?: number;
  title: string;
  category: string;
  status: string;
  description?: string | null;
  sectionId?: number | null;
  sourceIds: number[];
}) {
  const cleanTitle = input.title.trim();
  if (!cleanTitle) throw new Error("Contribution title is required.");

  const baseData = {
    title: cleanTitle,
    category: input.category || "Theoretical",
    status: input.status || "Idea",
    description: input.description?.trim() || null,
    sectionId: input.sectionId || null,
  };

  if (input.id) {
    await prisma.researchContribution.update({
      where: { id: input.id },
      data: {
        ...baseData,
        sources: { set: input.sourceIds.map((id) => ({ id })) },
      },
    });
  } else {
    await prisma.researchContribution.create({
      data: {
        ...baseData,
        sources: { connect: input.sourceIds.map((id) => ({ id })) },
      },
    });
  }

  revalidateLiteraturePaths();
}

export async function updateContributionStatus(contributionId: number, status: string) {
  await prisma.researchContribution.update({
    where: { id: contributionId },
    data: { status },
  });
  revalidateLiteraturePaths();
}

export async function deleteContribution(contributionId: number) {
  await prisma.researchContribution.delete({ where: { id: contributionId } });
  revalidateLiteraturePaths();
}

// ----------------------------------------------------
// READING GOALS & STREAK ACTIVITY
// ----------------------------------------------------

export async function updateMonthlyReadingGoal(monthlyGoal: number) {
  const goal = Math.max(1, Math.min(200, Math.round(monthlyGoal)));
  const existing = await prisma.readingSettings.findFirst();
  if (existing) {
    await prisma.readingSettings.update({
      where: { id: existing.id },
      data: { monthlyGoal: goal },
    });
  } else {
    await prisma.readingSettings.create({ data: { monthlyGoal: goal } });
  }
  revalidatePath("/literature");
}

export async function logReadingActivity(input: {
  dateKey?: string;
  articlesRead: number;
  minutesSpent: number;
  notes?: string;
}) {
  const dateKey = input.dateKey || new Date().toISOString().slice(0, 10);
  const articles = Math.max(0, Number(input.articlesRead) || 0);
  const minutes = Math.max(5, Number(input.minutesSpent) || 30);

  await prisma.readingActivityLog.upsert({
    where: { dateKey },
    update: {
      articlesRead: { increment: articles },
      minutesSpent: { increment: minutes },
      notes: input.notes?.trim() || undefined,
    },
    create: {
      dateKey,
      articlesRead: articles,
      minutesSpent: minutes,
      notes: input.notes?.trim() || "Daily reading session",
    },
  });

  revalidatePath("/literature");
}
