import { prisma } from "@/lib/prisma";
import LiteratureClient from "./LiteratureClient";
import { LiteratureMatrixPayload } from "@/components/literature/types";

export const dynamic = "force-dynamic";

export default async function LiteraturePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; section?: string }>;
}) {
  const params = await searchParams;

  const [
    sourcesRaw,
    conceptsRaw,
    edgesRaw,
    sourceRelationsRaw,
    quotesRaw,
    gapsRaw,
    contributionsRaw,
    chaptersRaw,
    readingSettings,
    readingLogsRaw,
  ] = await Promise.all([
    prisma.literatureSource.findMany({
      include: {
        concepts: { select: { id: true } },
        sections: { select: { id: true } },
        subsections: { select: { id: true } },
        _count: { select: { quotes: true } },
      },
      orderBy: [{ importance: "desc" }, { year: "desc" }],
    }),
    prisma.literatureConcept.findMany({
      include: {
        sources: { select: { id: true } },
        _count: { select: { quotes: true } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.conceptEdge.findMany(),
    prisma.sourceRelation.findMany(),
    prisma.literatureQuote.findMany({
      include: {
        source: { select: { title: true, authors: true, year: true } },
        concept: { select: { name: true } },
        section: { select: { sectionNumber: true, title: true } },
        subsection: { select: { subsectionNumber: true, title: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.researchGap.findMany({
      include: {
        concept: { select: { name: true } },
        section: { select: { sectionNumber: true, title: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.researchContribution.findMany({
      include: {
        section: { select: { sectionNumber: true, title: true } },
        sources: { select: { id: true } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.chapter.findMany({
      include: {
        sections: {
          include: {
            subsections: { orderBy: { orderIndex: "asc" } },
          },
          orderBy: { orderIndex: "asc" },
        },
      },
      orderBy: { orderIndex: "asc" },
    }),
    prisma.readingSettings.findFirst(),
    prisma.readingActivityLog.findMany({
      orderBy: { dateKey: "desc" },
      take: 180,
    }),
  ]);

  const payload: LiteratureMatrixPayload = {
    sources: sourcesRaw.map((s) => ({
      id: s.id,
      title: s.title,
      authors: s.authors,
      year: s.year,
      journal: s.journal,
      publisher: s.publisher,
      doi: s.doi,
      isbn: s.isbn,
      url: s.url,
      abstract: s.abstract,
      notes: s.notes,
      readStatus: s.readStatus,
      importance: s.importance,
      isPriority: s.isPriority,
      readAt: s.readAt ? s.readAt.toISOString() : null,
      citedAt: s.citedAt ? s.citedAt.toISOString() : null,
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
      conceptIds: s.concepts.map((c) => c.id),
      sectionIds: s.sections.map((sec) => sec.id),
      subsectionIds: s.subsections.map((sub) => sub.id),
      quoteCount: s._count.quotes,
    })),
    concepts: conceptsRaw.map((c) => ({
      id: c.id,
      name: c.name,
      category: c.category,
      description: c.description,
      targetSources: c.targetSources,
      posX: c.posX,
      posY: c.posY,
      sourceIds: c.sources.map((s) => s.id),
      quoteCount: c._count.quotes,
    })),
    conceptEdges: edgesRaw.map((e) => ({
      id: e.id,
      fromConceptId: e.fromConceptId,
      toConceptId: e.toConceptId,
      label: e.label,
    })),
    sourceRelations: sourceRelationsRaw.map((r) => ({
      id: r.id,
      fromSourceId: r.fromSourceId,
      toSourceId: r.toSourceId,
      relationship: r.relationship,
    })),
    quotes: quotesRaw.map((q) => ({
      id: q.id,
      sourceId: q.sourceId,
      sourceTitle: q.source.title,
      sourceAuthors: q.source.authors,
      sourceYear: q.source.year,
      text: q.text,
      page: q.page,
      conceptId: q.conceptId,
      conceptName: q.concept?.name ?? null,
      sectionId: q.sectionId,
      sectionLabel: q.section ? `${q.section.sectionNumber} ${q.section.title}` : null,
      subsectionId: q.subsectionId,
      subsectionLabel: q.subsection
        ? `${q.subsection.subsectionNumber ?? ""} ${q.subsection.title}`.trim()
        : null,
      notes: q.notes,
      createdAt: q.createdAt.toISOString(),
    })),
    gaps: gapsRaw.map((g) => ({
      id: g.id,
      topic: g.topic,
      conceptId: g.conceptId,
      conceptName: g.concept?.name ?? null,
      sectionId: g.sectionId,
      sectionLabel: g.section ? `${g.section.sectionNumber} ${g.section.title}` : null,
      currentCoverage: g.currentCoverage,
      desiredCoverage: g.desiredCoverage,
      priority: g.priority,
      status: g.status,
      notes: g.notes,
    })),
    contributions: contributionsRaw.map((c) => ({
      id: c.id,
      title: c.title,
      category: c.category,
      status: c.status,
      description: c.description,
      sectionId: c.sectionId,
      sectionLabel: c.section ? `${c.section.sectionNumber} ${c.section.title}` : null,
      sourceIds: c.sources.map((s) => s.id),
    })),
    chapters: chaptersRaw.map((ch) => ({
      id: ch.id,
      number: ch.number,
      title: ch.title,
      targetWords: ch.targetWords,
      sections: ch.sections.map((sec) => ({
        id: sec.id,
        chapterId: sec.chapterId,
        chapterNumber: ch.number,
        chapterTitle: ch.title,
        sectionNumber: sec.sectionNumber,
        title: sec.title,
        targetWords: sec.targetWords,
        actualWords: sec.actualWords,
        isCentrepiece: sec.isCentrepiece,
        subsections: sec.subsections.map((sub) => ({
          id: sub.id,
          sectionId: sub.sectionId,
          subsectionNumber: sub.subsectionNumber,
          title: sub.title,
          targetWords: sub.targetWords,
          actualWords: sub.actualWords,
        })),
      })),
    })),
    monthlyGoal: readingSettings?.monthlyGoal ?? 10,
    readingLogs: readingLogsRaw.map((l) => ({
      id: l.id,
      dateKey: l.dateKey,
      articlesRead: l.articlesRead,
      minutesSpent: l.minutesSpent,
      notes: l.notes,
    })),
  };

  const initialSectionId = params.section ? parseInt(params.section, 10) || null : null;

  return (
    <LiteratureClient
      data={payload}
      initialTab={params.tab}
      initialSectionId={initialSectionId}
    />
  );
}
