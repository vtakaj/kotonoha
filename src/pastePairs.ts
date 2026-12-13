// Reads pairs of (Japanese, English) sentences out of pasted text. The rules are in specs/012-paste-in-any-shape.md.
export type Pair = { native: string; target: string };

export type ReadResult = {
  pairs: Pair[];
  // Pieces that found no partner.
  unpaired: number;
  // Pairs left out because they are registered already or came earlier in the text.
  duplicates: number;
};

type Lang = 'ja' | 'en';
type Piece = { text: string; lang: Lang; line: number; index: number };

// Hiragana, katakana (U+3040-30FF), the kanji blocks and the repeat mark.
const JAPANESE = /[぀-ヿ㐀-䶿一-鿿々]/;
const LATIN = /[A-Za-z]/;
const RULE_LINE = /^[|\-:\s]*$/;
const LIST_MARKER = /^\s*(?:[-*]\s+|[•・]\s*|\d+[.)]\s+)/;
const SEPARATOR = /\t|\||｜|→|->|=|:|：|\(|\)|（|）|(?<=\s)[/\-–—](?=\s)/g;
const QUOTES: [string, string][] = [
  ['「', '」'],
  ['『', '』'],
  ['"', '"'],
  ['“', '”'],
];

const langOf = (s: string): Lang | null => (JAPANESE.test(s) ? 'ja' : LATIN.test(s) ? 'en' : null);

function trimPiece(raw: string): string {
  let s = raw;
  const leading = /^(?:\s|[|｜→=:：()（）]|->|[/\-–—](?=\s))+/;
  const trailing = /(?:\s|[|｜→=:：(（]|->|(?<=\s)[/\-–—])$/;
  s = s.replace(leading, '');
  for (;;) {
    const before = s;
    s = s.replace(trailing, '');
    if (s.endsWith(')') && !s.includes('(')) s = s.slice(0, -1);
    if (s.endsWith('）') && !s.includes('（')) s = s.slice(0, -1);
    if (s === before) break;
  }
  for (const [open, close] of QUOTES) {
    if (s.length >= 2 && s.startsWith(open) && s.endsWith(close)) {
      s = s.slice(open.length, s.length - close.length).trim();
      break;
    }
  }
  return s;
}

// The pieces of one line, in order.
function piecesOfLine(rawLine: string, line: number): Omit<Piece, 'index'>[] {
  const text = rawLine.replace(LIST_MARKER, '').replace(/\*\*|`/g, '');
  const segments: { start: number; end: number }[] = [];
  let start = 0;
  for (const m of text.matchAll(SEPARATOR)) {
    segments.push({ start, end: m.index });
    start = m.index + m[0].length;
  }
  segments.push({ start, end: text.length });

  const gathered: { start: number; end: number; lang: Lang }[] = [];
  let leadStart: number | null = null;
  for (const seg of segments) {
    const lang = langOf(text.slice(seg.start, seg.end));
    const last = gathered[gathered.length - 1];
    if (lang === null) {
      if (last) last.end = seg.end;
      else leadStart ??= seg.start;
    } else if (last && last.lang === lang) {
      last.end = seg.end;
    } else {
      gathered.push({ start: leadStart ?? seg.start, end: seg.end, lang });
      leadStart = null;
    }
  }

  return gathered.flatMap((g) => {
    const cleaned = trimPiece(text.slice(g.start, g.end));
    const lang = langOf(cleaned);
    return lang ? [{ text: cleaned, lang, line }] : [];
  });
}

// A line with exactly one tab and a letter on each side is one pair as written (spec 020).
function tabPair(line: string): Pair | null {
  const sides = line.split('\t');
  if (sides.length !== 2) return null;
  const [left, right] = sides.map((s) => s.trim());
  if (langOf(left) === null || langOf(right) === null) return null;
  return !JAPANESE.test(left) && JAPANESE.test(right) ? { native: right, target: left } : { native: left, target: right };
}

export function readPairs(text: string, registered: Pair[]): ReadResult {
  const lines = text.split(/\r\n|\r|\n/);
  const ignored = lines.map((l) => RULE_LINE.test(l));
  lines.forEach((l, i) => {
    if (RULE_LINE.test(l) && l.includes('|') && i > 0 && lines[i - 1].includes('|')) ignored[i - 1] = true;
  });

  // Line numbers count only the lines that give a piece, so ignored lines do not separate two lines.
  const pieces: Piece[] = [];
  // Tab pairs wait here with the place in the piece order where they stood, so the pairs come out in text order.
  const tabPairs: { at: number; pair: Pair }[] = [];
  let lineNo = -1;
  lines.forEach((l, i) => {
    if (ignored[i]) return;
    const whole = tabPair(l);
    if (whole) {
      // It takes a line number of its own, so the lines on either side of it are not next to each other.
      lineNo++;
      tabPairs.push({ at: pieces.length, pair: whole });
      return;
    }
    const found = piecesOfLine(l, lineNo + 1);
    if (found.length === 0) return;
    lineNo++;
    for (const p of found) pieces.push({ ...p, index: pieces.length });
  });

  const pairedWith = new Map<number, number>();
  const pair = (a: Piece, b: Piece) => {
    pairedWith.set(a.index, b.index);
    pairedWith.set(b.index, a.index);
  };
  for (let i = 0; i + 1 < pieces.length; i++) {
    const a = pieces[i];
    const b = pieces[i + 1];
    if (a.line === b.line && a.lang !== b.lang && !pairedWith.has(a.index)) {
      pair(a, b);
      i++;
    }
  }
  const leftover = pieces.filter((p) => !pairedWith.has(p.index));
  for (let i = 0; i + 1 < leftover.length; i++) {
    const a = leftover[i];
    const b = leftover[i + 1];
    if (b.line - a.line <= 1 && a.lang !== b.lang) {
      pair(a, b);
      i++;
    }
  }

  const candidates: { at: number; pair: Pair }[] = [...tabPairs];
  for (const p of pieces) {
    const partner = pairedWith.get(p.index);
    if (partner === undefined || partner < p.index) continue;
    const q = pieces[partner];
    const found = p.lang === 'ja' ? { native: p.text, target: q.text } : { native: q.text, target: p.text };
    // A tab pair has a whole number: it sorts before the pair of the piece that follows it.
    candidates.push({ at: p.index + 0.5, pair: found });
  }
  candidates.sort((a, b) => a.at - b.at);

  const seen = new Set(registered.map((p) => JSON.stringify([p.native, p.target])));
  const pairs: Pair[] = [];
  let duplicates = 0;
  for (const { pair: found } of candidates) {
    const key = JSON.stringify([found.native, found.target]);
    if (seen.has(key)) duplicates++;
    else {
      seen.add(key);
      pairs.push(found);
    }
  }
  return { pairs, unpaired: pieces.length - pairedWith.size, duplicates };
}
