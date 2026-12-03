import assert from 'node:assert/strict';
import test from 'node:test';
import { checkNumber, parseNumber } from '../js/validation/numeric.js';

test('evaluates exact rational numbers and order of operations', () => {
  assert.ok(checkNumber('2/4', '0.5'));
  assert.ok(checkNumber('0.1+0.2', '3/10'));
  assert.ok(checkNumber('12 ÷ 3 × 2', '8'));
  assert.ok(checkNumber('5−(−2)', '7'));
  assert.ok(checkNumber('10−4+2', '8'));
  assert.ok(checkNumber('−1/(−3)', '1/3'));
  assert.equal(checkNumber('1/3', '0.333333333333333333'), false);
});

test('rejects undefined, unsupported and incomplete answers', () => {
  for (const input of ['1/0', '2/(1-1)', '2 3', '2+', '1e3', 'x', '()', '(1+2', '1//2', '3**2', '', '1'.repeat(161)]) {
    assert.throws(() => parseNumber(input), Error, input);
  }
});
