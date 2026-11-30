import {elements} from './elements.js';
export function atom(p,n,e){if(![p,n,e].every(Number.isInteger)||p<1||p>20||n<0||n>40||e<0||e>20)throw new RangeError('Outside the introductory model');return {p,n,e,element:elements[p-1],mass:p+n,charge:p-e,shells:shells(e)};}
export function shells(e){if(!Number.isInteger(e)||e<0||e>20)throw new RangeError('Only 0–20 electrons supported');return [2,8,8,2].map(cap=>{let count=Math.min(e,cap);e-=count;return count;});}
export function neutral(z){const el=elements[z-1];if(!el?.mass)throw new RangeError('Model supports first 20 elements');return atom(z,el.mass-z,z);}
export const missions=[{title:'Build carbon-12',hint:'Carbon has 6 protons. Mass number 12 means 6 neutrons. Neutral means 6 electrons.',p:6,n:6,e:6},{title:'Create a sodium ion',hint:'Start with sodium-23. Remove one electron to produce Na⁺.',p:11,n:12,e:10},{title:'Build chloride',hint:'Chlorine-35 gains one electron to become Cl⁻.',p:17,n:18,e:18},{title:'Make magnesium ion',hint:'Magnesium-24 loses two electrons to become Mg²⁺.',p:12,n:12,e:10}];
export const matches=(a,m)=>a.p===m.p&&a.n===m.n&&a.e===m.e;
