// License files break their lines to fit about 80 columns; on a phone those breaks fall in the
// middle of the screen's own wrapping. A line is joined to the one before it when both have text,
// it does not start with a list mark ("-", "*", "1.", "(a)"), and it is indented as much as the
// line before it, or more when that line was indented too (the rest of a list item). Blank lines,
// centred titles and list items stay on lines of their own.
const LIST_MARK = /^([-*•]|\d+[.)]|\([0-9a-z]+\))\s/i;

const indentOf = (line: string) => line.length - line.trimStart().length;

export function reflow(text: string): string {
  const out: string[] = [];
  let before = ''; // the line before, as in the file
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const indent = indentOf(line);
    const prev = indentOf(before);
    const joins =
      out.length > 0 &&
      before.trim() !== '' &&
      line.trim() !== '' &&
      !LIST_MARK.test(line.trimStart()) &&
      (indent === prev || (prev > 0 && indent > prev));
    if (joins) out[out.length - 1] = `${out[out.length - 1].trimEnd()} ${line.trimStart()}`;
    else out.push(line);
    before = line;
  }
  return out.join('\n');
}

// What a package pressed in このアプリについて shows: its license file, joined as above, or a line
// saying that it was published without one.
export const NO_FILE = 'このパッケージには、ライセンスのファイルがありません。';

export function licenseText(index: number | null, texts: readonly string[]): string {
  return index === null ? NO_FILE : reflow(texts[index]);
}
