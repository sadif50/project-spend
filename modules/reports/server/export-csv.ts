import { prisma } from "@/database/prisma";

type ExportParams = {
  workspaceId: string;
  from: Date;
  to: Date;
};

export async function exportExpensesCsv(params: ExportParams) {
  const rows = await prisma.expense.findMany({
    where: {
      workspaceId: params.workspaceId,
      date: { gte: params.from, lte: params.to },
    },
    include: {
      category: true,
      project: true,
    },
    orderBy: { date: "desc" },
  });

  const header = [
    "date",
    "title",
    "amount",
    "currency",
    "type",
    "category",
    "project",
    "paymentMethod",
  ].join(",");

  const lines = rows.map((row) => {
    return [
      row.date.toISOString(),
      quote(row.title),
      row.amount.toString(),
      row.currency,
      row.type,
      quote(row.category?.name ?? ""),
      quote(row.project?.name ?? ""),
      quote(row.paymentMethod ?? ""),
    ].join(",");
  });

  return [header, ...lines].join("\n");
}

function quote(value: string) {
  return `"${value.replaceAll("\"", "\"\"")}"`;
}
