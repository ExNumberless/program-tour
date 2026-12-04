import { locationLabel, locationUrl } from './location.js';
import { showDescription } from './markdown.js';
import { findCommit, findTours } from './tours.js';

const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const tabId = Number(params.get('tab'));
const repo = params.get('repo');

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
  localStorage.setItem(tour.url, index);
  const step = tour.steps[index];

  $('#steps').value = index;
  $('#step-title').textContent = step.title;
  linkTo($('#location'), step, locationLabel(step));
  showDescription($('#description'), step.description, {
    imageBase: tour.imageBase,
    linkBase: `https://github.com/${repo}/blob/${tour.ref}/`,
    stepCount: tour.steps.length,
  });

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
  $('#steps').replaceChildren();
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

/** Opens a tour where the reader left off, unless it has become shorter since then. */
async function openTour(newTour) {
  newTour.ref = await findCommit(repo, newTour);
  tour = newTour;
  localStorage.setItem(repo, tour.url);
  $('#tour-title').textContent = tour.title;
  listSteps();
  const saved = Number(localStorage.getItem(tour.url));
  showStep(saved < tour.steps.length ? saved : 0);
}

async function start() {
  if (!repo) {
    $('#message').textContent = 'Open a GitHub repository, then click the Program Tour icon again.';
    return;
  }

  $('#message').textContent = 'Looking for tours…';
  let tours;
  try {
    tours = await findTours(repo);
  } catch (error) {
    $('#message').textContent = `Couldn't load the tours of ${repo}. ${error.message}`;
    return;
  }
  if (tours.length === 0) {
    $('#message').textContent = `There's no tour of ${repo} yet.`;
    return;
  }

  $('#tours').append(...tours.map(({ title }, i) => new Option(title, i)));
  $('#tours').hidden = tours.length === 1;
  $('#tour-title').hidden = tours.length > 1;
  $('#tours').onchange = (event) => openTour(tours[event.target.value]);
  $('#steps').onchange = (event) => showStep(Number(event.target.value));
  $('#back').onclick = () => showStep(current - 1);
  $('#next').onclick = () => showStep(current + 1);
  $('#description').onclick = (event) => {
    const stepLink = event.target.closest('a[href^="#"]');
    if (!stepLink) return;
    event.preventDefault();
    showStep(Number(stepLink.hash.slice(1)) - 1);
  };

  const saved = tours.findIndex(({ url }) => url === localStorage.getItem(repo));
  $('#tours').value = Math.max(saved, 0);
  await openTour(tours[$('#tours').value]);
  $('#message').textContent = '';
  $('#tour').hidden = false;
}

start();
