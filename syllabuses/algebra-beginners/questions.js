import { simplifyingQuestionFamilies } from './simplifying.js';
import { expandingQuestionFamilies } from './expanding.js';
import { factorisingQuestionFamilies } from './factorising.js';
import { linearQuestionFamilies } from './linear.js';
import { simultaneousQuestionFamilies } from './simultaneous.js';

const signed = value => String(value).replace('-', '−');
const bracketed = value => value < 0 ? `(${signed(value)})` : String(value);

export const questionFamilies = {
  3: simplifyingQuestionFamilies,
  4: expandingQuestionFamilies,
  5: factorisingQuestionFamilies,
  6: linearQuestionFamilies,
  9: simultaneousQuestionFamilies,
  1: {
    0: {
      coefficient: ({ a, b, letter, q }) =>
        q(`What is the coefficient of ${letter} in ${a}${letter} + ${b}?`, a,
          `Find the number multiplying ${letter}.`, `${a}${letter} means ${a} × ${letter}, so the coefficient is ${a}.`),
      constant: ({ a, b, letter, q }) =>
        q(`Which part of ${a}${letter} − ${b} is the constant?`, -b,
          'Find the term without a variable and keep its sign.', `The term without a variable is −${b}. Its value stays the same.`),
      variable: ({ a, b, letter, choose }) =>
        choose(`Which part of ${a}${letter} + ${b} is the variable?`, letter, [String(a), String(b)],
          'Look for the letter that stands for a number.', `${letter} is the variable. It can stand for different numbers.`),
      operator: ({ a, b, letter, pick, choose }) => {
        const operator = pick(0, 1) ? '+' : '−';
        return choose(`Which operator joins the terms in ${a}${letter} ${operator} ${b}?`, operator,
          [operator === '+' ? '−' : '+', '×', '÷'], 'Look for the sign between the two terms.',
          `${operator} tells you to ${operator === '+' ? 'add' : 'subtract'} ${b}. It joins the two terms.`);
      },
      'signed-term': ({ a, b, letter, choose }) =>
        choose(`In ${b} − ${a}${letter}, what is the term with ${letter}?`, `−${a}${letter}`, [`${a}${letter}`, String(b)],
          `Keep the sign directly in front of ${a}${letter}.`, `The terms are ${b} and −${a}${letter}. The minus belongs to −${a}${letter}.`),
    },
    2: {
      'read-equation': ({ a, b, c, letter, choose }) => {
        const equation = `${letter} + ${b} = ${b + c}`;
        return choose(`Which statement using ${letter} and ${b} is an equation?`, equation,
          [`${letter} + ${b}`, `${a}${letter} − ${b}`], 'Look for two sides joined by an equals sign.',
          `${equation} is an equation. It says the two sides have the same value.`);
      },
      'solve-equation': ({ b, c, letter, q }) =>
        q(`Find ${letter}: ${letter} + ${b} = ${b + c}.`, c, `What undoes adding ${b}?`,
          `Subtract ${b} from both sides. That leaves ${letter} = ${c}. Check: ${c} + ${b} = ${b + c}.`),
    },
    1: {
      evaluate: ({ a, b, c, letter, q }) =>
        q(`Evaluate ${a}${letter} + ${b} when ${letter} = ${c}.`, a * c + b,
          `Put ${c} in place of ${letter}, then multiply first.`, `${a} × ${c} + ${b} = ${a * c} + ${b} = ${a * c + b}.`),
      translate: ({ a, b, letter, choose }) => {
        const answer = `${a}${letter} + ${b}`;
        return choose(`Which expression means ${b} more than ${a} times ${letter}?`, answer,
          [`${a}(${letter} + ${b})`, `${a}${letter} − ${b}`], `Write ${a} times the variable first, then add.`,
          `${a}${letter} means ${a} times whatever number ${letter} represents. Add ${b} to get ${b} more than ${a}${letter}. The expression is ${answer}. Try ${letter} = 2. Then ${a}${letter} is ${a * 2}, and adding ${b} gives ${a * 2 + b}.`);
      },
    },
  },
  2: {
    0: {
      'add-negative': ({ a, b, q }) =>
        q(`Calculate ${a} + (−${b}).`, a - b, `Start at ${a}. Adding a negative moves left.`,
          `Move ${b} steps left from ${a} to ${signed(a - b)}.`),
      'subtract-negative': ({ a, b, pick, q }) => {
        const start = pick(0, 1) ? a : -a;
        return q(`Calculate ${signed(start)} − (−${b}).`, start + b, 'Subtracting a negative moves right.',
          `Start at ${signed(start)}. Move ${b} steps right and land on ${signed(start + b)}.`);
      },
      'cross-zero': ({ a, b, pick, q }) => {
        const start = pick(0, 1) ? a : -a;
        const move = a + b;
        const direction = start < 0 ? 'right' : 'left';
        return q(`Calculate ${signed(start)} ${start < 0 ? '+' : '−'} ${move}.`, -Math.sign(start) * b,
          `Start at ${signed(start)} and move ${direction}.`,
          `It takes ${a} steps to reach 0. Move ${b} more steps ${direction} to ${signed(-Math.sign(start) * b)}.`);
      },
      'land-on-zero': ({ a, pick, q }) => {
        const start = pick(0, 1) ? a : -a;
        return q(`Calculate ${signed(start)} ${start < 0 ? '+' : '−'} ${a}.`, 0,
          `Start at ${signed(start)}. How far is that from 0?`, `Moving ${a} steps ${start < 0 ? 'right' : 'left'} from ${signed(start)} lands on 0.`);
      },
      'subtract-positive': ({ a, b, q }) =>
        q(`Calculate −${a} − ${b}.`, -a - b, 'Subtracting a positive moves left.',
          `Start at −${a} and move ${b} steps left. You land on ${signed(-a - b)}.`),
    },
    1: {
      signs: ({ a, b, pick, q }) => {
        const first = pick(0, 1) ? a : -a;
        const second = pick(0, 1) ? b : -b;
        const divide = pick(0, 1);
        const left = divide ? first * b : first;
        const answer = divide ? left / second : left * second;
        const sign = answer > 0 ? 'positive' : 'negative';
        const operator = divide ? '÷' : '×';
        return q(`Calculate ${bracketed(left)} ${operator} ${bracketed(second)}.`, answer,
          'Compare the two signs, then calculate using the sizes of the numbers.',
          `${Math.abs(left)} ${operator} ${Math.abs(second)} = ${Math.abs(answer)}. ${answer > 0 ? 'Matching' : 'Different'} signs make the answer ${sign}, so the result is ${signed(answer)}.`);
      },
      brackets: ({ a, b, c, q }) =>
        q(`Calculate (${a} + ${b}) × ${c}.`, (a + b) * c, 'Add inside the brackets first.',
          `${a} + ${b} = ${a + b}. Then ${a + b} × ${c} = ${(a + b) * c}.`),
      powers: ({ a, b, q }) =>
        q(`Calculate ${a}² + ${b}.`, a * a + b, `${a}² means ${a} × ${a}. Square first.`,
          `${a} × ${a} = ${a * a}. Then ${a * a} + ${b} = ${a * a + b}.`),
      'multiply-divide': ({ a, b, c, q }) =>
        q(`Calculate ${a * b} ÷ ${a} × ${c}.`, b * c, 'Division and multiplication have equal priority. Start on the left.',
          `${a * b} ÷ ${a} = ${b}. Then ${b} × ${c} = ${b * c}.`),
      'add-subtract': ({ a, b, c, q }) =>
        q(`Calculate ${a + b} − ${b} + ${c}.`, a + c, 'Addition and subtraction have equal priority. Start on the left.',
          `${a + b} − ${b} = ${a}. Then ${a} + ${c} = ${a + c}.`),
    },
  },
};

