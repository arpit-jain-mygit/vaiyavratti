// Lists to and from table files (CSV for now). The first row holds the column headings; Hindi or English
// headings both work, in any order. Reading never changes a list: it gives rows and problems, and the
// admin decides to add them or replace the list.
import type { SadhuEntry } from './sadhus';

// One heading per column, with the other spellings people may use
export interface Column { heading: string; also: string[]; example: string[] }

export const MEDICINE_COLUMNS: Column[] = [
  { heading: 'दवा', also: ['दवा का नाम', 'medicine', 'name'], example: ['अर्जुन की छाल', 'मुलेठी चूर्ण'] },
];

export const SADHU_COLUMNS: Column[] = [
  { heading: 'नाम', also: ['name'], example: ['मुनि श्री ... जी महाराज', 'आर्यिका श्री ... माताजी'] },
  { heading: 'साधु या साध्वी', also: ['kind', 'साधु/साध्वी'], example: ['साधु', 'साध्वी'] },
  { heading: 'शहर', also: ['city'], example: ['भोपाल', ''] },
  { heading: 'विहार में', also: ['travelling', 'vihar'], example: ['नहीं', 'हाँ'] },
  { heading: 'संपर्क का नाम', also: ['contact name', 'contact_name'], example: ['रमेश जैन', ''] },
  { heading: 'संपर्क का फ़ोन', also: ['contact phone', 'contact_phone', 'phone'], example: ['+919876543210', ''] },
  { heading: 'छिपाएँ', also: ['hidden'], example: ['नहीं', 'नहीं'] },
];

export const MAX_ROWS = 2000;

// RFC 4180 CSV: quoted cells may hold commas, quotes ("") and line breaks
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (quoted) {
      if (ch === '"' && s[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === '') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i += 1;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  // Rows with nothing in them (a trailing line, a spacer) are skipped
  return rows.filter((r) => r.some((c) => c.trim()));
}

// With a byte-order mark, so Excel opens the Hindi correctly
export function toCsv(rows: string[][]): string {
  const cell = (c: string) => (/[",\r\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c);
  return '﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

export const sampleRows = (columns: Column[]): string[][] => [
  columns.map((c) => c.heading),
  ...columns[0].example.map((_, i) => columns.map((c) => c.example[i] ?? '')),
];

const simple = (t: string) => t.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');

// Which column of the file holds each of ours; -1 when the file has none
function findColumns(headings: string[], columns: Column[]): number[] {
  const seen = headings.map(simple);
  return columns.map((c) => seen.findIndex((h) => [c.heading, ...c.also].some((name) => simple(name) === h)));
}

export interface Read<T> { items: T[]; problems: string[] }

function bodyRows(rows: string[][], columns: Column[]): { at: number[]; body: string[][]; problem?: string } {
  if (!rows.length) return { at: [], body: [], problem: 'फ़ाइल खाली है।' };
  const at = findColumns(rows[0], columns);
  if (at[0] < 0) return { at, body: [], problem: `पहली पंक्ति में "${columns[0].heading}" कॉलम नहीं मिला। नमूना फ़ाइल देखें।` };
  const body = rows.slice(1);
  if (body.length > MAX_ROWS) return { at, body: [], problem: `फ़ाइल में ${MAX_ROWS} से ज़्यादा पंक्तियाँ हैं।` };
  if (!body.length) return { at, body, problem: 'फ़ाइल में शीर्षक के नीचे कोई पंक्ति नहीं है।' };
  return { at, body };
}

export function readMedicines(rows: string[][]): Read<string> {
  const { at, body, problem } = bodyRows(rows, MEDICINE_COLUMNS);
  if (problem) return { items: [], problems: [problem] };
  const items: string[] = [];
  const problems: string[] = [];
  body.forEach((r, i) => {
    const name = (r[at[0]] ?? '').trim();
    if (!name) problems.push(`पंक्ति ${i + 2}: दवा का नाम खाली है, छोड़ दी गई।`);
    else if (name.length > 100) problems.push(`पंक्ति ${i + 2}: नाम 100 अक्षरों से लंबा है, छोड़ दी गई।`);
    else if (!items.includes(name)) items.push(name);
  });
  return { items, problems };
}

const YES = ['हाँ', 'हां', 'yes', 'y', 'true', '1'];
const NO = ['नहीं', 'no', 'n', 'false', '0', ''];

export function readSadhus(rows: string[][]): Read<Omit<SadhuEntry, 'id'>> {
  const { at, body, problem } = bodyRows(rows, SADHU_COLUMNS);
  if (problem) return { items: [], problems: [problem] };
  const items: Omit<SadhuEntry, 'id'>[] = [];
  const problems: string[] = [];
  body.forEach((r, i) => {
    const line = `पंक्ति ${i + 2}`;
    const get = (col: number) => (at[col] >= 0 ? (r[at[col]] ?? '').trim() : '');
    const name = get(0);
    if (!name) { problems.push(`${line}: नाम खाली है, छोड़ दी गई।`); return; }
    if (items.some((s) => s.name === name)) { problems.push(`${line}: "${name}" फ़ाइल में दोबारा है, छोड़ दी गई।`); return; }
    const kindText = simple(get(1));
    const kind = ['साध्वी', 'sadhvi', 'आर्यिका'].includes(kindText) ? 'sadhvi' : 'sadhu';
    if (kindText && kind === 'sadhu' && !['साधु', 'sadhu', 'मुनि'].includes(kindText)) problems.push(`${line}: "${get(1)}" समझ नहीं आया, साधु माना गया।`);
    const yesNo = (col: number) => {
      const t = simple(get(col));
      if (YES.includes(t)) return true;
      if (!NO.includes(t)) problems.push(`${line}: "${SADHU_COLUMNS[col].heading}" में हाँ या नहीं लिखें; नहीं माना गया।`);
      return false;
    };
    const contactName = get(4);
    const phone = get(5).replace(/[\s-]/g, '');
    let contact: SadhuEntry['contact'] = null;
    if (contactName || phone) {
      if (contactName && /^\+?[0-9]{10,15}$/.test(phone)) contact = { name: contactName, phone };
      else problems.push(`${line}: संपर्क का नाम और सही फ़ोन दोनों चाहिए, संपर्क छोड़ दिया गया।`);
    }
    items.push({ name, kind, city: get(2), travelling: yesNo(3), contact, hidden: yesNo(6) });
  });
  return { items, problems };
}

export type Mode = 'add' | 'replace';

export function mergeMedicines(current: string[], incoming: string[], mode: Mode): string[] {
  if (mode === 'replace') return incoming;
  return [...current, ...incoming.filter((m) => !current.includes(m))];
}

// A sadhu with the same name keeps their id (and photo); others get a new id
export function mergeSadhus(current: SadhuEntry[], incoming: Omit<SadhuEntry, 'id'>[], mode: Mode, newId: (i: number) => string): SadhuEntry[] {
  const byName = new Map(current.map((s) => [s.name.trim(), s]));
  const fromFile = incoming.map((s, i) => ({ ...s, id: byName.get(s.name)?.id ?? newId(i) }));
  if (mode === 'replace') return fromFile;
  const updated = new Map(fromFile.map((s) => [s.id, s]));
  const kept = current.map((s) => updated.get(s.id) ?? s);
  return [...fromFile.filter((s) => !byName.has(s.name)), ...kept];
}
