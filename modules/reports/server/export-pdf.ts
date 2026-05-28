import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

import { prisma } from "@/database/prisma";

type ExportParams = {
  workspaceId: string;
  from: Date;
  to: Date;
};

export async function exportExpensesPdf(params: ExportParams) {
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
    take: 200,
  });

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([842, 595]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdf.embedFont(StandardFonts.HelveticaBold);

  page.drawText("Project Spend - Expense Report", {
    x: 36,
    y: 560,
    size: 18,
    font: boldFont,
    color: rgb(0.06, 0.1, 0.16),
  });

  page.drawText(`Period: ${params.from.toISOString().slice(0, 10)} to ${params.to.toISOString().slice(0, 10)}`, {
    x: 36,
    y: 540,
    size: 10,
    font,
    color: rgb(0.3, 0.3, 0.35),
  });

  page.drawText("Date", { x: 36, y: 510, size: 10, font: boldFont });
  page.drawText("Title", { x: 120, y: 510, size: 10, font: boldFont });
  page.drawText("Category", { x: 320, y: 510, size: 10, font: boldFont });
  page.drawText("Project", { x: 450, y: 510, size: 10, font: boldFont });
  page.drawText("Amount", { x: 640, y: 510, size: 10, font: boldFont });

  let y = 492;
  for (const row of rows) {
    if (y < 40) {
      break;
    }

    const date = row.date.toISOString().slice(0, 10);
    const amount = `${row.currency} ${row.amount.toString()}`;

    page.drawText(date, { x: 36, y, size: 9, font });
    page.drawText(truncate(row.title, 30), { x: 120, y, size: 9, font });
    page.drawText(truncate(row.category?.name ?? "-", 18), { x: 320, y, size: 9, font });
    page.drawText(truncate(row.project?.name ?? "-", 18), { x: 450, y, size: 9, font });
    page.drawText(amount, { x: 640, y, size: 9, font });

    y -= 18;
  }

  return pdf.save();
}

function truncate(value: string, max: number) {
  if (value.length <= max) {
    return value;
  }

  return `${value.slice(0, max - 3)}...`;
}