export const quizBlueprints = {
  1: {
    0: Object.keys(questionFamilies[1][0]),
    2: Object.keys(questionFamilies[1][2]),
    1: ['evaluate', 'translate', 'evaluate'],
  },
  2: {
    0: Object.keys(questionFamilies[2][0]),
    1: Object.keys(questionFamilies[2][1]),
  },
  3: {
    0: Object.keys(simplifyingQuestionFamilies[0]),
    1: Object.keys(simplifyingQuestionFamilies[1]),
    2: Object.keys(simplifyingQuestionFamilies[2]),
  },
  4: {
    0: Object.keys(expandingQuestionFamilies[0]),
    1: Object.keys(expandingQuestionFamilies[1]),
    2: Object.keys(expandingQuestionFamilies[2]),
  },
  5: {
    0: Object.keys(factorisingQuestionFamilies[0]),
    1: Object.keys(factorisingQuestionFamilies[1]),
    2: Object.keys(factorisingQuestionFamilies[2]),
  },
  6: {
    0: [['linear-add', 'linear-subtract'], ['linear-multiply', 'linear-divide']],
    1: [['linear-two-add', 'linear-two-subtract'], 'linear-packs'],
    2: Object.keys(linearQuestionFamilies[2]),
    3: Object.keys(linearQuestionFamilies[3]),
    4: [['fraction-equivalent', 'fraction-denominator', 'fraction-add', 'fraction-subtract'], ['fraction-multiply', 'fraction-divide']],
  },
  9: {
    0: Object.keys(simultaneousQuestionFamilies[0]),
    1: Object.keys(simultaneousQuestionFamilies[1]),
    2: Object.keys(simultaneousQuestionFamilies[2]),
  },
};

export const guidedFamilies = {
  1: { 0: ['coefficient', 'signed-term'], 2: ['read-equation', 'solve-equation'], 1: ['evaluate', 'translate'] },
  2: { 0: ['add-negative', 'subtract-negative'], 1: ['signs', 'brackets'] },
  3: { 0: ['match-letter', 'match-power'], 1: ['collect-constant', 'collect-negative'], 2: ['multiply-letters', 'multiply-negative'] },
  4: { 0: ['expand-single', 'expand-coefficient'], 1: ['expand-subtraction', 'expand-negative-minus'], 2: ['expand-double', 'double-middle'] },
  5: { 0: ['common-divisor', 'greatest-divisor'], 1: ['factor-sum', 'factor-difference'], 2: ['factor-letter', 'factor-letter-difference'] },
  6: {
    0: ['linear-add', 'linear-multiply'], 1: ['linear-two-add', 'linear-packs'],
    2: ['linear-bracket-add', 'linear-bracket-subtract'], 3: ['linear-both-positive', 'linear-both-negative'],
    4: ['fraction-add', 'fraction-divide'],
  },
  9: { 0: ['pair-sum', 'pair-check'], 1: ['substitute-y', 'substitute-story'], 2: ['eliminate-add', 'eliminate-subtract'] },
};
