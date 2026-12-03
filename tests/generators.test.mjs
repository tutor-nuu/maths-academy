import assert from 'node:assert/strict';
import test from 'node:test';
import { generate, lessons, makeQuiz } from '../syllabuses/algebra-beginners/intro.js';
import { parseNumber } from '../js/validation/numeric.js';

function greatestDivisor(a, b) {
  for (let divisor = Math.min(a, b); divisor > 0; divisor--) {
    if (a % divisor === 0 && b % divisor === 0) return divisor;
  }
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
          assert.equal(question.answer, expected(question), question.prompt);
          assert.ok(question.hint && question.solution);
          if (question.options) assert.equal(question.options.filter(value => value === question.answer).length, 1);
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
        assert.deepEqual(counts, { 1: [5, 2, 3], 2: [5, 5], 3: [3, 4, 3], 4: [4, 3, 3], 5: [2, 4, 4] }[id]);
        for (const { topic } of lessons[id]) {
          const families = new Set(quiz.filter(question => question.topic === topic).map(question => question.family));
          const count = quiz.filter(question => question.topic === topic).length;
          assert.equal(families.size, id === 1 && topic === 1 ? 2 : count);
        }
        for (const question of quiz) assert.equal(question.answer, expected(question));
        assert.equal(new Set(quiz.map(question => question.prompt)).size, 10);
      }
    }
    assert.deepEqual(makeQuiz(17, difficulty, [2, 1, 2]), makeQuiz(17, difficulty));
  }
  assert.throws(() => makeQuiz(11, 'easy', []), /available lesson/);
  assert.throws(() => makeQuiz(11, 'easy', [6]), /available lesson/);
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
  assert.throws(() => generate(6, 0, 0), /No questions are registered/);
  assert.throws(() => generate(1, 9, 0), /No questions are registered/);
  assert.throws(() => generate(2, 0, 0, 'standard', 'powers'), /unavailable/);
});

test('a quiz with all five available Core lessons includes two distinct questions from each', () => {
  for (const difficulty of ['easy', 'standard', 'challenge']) {
    for (let seed = 0; seed < 100; seed++) {
      const selected = [1, 2, 3, 4, 5];
      const quiz = makeQuiz(seed, difficulty, selected);
      assert.equal(new Set(quiz.map(question => question.prompt)).size, 10);
      for (const lesson of selected) assert.equal(quiz.filter(question => question.lesson === lesson).length, 2);
    }
  }
});
