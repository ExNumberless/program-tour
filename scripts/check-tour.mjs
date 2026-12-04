// Checks a tour against a local clone of the repo it describes, and prints the code each step shows.
// Usage: node scripts/check-tour.mjs <file.tour> <path to the clone>

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { lineRange, locationLabel } from '../extension/location.js';

const [tourPath, clone] = process.argv.slice(2);
const tour = JSON.parse(readFileSync(tourPath, 'utf8'));

// A tour in the repo's own .tours folder doesn't name a commit, and its image paths start at the top of the repo.
const ref = tour.ref ?? 'HEAD';
const imageFolder = tour.ref ? dirname(tourPath) : clone;
let problems = 0;

function problem(text) {
  problems += 1;
  console.log(`  PROBLEM: ${text}`);
}

/** Returns a file's text, or a folder's listing, as it was in the tour's commit. */
function readFromCommit(path) {
  try {
    return execFileSync('git', ['-C', clone, 'show', `${ref}:${path}`], { encoding: 'utf8', stdio: 'pipe' });
  } catch {
    return null;
  }
}

function checkLocation(location) {
  console.log(`  ${locationLabel(location)}`);
  const path = location.file ?? location.directory;
  if (!path) return;
  const text = readFromCommit(path);
  if (text === null) {
    problem(`${path} isn't in commit ${ref}`);
    return;
  }
  const range = lineRange(location);
  if (!range) return;
  const [start, end] = range;
  const lines = text.replace(/\n$/, '').split('\n');
  if (start < 1 || end < start || end > lines.length) {
    problem(`${path} has ${lines.length} lines`);
    return;
  }
  for (const number of new Set([start, end])) console.log(`    ${number}: ${lines[number - 1]}`);
}

if (tour.ref && !/^[0-9a-f]{40}$/.test(tour.ref)) problem('"ref" must be a full commit hash');
if (!tour.title) problem('the tour needs a title');

tour.steps.forEach((step, i) => {
  console.log(`\n${i + 1}. ${step.chapter ? `[${step.chapter}] ` : ''}${step.title}`);
  if (!step.title || !step.description) problem('a step needs a title and a description');
  checkLocation(step);
  for (const place of step.related ?? []) {
    console.log(`  Related: ${place.title}`);
    if (!place.title) problem('a related link needs a title');
    checkLocation(place);
  }
  for (const [, image] of (step.description ?? '').matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) {
    if (!existsSync(resolve(imageFolder, image))) problem(`${image} is missing`);
  }
});

console.log(problems ? `\n${problems} problem(s) found` : '\nNo problems found');
process.exitCode = problems ? 1 : 0;
