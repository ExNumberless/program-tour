// Finds the tours of a repo. Some come with the extension, and others are in the repo's .tours folder.

export async function findTours(repo) {
  const included = await includedTours(repo);
  try {
    return [...included, ...await repoTours(repo)];
  } catch (error) {
    // Tours that come with the extension still work when GitHub can't be reached.
    if (included.length) return included;
    throw error;
  }
}

async function includedTours(repo) {
  const url = new URL(`tours/${repo.toLowerCase()}/main.tour`, location.href).href;
  const response = await fetch(url).catch(() => null);
  return response?.ok ? [prepare(await response.json(), url, url)] : [];
}

async function repoTours(repo) {
  const response = await fetch(`https://api.github.com/repos/${repo}/git/trees/HEAD:.tours?recursive=1`);
  if (response.status === 404) return [];
  if (response.status === 403 || response.status === 429) {
    throw new Error('GitHub limits how often tours can be looked up. Try again in an hour.');
  }
  if (!response.ok) throw new Error(`GitHub responded with error ${response.status}.`);

  const root = `https://raw.githubusercontent.com/${repo}/HEAD/`;
  const { tree } = await response.json();
  const tours = await Promise.all(tree.filter(({ path }) => path.endsWith('.tour')).map(async ({ path }) => {
    const url = `${root}.tours/${encodeURI(path)}`;
    return { ...prepare(await (await fetch(url)).json(), url, root), path: `.tours/${path}` };
  }));
  return tours.sort((a, b) => Boolean(b.isPrimary) - Boolean(a.isPrimary));
}

/**
 * Returns the commit whose code the tour should show. Code moves around after a tour is written, so
 * a tour that doesn't name a commit uses the one where it was last edited.
 */
export async function findCommit(repo, { ref, path }) {
  if (/^[0-9a-f]{40}$/.test(ref)) return ref;
  const params = new URLSearchParams({ path, per_page: 1 });
  const response = await fetch(`https://api.github.com/repos/${repo}/commits?${params}`).catch(() => null);
  return response?.ok ? (await response.json())[0].sha : 'HEAD';
}

/** Fills in what a CodeTour file can leave out. Image paths in the tour are relative to `imageBase`. */
function prepare(tour, url, imageBase) {
  return { ...tour, url, imageBase, steps: tour.steps.map(addTitle) };
}

/** A step without a title uses the heading its description starts with, or else its path. */
function addTitle(step) {
  const { title, description = '' } = step;
  if (title) return { ...step, description };
  const heading = description.match(/^\s*#+ +(.+)/);
  if (heading) return { ...step, title: heading[1], description: description.slice(heading[0].length) };
  return { ...step, title: step.file ?? step.directory ?? 'Introduction', description };
}
