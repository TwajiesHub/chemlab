import test from 'node:test';import assert from 'node:assert/strict';import {elements} from '../src/elements.js';import {atom,neutral,shells,missions,matches} from '../src/atom.js';
test('118 unique elements and table positions',()=>{assert.equal(elements.length,118);assert.equal(new Set(elements.map(e=>e.symbol)).size,118);assert.equal(new Set(elements.map(e=>`${e.row}/${e.col}`)).size,118);assert.ok(elements.every(e=>e.row&&e.col&&e.name!==e.symbol));});
test('all 20 neutral atoms conserve mass, charge and electrons',()=>{for(let z=1;z<=20;z++){const a=neutral(z);assert.equal(a.charge,0);assert.equal(a.mass,a.element.mass);assert.equal(a.shells.reduce((x,y)=>x+y),z);}});
test('sodium and chloride ions',()=>{assert.equal(atom(11,12,10).charge,1);assert.equal(atom(17,18,18).charge,-1);assert.deepEqual(shells(18),[2,8,8,0]);});
test('isotopes change mass, not atomic number',()=>{assert.equal(atom(6,8,6).mass,14);assert.equal(atom(6,8,6).element.symbol,'C');});
test('all mission targets match only exact particle counts',()=>{for(const m of missions){assert.ok(matches(atom(m.p,m.n,m.e),m));assert.ok(!matches(atom(m.p,m.n+1,m.e),m));}});
test('invalid and unsupported particle counts rejected',()=>{for(const x of [[0,0,0],[21,0,0],[1,-1,1],[1,1,21],[1.5,1,1]])assert.throws(()=>atom(...x),RangeError);assert.throws(()=>neutral(21));});
test('known periodic grid coordinates',()=>{assert.equal(elements[1].col,18);assert.equal(elements[5].col,14);assert.equal(elements[56].row,9);assert.equal(elements[117].col,18);});
