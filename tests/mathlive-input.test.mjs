import assert from 'node:assert/strict';
import test from 'node:test';
import { numericMathLiveValue } from '../js/mathlive-input.js';
import { checkNumber } from '../js/validation/numeric.js';

test('hands MathLive decimal and fraction expressions to the exact checker', () => {
  assert.ok(checkNumber(numericMathLiveValue(' (-8)/(2) ', '\\frac{-8}{2}'), -4));
  assert.ok(checkNumber(numericMathLiveValue('12 -: 3 * 2', '12\\div3\\times2'), 8));
  assert.ok(checkNumber(numericMathLiveValue('(0.1+0.2)/(0.3)', '\\frac{0.1+0.2}{0.3}'), 1));
});

test('leaves malformed and unsupported maths for validation and rejects empty placeholders', () => {
  assert.throws(() => numericMathLiveValue('(12)/(())', '\\frac{12}{\\placeholder{}}'), /both parts/);
  assert.throws(() => checkNumber(numericMathLiveValue('2sqrt(4)', '2\\sqrt{4}'), 4));
  assert.throws(() => checkNumber(numericMathLiveValue('(12)/(0)', '\\frac{12}{0}'), 4), /zero/);
});
