/**
 * Smart name-list utilities tailored for real-world school/parent workflows
 * (WhatsApp numbered lists, ALL-CAPS Excel rosters, duplicates, and CSV/TXT imports).
 */

const LEADING_LIST_MARKER_RE =
  /^\s*(?:(?:\[\d+\]|\(\d+\)|#?\d+)[.):\-–—\s]+|[-–—•▪▫◦●○*+>]+\s*)/;

const COMMON_HEADER_WORDS = new Set([
  'nama',
  'name',
  'nama lengkap',
  'nama siswa',
  'nama anak',
  'nama peserta',
  'full name',
  'student name',
  'student',
  'peserta',
  'siswa',
  'murid',
  '姓名',
  '名字',
  '学生姓名',
]);

const NUMBER_COL_HEADERS = new Set(['no', 'no.', 'nomor', 'num', 'number', '#', 'id', '序号']);

/**
 * Converts ALL-CAPS or all-lowercase Latin names into clean Title Case while preserving
 * intentional mixed-case names (e.g. McDonald, DeLaCruz) and non-Latin scripts (CJK, Arabic).
 */
export function smartTitleCase(name: string): string {
  const lettersOnly = name.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, '');
  if (!lettersOnly) return name;

  const isAllUpper = lettersOnly === lettersOnly.toUpperCase();
  const isAllLower = lettersOnly === lettersOnly.toLowerCase();
  if (!isAllUpper && !isAllLower) {
    return name;
  }

  return name
    .toLowerCase()
    .replace(/(^|[\s\-'.])([a-zà-öø-ÿ])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

export interface CleanListResult {
  cleanedText: string;
  lineCount: number;
  changed: boolean;
}

/**
 * Cleans messy WhatsApp / Excel / Word name lists in one click:
 * - Strips leading numbers & bullets (`1. `, `2) `, `- `, `• `, `* `)
 * - Removes empty lines and normalizes tabs/extra whitespace
 * - Smartly converts ALL-CAPS or all-lowercase names to Title Case
 */
export function cleanWhatsAppAndFormatNames(rawInput: string): CleanListResult {
  if (!rawInput.trim()) {
    return { cleanedText: '', lineCount: 0, changed: false };
  }

  const cleanedLines = rawInput
    .split(/\r?\n/)
    .map((rawLine) => {
      let line = rawLine.replace(/\t+/g, ' ').replace(/\s+/g, ' ').trim();
      if (!line) return '';
      // Repeatedly strip stacked markers like "- 1. Budi"
      for (let pass = 0; pass < 2; pass++) {
        const next = line.replace(LEADING_LIST_MARKER_RE, '').trim();
        if (next === line) break;
        line = next;
      }
      return line ? smartTitleCase(line) : '';
    })
    .filter((line) => line.length > 0);

  const cleanedText = cleanedLines.join('\n');
  return {
    cleanedText,
    lineCount: cleanedLines.length,
    changed: cleanedText !== rawInput.trim(),
  };
}

export interface DuplicateInfo {
  duplicateNames: string[];
  extraCount: number;
}

/**
 * Finds duplicate names (case-insensitive) in the entered list.
 */
export function findDuplicateNames(names: string[]): DuplicateInfo {
  const seen = new Set<string>();
  const dupSet = new Set<string>();
  const duplicateNames: string[] = [];
  let extraCount = 0;

  for (const name of names) {
    const key = name.trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) {
      extraCount++;
      if (!dupSet.has(key)) {
        dupSet.add(key);
        duplicateNames.push(name);
      }
    } else {
      seen.add(key);
    }
  }

  return { duplicateNames, extraCount };
}

/**
 * Removes duplicate names (case-insensitive) while preserving original order.
 */
export function deduplicateNamesText(rawInput: string): string {
  const seen = new Set<string>();
  const unique: string[] = [];

  for (const rawLine of rawInput.split(/\r?\n/)) {
    const trimmed = rawLine.replace(/\t+/g, ' ').trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(trimmed);
    }
  }

  return unique.join('\n');
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/**
 * Parses uploaded `.csv` or `.txt` files into a clean list of names.
 * Automatically detects `No, Nama` tables (common in Indonesian school rosters)
 * and picks the `Nama`/`Name` column while skipping the header row.
 */
export function parseCsvOrTextFile(content: string): string[] {
  const cleaned = content.replace(/^\uFEFF/, ''); // Strip UTF-8 BOM
  const rawLines = cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (rawLines.length === 0) return [];

  // Detect delimiter (semicolon is common in European/ID Excel CSV exports, comma standard, tab TSV)
  const firstLine = rawLines[0];
  let delimiter = '';
  if (firstLine.includes('\t')) delimiter = '\t';
  else if (firstLine.includes(';')) delimiter = ';';
  else if (firstLine.includes(',')) delimiter = ',';

  if (!delimiter) {
    // Plain text list: strip optional header line and list markers
    const startIdx = COMMON_HEADER_WORDS.has(firstLine.toLowerCase()) ? 1 : 0;
    return rawLines
      .slice(startIdx)
      .map((l) => l.replace(LEADING_LIST_MARKER_RE, '').trim())
      .filter(Boolean);
  }

  const rows = rawLines.map((line) => parseCsvLine(line, delimiter));
  const headerCells = rows[0].map((c) => c.toLowerCase().trim());

  let targetCol = 0;
  let startRow = 0;

  const explicitNameCol = headerCells.findIndex((h) => COMMON_HEADER_WORDS.has(h));
  if (explicitNameCol !== -1) {
    targetCol = explicitNameCol;
    startRow = 1;
  } else if (
    rows[0].length >= 2 &&
    (NUMBER_COL_HEADERS.has(headerCells[0]) || /^\d+$/.test(rows[0][0]))
  ) {
    targetCol = 1;
    startRow = NUMBER_COL_HEADERS.has(headerCells[0]) ? 1 : 0;
  }

  const extracted: string[] = [];
  for (let r = startRow; r < rows.length; r++) {
    const cell = (rows[r][targetCol] ?? rows[r].find((c) => c.length > 0) ?? '').trim();
    if (cell) {
      extracted.push(cell);
    }
  }
  return extracted;
}
