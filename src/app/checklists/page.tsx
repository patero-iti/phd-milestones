import { prisma } from "@/lib/prisma";
import ChecklistsClient from "./ChecklistsClient";

export const dynamic = "force-dynamic";

export default async function ChecklistsPage() {
  const groups = await prisma.masterChecklistGroup.findMany({
    include: {
      items: {
        orderBy: { orderIndex: "asc" },
      },
    },
  });

  return <ChecklistsClient groups={groups} />;
}
