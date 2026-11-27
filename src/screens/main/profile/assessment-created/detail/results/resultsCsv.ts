import { formatPercent, formatTakenAt } from "../../format";

import { percentageOf } from "./resultsFilters";

import type { AssessmentResult } from "../../types";

// A byte order mark. Put at the start of a file it tells Excel the text is
// UTF-8, so names with accents open correctly.
const BYTE_ORDER_MARK = String.fromCharCode(0xfeff);

const STATUS_LABEL: Record<AssessmentResult["status"], string> = {
  completed: "Completed",
  "not-started": "Not Started",
};

const quote = (cell: string) => `"${cell.replace(/"/g, '""')}"`;

/**
 * The results as the text of a CSV file, with the same columns the table has
 * (the job role only for the assessments that ask for it) and the score as a
 * percentage as well.
 */
export const buildResultsCsv = (
  results: AssessmentResult[],
  showJobRole: boolean,
) => {
  const header = [
    "S/N",
    "Name of Learner",
    "Email Address",
    ...(showJobRole ? ["Job Role"] : []),
    "Score",
    "Score Percentage",
    "Date Taken",
    "Status",
  ];

  const rows = results.map((result, index) => [
    String(index + 1),
    result.name,
    result.email,
    ...(showJobRole ? [result.jobRole ?? ""] : []),
    `${result.score}/${result.outOf}`,
    `${formatPercent(percentageOf(result))}%`,
    formatTakenAt(result.takenAt),
    STATUS_LABEL[result.status],
  ]);

  return `${BYTE_ORDER_MARK}${[header, ...rows]
    .map((row) => row.map(quote).join(","))
    .join("\r\n")}\r\n`;
};

/** A file name that is safe on every system, from the assessment's title. */
export const resultsFileName = (title: string) =>
  `${
    title
      .trim()
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase() || "assessment"
  }-results.csv`;

/** Hands the file to the browser as a download. */
export const downloadResultsCsv = (fileName: string, csv: string) => {
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
