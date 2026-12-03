import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { courseReadiness } from '../js/syllabus.js';

const syllabus = JSON.parse(await readFile(new URL('../syllabuses/algebra-beginners/syllabus.json', import.meta.url)));
const core = syllabus.lessons.filter(lesson => lesson.tier !== 'extended');
const extended = syllabus.lessons.filter(lesson => lesson.tier === 'extended');

test('Extended starts with revision and owns inequalities and quadratics', () => {
  assert.equal(extended.length, 6);
  assert.equal(extended[0].title, 'Quick Core Revision');
  assert.equal(extended[0].recap, true);
  assert.ok([7, 8, 10].every(id => extended.some(lesson => lesson.id === id)));
  assert.ok(core.some(lesson => lesson.id === 9));
  assert.equal(new Set(syllabus.lessons.map(lesson => lesson.id)).size, syllabus.lessons.length);
});

test('unbuilt Core lessons cannot count as complete', () => {
  const saved = { '1/0': true, '1/1': true, '2/0': true, '2/1': true };
  const result = courseReadiness(syllabus, saved, id => id <= 2 ? [0, 1] : []);
  assert.equal(result.coreFinished, 2);
  assert.equal(result.coreTotal, 7);
  assert.equal(result.coreReady, false);
  assert.equal(result.canOpen(core[0]), true);
  assert.equal(result.canOpen(core[2]), false);
  assert.equal(result.isComplete(core[2]), false);
  assert.equal(result.canOpen(extended[0]), false);
});

test('all Core sections unlock the recap, and the recap unlocks subsequent Extended lessons', () => {
  const saved = Object.fromEntries(core.flatMap(({ id }) => [[`${id}/0`, true], [`${id}/1`, true]]));
  const ready = () => courseReadiness(syllabus, saved, () => [0, 1]);
  assert.equal(ready().coreReady, true);
  assert.equal(ready().canOpen(extended[0]), true);
  assert.equal(ready().canOpen(extended[1]), false);
  saved[`${extended[0].id}/0`] = true;
  assert.equal(ready().canOpen(extended[1]), false);
  saved[`${extended[0].id}/1`] = true;
  assert.equal(ready().canOpen(extended[1]), true);
  delete saved['9/1'];
  assert.equal(ready().canOpen(extended[0]), false);
  assert.equal(ready().canOpen(extended[1]), false);
});
