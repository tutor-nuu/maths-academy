import assert from 'node:assert/strict';
import test from 'node:test';
import { createCompanionRotation } from '../js/companion.js';

test('each companion shows all five poses before repeating, with no consecutive duplicate', () => {
  const forPage = createCompanionRotation(() => 0);
  const otter = [];
  const gecko = [];
  for (let page = 0; page < 12; page++) {
    const pick = forPage(`page-${page}`);
    otter.push(pick('otter'));
    gecko.push(pick('gecko'));
  }
  for (const history of [otter, gecko]) {
    assert.equal(new Set(history.slice(0, 5)).size, 5);
    assert.equal(new Set(history.slice(5, 10)).size, 5);
    assert.ok(history.every((pose, index) => pose !== history[index - 1]));
  }
});

test('the same page retains its pose until navigation', () => {
  const forPage = createCompanionRotation(() => 0.5);
  const before = forPage('#learn/1')('otter');
  forPage('#learn/1')('gecko');
  assert.equal(forPage('#learn/1')('otter'), before);
  forPage('#home');
  assert.notEqual(forPage('#learn/1')('otter'), before);
});
