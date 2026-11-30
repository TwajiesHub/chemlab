import { elements, family } from './elements.js';
import { atom, missionFeedback, missions, neutral, particleLimits } from './atom.js';
import { createScene } from './scene.js';

const $ = id => document.getElementById(id);
const storageKey = 'atomica-lab-lesson-v1';
const saved = readProgress();
const completed = new Set(missions.filter(mission => saved.completed.includes(mission.id)).map(mission => mission.id));
let mission = missions.find(item => item.id === saved.mission) ?? missions[0];
let current = restoreAtom(saved.counts) ?? atom(...mission.start);
let selected = current.element;
let view = matchMedia('(max-width: 760px)').matches ? 'list' : 'table';

const familyNames = {
  reactive: 'Groups 1–2 metals',
  nonmetal: 'Other nonmetals',
  noble: 'Noble gases',
  halogen: 'Group 17',
  metalloid: 'Metalloids',
  transition: 'Transition region',
  inner: 'Lanthanides / actinides',
  other: 'Other elements',
};

function readProgress() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (data && Array.isArray(data.completed)) return data;
  } catch {
    // The lesson remains usable when storage is blocked or corrupted.
  }
  return { completed: [] };
}

function restoreAtom(counts) {
  if (!Array.isArray(counts) || counts.length !== 3) return null;
  try {
    return atom(...counts);
  } catch {
    return null;
  }
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      mission: mission.id,
      completed: [...completed],
      counts: [current.p, current.n, current.e],
    }));
  } catch {
    // Progress remains available for the current visit.
  }
}

for (const [key, name] of Object.entries(familyNames)) {
  const label = document.createElement('span');
  label.style.setProperty('--family', `var(--${key})`);
  label.textContent = name;
  $('legend').append(label);
}

function elementButton(element, isTile) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = isTile ? 'tile' : 'element-row';
  button.style.setProperty('--family', `var(--${family(element)})`);
  if (isTile) {
    button.style.gridArea = `${element.row} / ${element.col}`;
  }
  button.title = element.name;
  button.setAttribute('aria-label', `${element.name}, atomic number ${element.z}`);
  const number = document.createElement('small');
  number.textContent = element.z;
  const symbol = document.createElement('strong');
  symbol.textContent = element.symbol;
  button.append(number, symbol);
  if (!isTile) {
    const name = document.createElement('span');
    name.textContent = element.name;
    button.append(name);
  }
  button.addEventListener('click', () => {
    selected = element;
    if (element.mass) {
      setAtom(neutral(element.z), `Loaded neutral ${element.name.toLowerCase()}-${element.mass}.`);
    } else {
      renderSelection();
    }
  });
  return button;
}

const entries = elements.map(element => {
  const tile = elementButton(element, true);
  const row = elementButton(element, false);
  $('table').append(tile);
  $('element-list').append(row);
  return { element, tile, row };
});

function renderSelection() {
  for (const { element, tile, row } of entries) {
    const pressed = String(element === selected);
    tile.setAttribute('aria-pressed', pressed);
    row.setAttribute('aria-pressed', pressed);
  }

  const group = family(selected);
  const period = selected.row < 8 ? selected.row : selected.row - 3;
  const facts = [`Atomic number ${selected.z}`, `Period ${period}`];
  if (group !== 'inner') facts.push(`Group ${selected.col}`);
  $('element-symbol').textContent = selected.symbol;
  $('element-symbol').style.setProperty('--family', `var(--${group})`);
  $('element-card-name').textContent = selected.name;
  $('element-facts').textContent = facts.join(' · ');
  $('element-availability').textContent = selected.mass
    ? `Default isotope: ${selected.name}-${selected.mass}`
    : 'The interactive model covers elements 1–20.';
  $('open-model').hidden = !selected.mass;
}

function renderAtlas() {
  const query = $('search').value.trim().toLowerCase();
  let count = 0;
  for (const { element, tile, row } of entries) {
    const found = element.name.toLowerCase().includes(query)
      || element.symbol.toLowerCase().includes(query)
      || String(element.z) === query;
    count += Number(found);
    tile.classList.toggle('dim', !found);
    tile.disabled = !found;
    row.hidden = !found;
  }
  $('table-view').setAttribute('aria-pressed', String(view === 'table'));
  $('list-view').setAttribute('aria-pressed', String(view === 'list'));
  $('table-scroll').hidden = !count || view !== 'table';
  $('legend').hidden = !count || view !== 'table';
  $('element-list').hidden = !count || view !== 'list';
  $('no-results').hidden = count > 0;
  $('result-count').hidden = !query;
  $('result-count').textContent = `${count} ${count === 1 ? 'element' : 'elements'} found`;
}

$('search').addEventListener('input', renderAtlas);
for (const mode of ['table', 'list']) {
  $(`${mode}-view`).addEventListener('click', () => {
    view = mode;
    renderAtlas();
  });
}

