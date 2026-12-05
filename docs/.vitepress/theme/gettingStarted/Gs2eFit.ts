/* PROTOTYPE 2e "Fit the stage": which lines of a step's Program.cs stay open on the stage, and how a folded run is
   named. Open: every bubble's lines with a little context, and every line the step marks (new, or edited). The rest
   folds into one-line rows, as the unchanged context of a diff on GitHub. A run shorter than four lines stays open:
   a row standing in for two lines saves nothing. All lines 1-based, inclusive. */
export type Range = { from: number; to: number };

export function hiddenRanges(lines: HTMLElement[], notes: Range[], context = 3): Range[] {
  const count = lines.length;
  const keep = new Array<boolean>(count).fill(false);

  const open = (from: number, to: number) => {
    for (let line = Math.max(1, from); line <= Math.min(count, to); line++)
      keep[line - 1] = true;
  };

  for (const note of notes)
    open(note.from - context, note.to + context);

  lines.forEach((line, index) => {
    if (line.classList.contains("added") || line.querySelector(".word"))
      open(index, index + 2);
  });

  const hidden: Range[] = [];

  for (let i = 0; i < count;) {
    if (keep[i]) {
      i++;
      continue;
    }

    let j = i;

    while (j < count && !keep[j])
      j++;

    if (j - i >= 4)
      hidden.push({ from: i + 1, to: j });

    i = j;
  }

  return hidden;
}

/* a folded run is named by the declarations in it (methods and records at the file's top level), else by its first
   line: "ComposeHeader(), ComposeContent()" or "table.Header(…" */
export function foldLabel(texts: string[]) {
  const names: string[] = [];

  for (const text of texts) {
    const method = text.match(/^(?:static\s+)?[\w<>[\]?]+\s+(\w+)\s*\(/);
    const record = text.match(/^record\s+(\w+)/);

    if (record)
      names.push(record[1]);
    else if (method && method[1] !== "Create")
      names.push(`${method[1]}()`);
  }

  if (names.length)
    return names.length > 3 ? `${names.slice(0, 3).join(", ")} …` : names.join(", ");

  const first = texts.map(text => text.trim()).find(text => text && text !== "{" && text !== "}");

  if (!first)
    return "";

  return first.length > 36 ? `${first.slice(0, 34)}…` : first;
}
