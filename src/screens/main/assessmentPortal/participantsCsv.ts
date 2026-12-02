import { type Participant, makeLocalId } from "@spt/store/createAssessmentStore";

export const isValidEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// What the sample file and the preview in the upload dialog both show, so the
// two can't drift apart.
export const SAMPLE_HEADERS = ["Full Name", "Email Address"];

export const SAMPLE_ROWS = [
  ["Jane Doe", "jane.doe@example.com"],
  ["John Smith", "john.smith@example.com"],
];

export const SAMPLE_FILE_NAME = "participants-sample.csv";

// A byte order mark. Put at the start of a file it tells Excel the text is
// UTF-8; spreadsheet programs also add one to the files they save.
const BYTE_ORDER_MARK = String.fromCharCode(0xfeff);

const withoutByteOrderMark = (text: string) =>
  text.startsWith(BYTE_ORDER_MARK) ? text.slice(1) : text;

const toCsv = (rows: string[][]) =>
  rows
    .map((row) =>
      row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","),
    )
    .join("\r\n");

/** The sample as a download. */
export const buildSampleCsv = () =>
  `${BYTE_ORDER_MARK}${toCsv([SAMPLE_HEADERS, ...SAMPLE_ROWS])}\r\n`;

/**
 * The file the API reads participants from (`/assessments/participants/{id}/load`),
 * built from the list as the tutor left it (the file they chose has already
 * been read, checked and de-duplicated here). The header is the API's own field
 * names, and there is no byte order mark: it would become part of the first
 * header and hide the name column.
 */
export const buildParticipantsUploadCsv = (participants: Participant[]) =>
  `${toCsv([
    ["full_name", "email"],
    ...participants.map(({ name, email }) => [name.trim(), email.trim()]),
  ])}\r\n`;

const countOf = (text: string, character: string) =>
  text.split(character).length - 1;

// Splits CSV text into rows of cells. Handles quoted cells (which may hold
// commas, line breaks and doubled quotes), CRLF line endings, and the
// semicolon or tab separators some spreadsheet programs save with.
const parseCsvRows = (text: string): string[][] => {
  const source = withoutByteOrderMark(text);
  const firstLine = source.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = [",", ";", "\t"].reduce((best, candidate) =>
    countOf(firstLine, candidate) > countOf(firstLine, best) ? candidate : best,
  );

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];

    if (quoted) {
      if (character !== '"') {
        cell += character;
      } else if (source[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = false;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === delimiter) {
      row.push(cell);
      cell = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && source[index + 1] === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }

  row.push(cell);
  rows.push(row);

  return rows.filter((cells) => cells.some((value) => value.trim() !== ""));
};

export interface CsvImport {
  participants: Participant[];
  /** Rows with no name or no valid email address. */
  invalid: number;
  /** Rows whose email is already on the list, or earlier in the file. */
  duplicates: number;
}

// Reads a participants file. A header row (any cell mentioning "email") says
// which columns hold the name and the email; without one, the name is the
// first column and the email the second.
export const importParticipantsFromCsv = (
  text: string,
  existing: Participant[],
): CsvImport => {
  const rows = parseCsvRows(text);
  const result: CsvImport = { participants: [], invalid: 0, duplicates: 0 };

  if (rows.length === 0) return result;

  const header = rows[0].map((cell) => cell.trim().toLowerCase());
  const headerEmail = header.findIndex(
    (cell) => cell.includes("email") || cell.includes("e-mail"),
  );
  const hasHeader = headerEmail !== -1;

  let nameColumn = 0;
  let emailColumn = 1;

  if (hasHeader) {
    emailColumn = headerEmail;
    const headerName = header.findIndex((cell) => cell.includes("name"));
    nameColumn =
      headerName !== -1 && headerName !== emailColumn
        ? headerName
        : Number(emailColumn === 0);
  }

  const seen = new Set(existing.map((participant) => participant.email));

  (hasHeader ? rows.slice(1) : rows).forEach((cells) => {
    const name = (cells[nameColumn] ?? "").trim();
    const email = (cells[emailColumn] ?? "").trim().toLowerCase();

    if (!name || !isValidEmail(email)) {
      result.invalid += 1;
      return;
    }

    if (seen.has(email)) {
      result.duplicates += 1;
      return;
    }

    seen.add(email);
    result.participants.push({ id: makeLocalId(), name, email });
  });

  return result;
};

/** Hands the sample file to the browser as a download. */
export const downloadSampleCsv = () => {
  const url = URL.createObjectURL(
    new Blob([buildSampleCsv()], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");

  link.href = url;
  link.download = SAMPLE_FILE_NAME;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
