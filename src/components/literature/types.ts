export const READ_STATUSES = ["To Read", "Reading", "Read", "Cited", "Integrated"] as const;
export type ReadStatus = (typeof READ_STATUSES)[number];

export const IMPORTANCE_LABELS: Record<number, string> = {
  1: "Peripheral",
  2: "Useful",
  3: "Important",
  4: "Key Source",
  5: "Foundational",
};

export const CONTRIBUTION_CATEGORIES = ["Theoretical", "Methodological", "Practical"] as const;
export type ContributionCategory = (typeof CONTRIBUTION_CATEGORIES)[number];

export const CONTRIBUTION_STATUSES = [
  "Idea",
  "Emerging",
  "Supported",
  "Well Supported",
  "Contribution Ready",
] as const;
export type ContributionStatus = (typeof CONTRIBUTION_STATUSES)[number];

export const GAP_PRIORITIES = ["High", "Medium", "Low"] as const;
export const GAP_STATUSES = ["Open", "In Progress", "Addressed"] as const;

export interface ThesisSubsectionLite {
  id: number;
  sectionId: number;
  subsectionNumber: string | null;
  title: string;
  targetWords: number;
  actualWords: number;
}

export interface ThesisSectionLite {
  id: number;
  chapterId: number;
  chapterNumber: number;
  chapterTitle: string;
  sectionNumber: string;
  title: string;
  targetWords: number;
  actualWords: number;
  isCentrepiece: boolean;
  subsections: ThesisSubsectionLite[];
}

export interface ThesisChapterLite {
  id: number;
  number: number;
  title: string;
  targetWords: number;
  sections: ThesisSectionLite[];
}

export interface LiteratureConceptItem {
  id: number;
  name: string;
  category: string;
  description: string | null;
  targetSources: number;
  posX: number | null;
  posY: number | null;
  sourceIds: number[];
  quoteCount: number;
}

export interface ConceptEdgeItem {
  id: number;
  fromConceptId: number;
  toConceptId: number;
  label: string | null;
}

export interface SourceRelationItem {
  id: number;
  fromSourceId: number;
  toSourceId: number;
  relationship: string;
}

export interface LiteratureQuoteItem {
  id: number;
  sourceId: number;
  sourceTitle: string;
  sourceAuthors: string[];
  sourceYear: number;
  text: string;
  page: string | null;
  conceptId: number | null;
  conceptName: string | null;
  sectionId: number | null;
  sectionLabel: string | null;
  subsectionId: number | null;
  subsectionLabel: string | null;
  notes: string | null;
  createdAt: string;
}

export interface LiteratureSourceItem {
  id: number;
  title: string;
  authors: string[];
  year: number;
  journal: string | null;
  publisher: string | null;
  doi: string | null;
  isbn: string | null;
  url: string | null;
  abstract: string | null;
  notes: string | null;
  readStatus: string;
  importance: number;
  isPriority: boolean;
  readAt: string | null;
  citedAt: string | null;
  createdAt: string;
  updatedAt: string;
  conceptIds: number[];
  sectionIds: number[];
  subsectionIds: number[];
  quoteCount: number;
}

export interface ResearchGapItem {
  id: number;
  topic: string;
  conceptId: number | null;
  conceptName: string | null;
  sectionId: number | null;
  sectionLabel: string | null;
  currentCoverage: number;
  desiredCoverage: number;
  priority: string;
  status: string;
  notes: string | null;
}

export interface ResearchContributionItem {
  id: number;
  title: string;
  category: string;
  status: string;
  description: string | null;
  sectionId: number | null;
  sectionLabel: string | null;
  sourceIds: number[];
}

export interface ReadingActivityItem {
  id: number;
  dateKey: string;
  articlesRead: number;
  minutesSpent: number;
  notes: string | null;
}

export interface LiteratureMatrixPayload {
  sources: LiteratureSourceItem[];
  concepts: LiteratureConceptItem[];
  conceptEdges: ConceptEdgeItem[];
  sourceRelations: SourceRelationItem[];
  quotes: LiteratureQuoteItem[];
  gaps: ResearchGapItem[];
  contributions: ResearchContributionItem[];
  chapters: ThesisChapterLite[];
  monthlyGoal: number;
  readingLogs: ReadingActivityItem[];
}

export function formatAuthorsShort(authors: string[]): string {
  if (!authors || authors.length === 0) return "Unknown";
  if (authors.length === 1) return authors[0];
  if (authors.length === 2) return `${authors[0]} & ${authors[1]}`;
  return `${authors[0]} et al.`;
}

export function formatShortCitation(authors: string[], year: number, page?: string | null): string {
  const lead = authors?.[0]?.split(",")[0]?.trim() || "Unknown";
  const authorPart =
    authors.length === 1
      ? lead
      : authors.length === 2
        ? `${lead} & ${authors[1].split(",")[0]?.trim()}`
        : `${lead} et al.`;
  if (page && page.trim() && page.toLowerCase() !== "online") {
    return `(${authorPart}, ${year}, p. ${page.trim()})`;
  }
  return `(${authorPart}, ${year})`;
}
