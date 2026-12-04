import { locationLabel, locationUrl } from './location.js';
import { renderMarkdown } from './markdown.js';

const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const tabId = Number(params.get('tab'));
const repo = params.get('repo');
const tourUrl = new URL(`tours/${repo.toLowerCase()}/main.tour`, location.href).href;

let tour;
let current;

function showOnGitHub(place) {
  chrome.tabs.update(tabId, { url: locationUrl(repo, tour.ref, place) });
}

/** Makes a link show a place in the repo in the tour's tab. */
function linkTo(link, place, label) {
  link.textContent = label;
  link.href = locationUrl(repo, tour.ref, place);
  link.onclick = (event) => {
    event.preventDefault();
    showOnGitHub(place);
  };
}

function showStep(index) {
  current = index;
  localStorage.setItem(repo, index);
  const step = tour.steps[index];

  $('#steps').value = index;
  $('#step-title').textContent = step.title;
  linkTo($('#location'), step, locationLabel(step));
  $('#description').replaceChildren(renderMarkdown(step.description, tourUrl));

  const related = step.related ?? [];
  $('#related').hidden = related.length === 0;
  $('#related ul').replaceChildren(...related.map((place) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    linkTo(link, place, place.title);
    item.append(link);
    return item;
  }));

  $('#progress').textContent = `${index + 1} of ${tour.steps.length}`;
  $('#back').disabled = index === 0;
  $('#next').disabled = index === tour.steps.length - 1;
  $('main').scrollTop = 0;
  showOnGitHub(step);
}

/** Lists every step, grouped by chapter. A step with a `chapter` starts a new group. */
function listSteps() {
  let group = $('#steps');
  tour.steps.forEach((step, i) => {
    if (step.chapter) {
      group = document.createElement('optgroup');
      group.label = step.chapter;
      $('#steps').append(group);
    }
    group.append(new Option(`${i + 1}. ${step.title}`, i));
  });
}

async function start() {
  if (!repo) {
    $('#message').textContent = 'Open a GitHub repository, then click the Program Tour icon again.';
    return;
  }
  const response = await fetch(tourUrl).catch(() => null);
  if (!response?.ok) {
    $('#message').textContent = `There's no tour of ${repo} yet.`;
    return;
  }
  try {
    tour = await response.json();
  } catch (error) {
    $('#message').textContent = `The tour of ${repo} isn't valid JSON: ${error.message}`;
    return;
  }

  $('#tour-title').textContent = tour.title;
  listSteps();
  $('#steps').onchange = (event) => showStep(Number(event.target.value));
  $('#back').onclick = () => showStep(current - 1);
  $('#next').onclick = () => showStep(current + 1);
  $('#tour').hidden = false;

  // Pick up where the reader left off, unless the tour has become shorter since then.
  const saved = Number(localStorage.getItem(repo));
  showStep(saved < tour.steps.length ? saved : 0);
}

start();