const particles = {
  p: { label: 'Protons', color: 'var(--reactive)', effect: 'Changing the proton count changes the element, mass number, and charge.' },
  n: { label: 'Neutrons', color: 'var(--metalloid)', effect: 'Changing the neutron count changes the isotope and mass number. Charge stays the same.' },
  e: { label: 'Electrons', color: 'var(--nonmetal)', effect: 'Changing the electron count changes charge. The element and mass number stay the same.' },
};

const counters = Object.entries(particles).map(([key, { label, color, effect }]) => {
  const row = document.createElement('div');
  row.className = 'particle';
  const name = document.createElement('span');
  name.className = 'particle-label';
  name.style.setProperty('--particle-color', color);
  name.textContent = label;
  const value = document.createElement('strong');
  value.setAttribute('aria-label', label);
  const buttons = [-1, 1].map(delta => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button';
    button.textContent = delta < 0 ? '−' : '+';
    button.setAttribute('aria-label', `${delta < 0 ? 'Remove' : 'Add'} ${label.toLowerCase()}`);
    button.addEventListener('click', () => {
      const { p, n, e } = { ...current, [key]: current[key] + delta };
      setAtom(atom(p, n, e), effect);
    });
    return button;
  });
  const [minus, plus] = buttons;
  row.append(name, minus, value, plus);
  $('particles').append(row);
  return { key, minus, value, plus };
});

function formatCharge(charge) {
  if (charge === 0) return '0';
  return `${Math.abs(charge)}${charge > 0 ? '+' : '−'}`;
}

function renderAtom() {
  $('element-name').textContent = current.element.name;
  const charge = current.charge === 0 ? 'neutral' : formatCharge(current.charge);
  $('formula').textContent = `${current.element.symbol} · mass ${current.mass} · ${charge}`;
  for (const { key, minus, value, plus } of counters) {
    value.textContent = current[key];
    minus.disabled = current[key] === particleLimits[key].min;
    plus.disabled = current[key] === particleLimits[key].max;
  }
  $('atomic-number').textContent = current.p;
  $('mass-number').textContent = current.mass;
  $('net-charge').textContent = formatCharge(current.charge);
  $('shell-populations').textContent = current.shells.filter(Boolean).join(' · ') || '0';
  scene.invalidate();
}

function setAtom(next, effect) {
  current = next;
  selected = current.element;
  renderSelection();
  $('particle-effect').textContent = effect;
  clearFeedback();
  renderAtom();
  saveProgress();
}

$('open-model').addEventListener('click', () => {
  $('lab-title').focus();
});
$('neutral').addEventListener('click', () => {
  setAtom(neutral(current.p), 'Reset to the starting isotope with equal numbers of protons and electrons.');
});

const missionButtons = missions.map(item => {
  const li = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button';
  button.addEventListener('click', () => selectMission(item));
  li.append(button);
  $('mission-list').append(li);
  return button;
});

function renderProgress() {
  $('progress').textContent = `${completed.size} of ${missions.length} complete`;
  missions.forEach((item, index) => {
    const button = missionButtons[index];
    button.textContent = completed.has(item.id) ? `✓ ${item.title}` : item.title;
    if (item === mission) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
}

function clearFeedback() {
  $('feedback').replaceChildren();
  $('next').hidden = true;
}

function renderMission() {
  renderProgress();
  $('mission-title').textContent = mission.title;
  $('hint').textContent = mission.hint;
  clearFeedback();
}

function selectMission(item) {
  mission = item;
  renderMission();
  saveProgress();
  $('mission-title').focus();
}

$('load-start').addEventListener('click', () => {
  setAtom(atom(...mission.start), `Starting atom for “${mission.title}” loaded.`);
  $('particles-title').focus();
});

$('check').addEventListener('click', () => {
  const messages = missionFeedback(current, mission);
  const feedback = $('feedback');
  clearFeedback();
  if (messages.length) {
    const list = document.createElement('ul');
    for (const message of messages) {
      const item = document.createElement('li');
      item.textContent = message;
      list.append(item);
    }
    feedback.append(list);
    return;
  }
  completed.add(mission.id);
  renderProgress();
  saveProgress();
  const message = document.createElement('p');
  const done = completed.size === missions.length;
  message.textContent = `Correct! ${mission.explanation}${done ? ' All missions complete.' : ''}`;
  feedback.append(message);
  $('next').hidden = missions.indexOf(mission) === missions.length - 1;
});

$('next').addEventListener('click', () => selectMission(missions[missions.indexOf(mission) + 1]));

const scene = createScene($('scene'), () => current);
function renderMotion() {
  $('pause').textContent = scene.paused ? 'Play motion' : 'Pause motion';
}
$('pause').addEventListener('click', () => {
  scene.toggle();
  renderMotion();
});
$('zoom-out').addEventListener('click', () => scene.zoomBy(-0.15));
$('zoom-in').addEventListener('click', () => scene.zoomBy(0.15));
$('reset-view').addEventListener('click', scene.reset);

renderAtlas();
renderSelection();
renderAtom();
renderMission();
renderMotion();
