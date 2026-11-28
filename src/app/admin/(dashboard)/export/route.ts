import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildMemberExportCsv } from "@/lib/member-export-csv";

/**
 * The whole members ledger as a CSV: no filters and no row cap, every season
 * included, so the file is never a silently trimmed subset of the data.
 */
export async function GET() {
  const memberships = await prisma.membership.findMany({
    include: {
      member: true,
      season: { select: { year: true } },
      type: { select: { name: true } },
      subtype: { select: { name: true } },
      category: { select: { name: true } },
    },
    orderBy: [{ season: { year: "desc" } }, { createdAt: "desc" }],
  });

  return new NextResponse(buildMemberExportCsv(memberships), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="miembros.csv"',
    },
  });
}
