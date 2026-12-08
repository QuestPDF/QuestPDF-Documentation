/* What a tutorial step changes in the program, line by line, and how the page marks it. */

export type LineKind = "same" | "added" | "removed" | "changed"; // "changed": new code shown without the code it replaced
export type Row = { kind: LineKind; text: string };

export const isBlank = (text: string) => text.trim() === "";
export const indentOf = (text: string) => text.match(/^ */)![0].length;

/* line diff by longest common subsequence */
export function diffLines(before: string[], after: string[]): Row[] {
  const n = before.length, m = after.length;
  const table = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));

  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      table[i][j] = before[i] === after[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);

  const rows: Row[] = [];
  let i = 0, j = 0;

  while (i < n || j < m) {
    if (i < n && j < m && before[i] === after[j]) {
      rows.push({ kind: "same", text: after[j] });
      i++; j++;
    } else if (i < n && (j >= m || table[i + 1][j] >= table[i][j + 1])) {
      rows.push({ kind: "removed", text: before[i++] });
    } else {
      rows.push({ kind: "added", text: after[j++] });
    }
  }

  return rows;
}

/* Most steps show their new code alone, on a grey block ("changed"): the code it replaced is left out. */
export const newCodeOnly = (rows: Row[]): Row[] =>
  rows.filter(row => row.kind !== "removed").map(row => row.kind === "added" ? { ...row, kind: "changed" } : row);

/* Where the old code next to the new tells the story, a change reads as two blocks: the old code whole in red, then
   the new code whole in green. Changes with at most two bracket or blank lines between them are one change, and those
   lines show in both blocks: `foreach (…)`, `{` and the body stay together on each side. */
export function oldThenNew(rows: Row[]): Row[] {
  const isBridge = (row: Row) => row.kind === "same" && /^[\s{}()\[\];]*$/.test(row.text);
  const result: Row[] = [];

  for (let start = 0; start < rows.length;) {
    if (rows[start].kind === "same") {
      result.push(rows[start++]);
      continue;
    }

    let end = start;

    for (;;) {
      while (end < rows.length && rows[end].kind !== "same")
        end++;

      let next = end;
      while (next < rows.length && isBridge(rows[next]))
        next++;

      const changeFollows = next > end && next - end <= 2 && next < rows.length && rows[next].kind !== "same";

      if (!changeFollows)
        break;

      end = next;
    }

    const change = rows.slice(start, end);
    result.push(...change.filter(row => row.kind !== "added").map(row => ({ ...row, kind: "removed" as const })));
    result.push(...change.filter(row => row.kind !== "removed").map(row => ({ ...row, kind: "added" as const })));
    start = end;
  }

  return result;
}
