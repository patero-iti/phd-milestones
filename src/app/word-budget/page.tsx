import { prisma } from "@/lib/prisma";
import WordBudgetClient from "./WordBudgetClient";

export const dynamic = "force-dynamic";

export default async function WordBudgetPage() {
  const chapters = await prisma.chapter.findMany({
    include: {
      sections: {
        include: {
          subsections: {
            include: {
              wordLogs: {
                orderBy: { loggedAt: "desc" },
                take: 10,
              },
            },
            orderBy: { orderIndex: "asc" },
          },
          wordLogs: {
            orderBy: { loggedAt: "desc" },
            take: 10,
          },
          _count: {
            select: {
              literatureSources: true,
              quotes: true,
            },
          },
        },
        orderBy: { orderIndex: "asc" },
      },
    },
    orderBy: { orderIndex: "asc" },
  });

  return <WordBudgetClient chapters={chapters} />;
}
