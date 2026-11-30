import { elements } from './elements.js';

export const particleLimits = {
  p: { min: 1, max: 20 },
  n: { min: 0, max: 40 },
  e: { min: 0, max: 20 },
};

export function atom(p, n, e) {
  const counts = { p, n, e };
  for (const [key, { min, max }] of Object.entries(particleLimits)) {
    const count = counts[key];
    if (!Number.isInteger(count) || count < min || count > max) {
      throw new RangeError('Outside the introductory model');
    }
  }
  return { p, n, e, element: elements[p - 1], mass: p + n, charge: p - e, shells: shells(e) };
}

export function shells(e) {
  const { min, max } = particleLimits.e;
  if (!Number.isInteger(e) || e < min || e > max) {
    throw new RangeError('Only 0–20 electrons supported');
  }
  return [2, 8, 8, 2].map(capacity => {
    const count = Math.min(e, capacity);
    e -= count;
    return count;
  });
}

export function neutral(z) {
  const element = elements[z - 1];
  if (!element?.mass) throw new RangeError('Model supports first 20 elements');
  return atom(z, element.mass - z, z);
}

export const missions = [
  {
    id: 'carbon-12', title: 'Build carbon-12',
    hint: 'Start with neutral carbon-13 and change its mass number to 12.',
    start: [6, 7, 6], p: 6, n: 6, e: 6,
    explanation: 'Removing one neutron makes carbon-12. It still has six protons and six electrons, so it stays carbon and remains neutral.',
  },
  {
    id: 'sodium-ion', title: 'Create a sodium ion',
    hint: 'Start with sodium-23. Remove one electron to produce Na⁺.',
    start: [11, 12, 11], p: 11, n: 12, e: 10,
    explanation: 'Eleven protons and ten electrons give sodium a net charge of 1+.',
  },
  {
    id: 'chloride', title: 'Build chloride',
    hint: 'Chlorine-35 gains one electron to become Cl⁻.',
    start: [17, 18, 17], p: 17, n: 18, e: 18,
    explanation: 'An extra electron gives chloride a net charge of 1−. The nucleus still contains 17 protons and 18 neutrons.',
  },
  {
    id: 'magnesium-ion', title: 'Make a magnesium ion',
    hint: 'Magnesium-24 loses two electrons to become Mg²⁺.',
    start: [12, 12, 12], p: 12, n: 12, e: 10,
    explanation: 'Losing two electrons gives magnesium a net charge of 2+. Its mass number is still 24.',
  },
];

export function matches(current, target) {
  return current.p === target.p && current.n === target.n && current.e === target.e;
}

export function missionFeedback(current, target) {
  if (matches(current, target)) return [];
  const particleNames = { p: 'proton', n: 'neutron', e: 'electron' };
  return Object.entries(particleNames).flatMap(([key, name]) => {
    const difference = target[key] - current[key];
    if (difference === 0) return [];
    const count = Math.abs(difference);
    const noun = current[key] === 1 ? name : `${name}s`;
    return [`You have ${current[key]} ${noun}. ${difference > 0 ? 'Add' : 'Remove'} ${count} ${count === 1 ? name : `${name}s`}.`];
  });
}
