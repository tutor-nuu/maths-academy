import assert from 'node:assert/strict';
import test from 'node:test';
import { generate, lessons, makeQuiz } from '../syllabuses/algebra-beginners/intro.js';
import { parseNumber } from '../js/validation/numeric.js';
import { gradePolynomial } from '../js/validation/polynomial.js';

function greatestDivisor(a, b) {
  for (let divisor = Math.min(a, b); divisor > 0; divisor--) {
    if (a % divisor === 0 && b % divisor === 0) return divisor;
  }
}

function solveSystem(prompt) {
  const rows = prompt.split('\n').slice(1).map(line => {
    const [left, right] = line.split(' = ');
    function value(expression, x, y) {
      const numeric = expression.replace(/(\d)(?=[xy])/g, '$1*').replaceAll('x', `(${x})`).replaceAll('y', `(${y})`);
      const [numerator, denominator] = parseNumber(numeric);
      assert.equal(denominator, 1n, line);
      return Number(numerator);
    }
    const remainder = (x, y) => value(left, x, y) - value(right, x, y);
    const constant = 0 - remainder(0, 0);
    return [remainder(1, 0) + constant, remainder(0, 1) + constant, constant];
  });
  const [[a, b, c], [d, e, f]] = rows;
  const determinant = a * e - b * d;
  assert.notEqual(determinant, 0, prompt);
  const x = (c * e - b * f) / determinant;
  const y = (a * f - c * d) / determinant;
  assert.ok(Number.isInteger(x) && Number.isInteger(y), prompt);
  assert.equal(a * x + b * y, c, prompt);
  assert.equal(d * x + e * y, f, prompt);
  return { x, y };
}

