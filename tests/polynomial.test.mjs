import assert from 'node:assert/strict';
import test from 'node:test';
import { gradePolynomial } from '../js/validation/polynomial.js';

const gradeCollectedExpression = (input, expected, variable) => gradePolynomial(input, expected, { type: 'collected-polynomial', variable });

test('recognises equivalent collected expressions with signs, powers and reordered terms', () => {
  for (const answer of ['2 + 2x', '2*x + 2', '(2x + 2)', '2 + x × 2']) {
    assert.equal(gradeCollectedExpression(answer, '2x + 2', 'x'), 'correct', answer);
  }
  for (const answer of ['2 − 3a²', '-3*a^(2)+2', '2-3a^{2}']) {
    assert.equal(gradeCollectedExpression(answer, '−3a² + 2', 'a'), 'correct', answer);
  }
  assert.equal(gradeCollectedExpression('0', '0', 'x'), 'correct');
  assert.equal(gradeCollectedExpression('7', '7', 'x'), 'correct');
});

test('distinguishes equivalence from a completed simplification', () => {
  assert.equal(gradeCollectedExpression('3x+2−x', '2x+2', 'x'), 'needs-collecting');
  assert.equal(gradeCollectedExpression('2(x+1)', '2x+2', 'x'), 'needs-collecting');
  assert.equal(gradeCollectedExpression('2x × 3x', '6x²', 'x'), 'needs-collecting');
  assert.equal(gradeCollectedExpression('5x-5x+2', '2', 'x'), 'needs-collecting');
  assert.equal(gradeCollectedExpression('2 + 0x', '2', 'x'), 'needs-collecting');
  assert.equal(gradeCollectedExpression('-x^2', 'x²', 'x'), 'incorrect');
  assert.equal(gradeCollectedExpression('x² + 2', 'x + 2', 'x'), 'incorrect');
});

test('rejects unsupported forms, malformed input and oversized powers', () => {
  for (const answer of ['', 'x +', 'x + y', 'x = 2', 'x/0', 'sin(x)', '2 3x', '2.5x', 'x^(-1)', '(2x', 'x^99', '(x^6)^6']) {
    assert.throws(() => gradeCollectedExpression(answer, '2x', 'x'), Error, answer);
  }
  assert.throws(() => gradeCollectedExpression('1'.repeat(121), '2x', 'x'), /shorter expression/);
});

test('expansion grading accepts reordered results and recognises equivalent brackets', () => {
  const settings = { type: 'expanded-polynomial', variable: 'x' };
  assert.equal(gradePolynomial('6 + 3x', '3x + 6', settings), 'correct');
  assert.equal(gradePolynomial('3(x+2)', '3x+6', settings), 'needs-expanding');
  assert.equal(gradePolynomial('x²+3x+2x+6', 'x²+5x+6', settings), 'needs-expanding');
  assert.equal(gradePolynomial('6+x²+5x', 'x²+5x+6', settings), 'correct');
  assert.equal(gradePolynomial('-2x-6', '-2x+6', settings), 'incorrect');
});

test('factorisation checks the greatest factor and a collected bracket exactly', () => {
  const settings = { type: 'factored-polynomial', variable: 'x' };
  for (const answer of ['6(2x+3)', '(3+2x)*6', '(3+2x)∗6', '6(3+2x)']) {
    assert.equal(gradePolynomial(answer, '6(2x+3)', settings), 'correct', answer);
  }
  for (const answer of ['2(6x+9)', '12x+18', '-6(-2x-3)', '6(x+x+3)']) {
    assert.equal(gradePolynomial(answer, '6(2x+3)', settings), 'needs-factoring', answer);
  }
  assert.equal(gradePolynomial('4x(x+2)', '4x(x+2)', settings), 'correct');
  assert.equal(gradePolynomial('4(x²+2x)', '4x(x+2)', settings), 'needs-factoring');
  assert.equal(gradePolynomial('x(2x-3)', 'x(2x-3)', settings), 'correct');
  assert.equal(gradePolynomial('x(2x+3)', 'x(2x-3)', settings), 'incorrect');
});
