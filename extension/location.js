// A location is a tour step or one of its related links. Both point at a place in the repo.

/** Returns the first and last line, or null if the location isn't about specific lines. */
export function lineRange({ line, selection }) {
  if (selection) return [selection.start.line, selection.end.line];
  return line ? [line, line] : null;
}

export function locationLabel(location) {
  const path = location.file ?? location.directory;
  const range = lineRange(location);
  if (!path || !range) return path ?? 'Repository';
  const [start, end] = range;
  return start === end ? `${path}, line ${start}` : `${path}, lines ${start}–${end}`;
}

export function locationUrl(repo, ref, location) {
  const type = location.file ? 'blob' : 'tree';
  const path = encodeURI(location.file ?? location.directory ?? '');
  const url = `https://github.com/${repo}/${type}/${ref}/${path}`;
  const range = lineRange(location);
  // plain=1 shows the source of files GitHub would otherwise render, such as Markdown.
  return range ? `${url}?plain=1#L${range[0]}-L${range[1]}` : url;
}