function expected(question) {
  const values = question.prompt.match(/\d+/g).map(Number);
  const [a, b, c] = values;
  const variable = question.prompt.match(/\d([xyab])/)?.[1];
  const bracketVariable = question.prompt.match(/\(\d*([xyab])/)?.[1];
  const signed = number => String(number).replace('-', '−');
  switch (question.family) {
    case 'coefficient': return a;
    case 'constant': return -b;
    case 'variable': return question.prompt.match(/\d([xyab]) [+-] /)[1];
    case 'operator': return question.prompt.match(/ [−+] /)[0].trim();
    case 'signed-term': return question.prompt.match(/− \d+[xyab]/)[0].replace(' ', '');
    case 'evaluate': return a * c + b;
    case 'read-equation': {
      const matches = question.options.filter(option => option.includes('='));
      assert.equal(matches.length, 1);
      return matches[0];
    }
    case 'solve-equation': return b - a;
    case 'translate': return `${b}${question.prompt.at(-2)} + ${a}`;
    case 'match-letter': return question.options.find(option => option.endsWith(variable));
    case 'match-power': return question.options.find(option => option.endsWith(`${variable}²`));
    case 'match-constant': return question.options.find(option => /^\d+$/.test(option));
    case 'collect-sum': return `${a + b}${variable}`;
    case 'collect-constant': return `${a + c}${variable} + ${b}`;
    case 'collect-negative': return `${signed(a - c)}${variable} + ${b}`;
    case 'collect-cancel': return String(c);
    case 'multiply-number': return `${a * b}${variable}`;
    case 'multiply-letters': return `${a * b}${variable}²`;
    case 'multiply-negative': return `−${a * b}${variable}²`;
    case 'expand-single':
    case 'choose-both-products': return `${a}${bracketVariable} + ${a * b}`;
    case 'expand-coefficient': return `${a * b}${bracketVariable} + ${a * c}`;
    case 'single-constant': return a * b;
    case 'expand-subtraction': return `${a}${bracketVariable} − ${a * b}`;
    case 'expand-negative-plus': return `−${a}${bracketVariable} − ${a * b}`;
    case 'expand-negative-minus': return `−${a}${bracketVariable} + ${a * b}`;
    case 'expand-double': return `${bracketVariable}² + ${a + b}${bracketVariable} + ${a * b}`;
    case 'double-middle': return a + b;
    case 'double-constant': return a * b;
    case 'common-divisor': return String(greatestDivisor(a, b));
    case 'greatest-divisor': return greatestDivisor(a, b);
    case 'factor-sum':
    case 'factor-difference':
    case 'choose-greatest-factor': {
      const factor = greatestDivisor(a, b);
      const sign = question.family === 'factor-difference' ? '−' : '+';
      return `${factor}(${a / factor}${variable} ${sign} ${b / factor})`;
    }
    case 'check-by-expanding': return `${a * b}${bracketVariable} + ${a * c}`;
    case 'factor-letter':
    case 'factor-letter-difference':
    case 'factor-letter-only': {
      const factor = greatestDivisor(a, b);
      const sign = question.family === 'factor-letter-difference' ? '−' : '+';
      return `${factor > 1 ? factor : ''}${variable}(${a / factor}${variable} ${sign} ${b / factor})`;
    }
    case 'shared-letter': return variable;
    case 'linear-add': return b - a;
    case 'linear-subtract': return b + a;
    case 'linear-multiply': return b / a;
    case 'linear-divide': return b * a;
    case 'linear-two-add':
    case 'linear-packs': return (c - b) / a;
    case 'linear-two-subtract': return (c + b) / a;
    case 'linear-bracket-add': return c / a - b;
    case 'linear-bracket-subtract': return c / a + b;
    case 'linear-both-positive':
    case 'linear-both-negative':
      assert.notEqual(a, c, question.prompt);
      return (values[3] - b) / (a - c);
    case 'fraction-equivalent': return c / b;
    case 'fraction-denominator': return values[3];
    case 'pair-sum': return a + b;
    case 'pair-check': {
      const y = values[3];
      return Number(c + y === a) + Number(c - y === b);
    }
    case 'substitute-story': return { x: (a - b) / 2, y: (a + b) / 2 };
    case 'substitute-y':
    case 'substitute-x':
    case 'substitute-coefficient':
    case 'eliminate-add':
    case 'eliminate-subtract':
    case 'eliminate-negative':
    case 'eliminate-matching-y': return solveSystem(question.prompt);
    case 'fraction-add':
    case 'fraction-subtract':
    case 'fraction-multiply':
    case 'fraction-divide': {
      const [top, bottom] = parseNumber(question.prompt.slice('Calculate '.length, -1));
      return bottom === 1n ? String(top) : `${top}/${bottom}`;
    }
    default: {
      assert.match(question.prompt, /^Calculate .+\.$/);
      const numeric = question.prompt.slice('Calculate '.length, -1).replace(/(\d+)²/g, '($1 × $1)');
      const [value, denominator] = parseNumber(numeric);
      assert.equal(denominator, 1n);
      return Number(value);
    }
  }
}

for (const lesson of Object.keys(lessons).map(Number)) {
  for (const [index, { topic }] of lessons[lesson].entries()) {
    test(`section ${lesson}.${index + 1} generates correct questions`, () => {
      for (const difficulty of ['easy', 'standard', 'challenge']) {
        for (let seed = 0; seed < 1000; seed++) {
          const question = generate(lesson, topic, seed, difficulty);
          assert.deepEqual(question.answer, expected(question), question.prompt);
          assert.ok(question.hint && question.solution);
          if (question.options) assert.equal(question.options.filter(value => value === question.answer).length, 1);
          if (question.grading?.variable) assert.equal(gradePolynomial(question.answer, question.answer, question.grading), 'correct', question.prompt);
        }
      }
    });
  }
}

test('Quiz 1 is reproducible, balanced and free of duplicated prompts', () => {
  for (const difficulty of ['easy', 'standard', 'challenge']) {
    for (let seed = 0; seed < 1000; seed++) {
      const questions = makeQuiz(seed, difficulty);
      assert.equal(questions.length, 10);
      assert.equal(questions.filter(question => question.lesson === 1).length, 5);
      assert.equal(new Set(questions.map(question => question.prompt)).size, 10);
      assert.deepEqual(questions, makeQuiz(seed, difficulty));
    }
  }
});

test('selected lessons control all ten questions and preserve topic coverage', () => {
  for (const difficulty of ['easy', 'standard', 'challenge']) {
    for (const id of Object.keys(lessons).map(Number)) {
      for (let seed = 0; seed < 1000; seed++) {
        const quiz = makeQuiz(seed, difficulty, [id]);
        assert.equal(quiz.length, 10);
        assert.ok(quiz.every(question => question.lesson === id));
        const counts = lessons[id].map(({ topic }) => quiz.filter(question => question.topic === topic).length);
        assert.deepEqual(counts, { 1: [5, 2, 3], 2: [5, 5], 3: [3, 4, 3], 4: [4, 3, 3], 5: [2, 4, 4], 6: [2, 2, 2, 2, 2], 9: [2, 4, 4] }[id]);
        for (const { topic } of lessons[id]) {
          const families = new Set(quiz.filter(question => question.topic === topic).map(question => question.family));
          const count = quiz.filter(question => question.topic === topic).length;
          assert.equal(families.size, id === 1 && topic === 1 ? 2 : count);
        }
        for (const question of quiz) assert.deepEqual(question.answer, expected(question));
        assert.equal(new Set(quiz.map(question => question.prompt)).size, 10);
      }
    }
    assert.deepEqual(makeQuiz(17, difficulty, [2, 1, 2]), makeQuiz(17, difficulty));
  }
  assert.throws(() => makeQuiz(11, 'easy', []), /available lesson/);
  assert.throws(() => makeQuiz(11, 'easy', [11]), /available lesson/);
});

test('Lesson 2 quiz rotates multiplication and division and assesses both left-to-right rules', () => {
  const operators = new Set();
  for (let seed = 0; seed < 100; seed++) {
    const quiz = makeQuiz(seed, 'standard', [2]);
    operators.add(quiz.find(question => question.family === 'signs').prompt.match(/[×÷]/)[0]);
    assert.ok(quiz.some(question => question.family === 'multiply-divide'));
    assert.ok(quiz.some(question => question.family === 'add-subtract'));
  }
  assert.deepEqual(operators, new Set(['×', '÷']));
});

test('unregistered lessons, topics and question families cannot fall through to arithmetic', () => {
  assert.throws(() => generate(11, 0, 0), /No questions are registered/);
  assert.throws(() => generate(1, 9, 0), /No questions are registered/);
  assert.throws(() => generate(2, 0, 0, 'standard', 'powers'), /unavailable/);
});

test('a quiz with all available Core lessons balances coverage and avoids duplicate prompts', () => {
  for (const difficulty of ['easy', 'standard', 'challenge']) {
    for (let seed = 0; seed < 100; seed++) {
      const selected = Object.keys(lessons).map(Number);
      const quiz = makeQuiz(seed, difficulty, selected);
      assert.equal(new Set(quiz.map(question => question.prompt)).size, 10);
      const counts = selected.map(lesson => quiz.filter(question => question.lesson === lesson).length);
      assert.ok(Math.min(...counts) >= 1 && Math.max(...counts) - Math.min(...counts) <= 1);
    }
  }
});

test('every Lesson 6 quiz includes a word problem and fraction coverage rotates across seeds', () => {
  const families = new Set();
  for (let seed = 0; seed < 12; seed++) {
    const quiz = makeQuiz(seed, 'standard', [6]);
    assert.ok(quiz.some(question => question.family === 'linear-packs'));
    for (const question of quiz.filter(question => question.topic === 4)) families.add(question.family);
  }
  assert.deepEqual(families, new Set(['fraction-equivalent', 'fraction-denominator', 'fraction-add', 'fraction-subtract', 'fraction-multiply', 'fraction-divide']));
});
